'use client';

import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  BookOpen, 
  FileText, 
  BarChart3, 
  Settings, 
  UserCircle, 
  QrCode, 
  Calendar, 
  PenTool, 
  GraduationCap,
  LogOut,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  userType: 'admin' | 'teacher' | 'student';
}

export default function Sidebar({ userType }: SidebarProps) {
  const { user, signOut, loading } = useAuth();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const navItems = {
    admin: [
      { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
      { name: 'Manage Users', href: '/admin/manage-users', icon: Users },
      { name: 'Pending Users', href: '/admin/pending-users', icon: Clock },
      { name: 'Academic Structure', href: '/admin/manage-academics', icon: BookOpen },
      { name: 'Attendance Records', href: '/admin/attendance', icon: FileText },
      { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
      { name: 'System Metrics', href: '/admin/system-metrics', icon: BarChart3 },
    ],
    teacher: [
      { name: 'Dashboard', href: '/teacher/dashboard', icon: LayoutDashboard },
      { name: 'QR Generator', href: '/teacher/qr-generator', icon: QrCode },
      { name: 'Attendance Reports', href: '/teacher/reports', icon: FileText },
      { name: 'Class Schedule', href: '/teacher/schedule', icon: Calendar },
      { name: 'Lesson Planner', href: '/teacher/lesson-planner', icon: PenTool },
      { name: 'Grade Book', href: '/teacher/grades', icon: GraduationCap },
    ],
    student: [
      { name: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
      { name: 'Mark Attendance', href: '/student/attendance', icon: QrCode },
      { name: 'My Schedule', href: '/student/schedule', icon: Calendar },
      { name: 'Attendance Records', href: '/student/records', icon: FileText },
      { name: 'Study Materials', href: '/student/materials', icon: BookOpen },
      { name: 'Assignments', href: '/student/assignments', icon: PenTool },
    ],
  };

  const commonItems = [
    { name: 'Profile', href: `/${userType}/profile`, icon: UserCircle },
    { name: 'Settings', href: `/${userType}/settings`, icon: Settings },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-white shadow-xl text-gray-900 ring-1 ring-gray-100 transition-all active:scale-95"
      >
        {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) md:translate-x-0`}>
        <div className="flex flex-col h-full">
          
          {/* Logo Section */}
          <div className="p-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-100 group-hover:rotate-6 transition-transform">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="text-xl font-black text-gray-900 tracking-tight">Uni<span className="text-blue-600">Track</span></span>
            </Link>
          </div>

          {/* User Info Card */}
          <div className="px-6 mb-8">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-gray-900 truncate">{user?.name || 'User Account'}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">{userType}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-4 overflow-y-auto space-y-8 custom-scrollbar">
            
            {/* Main Nav */}
            <div>
              <p className="px-4 mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Main Menu</p>
              <div className="space-y-1">
                {navItems[userType].map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                        active 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${active ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} />
                        <span className="text-sm font-bold">{item.name}</span>
                      </div>
                      {active && <ChevronRight className="h-4 w-4 opacity-50" />}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Account Nav */}
            <div>
              <p className="px-4 mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Account</p>
              <div className="space-y-1">
                {commonItems.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                        active 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${active ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} />
                      <span className="text-sm font-bold">{item.name}</span>
                    </Link>
                  );
                })}

                {/* Logout Button */}
                <button
                  onClick={() => signOut()}
                  disabled={loading}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 group disabled:opacity-50"
                >
                  <LogOut className={`h-5 w-5 ${loading ? 'animate-spin' : 'group-hover:translate-x-1 transition-transform'}`} />
                  <span className="text-sm font-bold">{loading ? 'Logging out...' : 'Logout'}</span>
                </button>
              </div>
            </div>
          </nav>

          {/* Footer Info */}
          <div className="p-8 border-t border-gray-50">
            <div className="p-4 rounded-2xl bg-indigo-50/50">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest text-center">v1.0 Production</p>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 z-30 bg-gray-900/20 backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
}
