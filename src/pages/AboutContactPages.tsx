import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import type { PageRoute } from '../types.ts';

export function AboutPage({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] mb-4">
            Bridging campus talent and verified employers
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mb-4">
            CareerConnect is a full-stack Online Job &amp; Internship Portal designed to remove friction from fresher hiring. Students manage one verified profile and PDF resume, while employers review structured applications without scattered emails.
          </p>
          <p className="text-base text-slate-600 leading-relaxed mb-6">
            Built with strict role-based separation for Students, Employers, and Portal Administrators, every company and vacancy passes through structured verification and transparent status tracking.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Explore Jobs
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Contact Support
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-slate-200">
            <ImageWithFallback
              src="/src/assets/images/about_team_collab_1797754247193.jpg"
              alt="Recruiters and engineers reviewing candidate applications together"
              className="w-full h-80 object-cover"
              fallbackTitle="CareerConnect Team"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-12 grid md:grid-cols-3 gap-8">
        <div>
          <p className="font-display text-lg font-bold text-[#0B1F3A] mb-2">01. Verified Employers</p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Administrators verify company profiles before newly posted jobs and internships go live to students.
          </p>
        </div>
        <div>
          <p className="font-display text-lg font-bold text-[#0B1F3A] mb-2">02. Structured Resumes</p>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDF-only validation ensures recruiters download crisp, safe resumes paired with education records and skills.
          </p>
        </div>
        <div>
          <p className="font-display text-lg font-bold text-[#0B1F3A] mb-2">03. Live Status Tracking</p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every recruiter decision triggers a candidate notification and updates the step-by-step application timeline.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
          <div>
            <p className="font-display text-lg font-semibold text-[#0B1F3A]">
              Prepared as a complete BCA final-year project blueprint
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Review the Django &amp; MySQL architecture, SQL schema, models, and UML/DFD documentation inside the Project Guide.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('project-guide')}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] whitespace-nowrap shrink-0 cursor-pointer"
        >
          View Guide
        </button>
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] mb-3">
          Contact Us
        </h1>
        <p className="text-base text-slate-600">
          Have a question about student registration, employer verification, or campus placement drives? Send a message to the CareerConnect support desk.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7">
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
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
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
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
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
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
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
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                placeholder="Describe how our team can help you..."
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Placement Help Desk</h2>
            <div className="flex items-start gap-3 text-sm text-slate-600">
              <Mail className="w-4 h-4 text-[#1D4ED8] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Email</p>
                <p>support@careerconnect.example</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-600">
              <Phone className="w-4 h-4 text-[#1D4ED8] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Support Hours</p>
                <p>Mon – Sat, 9:30 AM – 6:00 PM IST</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-[#1D4ED8] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Office</p>
                <p>Department of Computer Applications, Innovation Block, Bengaluru</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
