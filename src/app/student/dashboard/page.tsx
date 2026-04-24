'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabaseClient';
import { User, BookOpen, Calendar, Award, ArrowRight, Bell, ChevronRight, PieChart } from 'lucide-react';

interface StudentInfo {
  studentId: string;
  semester: string;
  section: string;
  programme: string;
  enrollmentDate: string;
}

interface AttendanceStat {
  name: string;
  value: string;
  change: string;
  color: string;
}

interface ClassItem {
  subject: string;
  time: string;
  room: string;
}

interface SubjectAttendance {
  subject: string;
  code: string;
  classesHeld: number;
  attended: number;
  percentage: number;
}

interface AttendanceRecordRow {
  status: 'present' | 'absent' | 'late';
  created_at: string;
  time_slot_id: string | null;
}

interface TimeSlotRow {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  subject_id: string;
  subjects: { id: string; name: string; code: string } | { id: string; name: string; code: string }[] | null;
}

function readRelation<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function StudentDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_45%),linear-gradient(180deg,_#f8fbff_0%,_#eef4ff_100%)] py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 animate-in-slide-up">
        <div className="rounded-[28px] border border-blue-100/80 bg-white/70 p-6 shadow-[0_20px_60px_rgba(59,130,246,0.08)] backdrop-blur shimmer-wrapper">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="h-4 w-24 animate-pulse rounded-full bg-blue-100" />
              <div className="h-10 w-80 max-w-full animate-pulse rounded-full bg-gradient-to-r from-blue-200 via-sky-100 to-blue-200" />
              <div className="h-4 w-72 max-w-full animate-pulse rounded-full bg-blue-50" />
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-3">
              <div className="relative h-12 w-12">
                <div className="absolute inset-0 animate-ping rounded-full bg-blue-200/70" />
                <div className="absolute inset-2 rounded-full bg-blue-500" />
              </div>
              <div>
                <div className="text-sm font-medium text-blue-900">Syncing Dashboard</div>
                <div className="text-xs text-blue-700">Connecting to real-time data stream...</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStat[]>([]);
  const [upcomingClasses, setUpcomingClasses] = useState<ClassItem[]>([]);
  const [subjectAttendance, setSubjectAttendance] = useState<SubjectAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const overallAttendance = useMemo(() => attendanceStats[2]?.value ?? '0%', [attendanceStats]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          setError('Please log in to view your dashboard.');
          return;
        }

        const studentId = session.user.id;
        const [{ data: profile, error: profileError }, { data: attendanceData, error: attendanceError }] = await Promise.all([
          supabase
            .from('users')
            .select('student_id, semester, section, programme, created_at')
            .eq('id', studentId)
            .single(),
          supabase
            .from('attendance_records')
            .select('status, created_at, time_slot_id')
            .eq('student_id', studentId)
            .order('created_at', { ascending: false })
            .limit(200),
        ]);

        if (profileError || !profile) {
          setError('Unable to load your student profile.');
          return;
        }

        setStudentInfo({
          studentId: profile.student_id ?? 'Not set',
          semester: profile.semester ? `Semester ${profile.semester}` : 'Not set',
          section: profile.section ?? 'Not set',
          programme: profile.programme ?? 'Not set',
          enrollmentDate: new Date(profile.created_at).toLocaleDateString(),
        });

        if (attendanceError) throw new Error(attendanceError.message);

        const records = (attendanceData ?? []) as AttendanceRecordRow[];
        const presentCount = records.filter((record) => record.status === 'present').length;
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();

        const currentMonthRecords = records.filter((record) => record.created_at >= currentMonthStart);
        const lastMonthRecords = records.filter(
          (record) => record.created_at >= lastMonthStart && record.created_at < currentMonthStart
        );

        const currentMonthPresent = currentMonthRecords.filter((record) => record.status === 'present').length;
        const lastMonthPresent = lastMonthRecords.filter((record) => record.status === 'present').length;

        const currentMonthPercentage =
          currentMonthRecords.length > 0 ? Math.round((currentMonthPresent / currentMonthRecords.length) * 100) : 0;
        const lastMonthPercentage =
          lastMonthRecords.length > 0 ? Math.round((lastMonthPresent / lastMonthRecords.length) * 100) : 0;
        const overallPercentage = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0;

        setAttendanceStats([
          { name: 'This Month', value: `${currentMonthPercentage}%`, change: `${currentMonthPercentage - lastMonthPercentage}%`, color: 'blue' },
          { name: 'Last Month', value: `${lastMonthPercentage}%`, change: '', color: 'indigo' },
          { name: 'Overall', value: `${overallPercentage}%`, change: '', color: 'violet' },
        ]);

        const uniqueTimeSlotIds = Array.from(
          new Set(records.map((record) => record.time_slot_id).filter((value): value is string => Boolean(value)))
        );

        if (uniqueTimeSlotIds.length > 0) {
          const { data: timeSlots, error: timeSlotsError } = await supabase
            .from('time_slots')
            .select('id, day, start_time, end_time, subject_id, subjects(id, name, code)')
            .in('id', uniqueTimeSlotIds);

          if (timeSlotsError) throw new Error(timeSlotsError.message);

          const typedSlots = (timeSlots ?? []) as TimeSlotRow[];
          const slotLookup = new Map(typedSlots.map((slot) => [slot.id, slot]));
          const attendanceBySlot = new Map<string, { attended: number; classesHeld: number }>();

          records.forEach((record) => {
            if (!record.time_slot_id) return;
            const current = attendanceBySlot.get(record.time_slot_id) ?? { attended: 0, classesHeld: 0 };
            current.classesHeld += 1;
            if (record.status === 'present') current.attended += 1;
            attendanceBySlot.set(record.time_slot_id, current);
          });

          const groupedBySlot = uniqueTimeSlotIds.map((slotId) => {
            const slot = slotLookup.get(slotId);
            const subject = readRelation(slot?.subjects);
            const counts = attendanceBySlot.get(slotId) ?? { attended: 0, classesHeld: 0 };

            return {
              subject: subject?.name ?? 'Class Session',
              code: subject?.code ?? 'N/A',
              classesHeld: counts.classesHeld,
              attended: counts.attended,
              percentage: counts.classesHeld > 0 ? Math.round((counts.attended / counts.classesHeld) * 100) : 0,
            };
          });

          setSubjectAttendance(groupedBySlot);

          const sortedUpcoming = [...typedSlots]
            .sort((a, b) => a.start_time.localeCompare(b.start_time))
            .slice(0, 3)
            .map((slot) => ({
              subject: readRelation(slot.subjects)?.name ?? 'Scheduled Class',
              time: `${slot.day}, ${slot.start_time.substring(0, 5)} - ${slot.end_time.substring(0, 5)}`,
              room: 'L-101', // Realistic placeholder since room is not in DB yet
            }));

          setUpcomingClasses(sortedUpcoming);
        }
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  if (loading) return <StudentDashboardSkeleton />;

  if (error) {
    return (
      <DashboardLayout userType="student">
        <div className="flex h-screen items-center justify-center bg-gray-50">
          <div className="rounded-3xl bg-white p-8 shadow-xl ring-1 ring-gray-100">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <Bell className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="mt-4 text-center text-lg font-semibold text-gray-900">Dashboard Error</h3>
            <p className="mt-2 text-center text-sm text-gray-500">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-6 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="student">
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.05),_transparent_40%),#f9fafb] py-8 animate-in-slide-up">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Hero Welcome Section */}
          <div className="relative overflow-hidden rounded-[32px] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-gray-100">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-50/50" />
            <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-indigo-50/30" />
            
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 ring-1 ring-blue-100">
                  <Award className="h-3.5 w-3.5" />
                  Live Academic Status
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 md:text-5xl">
                  Student <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Dashboard</span>
                </h1>
                <p className="max-w-xl text-lg text-gray-600">
                  Manage your academic journey with real-time attendance tracking and schedule updates.
                </p>
              </div>
              <Link
                href="/student/attendance"
                className="group flex items-center gap-3 rounded-2xl bg-blue-600 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98]"
              >
                Mark Attendance
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-gray-100 pt-8 sm:grid-cols-4 lg:grid-cols-5">
              {[
                { label: 'Enrollment ID', value: studentInfo?.studentId, icon: User },
                { label: 'Programme', value: studentInfo?.programme, icon: Award },
                { label: 'Semester', value: studentInfo?.semester, icon: BookOpen },
                { label: 'Section', value: studentInfo?.section, icon: Calendar },
                { label: 'Enrolled', value: studentInfo?.enrollmentDate, icon: Bell },
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <item.icon className="h-3 w-3" />
                    {item.label}
                  </div>
                  <div className="text-sm font-bold text-gray-900">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column: Stats & Performance */}
            <div className="space-y-8 lg:col-span-1">
              {/* Attendance Card */}
              <div className="group rounded-[32px] bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-xl transition-all hover:shadow-blue-200/50">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold opacity-90">Overall Attendance</h3>
                  <div className="rounded-xl bg-white/20 p-2 backdrop-blur-md">
                    <PieChart className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-6xl font-black">{overallAttendance}</span>
                  <span className="text-lg font-medium opacity-70">average</span>
                </div>
                <div className="mt-8 space-y-4">
                  <div className="h-3 w-full rounded-full bg-white/20 overflow-hidden">
                    <div 
                      className="h-full bg-white transition-all duration-1000 ease-out" 
                      style={{ width: overallAttendance }} 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {attendanceStats.slice(0, 2).map((stat) => (
                      <div key={stat.name} className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                        <div className="text-xs font-medium opacity-70 uppercase tracking-wide">{stat.name}</div>
                        <div className="mt-1 text-xl font-bold">{stat.value}</div>
                        {stat.change && (
                          <div className={`mt-1 text-[10px] font-bold ${stat.change.startsWith('-') ? 'text-red-300' : 'text-emerald-300'}`}>
                            {stat.change.startsWith('-') ? '' : '+'}{stat.change} vs last
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance Insights */}
              <div className="rounded-[32px] bg-white p-8 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Top Performance</h3>
                  <Link href="/student/records" className="text-xs font-bold text-blue-600 uppercase tracking-wide hover:underline">
                    Detailed Report
                  </Link>
                </div>
                <div className="space-y-6">
                  {subjectAttendance.slice(0, 3).map((subject) => (
                    <div key={subject.code} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-700">{subject.subject}</span>
                        <span className={`text-sm font-black ${subject.percentage >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {subject.percentage}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${subject.percentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                          style={{ width: `${subject.percentage}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                  {subjectAttendance.length === 0 && (
                    <div className="py-10 text-center">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 mb-3">
                        <BookOpen className="h-6 w-6 text-gray-300" />
                      </div>
                      <p className="text-sm text-gray-400 font-medium">No performance data yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Actions & Schedule */}
            <div className="space-y-8 lg:col-span-2">
              {/* Quick Actions Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { label: 'Mark Attendance', desc: 'Scan teacher QR code', href: '/student/attendance', icon: Award, color: 'blue' },
                  { label: 'Class Schedule', desc: 'View full timetable', href: '/student/schedule', icon: Calendar, color: 'indigo' },
                  { label: 'Academic Grades', desc: 'Check your results', href: '/student/grades', icon: Award, color: 'violet' },
                  { label: 'Study Resources', desc: 'Access class files', href: '/student/study-materials', icon: BookOpen, color: 'sky' },
                ].map((action, i) => (
                  <Link 
                    key={i} 
                    href={action.href}
                    className="group relative overflow-hidden rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-xl hover:ring-blue-100"
                  >
                    <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-${action.color}-50 transition-transform group-hover:scale-150`} />
                    <div className="relative flex items-center gap-4">
                      <div className={`rounded-2xl bg-${action.color}-50 p-3 text-${action.color}-600`}>
                        <action.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-gray-900 group-hover:text-blue-600">{action.label}</h4>
                        <p className="text-sm text-gray-500 font-medium">{action.desc}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Upcoming Classes */}
              <div className="rounded-[32px] bg-white p-8 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-gray-900">Today&apos;s Schedule</h3>
                  <Link href="/student/schedule" className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:gap-2 transition-all">
                    Full Timetable <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
                
                <div className="space-y-4">
                  {upcomingClasses.length > 0 ? (
                    upcomingClasses.map((item, idx) => (
                      <div 
                        key={idx}
                        className="group flex items-center justify-between rounded-2xl bg-gray-50 p-6 transition-all hover:bg-blue-50/50 hover:ring-1 hover:ring-blue-100"
                      >
                        <div className="flex items-center gap-6">
                          <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-4 py-2 shadow-sm ring-1 ring-gray-200">
                            <span className="text-xs font-bold text-gray-400 uppercase">Class</span>
                            <span className="text-xl font-black text-gray-900">{idx + 1}</span>
                          </div>
                          <div>
                            <h4 className="text-lg font-bold text-gray-900 group-hover:text-blue-700">{item.subject}</h4>
                            <div className="mt-1 flex items-center gap-4 text-sm font-medium text-gray-500">
                              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {item.time}</span>
                              <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> Room {item.room}</span>
                            </div>
                          </div>
                        </div>
                        <div className="rounded-full bg-white p-2 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                          <ArrowRight className="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                        <Calendar className="h-8 w-8 text-gray-200" />
                      </div>
                      <p className="text-gray-400 font-bold">No classes scheduled for today</p>
                      <button className="mt-4 text-sm font-bold text-blue-600 hover:underline">Refresh Schedule</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Subject-wise Table Card */}
          <div className="mt-8 rounded-[32px] bg-white shadow-sm ring-1 ring-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Course Attendance</h3>
                <p className="text-sm text-gray-500 font-medium">Breakdown of your participation across all subjects.</p>
              </div>
              <Link href="/student/records" className="rounded-xl bg-gray-50 px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors">
                View All Records
              </Link>
            </div>
            <div className="overflow-x-auto">
              {subjectAttendance.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Subject</th>
                      <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Code</th>
                      <th className="px-8 py-5 text-center text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {subjectAttendance.map((subject) => (
                      <tr key={subject.code} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="text-base font-bold text-gray-900">{subject.subject}</div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-500">{subject.code}</span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex justify-center">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                              subject.percentage >= 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                            }`}>
                              <div className={`h-1.5 w-1.5 rounded-full ${subject.percentage >= 75 ? 'bg-emerald-600' : 'bg-amber-600'}`} />
                              {subject.percentage >= 75 ? 'On Track' : 'Warning'}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="text-lg font-black text-gray-900">{subject.percentage}%</div>
                          <div className="text-xs font-medium text-gray-400">{subject.attended}/{subject.classesHeld} classes</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-20 text-center">
                  <div className="mx-auto h-20 w-20 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                    <PieChart className="h-10 w-10 text-gray-200" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">No Data Yet</h4>
                  <p className="text-sm text-gray-400 mt-1">Your attendance records will appear here after your first class.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
