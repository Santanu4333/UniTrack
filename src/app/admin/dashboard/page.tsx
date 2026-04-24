'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Users, UserCheck, BarChart2, Calendar, Shield, Settings, Activity, Bell } from 'lucide-react';

interface Summary {
  totalStudents: number;
  activeTeachers: number;
  avgAttendance: number;
  classesToday: number;
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/admin/reports', { credentials: 'include' });
        const result = await response.json();

        if (!response.ok) throw new Error(result.error || 'Failed to load admin dashboard.');

        setSummary(result.summary ?? null);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Failed to load admin dashboard.');
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  return (
    <DashboardLayout userType="admin">
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.03),_transparent_40%),#f9fafb] py-8 animate-in-slide-up">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header Section */}
          <div className="relative mb-10 overflow-hidden rounded-[40px] bg-white p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] ring-1 ring-gray-100">
            <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-indigo-50/50" />
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600 ring-1 ring-indigo-100">
                  <Activity className="h-3.5 w-3.5" />
                  System Health: Nominal
                </div>
                <h1 className="text-4xl font-black tracking-tight text-gray-900 md:text-5xl">
                  Admin <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">Nexus</span>
                </h1>
                <p className="max-w-2xl text-lg text-gray-600">
                  Centralized command center for the University Attendance System. Monitor real-time operations and manage enterprise resources.
                </p>
              </div>
              <div className="flex shrink-0 gap-4">
                <button className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-all hover:bg-gray-50 active:scale-95">
                  <Settings className="h-6 w-6 text-gray-500" />
                </button>
                <button className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-all hover:bg-gray-50 active:scale-95 relative">
                  <Bell className="h-6 w-6 text-gray-500" />
                  <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                </button>
              </div>
            </div>
          </div>

          {message && (
            <div className="mb-8 flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-700 ring-1 ring-red-100 animate-in fade-in slide-in-from-top-4">
              <Shield className="h-5 w-5" />
              <p className="text-sm font-bold">{message}</p>
            </div>
          )}

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Total Students', value: summary?.totalStudents, icon: Users, color: 'indigo', gradient: 'from-indigo-500 to-indigo-600' },
              { label: 'Active Teachers', value: summary?.activeTeachers, icon: UserCheck, color: 'emerald', gradient: 'from-emerald-500 to-emerald-600' },
              { label: 'Avg. Attendance', value: `${summary?.avgAttendance ?? 0}%`, icon: BarChart2, color: 'blue', gradient: 'from-blue-500 to-blue-600' },
              { label: 'Classes Today', value: summary?.classesToday, icon: Calendar, color: 'amber', gradient: 'from-amber-500 to-amber-600' },
            ].map((stat, i) => (
              <div key={i} className="group rounded-[32px] bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-all hover:shadow-xl hover:ring-indigo-100">
                <div className="flex items-center gap-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg shadow-${stat.color}-100`}>
                    <stat.icon className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                    {loading ? (
                      <div className="h-8 w-16 rounded-lg bg-gray-100 animate-pulse shimmer-wrapper mt-1" />
                    ) : (
                      <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
