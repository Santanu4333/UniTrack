'use client';

import { useEffect, useMemo, useState } from 'react';
import { addMinutes, format } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabaseClient';
import { fetchSectionsBySemester, fetchSemesters, fetchSubjectsBySemester, type Section, type Semester, type Subject } from '@/services/academicService';

interface LiveAttendanceRecord {
  id: string;
  studentName: string;
  studentIdentifier: string;
  status: 'present' | 'absent' | 'late';
  recordedAt: string;
}

interface QrPayload {
  subjectId: string;
  subjectName: string;
  sectionId: string;
  sectionName: string;
  semesterId: string;
  teacherId: string;
  sessionId: string;
  timeSlotId?: string;
  timestamp: string;
  expiresAt: string;
  customMessage: string;
}

export default function QRGenerator() {
  const [qrData, setQrData] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [qrSize, setQrSize] = useState(200);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [currentQrId, setCurrentQrId] = useState('');
  const [liveAttendance, setLiveAttendance] = useState<LiveAttendanceRecord[]>([]);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  const selectedSubjectRecord = useMemo(
    () => subjects.find((subject) => subject.id === selectedSubject),
    [selectedSubject, subjects]
  );
  const selectedSectionRecord = useMemo(
    () => sections.find((section) => section.id === selectedSection),
    [sections, selectedSection]
  );

  useEffect(() => {
    const loadAcademicData = async () => {
      try {
        setLoading(true);
        const semesterData = await fetchSemesters();
        setSemesters(semesterData);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load academic data.');
      } finally {
        setLoading(false);
      }
    };

    void loadAcademicData();
  }, []);

  useEffect(() => {
    if (!selectedSemester) {
      setSubjects([]);
      setSections([]);
      setSelectedSubject('');
      setSelectedSection('');
      return;
    }

    Promise.all([fetchSubjectsBySemester(selectedSemester), fetchSectionsBySemester(selectedSemester)])
      .then(([subjectData, sectionData]) => {
        setSubjects(subjectData);
        setSections(sectionData);
      })
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load semester data.');
      });
  }, [selectedSemester]);

  useEffect(() => {
    if (!expiresAt) {
      return;
    }

    const intervalId = setInterval(() => {
      const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining === 0) {
        setQrData('');
        setCurrentQrId('');
        setExpiresAt(null);
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [expiresAt]);

  useEffect(() => {
    if (!currentQrId) {
      setLiveAttendance([]);
      return;
    }

    const loadAttendance = async () => {
      const { data, error: attendanceError } = await supabase
        .from('attendance_records')
        .select('id, status, created_at, student_id')
        .eq('qr_code_id', currentQrId)
        .order('created_at', { ascending: false });

      if (attendanceError || !data) {
        return;
      }

      const studentIds = Array.from(new Set(data.map((record) => record.student_id)));
      const { data: users } = await supabase
        .from('users')
        .select('id, name, student_id')
        .in('id', studentIds);

      const userLookup = new Map((users ?? []).map((student) => [student.id, student]));
      setLiveAttendance(
        data.map((record) => ({
          id: record.id,
          studentName: userLookup.get(record.student_id)?.name ?? 'Student',
          studentIdentifier: userLookup.get(record.student_id)?.student_id ?? record.student_id,
          status: record.status,
          recordedAt: new Date(record.created_at).toLocaleTimeString(),
        }))
      );
    };

    void loadAttendance();

    const channel = supabase
      .channel(`qr-attendance-${currentQrId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'attendance_records', filter: `qr_code_id=eq.${currentQrId}` },
        () => {
          void loadAttendance();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [currentQrId]);

  const generateQRCode = async () => {
    if (!selectedSubjectRecord || !selectedSectionRecord || !selectedSemester) {
      setError('Select a semester, subject, and section before generating a QR code.');
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setError('You must be logged in as a teacher to generate a QR code.');
      return;
    }

    const { data: timeSlots, error: timeSlotError } = await supabase
      .from('time_slots')
      .select('id, day, start_time')
      .eq('teacher_id', session.user.id)
      .eq('subject_id', selectedSubjectRecord.id)
      .eq('section_id', selectedSectionRecord.id)
      .order('day', { ascending: true })
      .order('start_time', { ascending: true })
      .limit(1);

    if (timeSlotError) {
      setError(`Unable to prepare the QR session: ${timeSlotError.message}`);
      return;
    }

    const timeSlotId = timeSlots?.[0]?.id;
    if (!timeSlotId) {
      setError('No class schedule was found for this subject and section. Please create the time slot first.');
      return;
    }

    const newExpiresAt = addMinutes(new Date(), 5).toISOString();
    const sessionId = crypto.randomUUID();

    const payload: QrPayload = {
      subjectId: selectedSubjectRecord.id,
      subjectName: selectedSubjectRecord.name,
      sectionId: selectedSectionRecord.id,
      sectionName: selectedSectionRecord.name,
      semesterId: selectedSemester,
      teacherId: session.user.id,
      sessionId,
      timeSlotId,
      timestamp: new Date().toISOString(),
      expiresAt: newExpiresAt,
      customMessage: customMessage.trim() || 'Mark your attendance',
    };

    const { error: insertError } = await supabase.from('qr_codes').insert([
      {
        id: sessionId,
        time_slot_id: timeSlotId,
        teacher_id: session.user.id,
        payload: JSON.stringify(payload),
        expires_at: newExpiresAt,
      },
    ]);

    if (insertError) {
      setError(`Unable to create QR code: ${insertError.message}`);
      return;
    }

    setError('');
    setCurrentQrId(sessionId);
    setExpiresAt(newExpiresAt);
    const qrUrl = `${window.location.origin}/student/attendance?session=${sessionId}`;
    setQrData(qrUrl);
    setLiveAttendance([]);
  };

  const formatCountdown = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <DashboardLayout userType="teacher">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">QR Code Generator</h1>
          <p className="mt-1 text-sm text-gray-500">Generate live attendance QR codes tied to your real Supabase records.</p>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6">
          <div className="px-4 py-8 sm:px-0">
            <div className="bg-white shadow rounded-lg p-6">
              {error && <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">{error}</div>}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-1">
                  <h2 className="text-xl font-semibold text-gray-800 mb-4">Generate Attendance QR Code</h2>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="semester" className="block text-sm font-medium text-gray-700">Select Semester</label>
                      <select
                        id="semester"
                        value={selectedSemester}
                        onChange={(event) => setSelectedSemester(event.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 text-black bg-white"
                      >
                        <option value="">Choose a semester</option>
                        {semesters.map((semester) => (
                          <option key={semester.id} value={semester.id}>{semester.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Select Subject</label>
                      <select
                        id="subject"
                        value={selectedSubject}
                        onChange={(event) => setSelectedSubject(event.target.value)}
                        disabled={!selectedSemester || loading}
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 text-black bg-white"
                      >
                        <option value="">Choose a subject</option>
                        {subjects.map((subject) => (
                          <option key={subject.id} value={subject.id}>{subject.name} ({subject.code})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="section" className="block text-sm font-medium text-gray-700">Select Section</label>
                      <select
                        id="section"
                        value={selectedSection}
                        onChange={(event) => setSelectedSection(event.target.value)}
                        disabled={!selectedSemester || loading}
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 text-black bg-white"
                      >
                        <option value="">Choose a section</option>
                        {sections.map((section) => (
                          <option key={section.id} value={section.id}>{section.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700">Custom Message</label>
                      <input
                        id="message"
                        value={customMessage}
                        onChange={(event) => setCustomMessage(event.target.value)}
                        placeholder="Optional message for students"
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 px-3 text-black bg-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="size" className="block text-sm font-medium text-gray-700">QR Code Size</label>
                      <select
                        id="size"
                        value={qrSize}
                        onChange={(event) => setQrSize(Number(event.target.value))}
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 text-black bg-white"
                      >
                        <option value="150">Small (150px)</option>
                        <option value="200">Medium (200px)</option>
                        <option value="250">Large (250px)</option>
                        <option value="300">Extra Large (300px)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={generateQRCode}
                        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Generate QR
                      </button>
                      <button
                        onClick={() => {
                          setQrData('');
                          setCurrentQrId('');
                          setExpiresAt(null);
                          setLiveAttendance([]);
                        }}
                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1 flex flex-col items-center justify-center">
                  {qrData ? (
                    <>
                      <div className="border-4 border-gray-300 rounded-lg p-4 mb-4">
                        <QRCodeSVG value={qrData} size={qrSize} fgColor="#000000" bgColor="#ffffff" />
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold text-gray-800">Scan to Mark Attendance</p>
                        <p className="text-sm text-gray-600 mt-2">
                          QR Code expires in: <span className="font-bold text-red-600">{formatCountdown(timeLeft)}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Generated at: {format(new Date(), 'hh:mm:ss a')}</p>
                        <div className="mt-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-800">
                          {customMessage.trim() || 'Mark your attendance'}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <h3 className="mt-4 text-lg font-medium text-gray-900">No QR Code Generated</h3>
                      <p className="mt-2 text-sm text-gray-500 max-w-xs mx-auto">
                        Select a semester, subject, and section to generate a live attendance QR code.
                      </p>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-1 bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Live Attendance Stream</h3>
                  <div className="space-y-3 max-h-[420px] overflow-y-auto">
                    {liveAttendance.length > 0 ? (
                      liveAttendance.map((record) => (
                        <div key={record.id} className="rounded-lg bg-white p-4 shadow-sm border border-gray-200">
                          <div className="text-sm font-medium text-gray-900">{record.studentName}</div>
                          <div className="text-xs text-gray-500">{record.studentIdentifier}</div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-xs text-gray-500">{record.recordedAt}</span>
                            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800 capitalize">
                              {record.status}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-lg bg-white p-4 text-sm text-gray-500 border border-gray-200">
                        {currentQrId ? 'No students have scanned this QR code yet.' : 'Generate a QR code to start tracking live attendance.'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
