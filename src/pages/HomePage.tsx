import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Code2,
  FolderOpen,
  GraduationCap,
  Mail,
  MapPin,
  Megaphone,
  Palette,
  Search,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { apiRequest, formatSalaryRange, formatStipend } from '../lib/api.ts';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import type { Category, InternshipPosting, JobPosting, PageRoute, PortalPublicStats } from '../types.ts';

interface HomePageProps {
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (type: 'jobs' | 'internships', query: string, location: string, categoryId?: string) => void;
}

const TRACK_STYLES = [
  {
    headerBg: 'bg-gradient-to-br from-[#F43F5E] to-[#E11D48]',
    iconBg: 'bg-white/20 text-white',
    badgeLabel: 'High Demand',
  },
  {
    headerBg: 'bg-gradient-to-br from-[#0D9488] to-[#0F766E]',
    iconBg: 'bg-white/20 text-white',
    badgeLabel: 'Fresher Friendly',
  },
  {
    headerBg: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9]',
    iconBg: 'bg-white/20 text-white',
    badgeLabel: 'Remote Options',
  },
  {
    headerBg: 'bg-gradient-to-br from-[#4F46E5] to-[#3730A3]',
    iconBg: 'bg-white/20 text-white',
    badgeLabel: 'Fast Hiring',
  },
];

function getCategoryIcon(id: string) {
  switch (id) {
    case 'cat_software':
      return <Code2 className="w-7 h-7" />;
    case 'cat_data':
      return <BarChart3 className="w-7 h-7" />;
    case 'cat_design':
      return <Palette className="w-7 h-7" />;
    case 'cat_cloud':
      return <Cloud className="w-7 h-7" />;
    case 'cat_marketing':
      return <Megaphone className="w-7 h-7" />;
    case 'cat_qa':
      return <ShieldCheck className="w-7 h-7" />;
    case 'cat_security':
      return <ShieldCheck className="w-7 h-7" />;
    case 'cat_mobile':
      return <Smartphone className="w-7 h-7" />;
    default:
      return <Briefcase className="w-7 h-7" />;
  }
}

