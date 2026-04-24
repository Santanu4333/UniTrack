'use client';

import Link from 'next/link';
import { Shield, Mail, Globe, Twitter, Github, Linkedin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Footer() {
  const { user } = useAuth();

  const getLink = (href: string) => {
    if (!user) return href;
    if (href === '/login' || href === '/register') {
      return `/${user.role}/dashboard`;
    }
    return href;
  };

  return (
    <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1 space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
                <Shield className="h-6 w-6" />
              </div>
              <span className="text-xl font-black text-gray-900 tracking-tight">Uni<span className="text-blue-600">Track</span></span>
            </div>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">
              Empowering universities with secure, real-time attendance solutions and academic insights.
            </p>
            <div className="flex items-center gap-4">
              <Link href="#" className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="#" className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all">
                <Github className="h-4 w-4" />
              </Link>
              <Link href="#" className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 hover:text-blue-700 hover:bg-blue-50 transition-all">
                <Linkedin className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Platform</h3>
            <ul className="space-y-4">
              <li><Link href={getLink('/login')} className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Admin Dashboard</Link></li>
              <li><Link href={getLink('/login')} className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Teacher Tools</Link></li>
              <li><Link href={getLink('/login')} className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Student Portal</Link></li>
              <li><Link href={getLink('/register')} className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Self Registration</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Support</h3>
            <ul className="space-y-4">
              <li><Link href="/contact" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Contact Us</Link></li>
              <li><Link href="/contact" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Technical Support</Link></li>
              <li><Link href="#" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Help Center</Link></li>
              <li><Link href="#" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">System Status</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Legal</h3>
            <ul className="space-y-4">
              <li><Link href="/privacy" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Terms of Service</Link></li>
              <li><Link href="/terms" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Cookie Policy</Link></li>
              <li><Link href="/privacy" className="text-sm text-gray-500 font-medium hover:text-blue-600 transition-colors">Data Security</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-400 font-medium">
            © 2026 University Attendance System. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
              <Globe className="h-3.5 w-3.5" />
              English (US)
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
              <Mail className="h-3.5 w-3.5" />
              support@university.edu
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
