'use client';

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabaseClient';

interface SubjectInfo {
  id: string;
  name: string;
  code: string;
}

interface SectionInfo {
  id: string;
  name: string;
}

interface AttendanceRecord {
  status: 'present' | 'absent' | 'late';
  date: string;
}

interface TimeSlotRow {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  subjects: SubjectInfo | SubjectInfo[] | null;
  sections: SectionInfo | SectionInfo[] | null;
  attendance_records: AttendanceRecord[] | null;
}

interface ClassReport {
  id: string;
  className: string;
  subject: string;
  section: string;
  students: number;
  avgAttendance: number;
  sessionsHeld: number;
  latestSession: string | null;
}

function readRelation<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

export default function TeacherReports() {
  const [reports, setReports] = useState<ClassReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ClassReport | null>(null);
  const [trendData, setTrendData] = useState<Array<{ label: string; value: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          throw new Error('Please log in as a teacher to view reports.');
        }

        const { data, error } = await supabase
          .from('time_slots')
          .select('id, day, start_time, end_time, subjects(id, name, code), sections(id, name), attendance_records(status, date)')
          .eq('teacher_id', session.user.id);

        if (error) {
          throw new Error(error.message);
        }

        const rows = (data ?? []) as TimeSlotRow[];
        const mappedReports = rows.map((row) => {
          const subject = readRelation(row.subjects);
          const section = readRelation(row.sections);
          const attendance = row.attendance_records ?? [];
          const sessionsHeld = attendance.length;
          const presentCount = attendance.filter((record) => record.status === 'present').length;
          const avgAttendance = sessionsHeld ? Math.round((presentCount / sessionsHeld) * 100) : 0;
          const uniqueDates = new Set(attendance.map((record) => record.date));
          const latestSession = attendance.length
            ? [...attendance].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date
            : null;

          return {
            id: row.id,
            className: `${subject?.name ?? 'Unknown Subject'} - ${section?.name ?? 'Unknown Section'}`,
            subject: subject?.name ?? 'Unknown Subject',
            section: section?.name ?? 'Unknown Section',
            students: uniqueDates.size ? Math.round(attendance.length / uniqueDates.size) : 0,
            avgAttendance,
            sessionsHeld,
            latestSession,
          };
        });

        const attendanceByDate = new Map<string, { total: number; present: number }>();
        rows.forEach((row) => {
          (row.attendance_records ?? []).forEach((record) => {
            if (!attendanceByDate.has(record.date)) {
              attendanceByDate.set(record.date, { total: 0, present: 0 });
            }
            const day = attendanceByDate.get(record.date)!;
            day.total += 1;
            if (record.status === 'present') {
              day.present += 1;
            }
          });
        });

        const trends = Array.from(attendanceByDate.entries())
          .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
          .slice(-7)
          .map(([date, counts]) => ({
            label: new Date(date).toLocaleDateString(),
            value: counts.total ? Math.round((counts.present / counts.total) * 100) : 0,
          }));

        setReports(mappedReports);
        setSelectedReport(mappedReports[0] ?? null);
        setTrendData(trends);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };

    void loadReports();
  }, []);

  const summary = useMemo(() => {
    if (!reports.length) {
      return { avg: 0, sessions: 0 };
    }

    return {
      avg: Math.round(reports.reduce((total, report) => total + report.avgAttendance, 0) / reports.length),
      sessions: reports.reduce((total, report) => total + report.sessionsHeld, 0),
    };
  }, [reports]);

  return (
    <DashboardLayout userType="teacher">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Attendance Reports</h1>
          <p className="mt-1 text-sm text-gray-500">Live class summaries generated from your real attendance records.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6 space-y-6">
          {message && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Classes with Records</div>
              <div className="mt-2 text-2xl font-semibold text-gray-900">{loading ? '...' : reports.length}</div>
            </div>
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Average Attendance</div>
              <div className="mt-2 text-2xl font-semibold text-blue-700">{loading ? '...' : `${summary.avg}%`}</div>
            </div>
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Attendance Sessions</div>
              <div className="mt-2 text-2xl font-semibold text-gray-900">{loading ? '...' : summary.sessions}</div>
            </div>
          </div>

          <div className="rounded-lg bg-white shadow overflow-hidden">
            <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
              <h2 className="text-xl font-medium text-gray-800">Class Attendance Reports</h2>
              <p className="mt-1 text-sm text-gray-500">Choose a class row to inspect the live summary.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Class</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Section</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Avg. Attendance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Sessions Held</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Last Session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">Loading report data...</td>
                    </tr>
                  ) : reports.length ? (
                    reports.map((report) => (
                      <tr
                        key={report.id}
                        className={`cursor-pointer ${selectedReport?.id === report.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                        onClick={() => setSelectedReport(report)}
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{report.subject}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{report.section}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{report.avgAttendance}%</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{report.sessionsHeld}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {report.latestSession ? new Date(report.latestSession).toLocaleDateString() : 'No records yet'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">No attendance data available yet for this teacher.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-medium text-gray-900">Selected Class Summary</h3>
              {selectedReport ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="text-sm font-medium text-gray-900">{selectedReport.className}</div>
                    <div className="mt-1 text-sm text-gray-600">Average attendance: {selectedReport.avgAttendance}%</div>
                    <div className="mt-1 text-sm text-gray-600">Approx. students per session: {selectedReport.students}</div>
                    <div className="mt-1 text-sm text-gray-600">Attendance sessions: {selectedReport.sessionsHeld}</div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 text-sm text-gray-500">Select a class report to inspect it.</div>
              )}
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-medium text-gray-900">Attendance Trend</h3>
              <div className="mt-4 space-y-3">
                {trendData.length ? (
                  trendData.map((item) => (
                    <div key={item.label}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-gray-700">{item.label}</span>
                        <span className="font-medium text-gray-900">{item.value}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-gray-200">
                        <div className="h-2 rounded-full bg-blue-600" style={{ width: `${item.value}%` }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">Trend data will appear once attendance has been captured on multiple dates.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
