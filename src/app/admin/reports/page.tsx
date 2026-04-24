'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

interface Summary {
  totalStudents: number;
  activeTeachers: number;
  avgAttendance: number;
  classesToday: number;
}

interface SemesterSummary {
  semester: string;
  classesHeld: number;
  avgAttendance: number;
  subjects: number;
  status: string;
}

interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
}

export default function AdminReports() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [semesterSummaries, setSemesterSummaries] = useState<SemesterSummary[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/reports', { credentials: 'include' });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to load reports.');
      }

      setSummary(result.summary);
      setSemesterSummaries(result.semesterSummaries ?? []);
      setActivity(result.activity ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReports();
  }, []);

  return (
    <DashboardLayout userType="admin">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">System Reports</h1>
          <p className="mt-1 text-sm text-gray-500">Live analytics based on real users, time slots, QR sessions, and attendance records.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6 space-y-8">
          {message && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Total Students', summary?.totalStudents ?? 0, 'blue'],
              ['Avg. Attendance', summary ? `${summary.avgAttendance}%` : '0%', 'green'],
              ['Active Teachers', summary?.activeTeachers ?? 0, 'yellow'],
              ['Classes Today', summary?.classesToday ?? 0, 'purple'],
            ].map(([label, value, color]) => (
              <div key={String(label)} className="overflow-hidden rounded-lg bg-white shadow">
                <div className="px-4 py-5 sm:p-6">
                  <div className="text-sm font-medium text-gray-500">{label}</div>
                  <div className={`mt-2 text-2xl font-semibold ${color === 'blue' ? 'text-blue-700' : color === 'green' ? 'text-green-700' : color === 'yellow' ? 'text-yellow-700' : 'text-purple-700'}`}>
                    {loading ? '...' : value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-white shadow overflow-hidden">
            <div className="border-b border-gray-200 px-4 py-5 sm:px-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Semester-wise Attendance</h3>
                <p className="mt-1 text-sm text-gray-500">Attendance derived from live `attendance_records` grouped by semester.</p>
              </div>
              <button
                onClick={() => void window.fetch('/api/admin/import-export?type=attendance', { credentials: 'include' }).then(async (response) => {
                  if (!response.ok) {
                    const result = await response.json();
                    throw new Error(result.error || 'Failed to export attendance.');
                  }

                  const csv = await response.text();
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'attendance-export.csv';
                  link.click();
                  URL.revokeObjectURL(url);
                }).catch((error: Error) => setMessage(error.message))}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Export Attendance CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Semester</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Classes Held</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Subjects</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Avg. Attendance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">Loading report data...</td>
                    </tr>
                  ) : semesterSummaries.length ? (
                    semesterSummaries.map((row) => (
                      <tr key={row.semester}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{row.semester}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{row.classesHeld}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{row.subjects}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{row.avgAttendance}%</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.status === 'Excellent' ? 'bg-green-100 text-green-700' : row.status === 'Good' ? 'bg-blue-100 text-blue-700' : row.status === 'Needs Attention' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">No attendance data is available yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-white shadow overflow-hidden">
              <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
                <h3 className="text-lg font-medium text-gray-900">Attendance Snapshot</h3>
                <p className="mt-1 text-sm text-gray-500">A simple live breakdown of semester performance.</p>
              </div>
              <div className="p-6 space-y-4">
                {semesterSummaries.slice(0, 5).map((item) => (
                  <div key={item.semester}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-gray-700">{item.semester}</span>
                      <span className="text-gray-900">{item.avgAttendance}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div className="h-2 rounded-full bg-blue-600" style={{ width: `${item.avgAttendance}%` }} />
                    </div>
                  </div>
                ))}
                {!semesterSummaries.length && !loading && (
                  <div className="text-sm text-gray-500">Snapshots will appear once attendance is recorded.</div>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-white shadow overflow-hidden">
              <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
                <h3 className="text-lg font-medium text-gray-900">Recent System Activity</h3>
                <p className="mt-1 text-sm text-gray-500">Recent users, attendance events, and QR sessions from the database.</p>
              </div>
              <div className="p-6">
                <ul className="divide-y divide-gray-200">
                  {activity.length ? (
                    activity.map((item) => (
                      <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="text-sm font-medium text-gray-900">{item.title}</div>
                        <div className="mt-1 text-sm text-gray-500">{item.description}</div>
                        <div className="mt-1 text-xs text-gray-400">{item.timeLabel}</div>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-gray-500">No recent activity found.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
