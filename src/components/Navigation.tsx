'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Navigation() {
  const { user, role, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    // Redirect to home since login page is removed
    window.location.href = '/';
  };

  // Role-based navigation labels (using British English spelling as per user preference)
  const navLabels = {
    admin: {
      dashboard: "Admin Dashboard",
      users: "Manage Users",
      academics: "Academic Structure",
      reports: "System Reports"
    },
    teacher: {
      dashboard: "Teacher Dashboard",
      qr: "QR Generator",
      reports: "Attendance Reports",
      schedule: "My Schedule"
    },
    student: {
      dashboard: "Student Dashboard",
      attendance: "My Attendance",
      schedule: "Class Schedule",
      grades: "My Grades"
    }
  };

  return (
    <nav className="bg-gray-800 text-white p-4 sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-xl font-bold flex items-center">
          <span className="bg-blue-500 rounded-md px-2 py-1 mr-2">UAMS</span>
          <span className="hidden sm:inline">University Attendance Management System</span>
        </Link>
        
        <div className="flex space-x-4 items-center">
          {user ? (
            <>
              {role === 'admin' && (
                <>
                  <Link href="/admin/dashboard" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    {navLabels.admin.dashboard}
                  </Link>
                  <Link href="/admin/manage-users" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    {navLabels.admin.users}
                  </Link>
                  <Link href="/admin/manage-academics" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    {navLabels.admin.academics}
                  </Link>
                  <div className="relative md:hidden group">
                    <button className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 flex items-center">
                      <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                      Admin
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                      <Link href="/admin/dashboard" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.admin.dashboard}
                      </Link>
                      <Link href="/admin/manage-users" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.admin.users}
                      </Link>
                      <Link href="/admin/manage-academics" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.admin.academics}
                      </Link>
                    </div>
                  </div>
                </>
              )}
              
              {role === 'teacher' && (
                <>
                  <Link href="/teacher/dashboard" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    {navLabels.teacher.dashboard}
                  </Link>
                  <Link href="/teacher/qr-generator" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    {navLabels.teacher.qr}
                  </Link>
                  <Link href="/teacher/reports" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {navLabels.teacher.reports}
                  </Link>
                  <div className="relative md:hidden group">
                    <button className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 flex items-center">
                      <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                      Teacher
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                      <Link href="/teacher/dashboard" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.teacher.dashboard}
                      </Link>
                      <Link href="/teacher/qr-generator" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.teacher.qr}
                      </Link>
                      <Link href="/teacher/reports" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.teacher.reports}
                      </Link>
                    </div>
                  </div>
                </>
              )}
              
              {role === 'student' && (
                <>
                  <Link href="/student/dashboard" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    {navLabels.student.dashboard}
                  </Link>
                  <Link href="/student/attendance" className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 hidden md:inline-flex items-center">
                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    {navLabels.student.attendance}
                  </Link>
                  <div className="relative md:hidden group">
                    <button className="hover:text-gray-300 px-3 py-2 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 flex items-center">
                      <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                      Student
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                      <Link href="/student/dashboard" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.student.dashboard}
                      </Link>
                      <Link href="/student/attendance" className="block px-4 py-2 text-sm hover:bg-gray-600">
                        {navLabels.student.attendance}
                      </Link>
                    </div>
                  </div>
                </>
              )}
              
              <button 
                onClick={handleSignOut}
                className="bg-red-500 hover:bg-red-600 px-3 py-2 rounded-md text-sm font-medium flex items-center"
              >
                <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <div className="text-gray-400 px-3 py-2 rounded-md text-sm font-medium">
                Authentication Disabled
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
