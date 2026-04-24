'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, ChevronRight, QrCode, UserCheck, BarChart3, Users, Zap, CheckCircle2, Layers, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#fcfdff] font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      
      {/* Premium Initial Loading Overlay */}
      <div className="page-loader fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center pointer-events-none">
        <div className="w-48 h-1 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div className="h-full bg-blue-600 page-loader-bar rounded-full"></div>
        </div>
        <div className="flex items-center gap-2 text-blue-600 font-bold tracking-widest uppercase text-xs">
          <QrCode className="h-4 w-4 animate-pulse" />
          Initializing
        </div>
      </div>

      <Navbar />

      {/* Hero Section: The Attendance Nexus */}
      <section className="relative pt-32 pb-24 md:pt-48 md:pb-40">
        {/* Dynamic Multi-layered Background Mesh */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-blue-300/30 to-indigo-400/30 blur-[120px] animate-float" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-gradient-to-br from-emerald-300/20 to-teal-400/20 blur-[120px] animate-float-delayed" />
          <div className="absolute top-[40%] left-[60%] w-[30vw] h-[30vw] rounded-full bg-gradient-to-tl from-violet-300/20 to-purple-400/20 blur-[100px] animate-pulse-glow" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <div className={`text-left space-y-10 transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-blue-200/50 text-blue-700 text-xs font-black uppercase tracking-[0.2em] shadow-sm backdrop-blur-md">
                  <div className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </div>
                  Live System Active
                </div>
              </div>
              
              <h1 className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter leading-[0.95]">
                Stop Calling Roll. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 animate-text-gradient">
                  Start Monitoring.
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 font-medium leading-relaxed max-w-xl">
                A premium, QR-powered ecosystem that automates classroom participation, eliminates proxies, and provides real-time academic insights.
              </p>

              <div className="flex flex-col sm:flex-row gap-5 pt-4">
                <Link 
                  href="/login" 
                  className="group relative inline-flex items-center justify-center px-10 py-5 rounded-[24px] bg-gray-900 text-white text-lg font-bold transition-all hover:scale-[1.02] active:scale-95 shadow-2xl shadow-gray-300/50 overflow-hidden"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                  <span>Enter Portal</span>
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  href="/register" 
                  className="inline-flex items-center justify-center px-10 py-5 rounded-[24px] glass-panel text-gray-900 text-lg font-bold hover:bg-gray-50/80 transition-all border border-gray-200 shadow-sm"
                >
                  Student Registration
                </Link>
              </div>
            </div>

            {/* Visual Feature: 3D Glass QR Scanner Mockup */}
            <div className={`relative hidden lg:block transition-all duration-1000 delay-300 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
               <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 blur-[80px] rounded-full scale-110 animate-pulse-glow" />
               <div className="relative glass-panel rounded-[48px] p-8 shadow-2xl shadow-blue-900/10 border border-white transform transition-transform duration-700 hover:rotate-y-12 hover:-rotate-x-12 perspective-1000">
                  <div className="absolute inset-0 rounded-[48px] bg-gradient-to-br from-white/60 to-white/10 opacity-50 pointer-events-none" />
                  
                  <div className="relative z-10 flex items-center justify-between mb-8">
                     <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-[20px] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/30">
                           <QrCode className="h-7 w-7" />
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1 flex items-center gap-1">
                             <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span> Scanning Live
                           </p>
                           <p className="text-lg font-black text-gray-900 uppercase tracking-tight">CS-101 Data Structures</p>
                        </div>
                     </div>
                  </div>
                  
                  <div className="relative aspect-square bg-white rounded-[32px] p-8 shadow-[inset_0_-4px_10px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center justify-center mb-8 overflow-hidden group">
                     {/* Scanning line animation */}
                     <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent w-full animate-[slideUp_2s_ease-in-out_infinite_alternate]" />
                     <QrCode className="h-full w-full text-slate-800 transition-transform duration-500 group-hover:scale-105" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="glass-panel p-5 rounded-[24px] border border-white/80 transition-transform hover:-translate-y-1">
                        <p className="text-3xl font-black text-gray-900 tracking-tighter mb-1">42/50</p>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Students Present</p>
                     </div>
                     <div className="glass-panel p-5 rounded-[24px] border border-white/80 transition-transform hover:-translate-y-1">
                        <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tighter mb-1">84%</p>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Attendance Rate</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid: Role-Specific Capabilities */}
      <section className="py-32 bg-white relative">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-4xl md:text-6xl font-black text-gray-900 tracking-tighter">
              Tailored for Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Academic Role</span>
            </h2>
            <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">A unified platform offering specialized tools and analytics for three distinct user journeys.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Administrators - Takes up 8 cols */}
            <div className="md:col-span-8 bento-card p-10 group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="h-16 w-16 rounded-3xl bg-blue-100 flex items-center justify-center text-blue-600 mb-8 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <Shield className="h-8 w-8" />
                </div>
                <h3 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Administrators</h3>
                <p className="text-lg text-gray-500 font-medium leading-relaxed max-w-xl">
                  Manage global academic sessions, verify teacher accounts, and audit attendance system-wide with comprehensive compliance tools and exportable reports.
                </p>
              </div>
            </div>

            {/* Students - Takes up 4 cols */}
            <div className="md:col-span-4 bento-card p-10 group bg-gray-900 text-white border-transparent">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="h-16 w-16 rounded-3xl bg-white/10 flex items-center justify-center text-white mb-8 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                  <Users className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-black mb-4 tracking-tight">Students</h3>
                <p className="text-gray-400 font-medium leading-relaxed">
                  Mark your attendance in seconds using any mobile device and track your academic progress flawlessly.
                </p>
              </div>
            </div>

            {/* Professors - Takes up full 12 cols but split internally */}
            <div className="md:col-span-12 bento-card p-0 group overflow-hidden">
               <div className="grid md:grid-cols-2">
                 <div className="p-10 lg:p-16 relative z-10 flex flex-col justify-center">
                    <div className="h-16 w-16 rounded-3xl bg-indigo-100 flex items-center justify-center text-indigo-600 mb-8 transition-transform duration-500 group-hover:scale-110">
                      <UserCheck className="h-8 w-8" />
                    </div>
                    <h3 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Professors & Faculty</h3>
                    <p className="text-lg text-gray-500 font-medium leading-relaxed max-w-lg mb-8">
                      Generate dynamic QR codes for every class, monitor participation live on your dashboard, and forget about manual roll calls forever.
                    </p>
                    <div className="flex gap-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <Clock className="h-3 w-3" /> Real-time
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-xs font-bold text-gray-600 uppercase tracking-wider">
                        <Layers className="h-3 w-3" /> Batch Export
                      </span>
                    </div>
                 </div>
                 <div className="relative bg-indigo-50 min-h-[300px] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-50" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-400/20 rounded-full blur-[60px]" />
                    <div className="relative glass-panel rounded-3xl p-6 transform transition-transform duration-700 group-hover:scale-105 group-hover:-rotate-2 border border-white shadow-2xl">
                       <div className="flex items-center justify-between mb-6">
                         <div className="flex gap-2">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">JD</div>
                            <div>
                               <div className="text-sm font-bold text-gray-900">Prof. Doe</div>
                               <div className="text-[10px] text-gray-500 uppercase tracking-wider">Live Session</div>
                            </div>
                         </div>
                         <div className="h-6 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                         </div>
                       </div>
                       <div className="space-y-3">
                         {[1,2,3].map(i => (
                           <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/60 border border-white/40">
                             <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                             <div className="flex-1">
                               <div className="h-2.5 w-24 bg-gray-300 rounded-full mb-1.5"></div>
                               <div className="h-1.5 w-16 bg-gray-200 rounded-full"></div>
                             </div>
                             <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Present</div>
                           </div>
                         ))}
                       </div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Attendance Matters Section (Dark Mode) */}
      <section className="py-32 bg-[#090e17] text-white overflow-hidden relative">
        <div className="absolute right-[-20%] top-[-10%] h-[80vw] w-[80vw] rounded-full bg-blue-600/10 blur-[140px] animate-pulse-glow" />
        <div className="absolute left-[-10%] bottom-[-10%] h-[60vw] w-[60vw] rounded-full bg-emerald-600/5 blur-[120px]" />
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
             <div className={`space-y-12 transition-all duration-1000 ${mounted ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel-dark text-blue-400 text-xs font-black uppercase tracking-[0.2em] shadow-sm">
                  <Shield className="h-4 w-4" /> Uncompromised Security
                </div>
                
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.95]">
                  Precision Attendance. <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Zero Proxies.</span>
                </h2>
                <p className="text-xl text-gray-400 font-medium leading-relaxed">
                  We&apos;ve engineered a system that doesn&apos;t just track names—it verifies physical presence and academic commitment instantly.
                </p>
                <div className="space-y-6">
                  {[
                    'Dynamic QR generation with 60-second expiration',
                    'Context-aware device validation',
                    'Instant attendance sync with Professor portals',
                    'Detailed CSV and PDF reporting for Admin audits'
                  ].map((feat, i) => (
                    <div key={i} className="flex items-center gap-4 group cursor-default">
                      <div className="h-8 w-8 rounded-full bg-blue-900/40 flex items-center justify-center border border-blue-500/30 group-hover:bg-blue-600/30 group-hover:scale-110 transition-all">
                        <CheckCircle2 className="h-4 w-4 text-blue-400 group-hover:text-blue-300" />
                      </div>
                      <span className="text-lg font-bold text-gray-300 group-hover:text-white transition-colors">{feat}</span>
                    </div>
                  ))}
                </div>
             </div>
             
             {/* Data Visualization Mockup */}
             <div className={`glass-panel-dark rounded-[48px] p-10 lg:p-12 transition-all duration-1000 delay-200 ${mounted ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}>
                <div className="flex items-center justify-between mb-12">
                  <h3 className="text-2xl font-black tracking-tight text-white">System Analytics</h3>
                  <div className="flex gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <div className="h-3 w-3 rounded-full bg-amber-500" />
                    <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  </div>
                </div>
                <div className="space-y-8">
                  {[
                    { width: 'w-[85%]', delay: 'delay-100', color: 'from-blue-500 to-indigo-500' },
                    { width: 'w-[65%]', delay: 'delay-300', color: 'from-emerald-500 to-teal-500' },
                    { width: 'w-[92%]', delay: 'delay-500', color: 'from-violet-500 to-purple-500' }
                  ].map((bar, i) => (
                    <div key={i} className="space-y-4">
                      <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                        <span>Metric {i + 1}</span>
                        <span>{bar.width.replace('w-[', '').replace('%]', '')}%</span>
                      </div>
                      <div className="h-4 w-full bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full ${bar.width} bg-gradient-to-r ${bar.color} rounded-full transform origin-left ${mounted ? 'scale-x-100' : 'scale-x-0'} transition-transform duration-1000 ${bar.delay}`} />
                      </div>
                    </div>
                  ))}
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Massive CTA */}
      <section className="py-40 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-50/50" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-blue-300/30 to-violet-300/30 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-12">
          <h2 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tighter leading-[0.95]">
            Ready to Upgrade Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Classroom Experience?</span>
          </h2>
          <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">
            Experience the most reliable university attendance ecosystem ever built. Designed for the modern campus.
          </p>
          <div className="pt-8">
            <Link 
              href="/login" 
              className="group relative inline-flex items-center justify-center px-12 py-6 rounded-full bg-gray-900 text-white text-xl font-bold shadow-2xl shadow-blue-900/20 transition-all hover:scale-[1.05] hover:shadow-blue-500/40 active:scale-95"
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative z-10 flex items-center">
                Access Dashboard
                <ChevronRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
