'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Send, ChevronLeft, CheckCircle } from 'lucide-react';

export default function ContactUs() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.05),_transparent_40%),#f9fafb] py-12 px-4 sm:px-6 lg:px-8 animate-in-slide-up">
      <div className="max-w-6xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors mb-8">
          <ChevronLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Contact Info Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-gray-900 to-blue-900 rounded-[40px] p-10 text-white shadow-xl relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/5" />
              
              <h1 className="text-4xl font-black mb-6 tracking-tight">Get in <span className="text-blue-400">Touch</span></h1>
              <p className="text-lg opacity-80 mb-10 font-medium leading-relaxed">
                Have questions about the attendance system? Our support team is here to help.
              </p>

              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                    <Mail className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Email Us</h3>
                    <p className="opacity-70">support@university.edu</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                    <Phone className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Call Support</h3>
                    <p className="opacity-70">+1 (555) 000-TECH</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Visit Campus</h3>
                    <p className="opacity-70 text-sm">Building 42, Engineering Block, University Campus</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-[40px] shadow-sm ring-1 ring-gray-100 p-10">
              {submitted ? (
                <div className="py-20 text-center animate-in fade-in zoom-in duration-500">
                  <div className="h-20 w-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <CheckCircle className="h-10 w-10" />
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 mb-2">Message Received!</h2>
                  <p className="text-gray-500 font-medium max-w-sm mx-auto">
                    Thank you for reaching out. A support specialist will contact you within 24 business hours.
                  </p>
                  <button 
                    onClick={() => setSubmitted(false)}
                    className="mt-10 text-sm font-bold text-blue-600 hover:underline uppercase tracking-widest"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 uppercase tracking-wider ml-1">Full Name</label>
                      <input 
                        required
                        type="text" 
                        placeholder="John Doe"
                        className="w-full rounded-2xl bg-gray-50 border-none px-5 py-4 focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 uppercase tracking-wider ml-1">University ID</label>
                      <input 
                        required
                        type="text" 
                        placeholder="STD-2026-001"
                        className="w-full rounded-2xl bg-gray-50 border-none px-5 py-4 focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 uppercase tracking-wider ml-1">Email Address</label>
                    <input 
                      required
                      type="email" 
                      placeholder="john@example.edu"
                      className="w-full rounded-2xl bg-gray-50 border-none px-5 py-4 focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 uppercase tracking-wider ml-1">Message Topic</label>
                    <select className="w-full rounded-2xl bg-gray-50 border-none px-5 py-4 focus:ring-2 focus:ring-blue-500 transition-all font-medium appearance-none">
                      <option>Technical Support</option>
                      <option>Attendance Discrepancy</option>
                      <option>Account Access</option>
                      <option>Academic Inquiry</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 uppercase tracking-wider ml-1">Your Message</label>
                    <textarea 
                      required
                      rows={5} 
                      placeholder="How can we help you today?"
                      className="w-full rounded-2xl bg-gray-50 border-none px-5 py-4 focus:ring-2 focus:ring-blue-500 transition-all font-medium resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full rounded-[24px] bg-blue-600 py-5 text-lg font-bold text-white shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3"
                  >
                    Send Message
                    <Send className="h-5 w-5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
