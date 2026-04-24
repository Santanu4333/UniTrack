'use client';

import { useCallback, useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabaseClient';
import { AlertCircle } from 'lucide-react';
import { Scanner } from '@yudiel/react-qr-scanner';

interface StudentInfo {
  studentId: string;
  semester: string;
  section: string;
  programme: string;
}

interface AttendanceRecord {
  id: string;
  subject: string;
  date: string;
  time: string;
  status: 'present' | 'absent' | 'late';
  onTime: boolean;
}

interface QrPayload {
  subjectId?: string;
  subjectName?: string;
  sectionId?: string;
  sectionName?: string;
  semesterId?: string;
  courseId?: string;
  teacherId?: string;
  sessionId?: string;
  timestamp?: string;
  expiresAt?: string;
  customMessage?: string;
}

function parseQrPayload(payload: string): QrPayload | null {
  try {
    return JSON.parse(payload) as QrPayload;
  } catch {
    return null;
  }
}

export default function StudentAttendance() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AttendanceContent />
    </Suspense>
  );
}

function AttendanceContent() {
  const searchParams = useSearchParams();
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<StudentInfo>({
    studentId: '',
    semester: '',
    section: '',
    programme: '',
  });
  const [isInsecureContext, setIsInsecureContext] = useState(false);
  const [recentAttendance, setRecentAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Browsers block camera access on non-localhost HTTP connections
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsInsecureContext(!window.isSecureContext);
    }
  }, []);

  const attendanceRate = useMemo(() => {
    if (recentAttendance.length === 0) {
      return 0;
    }

    const attended = recentAttendance.filter((record) => record.status !== 'absent').length;
    return Math.round((attended / recentAttendance.length) * 100);
  }, [recentAttendance]);

  const loadStudentContext = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setError('Please log in to mark attendance.');
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('student_id, semester, section, programme')
      .eq('id', session.user.id)
      .single();

    if (profileError || !profile) {
      setError('Unable to load your student profile.');
      return null;
    }

    setStudentInfo({
      studentId: profile.student_id ?? session.user.email ?? 'Not set',
      semester: profile.semester ? `Semester ${profile.semester}` : 'Not set',
      section: profile.section ?? 'Not set',
      programme: profile.programme ?? 'Not set',
    });

    return session.user.id;
  }, []);

  const loadRecentAttendance = useCallback(async (studentId: string) => {
    const { data, error: attendanceError } = await supabase
      .from('attendance_records')
      .select('id, date, status, created_at, qr_code_id')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (attendanceError || !data || data.length === 0) {
      setRecentAttendance([]);
      return;
    }

    const qrCodeIds = Array.from(new Set(data.map((record) => record.qr_code_id).filter(Boolean)));
    const { data: qrCodes } = await supabase
      .from('qr_codes')
      .select('id, payload')
      .in('id', qrCodeIds);

    const qrLookup = new Map<string, QrPayload>();
    (qrCodes ?? []).forEach((qrCode) => {
      const parsed = parseQrPayload(qrCode.payload);
      if (parsed) {
        qrLookup.set(qrCode.id, parsed);
      }
    });

    setRecentAttendance(
      data.map((record) => {
        const payload = qrLookup.get(record.qr_code_id);
        const subject = payload?.subjectName ?? payload?.subjectId ?? 'Class Session';
        return {
          id: record.id,
          subject,
          date: new Date(record.date).toLocaleDateString(),
          time: new Date(record.created_at).toLocaleTimeString(),
          status: record.status,
          onTime: record.status !== 'late',
        };
      })
    );
  }, []);

  // Defined BEFORE it's used in useEffect
  const handleScanSuccess = useCallback(async (result: string | null) => {
    if (!result) {
      return;
    }

    setScanning(false);

    let sessionId = '';
    
    if (result.startsWith('http')) {
      try {
        const url = new URL(result);
        sessionId = url.searchParams.get('session') || '';
      } catch {
        setError('Invalid QR URL format.');
        return;
      }
    } else {
      const payload = parseQrPayload(result);
      sessionId = payload?.sessionId || '';
    }

    if (!sessionId) {
      setError('Invalid QR code format. Please scan a valid attendance QR code.');
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setError('You must be logged in to mark attendance.');
      return;
    }

    // Fetch QR details from DB
    const { data: qrCode, error: qrError } = await supabase
      .from('qr_codes')
      .select('id, time_slot_id, payload, expires_at')
      .eq('id', sessionId)
      .single();

    if (qrError || !qrCode) {
      setError('This QR session was not found. Please rescan the latest code from your teacher.');
      return;
    }

    // Parse the payload from the DB record to get details
    const dbPayload = parseQrPayload(qrCode.payload);

    // Check expiration
    const expiresAt = new Date(qrCode.expires_at);
    if (Number.isNaN(expiresAt.getTime()) || new Date() > expiresAt) {
      setError('This QR code has expired. Please ask your teacher to generate a new one.');
      return;
    }

    const { data: existingRecord } = await supabase
      .from('attendance_records')
      .select('id')
      .eq('student_id', session.user.id)
      .eq('qr_code_id', qrCode.id)
      .maybeSingle();

    if (existingRecord) {
      setError('Attendance has already been recorded for this QR session.');
      return;
    }

    const attendanceDate = new Date().toISOString().split('T')[0];
    const { error: insertError } = await supabase.from('attendance_records').insert([
      {
        student_id: session.user.id,
        time_slot_id: qrCode.time_slot_id ?? null,
        date: attendanceDate,
        status: 'present',
        qr_code_id: qrCode.id,
      },
    ]);

    if (insertError) {
      setError(`Unable to save attendance: ${insertError.message}`);
      return;
    }

    await loadRecentAttendance(session.user.id);

    const subjectLabel = dbPayload?.subjectName ?? dbPayload?.subjectId ?? 'Class Session';
    setError(null);
    setScanResult(
      `Attendance marked successfully for ${subjectLabel} at ${new Date().toLocaleTimeString()}.`
    );
  }, [loadRecentAttendance]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadStudentContext().then((studentId) => {
      if (studentId) {
        loadRecentAttendance(studentId);
        
        // Auto-mark if session is in URL
        const sessionFromUrl = searchParams.get('session');
        if (sessionFromUrl) {
          handleScanSuccess(sessionFromUrl);
        }
      }
    });
  }, [loadRecentAttendance, loadStudentContext, searchParams, handleScanSuccess]);

  const handleScan = () => {
    setScanning(true);
    setError(null);
    setScanResult(null);
  };

  const resetScanner = () => {
    setScanResult(null);
    setError(null);
    setScanning(false);
  };

  return (
    <DashboardLayout userType="student">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Mark Attendance</h1>
          <p className="mt-1 text-sm text-gray-500">Scan your teacher&apos;s live QR code to record attendance.</p>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6">
          <div className="px-4 py-8 sm:px-0">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">Your Information</h2>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Enrollment ID</p>
                        <p className="text-sm text-gray-900">{studentInfo.studentId || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Programme</p>
                        <p className="text-sm text-gray-900">{studentInfo.programme || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Semester</p>
                        <p className="text-sm text-gray-900">{studentInfo.semester || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Section</p>
                        <p className="text-sm text-gray-900">{studentInfo.section || 'Not set'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 md:mt-0">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                        <svg className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{attendanceRate}% recent attendance</p>
                        <p className="text-xs text-gray-500">Based on your latest 10 records</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300">
                  <div className="flex flex-col items-center justify-center min-h-[300px]">
                    {isInsecureContext ? (
                      <div className="py-6 text-center max-w-md">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-4">
                           <AlertCircle className="h-6 w-6 text-yellow-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">Network Restriction Detected</h3>
                        <p className="mt-2 text-sm text-gray-500 text-left">
                          Mobile browsers block camera access on local network IPs for security. To test the scanner on your phone:
                        </p>
                        <div className="mt-4 text-sm text-gray-700 text-left bg-yellow-50/80 p-5 rounded-xl border border-yellow-200 shadow-sm">
                          <ol className="list-decimal list-outside ml-4 space-y-3 font-medium">
                            <li>Open Chrome on your phone</li>
                            <li>Type <strong className="text-blue-600 select-all">chrome://flags/#unsafely-treat-insecure-origin-as-secure</strong> in the address bar</li>
                            <li>Add <strong className="text-blue-600 select-all">{typeof window !== 'undefined' ? window.location.origin : ''}</strong> to the text box</li>
                            <li>Change the dropdown to <strong>Enabled</strong></li>
                            <li>Tap <strong>Relaunch</strong> at the bottom</li>
                          </ol>
                        </div>
                      </div>
                    ) : scanning ? (
                      <div className="py-4 text-center w-full max-w-md mx-auto">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Scanning QR Code</h3>
                        <p className="text-sm text-gray-500 mb-4">Point your camera at the teacher&apos;s QR code.</p>
                        <div className="rounded-lg overflow-hidden border-2 border-blue-300 relative aspect-square bg-black">
                          <Scanner 
                            onScan={(result) => {
                              if (result && result.length > 0) {
                                handleScanSuccess(result[0].rawValue);
                              }
                            }}
                            onError={(err) => {
                              // Ignore NotFoundException as it fires continuously when no QR is in frame
                              if (err instanceof Error && err.name !== 'NotFoundException') {
                                setError(`Camera Error: ${err.message || 'Please ensure you have granted camera permissions.'}`);
                                setScanning(false);
                              }
                            }}
                            components={{
                              finder: true,
                            }}
                            constraints={{ facingMode: 'environment' }}
                          />
                        </div>
                        <div className="mt-4">
                          <button
                            onClick={() => setScanning(false)}
                            className="w-full sm:w-auto inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
                          >
                            Cancel Scan
                          </button>
                        </div>
                      </div>
                    ) : scanResult ? (
                      <div className="py-6 text-center">
                        <h3 className="mt-4 text-lg font-medium text-gray-900">Attendance Marked</h3>
                        <p className="mt-2 text-sm text-gray-600">{scanResult}</p>
                        <div className="mt-6">
                          <button
                            onClick={resetScanner}
                            className="w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                          >
                            Scan Another Code
                          </button>
                        </div>
                      </div>
                    ) : error ? (
                      <div className="py-6 text-center">
                        <h3 className="mt-4 text-lg font-medium text-gray-900">Unable to Mark Attendance</h3>
                        <p className="mt-2 text-sm text-gray-500 whitespace-pre-line">{error}</p>
                        <div className="mt-6">
                          <button
                            onClick={resetScanner}
                            className="w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                          >
                            Try Again
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="py-6 text-center">
                        <h3 className="mt-4 text-lg font-medium text-gray-900">Ready to Scan</h3>
                        <p className="mt-2 text-sm text-gray-500">
                          Use the live QR code shared by your teacher for this class.
                        </p>
                        <div className="mt-6">
                          <button
                            onClick={handleScan}
                            className="w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                          >
                            Start Scanning
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
                    <h3 className="text-sm font-medium text-yellow-800">Attendance Tips</h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-yellow-700">
                      <li>Scan only the QR code for your active class.</li>
                      <li>Make sure you are logged in with your real student account.</li>
                      <li>If the QR expires, ask your teacher to refresh it.</li>
                    </ul>
                  </div>

                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-100">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Recent Progress</h3>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-600">Attendance Rate</span>
                      <span className="text-xs font-medium text-gray-900">{attendanceRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${attendanceRate}%` }} />
                    </div>
                    <div className="mt-3 text-xs text-gray-600">
                      {recentAttendance.length > 0
                        ? `${recentAttendance.filter((record) => record.status !== 'absent').length} of ${recentAttendance.length} recent classes attended`
                        : 'Your recent attendance will appear here after your first successful scan.'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-gray-200 pt-8">
                <h2 className="text-xl font-semibold text-gray-800">Recent Attendance</h2>
                <div className="mt-4 overflow-x-auto">
                  {recentAttendance.length > 0 ? (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">On Time</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {recentAttendance.map((record) => (
                          <tr key={record.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.subject}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.date}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.time}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{record.status}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.onTime ? 'Yes' : 'No'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="py-8 text-center text-sm text-gray-500">
                      No attendance records yet. Your recent scans will appear here.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
