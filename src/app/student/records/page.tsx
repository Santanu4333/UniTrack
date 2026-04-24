'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

interface AttendanceSummary {
  subject: string;
  code: string;
  classesHeld: number;
  attended: number;
  percentage: number;
}

interface AttendanceRow {
  status: 'present' | 'absent' | 'late';
  created_at: string;
  time_slot_id: string | null;
}

export default function StudentRecords() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const [attendanceData, setAttendanceData] = useState<AttendanceSummary[]>([]);
  const [overallStats, setOverallStats] = useState({
    overallPercentage: 0,
    classesAttended: 0,
    currentStreak: 0,
    subjectsCount: 0,
  });

  useEffect(() => {
    if (!loading && (!user || role !== 'student')) {
      router.push('/login');
    }
  }, [loading, role, router, user]);

  useEffect(() => {
    const loadAttendanceRecords = async () => {
      if (!user || role !== 'student') {
        return;
      }

      const { data: records, error } = await supabase
        .from('attendance_records')
        .select('status, created_at, time_slot_id')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (error || !records) {
        setAttendanceData([]);
        return;
      }

      const attendanceRows = records as AttendanceRow[];
      const timeSlotIds = Array.from(
        new Set(attendanceRows.map((record) => record.time_slot_id).filter((value): value is string => Boolean(value)))
      );

      const { data: timeSlots } = timeSlotIds.length
        ? await supabase
            .from('time_slots')
            .select('id, subject_id')
            .in('id', timeSlotIds)
        : { data: [] };

      const subjectIds = Array.from(new Set((timeSlots ?? []).map((slot) => slot.subject_id)));
      const { data: subjects } = subjectIds.length
        ? await supabase.from('subjects').select('id, name, code').in('id', subjectIds)
        : { data: [] };

      const slotLookup = new Map((timeSlots ?? []).map((slot) => [slot.id, slot.subject_id]));
      const subjectLookup = new Map((subjects ?? []).map((subject) => [subject.id, subject]));

      const grouped = new Map<string, AttendanceSummary>();

      attendanceRows.forEach((record) => {
        const subjectId = record.time_slot_id ? slotLookup.get(record.time_slot_id) : null;
        const subject = subjectId ? subjectLookup.get(subjectId) : null;
        const key = subject?.id ?? 'unknown';
        const existing = grouped.get(key) ?? {
          subject: subject?.name ?? 'Unassigned Class',
          code: subject?.code ?? 'N/A',
          classesHeld: 0,
          attended: 0,
          percentage: 0,
        };

        existing.classesHeld += 1;
        if (record.status === 'present') {
          existing.attended += 1;
        }

        existing.percentage = Math.round((existing.attended / existing.classesHeld) * 100);
        grouped.set(key, existing);
      });

      const summaries = Array.from(grouped.values()).sort((a, b) => a.subject.localeCompare(b.subject));
      setAttendanceData(summaries);

      const totalClasses = summaries.reduce((sum, item) => sum + item.classesHeld, 0);
      const totalAttended = summaries.reduce((sum, item) => sum + item.attended, 0);

      let streak = 0;
      for (const record of attendanceRows) {
        if (record.status === 'present') {
          streak += 1;
        } else {
          break;
        }
      }

      setOverallStats({
        overallPercentage: totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0,
        classesAttended: totalAttended,
        currentStreak: streak,
        subjectsCount: summaries.length,
      });
    };

    void loadAttendanceRecords();
  }, [role, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || role !== 'student') {
    return null;
  }

  return (
    <DashboardLayout userType="student">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Attendance Records</h1>
          <p className="mt-1 text-sm text-gray-500">View your detailed attendance history.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <StatCard title="Overall Attendance" value={`${overallStats.overallPercentage}%`} color="blue" />
            <StatCard title="Classes Attended" value={`${overallStats.classesAttended}`} color="green" />
            <StatCard title="Current Streak" value={`${overallStats.currentStreak} sessions`} color="yellow" />
            <StatCard title="Subjects" value={`${overallStats.subjectsCount}`} color="purple" />
          </div>

          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Subject-wise Attendance</h3>
              <p className="mt-1 text-sm text-gray-500">Attendance records calculated from real attendance entries.</p>
            </div>

            <div className="overflow-x-auto">
              {attendanceData.length > 0 ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Classes Held</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attended</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {attendanceData.map((subject) => (
                      <tr key={subject.code}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{subject.subject}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{subject.code}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{subject.classesHeld}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{subject.attended}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {subject.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12">
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No attendance data</h3>
                  <p className="mt-1 text-sm text-gray-500">Your attendance records will appear here once classes are recorded.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ title, value, color }: { title: string; value: string; color: 'blue' | 'green' | 'yellow' | 'purple' }) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center">
          <div className={`flex-shrink-0 rounded-md p-3 ${colorClasses[color]}`}>
            <div className="h-6 w-6" />
          </div>
          <div className="ml-4">
            <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
            <dd className="text-2xl font-semibold text-gray-900">{value}</dd>
          </div>
        </div>
      </div>
    </div>
  );
}
