'use client';

import Sidebar from '@/components/Sidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  userType: 'admin' | 'teacher' | 'student';
}

export default function DashboardLayout({ children, userType }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar userType={userType} />
      
      {/* Main content */}
      <div className="flex-1 md:ml-64">
        <div className="pt-16 md:pt-0">
          {children}
        </div>
      </div>
    </div>
  );
}
