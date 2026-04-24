'use client';

import Link from 'next/link';
import { Shield, Menu, X, LogOut, LayoutDashboard, UserPlus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, signOut, loading } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getDashboardHref = () => {
    if (!user) return '/login';
    return `/${user.role}/dashboard`;
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg group-hover:rotate-6 transition-transform">
              <Shield className="h-6 w-6" />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tight">Uni<span className="text-blue-600">Track</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-bold text-gray-600 hover:text-blue-600 transition-colors">Home</Link>
            <Link href="/contact" className="text-sm font-bold text-gray-600 hover:text-blue-600 transition-colors">Support</Link>
            <div className="h-6 w-[1px] bg-gray-200 mx-2" />
            
            {loading ? (
              <div className="h-10 w-32 bg-gray-100 animate-pulse rounded-xl" />
            ) : user ? (
              <div className="flex items-center gap-4">
                <Link 
                  href={getDashboardHref()} 
                  className="inline-flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button 
                  onClick={signOut}
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-bold shadow-xl shadow-gray-200 hover:bg-red-600 hover:-translate-y-0.5 active:translate-y-0 transition-all gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link 
                  href="/register" 
                  className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-blue-600 transition-colors"
                >
                  <UserPlus className="h-4 w-4" />
                  Student Registration
                </Link>
                <Link 
                  href="/login" 
                  className="inline-flex items-center justify-center px-8 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-bold shadow-xl shadow-gray-200 hover:bg-blue-600 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <button 
            className="md:hidden p-2 text-gray-600"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-100 p-4 space-y-4 shadow-xl animate-in-slide-up">
          <Link href="/" className="block px-4 py-2 text-sm font-bold text-gray-600" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
          <Link href="/contact" className="block px-4 py-2 text-sm font-bold text-gray-600" onClick={() => setIsMobileMenuOpen(false)}>Support</Link>
          
          {user ? (
            <>
              <Link href={getDashboardHref()} className="block px-4 py-2 text-sm font-bold text-gray-600" onClick={() => setIsMobileMenuOpen(false)}>Dashboard</Link>
              <button onClick={signOut} className="w-full px-4 py-3 text-center rounded-xl bg-red-600 text-white font-bold">Logout</button>
            </>
          ) : (
            <>
              <Link href="/register" className="block px-4 py-2 text-sm font-bold text-gray-600" onClick={() => setIsMobileMenuOpen(false)}>Student Registration</Link>
              <Link href="/login" className="block px-4 py-3 text-center rounded-xl bg-gray-900 text-white font-bold" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
