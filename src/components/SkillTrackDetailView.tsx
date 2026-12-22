import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileText,
  FolderOpen,
  Gift,
  GraduationCap,
  Languages,
  Layers,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  CAREER_TRACKS,
  FAQ_TABS,
  TRACK_GROUPS,
  type CareerTrackItem,
  type FaqTabKey,
} from '../data/careerTracksData.ts';
import { apiRequest } from '../lib/api.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';
import type { PageRoute } from '../types.ts';

interface SkillTrackDetailViewProps {
  track: CareerTrackItem;
  liveJobCount: number;
  liveInternshipCount: number;
  onBack: () => void;
  onSelectTrack: (track: CareerTrackItem) => void;
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
}

const SECTION_LINKS = [
  { id: 'trk-certificate', label: 'Certificate' },
  { id: 'trk-outcomes', label: 'Outcomes' },
  { id: 'trk-why', label: 'Why Learn' },
  { id: 'trk-ai-tools', label: 'AI Tools' },
  { id: 'trk-syllabus', label: 'Syllabus' },
  { id: 'trk-projects', label: 'Projects' },
  { id: 'trk-faqs', label: 'FAQs' },
];

export function SkillTrackDetailView({
  track,
  liveJobCount,
  liveInternshipCount,
  onBack,
  onSelectTrack,
  onNavigate,
  onQuickSearch,
}: SkillTrackDetailViewProps) {
  // Inquiry form state (wired to real POST /api/contact)
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [startWindow, setStartWindow] = useState('This Week');
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Interactive sections
  const [expandedModuleIdx, setExpandedModuleIdx] = useState<number | null>(0);
  const [showAllModules, setShowAllModules] = useState(false);
  const [overviewExpanded, setOverviewExpanded] = useState(false);
  const [activeFaqTab, setActiveFaqTab] = useState<FaqTabKey>('Track Specific');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [relatedPage, setRelatedPage] = useState(0);
  const [directoryOpen, setDirectoryOpen] = useState<Record<string, boolean>>({});
  const [activeSectionTab, setActiveSectionTab] = useState('trk-certificate');

  useEffect(() => {
    setExpandedModuleIdx(0);
    setShowAllModules(false);
    setOverviewExpanded(false);
    setActiveFaqTab('Track Specific');
    setOpenFaqIdx(0);
    setSubmitMsg(null);
    setActiveSectionTab('trk-certificate');
  }, [track.id]);

  const relatedTracks = CAREER_TRACKS.filter((t) => t.id !== track.id);
  const relatedPageCount = Math.max(1, Math.ceil(relatedTracks.length / 4));
  const safeRelatedPage = Math.min(relatedPage, relatedPageCount - 1);
  const visibleRelated = relatedTracks.slice(safeRelatedPage * 4, safeRelatedPage * 4 + 4);

  const visibleModules = showAllModules ? track.syllabus : track.syllabus.slice(0, 5);
  const hiddenModuleCount = Math.max(0, track.syllabus.length - 5);
  const activeFaqs = track.faqs[activeFaqTab] ?? [];

  const scrollTo = (id: string) => {
    setActiveSectionTab(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMsg(null);
    setSubmitting(true);
    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim() || 'Student Learner';
      await apiRequest('/api/contact', {
        method: 'POST',
        body: {
          name: fullName,
          email: email.trim(),
          subject: `Certification Course Access: ${track.title}`,
          message: `Course: ${track.title}\nPreferred start: ${startWindow}\nPhone: ${phone.trim() || 'Not provided'}\nRequested from CareerConnect Certification Courses page.`,
        },
      });
      setSubmitMsg({
        type: 'ok',
        text: `Thanks! Your roadmap inquiry for ${track.title} has been saved.`,
      });
      setEmail('');
      setFirstName('');
      setLastName('');
      setPhone('');
    } catch (err) {
      setSubmitMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Course Hero Banner (mirrors Screenshot 2) */}
      <section
        id="trk-hero"
        className={`relative bg-gradient-to-br ${track.heroGradient} text-white overflow-hidden`}
      >
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          aria-hidden="true"
        >
          <ImageWithFallback
            src={track.heroImage}
            alt=""
            className="w-full h-full object-cover object-center mix-blend-luminosity"
            fallbackTitle={track.title}
          />
        </div>
        <div
          className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white mb-5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Certification Courses
          </button>

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Course Intro */}
            <div className="lg:col-span-7 space-y-5">
              {/* Top white badge tab */}
              <div className="inline-flex flex-wrap items-center gap-3 bg-white text-[#111827] rounded-lg px-4 py-2 text-xs font-semibold shadow-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  AI-led curriculum
                </span>
                <span className="w-px h-3.5 bg-slate-200" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#008BDC]" />
                  {track.group}
                </span>
              </div>

              {/* Dark translucent meta chips (real data only — no fake student counts or ratings) */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-sm">
                  <Clock className="w-3.5 h-3.5" />
                  {track.durationWeeks} weeks
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-sm">
                  <BookOpen className="w-3.5 h-3.5" />
                  {track.syllabus.length} modules
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-sm">
                  <Briefcase className="w-3.5 h-3.5" />
                  {liveJobCount} jobs · {liveInternshipCount} internships live
                </span>
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-[42px] font-extrabold tracking-tight leading-[1.12]">
                  {track.title}{' '}
                  <span className="text-[#FFD43B]">{track.titleAccent}</span>
                </h1>
                <p className="text-sm sm:text-base text-white/90 mt-3 max-w-2xl leading-relaxed">
                  {track.summary}
                </p>
              </div>

              <ul className="space-y-2.5 text-sm text-white/95">
                {track.heroBullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#FFD43B] mt-0.5 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <p className="inline-flex items-center gap-1.5 text-xs text-white/85 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                Last updated in <strong className="text-white">{track.lastUpdated}</strong> · Level: {track.level}
              </p>

              {/* White highlights box */}
              <div className="bg-white text-[#1F2937] rounded-xl p-5 shadow-lg space-y-3 max-w-xl">
                <div className="flex items-center gap-2.5 text-xs sm:text-[13px]">
                  <Languages className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-500">Study Format:</span>
                  <span className="font-semibold text-[#111827]">{track.languages}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-[13px]">
                  <ShieldCheck className="w-4 h-4 text-[#008BDC] shrink-0" />
                  <span className="text-slate-500">Portal Tie-In:</span>
                  <span className="font-semibold text-[#111827]">
                    Live {track.group} Jobs &amp; Internships
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-[13px]">
                  <Gift className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Includes{' '}
                    <span className="inline-block px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wide mx-0.5">
                      Free
                    </span>{' '}
                    access to dedicated <strong>PDF Resume Folders</strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onQuickSearch('jobs', '', '', track.categoryId, '')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[#0B1F3A] text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#008BDC]" />
                  Browse {liveJobCount} Matching Jobs
                </button>
                <button
                  type="button"
                  onClick={() => onQuickSearch('internships', '', '', track.categoryId, '')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-black/25 hover:bg-black/35 text-white border border-white/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  View {liveInternshipCount} Internships
                </button>
              </div>
            </div>

            {/* Right Track Inquiry Card (wired to POST /api/contact) */}
            <div className="lg:col-span-5" id="trk-enroll">
              <div className="bg-white text-[#111827] rounded-2xl p-6 sm:p-7 shadow-2xl border border-slate-100 max-w-md lg:ml-auto">
                <h2 className="font-display text-lg font-extrabold text-[#111827]">
                  Request Track Roadmap
                </h2>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  Save your interest in <strong>{track.title}</strong> and get the guided checklist &amp; matching role alerts.
                </p>

                {submitMsg && (
                  <div
                    className={`mb-4 p-3 rounded-lg text-xs border ${
                      submitMsg.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {submitMsg.text}
                  </div>
                )}

                <form onSubmit={handleInquiry} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Id</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter your Name"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Last Name <span className="font-normal text-slate-400">(Opt.)</span>
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="xxxxxxxxxx"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Start</label>
                    <select
                      value={startWindow}
                      onChange={(e) => setStartWindow(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                    >
                      <option value="This Week">Start this week (self-paced)</option>
                      <option value="Next Monday">Start next Monday</option>
                      <option value="After Semester Exams">After semester exams</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-1 inline-flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-white bg-[#008BDC] hover:bg-[#0073B8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Submitting...' : 'Request Free Roadmap'}
                  </button>
                </form>

                <p className="text-[11px] text-center text-slate-500 mt-4">
                  Already registered on CareerConnect?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="font-semibold text-[#008BDC] hover:underline cursor-pointer"
                  >
                    Login
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Anchor Tabs Bar (mirrors Screenshots 7, 8, 12, 13) */}
      <div className="sticky top-[7.5rem] z-20 bg-white border-b border-slate-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hidden md:block">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 h-full overflow-x-auto cc-no-scrollbar">
            {SECTION_LINKS.map((link) => {
              const active = activeSectionTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollTo(link.id)}
                  className={`h-full text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#008BDC] text-[#008BDC] font-semibold'
                      : 'border-transparent text-slate-600 hover:text-[#111827]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-semibold text-emerald-700">Free Roadmap</span>
            <button
              type="button"
              onClick={() => scrollTo('trk-enroll')}
              className="px-4 py-1.5 rounded-md bg-[#008BDC] hover:bg-[#0073B8] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </div>

      {/* Band 1: Sample Dual Certificate Previews (mirrors Screenshot 3) */}
      <section id="trk-certificate" className="bg-[#EAF6FF] py-14 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Preview Sample Completion Certificates for {track.title}
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Visual preview templates showing how your module completion and capstone project record are structured for portfolios.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:divide-x md:divide-sky-200/80">
            {/* Left Sample Template */}
            <div className="space-y-4 md:pr-6">
              <div>
                <h3 className="font-display text-base font-bold text-[#111827]">
                  CareerConnect Track Certificate
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Sample completion layout for <strong>{track.title}</strong> ({track.durationWeeks}-week roadmap).
                </p>
              </div>
              <div className="bg-white p-3 rounded-lg shadow-sm border border-sky-200/80">
                <div className="border border-slate-300 p-[3px]">
                  <div className="border border-slate-200 p-5 sm:p-6 min-h-[210px] flex flex-col justify-between relative bg-gradient-to-br from-white via-[#F8FCFF] to-[#EEF6FF]">
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[9px] font-bold uppercase tracking-wider">
                      Sample Preview
                    </span>
                    <div>
                      <p className="font-display text-[11px] font-bold uppercase tracking-widest text-[#008BDC]">
                        CareerConnect Tracks
                      </p>
                      <p className="font-display text-lg font-extrabold text-[#111827] mt-3">
                        Certificate of Completion
                      </p>
                      <p className="text-[11px] text-slate-500 mt-2">This template certifies that</p>
                      <p className="font-display text-base font-bold text-[#00337C] mt-0.5">
                        Your Full Name
                      </p>
                      <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                        completed the structured <strong>{track.title}</strong> roadmap ({track.syllabus.length} modules &amp; capstone).
                      </p>
                    </div>
                    <div className="pt-3 mt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Template ID: CC-{track.id.toUpperCase()}</span>
                      <span className="font-semibold text-[#008BDC]">Preview Only</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Capstone Template */}
            <div className="space-y-4 md:pl-8">
              <div>
                <h3 className="font-display text-base font-bold text-[#111827]">
                  Capstone Project Record
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Showcase your completed project deliverables alongside your tailored PDF resume.
                </p>
              </div>
              <div className="bg-white p-3 rounded-lg shadow-sm border border-sky-200/80">
                <div className="border border-slate-300 p-[3px]">
                  <div className="border border-slate-200 p-5 sm:p-6 min-h-[210px] flex flex-col justify-between relative bg-white">
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[9px] font-bold uppercase tracking-wider">
                      Project Preview
                    </span>
                    <div>
                      <p className="font-display text-[11px] font-bold uppercase tracking-widest text-amber-700">
                        Applied Portfolio Record
                      </p>
                      <p className="font-display text-lg font-extrabold text-[#111827] mt-3">
                        Capstone Summary
                      </p>
                      <p className="text-xs font-bold text-[#00337C] mt-2 leading-snug">
                        {track.capstone.title}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-1.5 line-clamp-2">
                        {track.skills.join(' · ')}
                      </p>
                    </div>
                    <div className="pt-3 mt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                      <span>{track.capstone.deliverables.length} Key Deliverables</span>
                      <span className="font-semibold text-amber-700">Sample Layout</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Learning Milestones (3-card layout mirroring Screenshot 4 — honest outcomes instead of fabricated testimonials) */}
      <section id="trk-outcomes" className="bg-white py-14 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                What you&apos;ll achieve in {track.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Concrete milestones designed to align directly with fresher interview expectations.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-xs font-semibold text-[#111827] tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              {track.durationWeeks}-week structured plan
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {track.outcomes.map((o) => (
              <div
                key={o.title}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF3FF] text-[#008BDC] text-[11px] font-bold mb-3">
                    {o.tag}
                  </span>
                  <h3 className="font-display text-base font-bold text-[#111827]">{o.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{o.summary}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Linked to {track.group} hiring checklist</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Why Learn {Track} in this AI Era? (mirrors Screenshot 5) */}
      <section id="trk-why" className="bg-white py-12 border-t border-slate-100 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Why Learn {track.title} in this AI Era?
            </h2>
            <ul className="space-y-5">
              {track.whyLearn.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#008BDC] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#111827]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#EAF6FF] via-[#DCEEFF] to-white border border-sky-100 p-4 shadow-sm">
              <div className="aspect-[16/10] rounded-xl overflow-hidden">
                <ImageWithFallback
                  src={track.heroImage}
                  alt={`Learning ${track.title}`}
                  className="w-full h-full object-cover object-center"
                  fallbackTitle={track.title}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {track.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-xs font-semibold text-[#00337C]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: What Career Support will you receive? (mirrors Screenshot 6) */}
      <section className="bg-[#ECF7FF] py-14">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="rounded-2xl overflow-hidden shadow-md border border-sky-200/80 bg-white">
              <ImageWithFallback
                src="/src/assets/images/employer_interview_1797754248215.jpg"
                alt="Candidate preparing for placement interviews"
                className="w-full h-64 sm:h-72 object-cover"
                fallbackTitle="Placement Support"
              />
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              What Career Support will you receive?
            </h2>
            <ul className="space-y-4">
              {[
                {
                  title: 'Dedicated PDF Resume Folders',
                  desc: `Create a folder specifically for ${track.title} resumes and pick the right PDF instantly when applying.`,
                },
                {
                  title: 'Curated live jobs & internships',
                  desc: `Jump directly to ${liveJobCount} approved jobs and ${liveInternshipCount} internships matched to ${track.group}.`,
                },
                {
                  title: 'Clear application status tracking',
                  desc: 'Monitor every submission from Applied through Shortlisted and Interview inside one student dashboard.',
                },
              ].map((pt) => (
                <li key={pt.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#008BDC] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#111827]">
                      {pt.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('student-profile')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#008BDC] hover:bg-[#0073B8] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Open Resume Folders
            </button>
          </div>
        </div>
      </section>

      {/* Band 5: Make AI your competitive edge (mirrors Screenshot 11) */}
      <section id="trk-ai-tools" className="bg-[#F4FAFF] py-14 border-t border-sky-100 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Make AI your competitive edge
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Practical AI workflows woven directly into {track.title}.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {track.aiTools.map((tool) => (
              <div
                key={tool.name}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-[#008BDC]/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EAF3FF] to-[#DBEAFE] text-[#00337C] font-display text-xs font-extrabold flex items-center justify-center mb-4">
                  {tool.badge}
                </div>
                <h3 className="font-display text-base font-bold text-[#111827]">{tool.name}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {tool.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 6: Course Curriculum / Syllabus Accordion + Highlights Card (mirrors Screenshots 8 & 12) */}
      <section id="trk-syllabus" className="bg-white py-14 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              AI-Powered {track.title} Curriculum
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Structured week-by-week modules designed for hands-on learning and portfolio building.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200 bg-white">
              {visibleModules.map((mod, idx) => {
                const isOpen = expandedModuleIdx === idx;
                return (
                  <div key={mod.title}>
                    <button
                      type="button"
                      onClick={() => setExpandedModuleIdx(isOpen ? null : idx)}
                      className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="font-display text-sm sm:text-[15px] font-bold text-[#111827]">
                          {mod.title}
                        </p>
                        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 mt-1 tabular-nums">
                          <FileText className="w-3.5 h-3.5" />
                          {mod.topics.length} Topics
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#008BDC] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#008BDC] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 bg-[#FAFCFF] border-t border-slate-100">
                        <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                          {mod.topics.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}

              {hiddenModuleCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllModules((v) => !v)}
                  className="w-full px-6 py-3.5 text-left text-xs sm:text-sm font-bold text-[#008BDC] hover:bg-[#F4F9FF] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showAllModules ? (
                    <>
                      <span>Show fewer modules</span>
                      <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>View {hiddenModuleCount} more modules</span>
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Right Sticky Course Highlights Box */}
            <aside className="lg:col-span-5 lg:sticky lg:top-44">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-[#111827] mb-5">
                  Track Highlights
                </h3>
                <div className="grid grid-cols-2 gap-y-5 gap-x-4 text-xs sm:text-sm text-slate-700">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{track.highlights.lessons}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="tabular-nums">{track.highlights.assignments} assignments</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="tabular-nums">{track.highlights.projects} capstone project</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="tabular-nums">{track.highlights.aiTools} AI workflows</span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onQuickSearch('jobs', '', '', track.categoryId, '')}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#008BDC] hover:bg-[#0073B8] text-white text-xs font-bold cursor-pointer"
                  >
                    See Live Jobs ({liveJobCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickSearch('internships', '', '', track.categoryId, '')}
                    className="py-2 px-3 rounded-lg border border-[#008BDC] text-[#008BDC] hover:bg-[#EAF3FF] text-xs font-semibold cursor-pointer"
                  >
                    Internships ({liveInternshipCount})
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Band 7: Capstone Project Details & Curriculum Leads (mirrors Screenshot 7) */}
      <section id="trk-projects" className="bg-[#FAFBFD] py-14 border-t border-slate-100 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-12">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mb-6">
              {track.title} Capstone Project Details
            </h2>
            <div className="max-w-3xl bg-[#FFFBF2] border border-[#F5DDA9] rounded-2xl p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h3 className="font-display text-lg font-extrabold text-[#111827]">
                  {track.capstone.title}
                </h3>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E09F1F] text-white text-[11px] font-bold">
                  <GraduationCap className="w-3.5 h-3.5" />
                  Capstone Project
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {track.capstone.description}
              </p>
              <div className="mt-5 grid sm:grid-cols-2 gap-2.5">
                {track.capstone.deliverables.map((d) => (
                  <div
                    key={d}
                    className="flex items-start gap-2 text-xs text-slate-700 bg-white/80 border border-[#F2E3C2] rounded-lg px-3 py-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mb-6">
              Meet the Curriculum Leads
            </h2>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
              {track.instructors.map((inst) => (
                <div
                  key={inst.name}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
                >
                  <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                    <div className="w-16 h-16 rounded-full overflow-hidden border border-sky-100 bg-[#EAF4FF] shrink-0">
                      <ImageWithFallback
                        src={inst.image}
                        alt={inst.name}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={inst.name}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#111827]">{inst.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{inst.role}</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-4">
                    {inst.bio}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 8: Why learn with CareerConnect Tracks? Comparison Table (mirrors Screenshots 10 & 9) */}
      <section className="bg-white py-14 border-t border-slate-100">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mb-6">
            Why learn with CareerConnect Tracks?
          </h2>
          <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
            <div className="grid grid-cols-12 text-xs sm:text-sm font-bold">
              <div className="col-span-6 p-4 bg-white text-[#111827] border-b border-slate-200">
                Benefits
              </div>
              <div className="col-span-3 p-4 bg-white text-center text-slate-600 border-b border-l border-slate-200">
                Self-study alone
              </div>
              <div className="col-span-3 p-4 bg-[#2E89B8] text-center text-white border-b border-[#26759E]">
                CareerConnect Tracks
              </div>
            </div>
            {[
              'AI-ready structured syllabus & topic lists',
              'Dedicated PDF Resume Folders',
              'Direct links to verified jobs & internships',
              'Guided capstone project & deliverables',
              'Live application status tracking',
              'Sample completion certificate previews',
            ].map((row) => (
              <div key={row} className="grid grid-cols-12 text-xs sm:text-[13px]">
                <div className="col-span-6 px-4 py-3.5 bg-white text-slate-700 border-b border-slate-100">
                  {row}
                </div>
                <div className="col-span-3 px-4 py-3.5 bg-white flex items-center justify-center border-b border-l border-slate-100 text-slate-400">
                  <X className="w-4 h-4" />
                </div>
                <div className="col-span-3 px-4 py-3.5 bg-[#3391C2] flex items-center justify-center border-b border-white/15 text-white">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 9: Course Overview (Expandable Read More — mirrors Screenshot 9) */}
      <section className="bg-[#FAFBFD] py-12 border-t border-slate-100">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-3">
          <h2 className="font-display text-2xl font-extrabold text-[#111827]">
            {track.title} with AI - Overview
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{track.overview.intro}</p>
          {overviewExpanded && (
            <div className="pt-2 space-y-2">
              <h3 className="font-display text-base font-bold text-[#111827]">
                {track.title} Online Roadmap Outline
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{track.overview.outline}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setOverviewExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#008BDC] hover:underline cursor-pointer pt-1"
          >
            <span>{overviewExpanded ? 'Read Less' : 'Read More'}</span>
            {overviewExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </section>

      {/* Band 10: Tabbed FAQs Accordion (mirrors Screenshot 13) */}
      <section id="trk-faqs" className="bg-white py-14 border-t border-slate-100 scroll-mt-44">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mb-6">
            {track.title} FAQs
          </h2>

          <div className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto cc-no-scrollbar pb-0.5 mb-2">
            {FAQ_TABS.map((tab) => {
              const active = activeFaqTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveFaqTab(tab);
                    setOpenFaqIdx(0);
                  }}
                  className={`py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#008BDC] text-[#008BDC]'
                      : 'border-transparent text-slate-600 hover:text-[#111827]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-slate-200">
            {activeFaqs.map((faq, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-sm font-semibold text-[#1F2937] group-hover:text-[#008BDC]">
                      Q. {faq.q}
                    </span>
                    {open ? (
                      <Minus className="w-4 h-4 text-[#008BDC] shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-[#008BDC] shrink-0" />
                    )}
                  </button>
                  {open && (
                    <p className="pb-4 pr-8 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 11: Most Hired Skills right now (4-card carousel mirroring Screenshot 15) */}
      <section className="bg-[#F4FAFF] py-14 border-t border-sky-100">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mb-8">
            Most Hired Skills right now
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleRelated.map((rel) => (
              <div
                key={rel.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className={`h-24 p-4 bg-gradient-to-br ${rel.accentBg} text-white flex flex-col justify-between relative`}>
                    {rel.isNew && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-emerald-500 text-white text-[10px] font-bold">
                        New
                      </span>
                    )}
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                      {rel.group}
                    </span>
                    <p className="font-display text-sm font-extrabold leading-tight line-clamp-1">
                      {rel.skills.slice(0, 3).join(' · ')}
                    </p>
                  </div>
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                        {rel.durationWeeks} weeks
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[#008BDC] text-[10px] font-bold">
                        {rel.syllabus.length} modules
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#111827] line-clamp-1">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {rel.shortSubtitle}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-700">Free Roadmap</span>
                  <button
                    type="button"
                    onClick={() => onSelectTrack(rel)}
                    className="inline-flex items-center gap-0.5 font-bold text-[#008BDC] hover:underline cursor-pointer"
                  >
                    Know more
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 mt-7">
            <div className="inline-flex items-center gap-3 px-3.5 py-2 bg-white border border-slate-200 rounded-full shadow-sm">
              <button
                type="button"
                disabled={safeRelatedPage === 0}
                onClick={() => setRelatedPage((p) => Math.max(0, p - 1))}
                className="text-slate-600 hover:text-[#008BDC] disabled:opacity-35 cursor-pointer"
                aria-label="Previous tracks"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: relatedPageCount }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRelatedPage(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === safeRelatedPage ? 'w-5 bg-[#008BDC]' : 'w-1.5 bg-slate-300'
                    }`}
                    aria-label={`Page ${i + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={safeRelatedPage >= relatedPageCount - 1}
                onClick={() => setRelatedPage((p) => Math.min(relatedPageCount - 1, p + 1))}
                className="text-slate-600 hover:text-[#008BDC] disabled:opacity-35 cursor-pointer"
                aria-label="Next tracks"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 12: Expandable Dark Category Directory Footer (mirrors Screenshot 14) */}
      <section className="bg-[#24292F] text-slate-300 py-12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-6">
          {TRACK_GROUPS.filter((g) => g !== 'Most Popular').map((grp) => {
            const list = CAREER_TRACKS.filter((t) => t.group === grp);
            const isExpanded = Boolean(directoryOpen[grp]);
            return (
              <div key={grp} className="pb-5 border-b border-slate-700/70 last:border-b-0 last:pb-0">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2.5">
                  {grp}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                  {list.map((t, i) => (
                    <React.Fragment key={`dir-${t.id}`}>
                      <button
                        type="button"
                        onClick={() => onSelectTrack(t)}
                        className={`hover:text-white transition-colors cursor-pointer ${
                          t.id === track.id ? 'text-[#58B9FF] font-semibold' : 'text-slate-300'
                        }`}
                      >
                        {t.title} Course
                      </button>
                      {i < list.length - 1 && (
                        <span className="text-slate-600" aria-hidden="true">|</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                {list.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDirectoryOpen((prev) => ({ ...prev, [grp]: !prev[grp] }))
                    }
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
                  >
                    <span>{isExpanded ? 'Hide Summary' : 'View Details'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                )}
                {isExpanded && (
                  <p className="mt-2 text-xs text-slate-400 max-w-3xl leading-relaxed">
                    {list.map((t) => `${t.title} (${t.durationWeeks} wks · ${t.syllabus.length} modules)`).join(' — ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
