'use client';

import Link from 'next/link';
import { Scale, FileCheck, AlertCircle, HelpCircle, ChevronLeft } from 'lucide-react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.05),_transparent_40%),#f9fafb] py-12 px-4 sm:px-6 lg:px-8 animate-in-slide-up">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors mb-8">
          <ChevronLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="bg-white rounded-[40px] shadow-sm ring-1 ring-gray-100 p-8 md:p-12 overflow-hidden relative">
          <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-indigo-50/50" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                <Scale className="h-6 w-6" />
              </div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">Terms of <span className="text-indigo-600">Service</span></h1>
            </div>
            
            <p className="text-lg text-gray-600 mb-10 font-medium">
              By using the University Attendance System, you agree to the following terms and conditions.
            </p>

            <div className="space-y-10">
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                  <FileCheck className="h-5 w-5 text-indigo-600" />
                  <h2>Acceptable Use</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Users are responsible for maintaining the confidentiality of their login credentials. Any attempt to forge attendance, manipulate QR codes, or bypass system security is a violation of university policy and may lead to disciplinary action.
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                  <AlertCircle className="h-5 w-5 text-indigo-600" />
                  <h2>Attendance Accuracy</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  The system is designed to provide accurate real-time tracking. However, the University is not liable for technical failures or network issues that may prevent attendance from being recorded. It is the student&apos;s responsibility to ensure their scan was successful.
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                  <HelpCircle className="h-5 w-5 text-indigo-600" />
                  <h2>Modifications</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  We reserve the right to modify these terms at any time. Significant changes will be announced via the dashboard notification system. Continued use of the platform after changes constitutes acceptance of the new terms.
                </p>
              </section>

              <div className="pt-10 border-t border-gray-50">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Questions?</h3>
                <p className="text-gray-600">
                  Please review our <Link href="/privacy" className="text-indigo-600 font-bold hover:underline">Privacy Policy</Link> for details on data handling, or contact support for system-related inquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
