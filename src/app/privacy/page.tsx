'use client';

import Link from 'next/link';
import { Shield, Lock, Eye, FileText, ChevronLeft } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.05),_transparent_40%),#f9fafb] py-12 px-4 sm:px-6 lg:px-8 animate-in-slide-up">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors mb-8">
          <ChevronLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="bg-white rounded-[40px] shadow-sm ring-1 ring-gray-100 p-8 md:p-12 overflow-hidden relative">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-50/50" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
                <Shield className="h-6 w-6" />
              </div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">Privacy <span className="text-blue-600">Policy</span></h1>
            </div>
            
            <p className="text-lg text-gray-600 mb-10 font-medium">
              Last updated: April 2026. Your privacy and data security are our top priorities.
            </p>

            <div className="space-y-10">
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                  <Eye className="h-5 w-5 text-blue-600" />
                  <h2>Data Collection</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  We collect information necessary for academic tracking, including your name, university ID, email, and course enrollment details. For attendance tracking, we record the time and date of QR code scans associated with your profile.
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                  <Lock className="h-5 w-5 text-blue-600" />
                  <h2>Data Security</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  All data is encrypted in transit and at rest using industry-standard protocols. Our integration with Supabase ensures that your authentication credentials and academic records are stored in a secure, compliant environment.
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <h2>Usage Tracking</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  The system tracks attendance performance to provide insights for both students and faculty. This data is used solely for academic purposes and internal university reporting. We do not sell or share your data with third-party advertisers.
                </p>
              </section>

              <div className="pt-10 border-t border-gray-50">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
                <p className="text-gray-600">
                  If you have any questions regarding this policy, please contact the University IT Department at 
                  <a href="mailto:privacy@university.edu" className="text-blue-600 font-bold ml-1 hover:underline">privacy@university.edu</a>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
