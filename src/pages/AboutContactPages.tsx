import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import type { PageRoute } from '../types.ts';

export function AboutPage({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  return (
    <div className="w-full">
      {/* Vibrant About Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B3A7E] via-[#0070C9] to-[#00A8B5] text-white">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(circle at 80% 25%, rgba(250,204,21,0.5) 0%, transparent 45%), radial-gradient(circle at 12% 88%, rgba(16,185,129,0.5) 0%, transparent 42%)',
          }}
        />
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15] mb-2">
              About CareerConnect
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Bridging campus talent and verified employers
            </h1>
            <p className="text-base text-sky-50/95 leading-relaxed mb-4">
              CareerConnect is a full-stack Online Job &amp; Internship Portal designed to remove friction from fresher hiring. Students manage one verified profile and PDF resume, while employers review structured applications without scattered emails.
            </p>
            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed mb-6">
              Built with strict role-based separation for Students, Employers, and Portal Administrators, every company and vacancy passes through structured verification and transparent status tracking.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="px-5 py-2.5 text-sm font-extrabold text-[#0B1F3A] bg-[#FACC15] hover:bg-[#EAB308] rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Explore Jobs
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-sm rounded-lg transition-colors cursor-pointer"
              >
                Contact Support
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-white/25 shadow-2xl">
              <ImageWithFallback
                src="/src/assets/images/about_team_collab_1797754247193.jpg"
                alt="Recruiters and engineers reviewing candidate applications together"
                className="w-full h-80 object-cover"
                fallbackTitle="CareerConnect Team"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-gradient-to-br from-[#EFF6FF] via-white to-[#DBEAFE] border border-sky-200/80 p-6 shadow-xs">
            <span className="inline-flex w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#2563EB] text-white font-display text-sm font-extrabold items-center justify-center mb-4">
              01
            </span>
            <p className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Verified Employers</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Administrators verify company profiles before newly posted jobs and internships go live to students.
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-[#ECFDF5] via-white to-[#CCFBF1] border border-emerald-200/80 p-6 shadow-xs">
            <span className="inline-flex w-9 h-9 rounded-xl bg-gradient-to-br from-[#059669] to-[#0D9488] text-white font-display text-sm font-extrabold items-center justify-center mb-4">
              02
            </span>
            <p className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Structured Resumes</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              PDF-only validation ensures recruiters download crisp, safe resumes paired with education records and skills.
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-[#EEF2FF] via-white to-[#F3E8FF] border border-indigo-200/80 p-6 shadow-xs">
            <span className="inline-flex w-9 h-9 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white font-display text-sm font-extrabold items-center justify-center mb-4">
              03
            </span>
            <p className="font-display text-lg font-bold text-[#0B1F3A] mb-2">Live Status Tracking</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every recruiter decision triggers a candidate notification and updates the step-by-step application timeline.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#FACC15]" />
            </span>
            <div>
              <p className="font-display text-lg font-bold text-white">
                Ready to start your next career chapter?
              </p>
              <p className="text-sm text-sky-100 mt-1">
                Create a free student account to apply for verified jobs and internships and track every update live.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('register-student')}
            className="px-5 py-2.5 text-sm font-extrabold text-[#0B1F3A] bg-[#FACC15] hover:bg-[#EAB308] rounded-lg whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-colors"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: { name, email, subject, message },
      });
      setSuccess(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] text-white">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(circle at 82% 25%, rgba(250,204,21,0.5) 0%, transparent 45%)',
          }}
        />
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15] mb-2">
            Support &amp; Campus Help Desk
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-3">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-sky-50/95 max-w-2xl">
            Have a question about student registration, employer verification, or campus placement drives? Send a message to the CareerConnect support desk.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-sky-100 rounded-2xl p-7 shadow-[0_8px_24px_rgba(11,58,126,0.06)]">
          {success && (
            <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                  placeholder="you@college.edu"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                placeholder="Company verification, placement drive, technical help..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
              <textarea
                rows={5}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                placeholder="Describe how our team can help you..."
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-gradient-to-br from-[#0B3A7E] via-[#0070C9] to-[#0D9488] text-white p-7 space-y-5 shadow-lg">
            <h2 className="font-display text-xl font-bold text-white">Placement Help Desk</h2>
            <div className="flex items-start gap-3 text-sm text-sky-50">
              <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#FACC15]" />
              </span>
              <div>
                <p className="font-semibold text-white">Email</p>
                <p>careerconnect.support@gmail.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-sky-50">
              <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-[#FACC15]" />
              </span>
              <div>
                <p className="font-semibold text-white">Support Hours</p>
                <p>Mon – Sat, 9:30 AM – 6:00 PM IST</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-sky-50">
              <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#FACC15]" />
              </span>
              <div>
                <p className="font-semibold text-white">Office</p>
                <p>
                  CareerConnect Technologies,
                  <br />
                  T. Nagar, Chennai, Tamil Nadu – 600017.
                </p>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