export function HomePage({ onNavigate, onQuickSearch }: HomePageProps) {
  const [searchType, setSearchType] = useState<'jobs' | 'internships'>('jobs');
  const [query, setQuery] = useState('');
  const [stats, setStats] = useState<PortalPublicStats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allJobs, setAllJobs] = useState<JobPosting[]>([]);
  const [allInternships, setAllInternships] = useState<InternshipPosting[]>([]);

  const [jobCatFilter, setJobCatFilter] = useState<string>('all');
  const [intCatFilter, setIntCatFilter] = useState<string>('all');
  const [jobPage, setJobPage] = useState(0);
  const [intPage, setIntPage] = useState(0);
  const [trackPage, setTrackPage] = useState(0);

  const PAGE_SIZE = 4;

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<PortalPublicStats>('/api/public/stats'),
      apiRequest<{ categories: Category[] }>('/api/categories'),
      apiRequest<{ jobs: JobPosting[] }>('/api/jobs?limit=64'),
      apiRequest<{ internships: InternshipPosting[] }>('/api/internships?limit=64'),
    ])
      .then(([s, c, j, i]) => {
        if (!active) return;
        setStats(s);
        setCategories(c.categories);
        setAllJobs(j.jobs);
        setAllInternships(i.internships);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const partnerCompanies = useMemo(() => {
    const names = new Set<string>();
    for (const j of allJobs) if (j.companyName) names.add(j.companyName);
    for (const i of allInternships) if (i.companyName) names.add(i.companyName);
    return Array.from(names);
  }, [allJobs, allInternships]);

  const filteredJobs = useMemo(
    () => (jobCatFilter === 'all' ? allJobs : allJobs.filter((j) => j.categoryId === jobCatFilter)),
    [allJobs, jobCatFilter]
  );

  const filteredInternships = useMemo(
    () =>
      intCatFilter === 'all'
        ? allInternships
        : allInternships.filter((item) => item.categoryId === intCatFilter),
    [allInternships, intCatFilter]
  );

  const totalJobPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const totalIntPages = Math.max(1, Math.ceil(filteredInternships.length / PAGE_SIZE));
  const totalTrackPages = Math.max(1, Math.ceil(categories.length / 4));

  const visibleJobs = filteredJobs.slice(jobPage * PAGE_SIZE, jobPage * PAGE_SIZE + PAGE_SIZE);
  const visibleInternships = filteredInternships.slice(intPage * PAGE_SIZE, intPage * PAGE_SIZE + PAGE_SIZE);
  const visibleTracks = categories.slice(trackPage * 4, trackPage * 4 + 4);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(searchType, query.trim(), '', '');
  };

  return (
    <div className="bg-white">
      {/* Band 1: Vibrant Royal-Blue Hero */}
      <section className="cc-hero-bg text-white relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-8 lg:pt-12 lg:pb-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-extrabold leading-[1.12] tracking-tight text-white mb-3">
              Launch your <span className="text-[#FFD600]">dream career</span>
            </h1>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed mb-6">
              For{' '}
              <span className="font-semibold text-white underline decoration-[#FFD600] decoration-2 underline-offset-4">
                fresher jobs, paid internships and campus hiring
              </span>
            </p>

            {/* Framed Candidate Sign-Up Box */}
            <div className="max-w-xl rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm p-4 sm:p-5 space-y-3.5">
              <p className="text-xs font-semibold text-blue-100 uppercase tracking-wide">Candidate Quick Start</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('register-student')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-[#00337C] bg-white rounded-lg hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  Register as Student
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0073E6] border border-white/30 rounded-lg hover:bg-[#0062C4] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  Sign In with Email
                </button>
              </div>

              {/* Integrated quick search */}
              <form onSubmit={handleHeroSearch} className="pt-1 flex flex-col sm:flex-row gap-2">
                <div className="flex rounded-lg bg-[#002B66]/70 p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSearchType('jobs')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      searchType === 'jobs' ? 'bg-white text-[#00337C]' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    Jobs
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchType('internships')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      searchType === 'internships' ? 'bg-white text-[#00337C]' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    Internships
                  </button>
                </div>
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Role or skill (Python, React, SQL)"
                    className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-white rounded-lg focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-bold text-[#0B1F3A] bg-[#FFD600] rounded-lg hover:bg-[#F5CB00] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </form>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('register-employer')}
              className="mt-4 w-fit inline-flex items-center gap-1 text-sm font-semibold text-white underline underline-offset-4 decoration-white/60 hover:decoration-[#FFD600] cursor-pointer"
            >
              Employer sign up
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-[250px] sm:h-[310px] lg:h-[340px] rounded-2xl overflow-hidden border-2 border-white/25 shadow-2xl">
              <ImageWithFallback
                src="/src/assets/images/hero_career_campus_1797754247064.jpg"
                alt="Students and hiring teams collaborating inside a sunlit modern office atrium"
                className="w-full h-full object-cover"
                fallbackTitle="CareerConnect Hub"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Deep Ocean Live Stats & Infinite Scrolling Companies Marquee */}
      <section className="bg-gradient-to-r from-[#082652] via-[#0B3A7E] to-[#0B5A68] text-white border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row items-center gap-5 md:gap-8">
          <div className="flex items-center gap-5 border-l-2 border-[#FACC15] pl-4 md:pr-4 shrink-0">
            <div>
              <p className="font-display text-2xl font-extrabold leading-none tabular-nums text-[#FACC15]">
                {stats ? `${stats.activeJobs + stats.activeInternships}+` : '—'}
              </p>
              <p className="text-xs text-blue-200 mt-1">openings</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold leading-none tabular-nums">
                {stats ? stats.verifiedCompanies : '—'}
              </p>
              <p className="text-xs text-blue-200 mt-1">verified firms</p>
            </div>
          </div>

          <div className="flex-1 min-w-0 w-full cc-marquee-mask">
            <div className="cc-marquee-track">
              {[0, 1].map((dup) => (
                <div
                  key={`marquee-set-${dup}`}
                  className="flex items-center gap-10 sm:gap-14 pr-10 sm:pr-14 shrink-0"
                  aria-hidden={dup === 1 ? 'true' : undefined}
                >
                  {partnerCompanies.map((company, idx) => {
                    const styleClasses = [
                      'font-display text-lg font-extrabold tracking-tight',
                      'font-sans text-lg font-black uppercase tracking-widest',
                      'font-display text-lg font-bold italic tracking-normal',
                      'font-mono text-base font-bold tracking-wider uppercase',
                      'font-display text-lg font-semibold tracking-wide',
                      'font-sans text-lg font-extrabold tracking-tight',
                    ];
                    return (
                      <button
                        key={`co-${dup}-${company}`}
                        type="button"
                        tabIndex={dup === 1 ? -1 : 0}
                        onClick={() => onQuickSearch('jobs', company, '', '')}
                        className={`${styleClasses[idx % styleClasses.length]} text-blue-100/70 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                      >
                        {company}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Trending Now Promo Banner Trio */}
      <section className="bg-white py-12 lg:py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl font-bold text-[#1E242B] flex items-center gap-2 mb-6">
            Trending now
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#EAF3FF] text-[#008BDC]">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </h2>

          <div className="grid md:grid-cols-3 gap-5">
            {/* Banner 1: Resume Folders */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#0284C7] via-[#0070C9] to-[#06B6D4] text-white flex flex-col justify-between min-h-[192px] shadow-md hover:shadow-xl transition-shadow">
              <div>
                <p className="text-xs font-bold text-sky-100 mb-1">Student Toolkit</p>
                <h3 className="font-display text-xl font-extrabold leading-snug mb-1.5">
                  Organize PDF Resumes &amp; Builder
                </h3>
                <p className="text-xs text-sky-50/90 leading-relaxed">
                  Create ATS-friendly resumes and keep tailored folders for jobs and internships neatly sorted.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('resume-maker')}
                className="mt-5 w-fit px-4 py-2 text-xs font-bold text-[#0B1F3A] bg-[#FACC15] rounded-lg hover:bg-[#EAB308] transition-colors cursor-pointer"
              >
                Open Resume Maker
              </button>
            </div>

            {/* Banner 2: Fresher Jobs */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#4338CA] via-[#6366F1] to-[#9333EA] text-white flex flex-col justify-between min-h-[192px] shadow-md hover:shadow-xl transition-shadow">
              <div>
                <p className="text-xs font-bold text-indigo-100 mb-1">Full-Time Jobs</p>
                <h3 className="font-display text-xl font-extrabold leading-snug mb-1.5">
                  Fresher &amp; Graduate Hiring
                </h3>
                <p className="text-xs text-indigo-50/90 leading-relaxed">
                  {stats ? `${stats.activeJobs.toLocaleString()} approved roles` : 'Verified graduate roles'} across Bengaluru, Hyderabad, Pune, Chennai &amp; more.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickSearch('jobs', '', '', '')}
                className="mt-5 w-fit px-4 py-2 text-xs font-bold text-[#312E81] bg-white rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Explore Jobs
              </button>
            </div>

            {/* Banner 3: Internships */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#047857] via-[#0D9488] to-[#14B8A6] text-white flex flex-col justify-between min-h-[192px] shadow-md hover:shadow-xl transition-shadow">
              <div>
                <p className="text-xs font-bold text-emerald-100 mb-1">Internships</p>
                <h3 className="font-display text-xl font-extrabold leading-snug mb-1.5">
                  Paid 3–6 Month Internships
                </h3>
                <p className="text-xs text-emerald-50/90 leading-relaxed">
                  {stats ? `${stats.activeInternships.toLocaleString()} active openings` : 'Hands-on internships'} designed for final-year BCA, B.Sc CS, and MCA students.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickSearch('internships', '', '', '')}
                className="mt-5 w-fit px-4 py-2 text-xs font-bold text-[#0B1F3A] bg-[#FACC15] rounded-lg hover:bg-[#EAB308] transition-colors cursor-pointer"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: What are you looking for today? — Fresher Jobs */}
      <section className="cc-sky-band py-14 border-t border-[#DCEBFE]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-2">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E242B]">
                What are you looking for today?
              </h2>
              <p className="text-lg font-bold text-[#1E242B] mt-4">Fresher Jobs</p>
            </div>
            <button
              type="button"
              onClick={() => onQuickSearch('jobs', '', '', '')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#008BDC] hover:text-[#0068A8] cursor-pointer whitespace-nowrap shrink-0"
            >
              View all jobs
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pb-3 pt-2 mb-5 cc-no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setJobCatFilter('all');
                setJobPage(0);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                jobCatFilter === 'all'
                  ? 'bg-[#008BDC] border-[#008BDC] text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
              }`}
            >
              All Roles
            </button>
            {categories.map((cat) => (
              <button
                key={`job-tab-${cat.id}`}
                type="button"
                onClick={() => {
                  setJobCatFilter(cat.id);
                  setJobPage(0);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  jobCatFilter === cat.id
                    ? 'bg-[#008BDC] border-[#008BDC] text-white'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* 4-Column Job Card Row */}
          {visibleJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No jobs match this category right now.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleJobs.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => onNavigate('job-details', job.id)}
                  className="text-left bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:border-[#008BDC]/60 hover:shadow-[0_8px_20px_rgba(0,82,180,0.09)] transition-all cursor-pointer group"
                >
                  <div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008BDC] mb-3">
                      <TrendingUp className="w-3.5 h-3.5" />
                      Actively hiring
                    </div>
                    <h3 className="font-display text-[15px] font-bold text-[#1E242B] group-hover:text-[#008BDC] transition-colors line-clamp-2 leading-snug">
                      {job.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-1 flex items-center gap-1">
                      <span className="truncate">{job.companyName}</span>
                      {job.companyVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#008BDC] shrink-0" />}
                    </p>

                    <div className="border-t border-slate-100 mt-4 pt-3.5 space-y-2 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{job.location} · {job.workMode}</span>
                      </p>
                      <p className="flex items-center gap-2 tabular-nums">
                        <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-800">{formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-5 mt-4 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium">Full-time Job</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#008BDC]">
                      View details
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Pagination Control */}
          {totalJobPages > 1 && (
            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                disabled={jobPage === 0}
                onClick={() => setJobPage((p) => Math.max(0, p - 1))}
                className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 cursor-pointer"
                aria-label="Previous jobs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalJobPages }).map((_, idx) => (
                  <button
                    key={`job-dot-${idx}`}
                    type="button"
                    onClick={() => setJobPage(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === jobPage ? 'w-7 bg-[#008BDC]' : 'w-3 bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={`Jobs page ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={jobPage >= totalJobPages - 1}
                onClick={() => setJobPage((p) => Math.min(totalJobPages - 1, p + 1))}
                className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 cursor-pointer"
                aria-label="Next jobs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-500 tabular-nums ml-1">
                {jobPage + 1} / {totalJobPages}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Band 5: Internships */}
      <section className="cc-warm-band py-14 border-t border-amber-100/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-2">
            <h2 className="font-display text-2xl font-bold text-[#1E242B]">Internships</h2>
            <button
              type="button"
              onClick={() => onQuickSearch('internships', '', '', '')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#008BDC] hover:text-[#0068A8] cursor-pointer whitespace-nowrap shrink-0"
            >
              View all internships
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pb-3 pt-2 mb-5 cc-no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setIntCatFilter('all');
                setIntPage(0);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                intCatFilter === 'all'
                  ? 'bg-[#008BDC] border-[#008BDC] text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
              }`}
            >
              All Internships
            </button>
            {categories.map((cat) => (
              <button
                key={`int-tab-${cat.id}`}
                type="button"
                onClick={() => {
                  setIntCatFilter(cat.id);
                  setIntPage(0);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  intCatFilter === cat.id
                    ? 'bg-[#008BDC] border-[#008BDC] text-white'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {visibleInternships.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No internships match this category right now.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleInternships.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('internship-details', item.id)}
                  className="text-left bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:border-[#008BDC]/60 hover:shadow-[0_8px_20px_rgba(0,82,180,0.09)] transition-all cursor-pointer group"
                >
                  <div>
                    <h3 className="font-display text-[15px] font-bold text-[#1E242B] group-hover:text-[#008BDC] transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-1 flex items-center gap-1">
                      <span className="truncate">{item.companyName}</span>
                      {item.companyVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#008BDC] shrink-0" />}
                    </p>

                    <div className="border-t border-slate-100 mt-4 pt-3.5 space-y-2 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <p className="flex items-center gap-2 tabular-nums">
                        <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-800">{formatStipend(item.stipendMonthly)}</span>
                      </p>
                      <p className="flex items-center gap-2 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.durationMonths} Months · {item.workMode}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-5 mt-4 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium">Internship</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#008BDC]">
                      View details
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {totalIntPages > 1 && (
            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                disabled={intPage === 0}
                onClick={() => setIntPage((p) => Math.max(0, p - 1))}
                className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 cursor-pointer"
                aria-label="Previous internships"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalIntPages }).map((_, idx) => (
                  <button
                    key={`int-dot-${idx}`}
                    type="button"
                    onClick={() => setIntPage(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === intPage ? 'w-7 bg-[#008BDC]' : 'w-3 bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={`Internships page ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={intPage >= totalIntPages - 1}
                onClick={() => setIntPage((p) => Math.min(totalIntPages - 1, p + 1))}
                className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 cursor-pointer"
                aria-label="Next internships"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-500 tabular-nums ml-1">
                {intPage + 1} / {totalIntPages}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Band 6: Explore Career Tracks (Colored Header Cards like reference) */}
      <section className="bg-white py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1E242B]">
                Explore Career Tracks &amp; Domains
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Browse verified jobs and internships grouped by technical domain and core skills.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('trainings')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#008BDC] hover:text-[#0068A8] cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Career Tracks
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleTracks.map((cat, idx) => {
              const style = TRACK_STYLES[idx % TRACK_STYLES.length];
              const jobCount = stats?.categoryCounts?.[cat.id]?.jobs ?? allJobs.filter((j) => j.categoryId === cat.id).length;
              const intCount = stats?.categoryCounts?.[cat.id]?.internships ?? allInternships.filter((i) => i.categoryId === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_24px_rgba(0,82,180,0.09)] transition-shadow"
                >
                  <div>
                    <div className={`h-24 px-5 flex items-center justify-between ${style.headerBg}`}>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${style.iconBg}`}>
                        {getCategoryIcon(cat.id)}
                      </div>
                      <span className="text-[11px] font-bold text-white/90">{style.badgeLabel}</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-base font-bold text-[#1E242B]">{cat.name}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed min-h-[34px]">
                        {cat.description}
                      </p>
                      <ul className="mt-4 space-y-1.5 text-xs text-slate-700 tabular-nums">
                        <li>• {jobCount} full-time job openings</li>
                        <li>• {intCount} internship opportunities</li>
                      </ul>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => onQuickSearch('jobs', '', '', cat.id)}
                      className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-[#008BDC] rounded-md hover:bg-[#0073B8] transition-colors cursor-pointer"
                    >
                      Know More
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {totalTrackPages > 1 && (
            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                disabled={trackPage === 0}
                onClick={() => setTrackPage((p) => Math.max(0, p - 1))}
                className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 cursor-pointer"
                aria-label="Previous tracks"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalTrackPages }).map((_, idx) => (
                  <button
                    key={`track-dot-${idx}`}
                    type="button"
                    onClick={() => setTrackPage(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === trackPage ? 'w-7 bg-[#008BDC]' : 'w-3 bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={`Tracks page ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={trackPage >= totalTrackPages - 1}
                onClick={() => setTrackPage((p) => Math.min(totalTrackPages - 1, p + 1))}
                className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 cursor-pointer"
                aria-label="Next tracks"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Band 7: Spotlight Card — Quick Searches & Resume Organizer */}
      <section className="cc-sky-band py-14 border-t border-[#DCEBFE]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="bg-white border border-[#D4E4F7] rounded-2xl p-6 sm:p-8 shadow-sm grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#008BDC]">
                <FolderOpen className="w-4 h-4" />
                Resume Folders &amp; Smart Search
              </p>
              <h2 className="font-display text-2xl font-bold text-[#1E242B]">
                Manage resumes by role &amp; discover <span className="text-[#008BDC]">fresher opportunities</span>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Upload PDF resumes into custom folders for every job track, attach the right version during applications, and jump directly to curated role filters below.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Python Jobs', type: 'jobs' as const, q: 'Python', loc: '' },
                  { label: 'React Internships', type: 'internships' as const, q: 'React', loc: '' },
                  { label: 'Bengaluru Jobs', type: 'jobs' as const, q: '', loc: 'Bengaluru' },
                  { label: 'Hyderabad Internships', type: 'internships' as const, q: '', loc: 'Hyderabad' },
                  { label: 'SQL & Analytics', type: 'jobs' as const, q: 'SQL', loc: '' },
                  { label: 'Cloud & DevOps', type: 'jobs' as const, q: 'Cloud', loc: '' },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => onQuickSearch(chip.type, chip.q, chip.loc, '')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#0052A3] bg-[#F0F7FF] border border-[#C7E0FA] hover:bg-[#008BDC] hover:text-white hover:border-[#008BDC] transition-colors cursor-pointer"
                  >
                    {chip.label}
                    <ChevronRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="h-[220px] rounded-xl overflow-hidden border border-slate-200">
                <ImageWithFallback
                  src="/src/assets/images/student_workspace_1797754247722.jpg"
                  alt="Student organizing resumes and applications on a laptop"
                  className="w-full h-full object-cover"
                  fallbackTitle="Student Workspace"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 8: Employer Hiring Banner (with yellow button matching reference) */}
      <section className="bg-white py-14">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#0F4C97] via-[#1C64C4] to-[#2878E0] text-white shadow-lg grid md:grid-cols-12 items-center">
            <div className="md:col-span-5 h-56 md:h-full">
              <ImageWithFallback
                src="/src/assets/images/employer_interview_1797754248215.jpg"
                alt="Recruiter reviewing candidate resumes and conducting interviews"
                className="w-full h-full object-cover"
                fallbackTitle="Employer Hiring Desk"
              />
            </div>
            <div className="md:col-span-7 p-7 sm:p-9 space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-100 border border-white/30 rounded px-2.5 py-1">
                CareerConnect for Employers
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                Looking to hire freshers and interns?
              </h2>
              <p className="text-sm text-blue-100 leading-relaxed max-w-lg">
                Create your company profile, publish verified vacancies, inspect candidate profiles and PDF resumes, and manage shortlists from one clean workspace.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('register-employer')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold text-[#0B1F3A] bg-[#FFD600] rounded-lg hover:bg-[#F5CB00] transition-colors cursor-pointer"
                >
                  Post now for free
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 9: Platform Highlights (3 clean cards replacing fake testimonials) */}
      <section className="bg-[#EDF4FE] py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl font-bold text-[#1E242B] mb-6">
            Everything built for campus hiring
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#EAF3FF] text-[#008BDC] flex items-center justify-center mb-4">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1E242B] mb-2">
                  Student &amp; Fresher Portal
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Track every application stage from submission to selection, organize resumes into folders, and get real-time status notifications.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('register-student')}
                className="mt-5 w-fit inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
              >
                Join as student <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#EAF3FF] text-[#008BDC] flex items-center justify-center mb-4">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1E242B] mb-2">
                  Verified Recruiter Workflow
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Post full-time jobs and internships, review candidate education and PDF resumes, shortlist top talent, and notify applicants automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('register-employer')}
                className="mt-5 w-fit inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
              >
                Start hiring <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#EAF3FF] text-[#008BDC] flex items-center justify-center mb-4">
                  <Code2 className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1E242B] mb-2">
                  MIT Universal AI
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Explore 16 foundational AI modules, 10 domain applications, interactive FAQs, and the included Django &amp; MySQL setup guide.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('universal-ai')}
                className="mt-5 w-fit inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
              >
                Explore AI roadmap <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 10: Bottom Blue CTA Banner */}
      <section className="cc-cta-bg text-white py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              Empower your career with CareerConnect today
            </h2>
            <p className="text-sm text-blue-100 mt-1.5">
              Create a free student or employer account to apply, organize resumes, and hire verified talent.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('register-student')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#0B1F3A] bg-[#FACC15] rounded-xl hover:bg-[#EAB308] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              Register as Student
            </button>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-white/15 border border-white/30 rounded-xl hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              Sign In with Email
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
