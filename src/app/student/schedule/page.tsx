'use client';

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabaseClient';

interface ClassItem {
  id: string;
  day: string;
  time: string;
  subject: string;
  room: string;
  section: string;
  code: string;
}

interface StudentProfile {
  section: string | null;
  semester: string | null;
  programme: string | null;
}

interface TimeSlotRow {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  subjects: { name: string; code: string } | { name: string; code: string }[] | null;
  sections: { name: string } | { name: string }[] | null;
}

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function readRelation<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function downloadScheduleCsv(rows: ClassItem[]) {
  const csv = ['day,time,subject,code,section,room', ...rows.map((row) => [row.day, row.time, row.subject, row.code, row.section, row.room].join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'student-schedule.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function StudentSchedule() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadSchedule = async () => {
      try {
        setLoading(true);
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          throw new Error('Please log in to view your schedule.');
        }

        const { data: userProfile, error: profileError } = await supabase
          .from('users')
          .select('section, semester, programme')
          .eq('id', session.user.id)
          .single();

        if (profileError || !userProfile) {
          throw new Error('Unable to load your student profile.');
        }

        setProfile(userProfile as StudentProfile);

        const { data: timeSlots, error: timeSlotsError } = await supabase
          .from('time_slots')
          .select('id, day, start_time, end_time, subjects(name, code), sections(name)')
          .order('day', { ascending: true });

        if (timeSlotsError) {
          throw new Error(timeSlotsError.message);
        }

        const filtered = ((timeSlots ?? []) as TimeSlotRow[])
          .filter((slot) => {
            const section = readRelation(slot.sections);
            return !userProfile.section || section?.name === userProfile.section;
          })
          .map((slot) => {
            const subject = readRelation(slot.subjects);
            const section = readRelation(slot.sections);
            return {
              id: slot.id,
              day: slot.day,
              time: `${slot.start_time} - ${slot.end_time}`,
              subject: subject?.name ?? 'Scheduled Class',
              code: subject?.code ?? 'N/A',
              section: section?.name ?? userProfile.section ?? 'N/A',
              room: 'Assigned Room',
            };
          })
          .sort((a, b) => {
            const dayCompare = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
            return dayCompare !== 0 ? dayCompare : a.time.localeCompare(b.time);
          });

        setClasses(filtered);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Failed to load your schedule.');
      } finally {
        setLoading(false);
      }
    };

    void loadSchedule();
  }, []);

  const groupedSchedule = useMemo(
    () =>
      dayOrder
        .map((day) => ({
          day,
          classes: classes.filter((classItem) => classItem.day === day),
        }))
        .filter((group) => group.classes.length > 0),
    [classes]
  );

  const upcomingClasses = useMemo(() => classes.slice(0, 4), [classes]);

  return (
    <DashboardLayout userType="student">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">My Schedule</h1>
          <p className="mt-1 text-sm text-gray-500">Your live class schedule from assigned time slots.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6 space-y-6">
          {message && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {message}
            </div>
          )}

          <div className="rounded-lg bg-white shadow overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Weekly Schedule</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {profile?.programme ?? 'Programme'} {profile?.semester ? `- Semester ${profile.semester}` : ''} {profile?.section ? `- Section ${profile.section}` : ''}
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  onClick={() => window.print()}
                >
                  Print Schedule
                </button>
                <button
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                  onClick={() => downloadScheduleCsv(classes)}
                >
                  Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 text-sm text-gray-500">Loading your schedule...</div>
              ) : groupedSchedule.length ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Day</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {groupedSchedule.flatMap((group) =>
                      group.classes.map((classItem) => (
                        <tr key={classItem.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{group.day}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{classItem.time}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {classItem.subject} <span className="text-xs text-gray-500">({classItem.code})</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{classItem.room}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{classItem.section}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="p-6 text-sm text-gray-500">No schedule found for your assigned section yet.</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Upcoming Classes</h3>
                <p className="mt-1 text-sm text-gray-500">Next classes in your schedule</p>
              </div>
              <div className="p-6">
                <ul className="space-y-4">
                  {upcomingClasses.length ? (
                    upcomingClasses.map((upcomingClass) => (
                      <li key={upcomingClass.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{upcomingClass.subject}</p>
                          <p className="text-xs text-gray-500">{upcomingClass.day}, {upcomingClass.time} • {upcomingClass.room}</p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {upcomingClass.section}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-gray-500">No upcoming classes found yet.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Schedule Notes</h3>
                <p className="mt-1 text-sm text-gray-500">Helpful reminders for your current academic setup</p>
              </div>
              <div className="p-6 space-y-4">
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                  <h4 className="text-sm font-medium text-yellow-800">Bring your student login</h4>
                  <p className="mt-1 text-sm text-yellow-700">Attendance scanning uses your live student account, so stay logged in before class starts.</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                  <h4 className="text-sm font-medium text-green-800">Need attendance details?</h4>
                  <p className="mt-1 text-sm text-green-700">Open your attendance records page to review subject-wise percentages and recent scans.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
