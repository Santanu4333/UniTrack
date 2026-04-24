'use client';

import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { fetchAttendanceRecords, getAttendanceStats, subscribeToAttendanceUpdates, exportAttendanceData, AttendanceRecord } from '@/services/attendanceService';
import { supabase } from '@/lib/supabaseClient';
import { Users, CheckCircle, Clock, BarChart3, FileSpreadsheet, QrCode, Calendar, TrendingUp, Bell, ChevronRight, Download } from 'lucide-react';

interface AttendanceStats {
  total: number;
  present: number;
  late: number;
  absent: number;
  attendanceRate: number;
}

export default function TeacherDashboard() {
  const [stats, setStats] = useState([
    { name: 'Total Students', value: '0', change: '', icon: Users, color: 'blue', gradient: 'from-blue-500 to-blue-600' },
    { name: 'Present Today', value: '0', change: '', icon: CheckCircle, color: 'emerald', gradient: 'from-emerald-500 to-emerald-600' },
    { name: 'Late Arrivals', value: '0', change: '', icon: Clock, color: 'amber', gradient: 'from-amber-500 to-amber-600' },
    { name: 'Attendance Rate', value: '0%', change: '', icon: BarChart3, color: 'indigo', gradient: 'from-indigo-500 to-indigo-600' },
  ]);
  
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [message, setMessage] = useState('');
  const lastRecordsCount = useRef(0);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const sessionResult = await supabase.auth.getSession();
        const session = sessionResult.data?.session;
        if (!session?.user) return;
        
        const teacherId = session.user.id;
        const records = await fetchAttendanceRecords(teacherId);
        setAttendanceRecords(records);
        lastRecordsCount.current = records.length;
        
        const statsData = await getAttendanceStats(teacherId);
        updateStats(statsData);
      } catch (error) {
        console.error('[TeacherDashboard] Load error:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();

    const setupSubscription = async () => {
      const sessionResult = await supabase.auth.getSession();
      const session = sessionResult.data?.session;
      if (!session?.user) return;
      const teacherId = session.user.id;

      const subscription = subscribeToAttendanceUpdates(teacherId, (newRecords) => {
        setAttendanceRecords(prev => {
          if (newRecords.length > prev.length) {
            const latestRecord = newRecords[0];
            showPremiumNotification(latestRecord);
          }
          return newRecords;
        });
        
        getAttendanceStats(teacherId).then(updateStats);
      });

      return () => {
        if (subscription) subscription.unsubscribe();
      };
    };

    const subscriptionPromise = setupSubscription();
    return () => {
      subscriptionPromise.then(unsubscribe => unsubscribe?.());
    };
  }, []);

  const updateStats = (statsData: AttendanceStats) => {
    setStats([
      { name: 'Total Students', value: statsData.total.toString(), change: '', icon: Users, color: 'blue', gradient: 'from-blue-500 to-blue-600' },
      { name: 'Present Today', value: statsData.present.toString(), change: '', icon: CheckCircle, color: 'emerald', gradient: 'from-emerald-500 to-emerald-600' },
      { name: 'Late Arrivals', value: statsData.late.toString(), change: '', icon: Clock, color: 'amber', gradient: 'from-amber-500 to-amber-600' },
      { name: 'Attendance Rate', value: `${statsData.attendanceRate}%`, change: '', icon: BarChart3, color: 'indigo', gradient: 'from-indigo-500 to-indigo-600' },
    ]);
  };

  const showPremiumNotification = (record: AttendanceRecord) => {
    if (typeof window === 'undefined') return;
    
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-8 right-8 z-[100] animate-in slide-in-from-right-full duration-500';
    notification.innerHTML = `
      <div class="flex items-center gap-4 rounded-2xl bg-white/90 p-4 shadow-2xl backdrop-blur-xl ring-1 ring-blue-100 min-w-[320px]">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div class="flex-1 overflow-hidden">
          <p class="text-sm font-bold text-gray-900">New Attendance Marked!</p>
          <p class="truncate text-xs text-gray-600">${record.student_name} is ${record.status}</p>
        </div>
        <button class="text-gray-400 hover:text-gray-600 transition-colors" onclick="this.parentElement.parentElement.remove()">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.classList.add('animate-out', 'fade-out', 'slide-out-to-right-full');
      setTimeout(() => notification.remove(), 500);
    }, 5000);
  };

  const handleExport = async () => {
    try {
      setExportLoading(true);
      const sessionResult = await supabase.auth.getSession();
      const session = sessionResult.data?.session;
      if (!session?.user) {
        setMessage('You must be logged in to export data.');
        return;
      }
      const teacherId = session.user.id;
      const records = await fetchAttendanceRecords(teacherId);
      await exportAttendanceData(records, { format: 'xlsx' });
      setMessage('Attendance data exported successfully!');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Export failed. Please try again.');
    } finally {
      setExportLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  return (
    <DashboardLayout userType="teacher">
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.03),_transparent_40%),#f8fafc] py-8 animate-in-slide-up">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Top Banner / Welcome */}
          <div className="relative mb-10 overflow-hidden rounded-[32px] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-gray-100">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-50/50" />
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex-1 space-y-4 text-center md:text-left">
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600 ring-1 ring-blue-100">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Live Academic Tracking
                </div>
                <h1 className="text-4xl font-black tracking-tight text-gray-900 md:text-5xl">
                  Teacher <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Dashboard</span>
                </h1>
                <p className="max-w-2xl text-lg text-gray-600">
                  Manage your classes efficiently with real-time attendance insights and automated reporting tools.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <Link
                  href="/teacher/qr-generator"
                  className="group flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-lg font-bold text-white shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <QrCode className="h-5 w-5" />
                  Generate QR
                </Link>
              </div>
            </div>
          </div>

          {message && (
            <div className={`mb-8 flex items-center gap-3 rounded-2xl p-4 animate-in fade-in slide-in-from-top-4 ${
              message.toLowerCase().includes('failed') ? 'bg-red-50 text-red-700 ring-1 ring-red-100' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
            }`}>
              <Bell className="h-5 w-5" />
              <p className="text-sm font-bold">{message}</p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {stats.map((stat, i) => (
              <div key={i} className="group relative overflow-hidden rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-xl hover:ring-blue-100">
                <div className={`absolute -right-2 -top-2 h-20 w-20 rounded-full bg-${stat.color}-50 opacity-0 group-hover:opacity-100 transition-opacity`} />
                <div className="relative flex items-center gap-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg`}>
                    <stat.icon className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.name}</p>
                    <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Recent Activity Table */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-[32px] bg-white shadow-sm ring-1 ring-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900">Live Attendance</h2>
                    <p className="text-sm text-gray-500 font-medium">Real-time participation stream from your sessions.</p>
                  </div>
                  <button 
                    onClick={handleExport}
                    disabled={exportLoading || attendanceRecords.length === 0}
                    className="flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-all disabled:opacity-50"
                  >
                    {exportLoading ? <Clock className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    {exportLoading ? 'Exporting...' : 'Export Excel'}
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="p-8 space-y-4 shimmer-wrapper">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center justify-between py-4 border-b border-gray-50">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gray-100 animate-pulse" />
                            <div className="space-y-2">
                              <div className="h-4 w-32 bg-gray-100 rounded-full animate-pulse" />
                              <div className="h-3 w-20 bg-gray-50 rounded-full animate-pulse" />
                            </div>
                          </div>
                          <div className="h-4 w-24 bg-gray-100 rounded-full animate-pulse" />
                          <div className="h-6 w-16 bg-gray-50 rounded-full animate-pulse" />
                          <div className="h-4 w-12 bg-gray-100 rounded-full animate-pulse text-right" />
                        </div>
                      ))}
                    </div>
                  ) : attendanceRecords.length === 0 ? (
                    <div className="py-20 text-center">
                      <div className="mx-auto h-20 w-20 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                        <Users className="h-10 w-10 text-gray-200" />
                      </div>
                      <h4 className="text-lg font-bold text-gray-900">No Records Found</h4>
                      <p className="text-sm text-gray-400 mt-1">Attendance data will stream here live.</p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50/50">
                          <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Student</th>
                          <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Course</th>
                          <th className="px-8 py-5 text-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                          <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {attendanceRecords.slice(0, 10).map((record) => (
                          <tr key={record.id} className="group hover:bg-blue-50/30 transition-colors">
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm">
                                  {record.student_name.charAt(0)}
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-gray-900 group-hover:text-blue-700">{record.student_name}</div>
                                  <div className="text-xs text-gray-400">{record.student_id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <div className="text-sm font-bold text-gray-700">{record.subject_name}</div>
                              <div className="text-xs text-gray-400 font-medium">Sec {record.section_name}</div>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex justify-center">
                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                                  record.status === 'present' ? 'bg-emerald-50 text-emerald-600' : 
                                  record.status === 'late' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                                }`}>
                                  <div className={`h-1.5 w-1.5 rounded-full ${
                                    record.status === 'present' ? 'bg-emerald-600' : 
                                    record.status === 'late' ? 'bg-amber-600' : 'bg-red-600'
                                  }`} />
                                  {record.status.toUpperCase()}
                                </span>
                              </div>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <div className="text-sm font-bold text-gray-900">{record.time}</div>
                              <div className="text-xs text-gray-400">{record.date}</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                
                {attendanceRecords.length > 10 && (
                  <div className="p-4 bg-gray-50/50 border-t border-gray-100 text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Showing latest 10 of {attendanceRecords.length} entries
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions & Links */}
            <div className="space-y-6">
              {[
                { title: 'Class Schedule', desc: 'Manage your timetables', href: '/teacher/schedule', icon: Calendar, color: 'emerald' },
                { title: 'Academic Reports', desc: 'Analyze class performance', href: '/teacher/reports', icon: BarChart3, color: 'indigo' },
                { title: 'Lesson Planner', desc: 'Draft your sessions', href: '/teacher/lesson-planner', icon: FileSpreadsheet, color: 'violet' },
              ].map((action, i) => (
                <Link 
                  key={i} 
                  href={action.href}
                  className="group block rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-xl hover:ring-blue-100"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-${action.color}-50 text-${action.color}-600`}>
                        <action.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-gray-900 group-hover:text-blue-600">{action.title}</h4>
                        <p className="text-sm text-gray-500 font-medium">{action.desc}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-300 group-hover:translate-x-1 group-hover:text-blue-600 transition-all" />
                  </div>
                </Link>
              ))}
              
              {/* Info Card */}
              <div className="rounded-[32px] bg-gradient-to-br from-gray-900 to-blue-900 p-8 text-white">
                <h4 className="text-xl font-bold mb-2">Need Assistance?</h4>
                <p className="text-sm opacity-70 mb-6 font-medium">Access our comprehensive guide for teachers or contact support for system help.</p>
                <button className="w-full rounded-xl bg-white/10 py-3 text-sm font-bold backdrop-blur-md transition-colors hover:bg-white/20">
                  Help Documentation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
