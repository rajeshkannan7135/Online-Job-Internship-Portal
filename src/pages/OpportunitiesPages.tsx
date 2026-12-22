import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileText,
  Filter,
  FolderOpen,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import { apiRequest, formatDate, formatSalaryRange, formatStipend, safeHref } from '../lib/api.ts';
import { useSavedOpportunities } from '../lib/savedOpportunities.ts';
import type {
  Category,
  Company,
  InternshipPosting,
  JobPosting,
  PageRoute,
  PublicUser,
  ResumeFolder,
  ResumeRecord,
} from '../types.ts';

interface SearchProps {
  initialQuery?: string;
  initialLocation?: string;
  initialCategoryId?: string;
  initialWorkMode?: string;
  searchNonce?: number;
  onNavigate: (page: PageRoute, id?: string) => void;
}

const ALERTS_STORAGE_KEY = 'careerconnect_saved_alerts';

function readSavedAlerts(): string[] {
  try {
    const raw = localStorage.getItem(ALERTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function SearchAlertButton({ alertKey }: { alertKey: string }) {
  const [saved, setSaved] = useState<string[]>(() => readSavedAlerts());
  const isSaved = saved.includes(alertKey);

  const toggleAlert = () => {
    const next = isSaved ? saved.filter((k) => k !== alertKey) : [...saved, alertKey];
    setSaved(next);
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  return (
    <button
      type="button"
      onClick={toggleAlert}
      className={`w-full bg-white border rounded-xl px-4 py-3 flex items-center justify-center gap-2 text-sm font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors cursor-pointer ${
        isSaved
          ? 'border-emerald-200 text-emerald-700 bg-emerald-50/60'
          : 'border-slate-200 text-[#008BDC] hover:bg-[#F4F9FF]'
      }`}
    >
      <span className="relative">
        <Bell className="w-4 h-4" />
        {!isSaved && (
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute -top-0.5 -right-0.5" />
        )}
      </span>
      <span>{isSaved ? 'Search alert saved' : 'Save this search as alert'}</span>
    </button>
  );
}

function LocationChipInput({
  value,
  placeholder,
  onChange,
}: {
  value: string;
  placeholder: string;
  onChange: (next: string) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (value.trim() && !editing) {
    return (
      <div
        onClick={() => setEditing(true)}
        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white flex flex-wrap items-center gap-1.5 cursor-text focus-within:border-[#008BDC]"
      >
        <span className="inline-flex items-center gap-1.5 bg-[#008BDC] text-white text-xs font-semibold px-2.5 py-1 rounded">
          {value.trim()}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
              setEditing(false);
            }}
            aria-label={`Remove ${value.trim()} location filter`}
            className="hover:text-sky-100 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      </div>
    );
  }

  return (
    <input
      type="text"
      value={value}
      autoFocus={editing}
      onBlur={() => setEditing(false)}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
    />
  );
}

function ListingRailCard({
  variant,
  onNavigate,
}: {
  variant: 'jobs' | 'internships';
  onNavigate: (page: PageRoute) => void;
}) {
  const isInternships = variant === 'internships';
  return (
    <div className="rounded-2xl overflow-hidden shadow-md border border-indigo-200/60 bg-gradient-to-b from-[#6D5CE7] via-[#7B6BF0] to-[#EAE5FF] text-white sticky top-20">
      <div className="relative p-5 pb-4">
        <div className="flex items-center justify-between text-[11px] font-bold tracking-wider uppercase opacity-95 mb-3">
          <span>CareerConnect</span>
          <span className="px-2 py-0.5 rounded bg-white/20 backdrop-blur-sm">Featured</span>
        </div>

        <div className="relative h-36 rounded-xl overflow-hidden border border-white/25 mb-4 bg-[#1E1B4B]">
          <ImageWithFallback
            src={
              isInternships
                ? '/src/assets/images/student_workspace_1797754247722.jpg'
                : '/src/assets/images/employer_interview_1797754248215.jpg'
            }
            alt={isInternships ? 'Students exploring AI internships' : 'Graduates preparing for interviews'}
            className="w-full h-full object-cover object-center opacity-90"
            fallbackTitle={isInternships ? 'MIT Universal AI' : 'Career Tracks'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/70 via-transparent to-transparent" />
          <p className="absolute bottom-2.5 left-3 right-3 font-display text-sm font-extrabold leading-tight text-white drop-shadow">
            {isInternships ? 'Build AI Fluency While You Intern' : 'Stand Out to Verified Employers'}
          </p>
        </div>

        <p className="font-display text-lg font-extrabold text-center leading-tight drop-shadow-sm">
          {isInternships ? 'MIT Universal AI' : 'One Portal, Stronger Applications'}
        </p>
        <p className="text-xs text-center text-white/90 mt-1">
          {isInternships
            ? 'Structured modules, roadmaps & sample certificate previews.'
            : 'Organize resumes in folders and pair roles with AI tracks.'}
        </p>
      </div>

      <div className="px-4 pb-5 space-y-2.5">
        <div className="bg-white/95 text-[#1E1B4B] rounded-xl p-3.5 shadow-sm flex items-start gap-2.5">
          <GraduationCap className="w-4 h-4 text-[#4F46E5] mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-extrabold leading-tight">
              {isInternships ? '16+ Core AI Modules' : '10 Applied AI Verticals'}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {isInternships ? 'Foundations to multimodal systems' : 'Software, analytics & business tracks'}
            </p>
          </div>
        </div>

        <div className="bg-white/95 text-[#1E1B4B] rounded-xl p-3.5 shadow-sm flex items-start gap-2.5">
          <FolderOpen className="w-4 h-4 text-[#008BDC] mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-extrabold leading-tight">PDF Resume Folders</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Keep tailored resumes sorted by role
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(isInternships ? 'universal-ai' : 'trainings')}
          className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#008BDC] hover:bg-[#0073B8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
        >
          <span>{isInternships ? 'Explore MIT Universal AI' : 'Explore Career Tracks'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function PaginationBar({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (total === 0 || totalPages <= 1) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  const pageNumbers: number[] = [];
  const winStart = Math.max(1, page - 2);
  const winEnd = Math.min(totalPages, page + 2);
  for (let p = winStart; p <= winEnd; p++) pageNumbers.push(p);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-xs text-slate-600 tabular-nums">
        Showing <span className="font-semibold text-[#111827]">{start.toLocaleString()}–{end.toLocaleString()}</span> of{' '}
        <span className="font-semibold text-[#111827]">{total.toLocaleString()}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        {winStart > 1 && (
          <>
            <button
              type="button"
              onClick={() => onPageChange(1)}
              className="w-8 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] cursor-pointer tabular-nums"
            >
              1
            </button>
            {winStart > 2 && <span className="px-1 text-xs text-slate-400">…</span>}
          </>
        )}
        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            className={`w-8 h-8 rounded-lg border text-xs font-semibold cursor-pointer tabular-nums transition-colors ${
              num === page
                ? 'bg-[#008BDC] border-[#008BDC] text-white'
                : 'border-slate-200 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
            }`}
          >
            {num}
          </button>
        ))}
        {winEnd < totalPages && (
          <>
            {winEnd < totalPages - 1 && <span className="px-1 text-xs text-slate-400">…</span>}
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              className="min-w-8 h-8 px-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] cursor-pointer tabular-nums"
            >
              {totalPages}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

const PAGE_LIMIT = 20;

export function JobSearchPage({
  initialQuery = '',
  initialLocation = '',
  initialCategoryId = '',
  initialWorkMode = '',
  searchNonce = 0,
  onNavigate,
}: SearchProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [workMode, setWorkMode] = useState(initialWorkMode);
  const [skill, setSkill] = useState('');
  const [minSalaryLakhs, setMinSalaryLakhs] = useState(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(Boolean(initialCategoryId));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { savedJobs, isSaved, toggleSaved } = useSavedOpportunities();

  useEffect(() => {
    setQ(initialQuery);
    setLocation(initialLocation);
    setCategoryId(initialCategoryId);
    setWorkMode(initialWorkMode);
    setPage(1);
    if (initialCategoryId) setShowMoreFilters(true);
  }, [initialQuery, initialLocation, initialCategoryId, initialWorkMode, searchNonce]);

  useEffect(() => {
    setPage(1);
  }, [q, location, categoryId, workMode, skill, minSalaryLakhs, savedOnly]);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/api/categories')
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, []);

  const savedIdsKey = savedJobs.join(',');

  useEffect(() => {
    if (savedOnly && savedJobs.length === 0) {
      setJobs([]);
      setTotalJobs(0);
      setTotalPages(1);
      setLoading(false);
      return;
    }

    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (location.trim()) params.set('location', location.trim());
    if (categoryId) params.set('categoryId', categoryId);
    if (workMode) params.set('workMode', workMode);
    if (skill.trim()) params.set('skill', skill.trim());
    if (minSalaryLakhs > 0) params.set('minSalary', String(minSalaryLakhs * 100000));
    if (savedOnly) params.set('ids', savedIdsKey);
    params.set('page', String(page));
    params.set('limit', String(PAGE_LIMIT));

    setLoading(true);
    apiRequest<{ jobs: JobPosting[]; total?: number; totalPages?: number }>(`/api/jobs?${params.toString()}`)
      .then((d) => {
        setJobs(d.jobs);
        setTotalJobs(typeof d.total === 'number' ? d.total : d.jobs.length);
        setTotalPages(typeof d.totalPages === 'number' ? d.totalPages : 1);
      })
      .catch(() => {
        setJobs([]);
        setTotalJobs(0);
        setTotalPages(1);
      })
      .finally(() => setLoading(false));
  }, [q, location, categoryId, workMode, skill, minSalaryLakhs, savedOnly, savedIdsKey, savedJobs.length, page]);

  const clearFilters = () => {
    setQ('');
    setLocation('');
    setCategoryId('');
    setWorkMode('');
    setSkill('');
    setMinSalaryLakhs(0);
    setSavedOnly(false);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayedJobs = jobs;
  const hasFilters = Boolean(q || location || categoryId || workMode || skill || minSalaryLakhs > 0 || savedOnly);
  const locationLabel = location.trim();
  const pageTitle = locationLabel
    ? `${loading ? '...' : totalJobs.toLocaleString()} Jobs in ${locationLabel}`
    : `${loading ? '...' : totalJobs.toLocaleString()} Jobs`;
  const alertKey = `jobs|${q.trim()}|${locationLabel}|${categoryId}|${workMode}|${minSalaryLakhs}`;

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#EEF6FF] via-[#F7F5FF] to-[#ECFCF7] pb-14">
      {/* Vibrant Jobs Hero Band */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#2563EB] text-white">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(250,204,21,0.55) 0%, transparent 45%), radial-gradient(circle at 12% 90%, rgba(20,184,166,0.6) 0%, transparent 42%)',
          }}
        />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 py-7">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-sky-100/90 mb-3" aria-label="Breadcrumb">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-white cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-sky-200/70" />
            <button
              type="button"
              onClick={clearFilters}
              className="hover:text-white cursor-pointer"
            >
              Jobs
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-sky-200/70" />
            <span className="text-white font-semibold">
              {locationLabel ? `Jobs in ${locationLabel}` : 'All Jobs'}
            </span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15] mb-1">
                Verified Full-Time &amp; Fresher Roles
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-sky-100 mt-1">
                Start applying to the latest fresher and graduate job vacancies from verified companies below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('internships')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A] text-xs font-extrabold whitespace-nowrap shrink-0 shadow-sm transition-colors cursor-pointer"
            >
              <span>Browse Internships</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6">

        {/* Mobile filter toggle */}
        <div className="lg:hidden mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-[#111827] shadow-sm cursor-pointer"
          >
            <Filter className="w-4 h-4 text-[#008BDC]" />
            Filters
            {hasFilters && <span className="w-2 h-2 rounded-full bg-[#008BDC]" />}
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)_268px] gap-5 items-start">
          {/* Left Sticky Filter Column */}
          <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block space-y-3.5 lg:sticky lg:top-20`}>
            <SearchAlertButton alertKey={alertKey} />

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
              <div className="flex items-center justify-center gap-1.5 relative">
                <Filter className="w-4 h-4 text-[#008BDC]" />
                <h2 className="font-display text-sm font-bold text-[#111827]">Filters</h2>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="absolute right-0 text-[11px] font-semibold text-[#008BDC] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">Profile</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="e.g. Developer, Analyst"
                    className="w-full pl-8 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">Location</label>
                <LocationChipInput
                  value={location}
                  placeholder="e.g. Bengaluru, Mumbai"
                  onChange={setLocation}
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={workMode === 'Remote'}
                    onChange={(e) => setWorkMode(e.target.checked ? 'Remote' : '')}
                    className="w-4 h-4 rounded border-slate-300 accent-[#008BDC] cursor-pointer"
                  />
                  Include work from home also
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={workMode === 'Hybrid'}
                    onChange={(e) => setWorkMode(e.target.checked ? 'Hybrid' : '')}
                    className="w-4 h-4 rounded border-slate-300 accent-[#008BDC] cursor-pointer"
                  />
                  Hybrid roles only
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={savedOnly}
                    onChange={(e) => setSavedOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-[#008BDC] cursor-pointer"
                  />
                  Saved jobs only ({savedJobs.length})
                </label>
              </div>

              <div className="pt-1">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#1F2937]">
                    Annual salary (in lakhs)
                  </label>
                  {minSalaryLakhs > 0 && (
                    <span className="text-[11px] font-bold text-[#008BDC] tabular-nums">
                      ₹{minSalaryLakhs}L+
                    </span>
                  )}
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={2}
                  value={minSalaryLakhs}
                  onChange={(e) => setMinSalaryLakhs(Number(e.target.value))}
                  aria-label="Minimum annual salary in lakhs"
                  className="w-full h-1.5 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-[#008BDC]"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1.5 tabular-nums">
                  <span>0</span>
                  <span>2</span>
                  <span>4</span>
                  <span>6</span>
                  <span>8</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMoreFilters((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer pt-1"
              >
                <span>{showMoreFilters ? 'Hide more filters' : 'View more filters'}</span>
                {showMoreFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showMoreFilters && (
                <div className="space-y-3.5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">Category</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                    >
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">Work Mode</label>
                    <select
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                    >
                      <option value="">Any Mode</option>
                      <option value="Onsite">Onsite</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">Skill</label>
                    <input
                      type="text"
                      value={skill}
                      onChange={(e) => setSkill(e.target.value)}
                      placeholder="Django, MySQL, React..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                    />
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Center Feed Column */}
          <div className="min-w-0 space-y-4">
            {/* Warm Cream Jobs Spotlight Card (mirrors Screenshot 2) */}
            <div className="rounded-2xl border border-[#F5E2BC] bg-gradient-to-r from-[#FFF7E6] via-[#FFFBF2] to-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <h2 className="font-display text-lg font-extrabold text-[#111827]">
                Get hired faster
              </h2>
              <span className="inline-block mt-2 px-3 py-1 rounded-md bg-[#FDECC8] text-[#92400E] text-xs font-semibold">
                Career Tracks &amp; MIT Universal AI Readiness
              </span>

              <ul className="mt-4 space-y-2 text-xs sm:text-[13px] text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#111827]">Tailored PDF folders</strong> for organizing role-specific resumes cleanly
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#111827]">Hands-on project guides</strong> covering Python, Django, MySQL &amp; applied AI
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#111827]">Direct application tracking</strong> across shortlisted and interview stages
                  </span>
                </li>
              </ul>

              <div className="mt-5 pt-4 border-t border-[#F3E4C6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#0B1F3A] shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-[#008BDC]" />
                    MIT Universal AI
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#0B1F3A] shadow-xs">
                    <Briefcase className="w-3.5 h-3.5 text-amber-600" />
                    Career Tracks
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('trainings')}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#008BDC] hover:bg-[#0073B8] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore now</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Job Listings */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((k) => (
                  <div key={k} className="bg-white border border-slate-200 rounded-2xl p-6 h-40 animate-pulse" />
                ))}
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <p className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">
                  {savedOnly ? 'No saved jobs match your filters' : 'No matching jobs found'}
                </p>
                <p className="text-sm text-slate-600 mb-4">
                  {savedOnly
                    ? 'Tap the bookmark icon on any job card to save it for later.'
                    : 'Try clearing some filters or broadening your keyword search.'}
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              displayedJobs.map((job) => {
                const bookmarked = isSaved('job', job.id);
                return (
                <article
                  key={job.id}
                  onClick={() => onNavigate('job-details', job.id)}
                  className="relative overflow-hidden bg-white border border-sky-100 rounded-2xl p-5 sm:p-6 hover:border-[#008BDC]/60 hover:shadow-[0_10px_28px_rgba(11,58,126,0.10)] transition-all cursor-pointer group"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0284C7] via-[#2563EB] to-[#0D9488] opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display text-[17px] font-bold text-[#0B1F3A] group-hover:text-[#0070C9] transition-colors leading-snug">
                        {job.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs sm:text-[13px] font-medium text-slate-600 inline-flex items-center gap-1">
                          {job.companyName}
                          {job.companyVerified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#008BDC]" aria-label="Verified" />
                          )}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-sky-200 text-[#0284C7] bg-sky-50 text-[10px] font-semibold">
                          Actively hiring
                        </span>
                        {job.matchScore !== undefined && job.matchScore > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold tabular-nums">
                            {job.matchScore}% match
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaved('job', job.id);
                        }}
                        aria-label={bookmarked ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                          bookmarked
                            ? 'bg-sky-50 border-[#008BDC] text-[#008BDC]'
                            : 'bg-white border-slate-200 text-slate-400 hover:border-[#008BDC] hover:text-[#008BDC]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-[#008BDC]' : ''}`} />
                      </button>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Building2 className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Compact Meta Row */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 mt-4 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {job.location} ({job.workMode})
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                      <Banknote className="w-3.5 h-3.5 text-slate-400" />
                      {formatSalaryRange(job.salaryMin, job.salaryMax)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      {job.experienceLevel}
                    </span>
                  </div>

                  {/* Single-line snippet */}
                  <p className="flex items-start gap-1.5 text-xs text-slate-600 mt-3 leading-relaxed">
                    <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span className="line-clamp-1">{job.description}</span>
                  </p>

                  {/* Skills & Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {job.skillsRequired.join('  •  ')}
                    </p>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-slate-400 tabular-nums hidden sm:inline">
                        Apply by {formatDate(job.deadline)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#008BDC] group-hover:underline">
                        View details
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
                );
              })
            )}

            {!loading && (
              <PaginationBar
                page={page}
                totalPages={totalPages}
                total={totalJobs}
                pageSize={PAGE_LIMIT}
                onPageChange={handlePageChange}
              />
            )}
          </div>

          {/* Right Sticky Promo Rail */}
          <aside className="hidden xl:block">
            <ListingRailCard variant="jobs" onNavigate={(page) => onNavigate(page)} />
          </aside>
        </div>
      </div>
    </div>
  );
}

export function InternshipSearchPage({
  initialQuery = '',
  initialLocation = '',
  initialCategoryId = '',
  initialWorkMode = '',
  searchNonce = 0,
  onNavigate,
}: SearchProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [internships, setInternships] = useState<InternshipPosting[]>([]);
  const [totalInternships, setTotalInternships] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [workMode, setWorkMode] = useState(initialWorkMode);
  const [skill, setSkill] = useState('');
  const [minStipend, setMinStipend] = useState(0);
  const [maxDuration, setMaxDuration] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(Boolean(initialCategoryId));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { savedInternships, isSaved, toggleSaved } = useSavedOpportunities();

  useEffect(() => {
    setQ(initialQuery);
    setLocation(initialLocation);
    setCategoryId(initialCategoryId);
    setWorkMode(initialWorkMode);
    setPage(1);
    if (initialCategoryId) setShowMoreFilters(true);
  }, [initialQuery, initialLocation, initialCategoryId, initialWorkMode, searchNonce]);

  useEffect(() => {
    setPage(1);
  }, [q, location, categoryId, workMode, skill, minStipend, maxDuration, savedOnly]);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/api/categories')
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, []);

  const savedIdsKey = savedInternships.join(',');

  useEffect(() => {
    if (savedOnly && savedInternships.length === 0) {
      setInternships([]);
      setTotalInternships(0);
      setTotalPages(1);
      setLoading(false);
      return;
    }

    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (location.trim()) params.set('location', location.trim());
    if (categoryId) params.set('categoryId', categoryId);
    if (workMode) params.set('workMode', workMode);
    if (skill.trim()) params.set('skill', skill.trim());
    if (minStipend > 0) params.set('minStipend', String(minStipend));
    if (maxDuration) params.set('maxDuration', maxDuration);
    if (savedOnly) params.set('ids', savedIdsKey);
    params.set('page', String(page));
    params.set('limit', String(PAGE_LIMIT));

    setLoading(true);
    apiRequest<{ internships: InternshipPosting[]; total?: number; totalPages?: number }>(
      `/api/internships?${params.toString()}`
    )
      .then((d) => {
        setInternships(d.internships);
        setTotalInternships(typeof d.total === 'number' ? d.total : d.internships.length);
        setTotalPages(typeof d.totalPages === 'number' ? d.totalPages : 1);
      })
      .catch(() => {
        setInternships([]);
        setTotalInternships(0);
        setTotalPages(1);
      })
      .finally(() => setLoading(false));
  }, [q, location, categoryId, workMode, skill, minStipend, maxDuration, savedOnly, savedIdsKey, savedInternships.length, page]);

  const clearFilters = () => {
    setQ('');
    setLocation('');
    setCategoryId('');
    setWorkMode('');
    setSkill('');
    setMinStipend(0);
    setMaxDuration('');
    setSavedOnly(false);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayedInternships = internships;
  const hasFilters = Boolean(q || location || categoryId || workMode || skill || minStipend > 0 || maxDuration || savedOnly);
  const locationLabel = location.trim();
  const pageTitle = locationLabel
    ? `${loading ? '...' : totalInternships.toLocaleString()} Internships in ${locationLabel}`
    : `${loading ? '...' : totalInternships.toLocaleString()} Internships`;
  const alertKey = `internships|${q.trim()}|${locationLabel}|${categoryId}|${workMode}|${minStipend}|${maxDuration}`;

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#ECFDF5] via-[#F4FAFF] to-[#EEF2FF] pb-14">
      {/* Vibrant Internships Hero Band */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#065F46] via-[#0D9488] to-[#0284C7] text-white">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(circle at 80% 25%, rgba(250,204,21,0.5) 0%, transparent 45%), radial-gradient(circle at 15% 85%, rgba(56,189,248,0.55) 0%, transparent 42%)',
          }}
        />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 py-7">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-emerald-50/90 mb-3" aria-label="Breadcrumb">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-white cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-100/70" />
            <button
              type="button"
              onClick={clearFilters}
              className="hover:text-white cursor-pointer"
            >
              Internships
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-100/70" />
            <span className="text-white font-semibold">
              {locationLabel ? `Internships in ${locationLabel}` : 'All Internships'}
            </span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15] mb-1">
                Paid Campus &amp; Remote Opportunities
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50 mt-1">
                Latest paid internships tailored for final-year students and freshers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A] text-xs font-extrabold whitespace-nowrap shrink-0 shadow-sm transition-colors cursor-pointer"
            >
              <span>Browse Jobs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6">

        {/* Mobile filter toggle */}
        <div className="lg:hidden mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-[#111827] shadow-sm cursor-pointer"
          >
            <Filter className="w-4 h-4 text-[#008BDC]" />
            Filters
            {hasFilters && <span className="w-2 h-2 rounded-full bg-[#008BDC]" />}
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)_268px] gap-5 items-start">
          {/* Left Sticky Filter Column */}
          <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block space-y-3.5 lg:sticky lg:top-20`}>
            <SearchAlertButton alertKey={alertKey} />

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
              <div className="flex items-center justify-center gap-1.5 relative">
                <Filter className="w-4 h-4 text-[#008BDC]" />
                <h2 className="font-display text-sm font-bold text-[#111827]">Filters</h2>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="absolute right-0 text-[11px] font-semibold text-[#008BDC] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">Profile</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="e.g. Marketing, Python"
                    className="w-full pl-8 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">Location</label>
                <LocationChipInput
                  value={location}
                  placeholder="e.g. Chennai, Pune"
                  onChange={setLocation}
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={workMode === 'Remote'}
                    onChange={(e) => setWorkMode(e.target.checked ? 'Remote' : '')}
                    className="w-4 h-4 rounded border-slate-300 accent-[#008BDC] cursor-pointer"
                  />
                  Include work from home also
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={maxDuration === '3'}
                    onChange={(e) => setMaxDuration(e.target.checked ? '3' : '')}
                    className="w-4 h-4 rounded border-slate-300 accent-[#008BDC] cursor-pointer"
                  />
                  Short duration (up to 3 mo)
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={savedOnly}
                    onChange={(e) => setSavedOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-[#008BDC] cursor-pointer"
                  />
                  Saved internships only ({savedInternships.length})
                </label>
              </div>

              <div className="pt-1">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#1F2937]">
                    Desired minimum monthly stipend (₹)
                  </label>
                  {minStipend > 0 && (
                    <span className="text-[11px] font-bold text-[#008BDC] tabular-nums shrink-0 ml-2">
                      ₹{minStipend / 1000}K+
                    </span>
                  )}
                </div>
                <input
                  type="range"
                  min={0}
                  max={20000}
                  step={5000}
                  value={minStipend}
                  onChange={(e) => setMinStipend(Number(e.target.value))}
                  aria-label="Minimum monthly stipend"
                  className="w-full h-1.5 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-[#008BDC]"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1.5 tabular-nums">
                  <span>0</span>
                  <span>5K</span>
                  <span>10K</span>
                  <span>15K</span>
                  <span>20K</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMoreFilters((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer pt-1"
              >
                <span>{showMoreFilters ? 'Hide more filters' : 'View more filters'}</span>
                {showMoreFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showMoreFilters && (
                <div className="space-y-3.5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">Category</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                    >
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">Max Duration</label>
                    <select
                      value={maxDuration}
                      onChange={(e) => setMaxDuration(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                    >
                      <option value="">Any Duration</option>
                      <option value="3">Up to 3 months</option>
                      <option value="4">Up to 4 months</option>
                      <option value="6">Up to 6 months</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">Skill</label>
                    <input
                      type="text"
                      value={skill}
                      onChange={(e) => setSkill(e.target.value)}
                      placeholder="Python, Figma, SQL..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                    />
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Center Feed Column */}
          <div className="min-w-0 space-y-4">
            {/* Vibrant Internships Spotlight Card */}
            <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-[#E6FBF6] via-[#EFF9FF] to-[#FFF9EB] p-5 sm:p-6 shadow-[0_2px_10px_rgba(13,148,136,0.08)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0B1F3A]">
                    Get Internship &amp; Job Preparation Ready
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1">
                    Explore guided CareerConnect Certification Courses and the MIT Universal AI roadmap.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-md bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-xs">
                  Tracks
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0D9488]" />
                  Self-paced roadmaps
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-[#0070C9]" />
                  Dedicated PDF Resume Folders
                </span>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  Choose from Web Dev, Python, Data Science, UI/UX, Marketing &amp; more
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('trainings')}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <span>Explore tracks</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Internship Listings */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((k) => (
                  <div key={k} className="bg-white border border-slate-200 rounded-2xl p-6 h-40 animate-pulse" />
                ))}
              </div>
            ) : displayedInternships.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <p className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">
                  {savedOnly ? 'No saved internships match your filters' : 'No matching internships found'}
                </p>
                <p className="text-sm text-slate-600 mb-4">
                  {savedOnly
                    ? 'Tap the bookmark icon on any internship card to save it for later.'
                    : 'Try adjusting your stipend range or clearing active filters.'}
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              displayedInternships.map((item) => {
                const bookmarked = isSaved('internship', item.id);
                return (
                <article
                  key={item.id}
                  onClick={() => onNavigate('internship-details', item.id)}
                  className="relative overflow-hidden bg-white border border-emerald-100 rounded-2xl p-5 sm:p-6 hover:border-[#0D9488]/60 hover:shadow-[0_10px_28px_rgba(13,148,136,0.10)] transition-all cursor-pointer group"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#059669] via-[#0D9488] to-[#0284C7] opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display text-[17px] font-bold text-[#0B1F3A] group-hover:text-[#0F766E] transition-colors leading-snug">
                        {item.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs sm:text-[13px] font-medium text-slate-600 inline-flex items-center gap-1">
                          {item.companyName}
                          {item.companyVerified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" aria-label="Verified" />
                          )}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-emerald-200 text-emerald-700 bg-emerald-50 text-[10px] font-semibold">
                          Actively hiring
                        </span>
                        {item.matchScore !== undefined && item.matchScore > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-semibold tabular-nums">
                            {item.matchScore}% match
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaved('internship', item.id);
                        }}
                        aria-label={bookmarked ? `Remove ${item.title} from saved internships` : `Save ${item.title}`}
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                          bookmarked
                            ? 'bg-emerald-50 border-[#0D9488] text-[#0D9488]'
                            : 'bg-white border-slate-200 text-slate-400 hover:border-[#0D9488] hover:text-[#0D9488]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-[#0D9488]' : ''}`} />
                      </button>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#059669] to-[#0D9488] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Building2 className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Compact Meta Row */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 mt-4 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {item.location} ({item.workMode})
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                      <Banknote className="w-3.5 h-3.5 text-slate-400" />
                      {formatStipend(item.stipendMonthly)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {item.durationMonths} Months
                    </span>
                  </div>

                  {/* Single-line snippet */}
                  <p className="flex items-start gap-1.5 text-xs text-slate-600 mt-3 leading-relaxed">
                    <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span className="line-clamp-1">{item.description}</span>
                  </p>

                  {/* Skills & Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {item.skillsRequired.join('  •  ')}
                    </p>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-slate-400 tabular-nums hidden sm:inline">
                        Apply by {formatDate(item.deadline)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#008BDC] group-hover:underline">
                        View details
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
                );
              })
            )}

            {!loading && (
              <PaginationBar
                page={page}
                totalPages={totalPages}
                total={totalInternships}
                pageSize={PAGE_LIMIT}
                onPageChange={handlePageChange}
              />
            )}
          </div>

          {/* Right Sticky Promo Rail */}
          <aside className="hidden xl:block">
            <ListingRailCard variant="internships" onNavigate={(page) => onNavigate(page)} />
          </aside>
        </div>
      </div>
    </div>
  );
}

export function OpportunityDetailsPage({
  type,
  id,
  user,
  onNavigate,
}: {
  type: 'job' | 'internship';
  id: string;
  user: PublicUser | null;
  onNavigate: (page: PageRoute, id?: string) => void;
}) {
  const [job, setJob] = useState<JobPosting | null>(null);
  const [internship, setInternship] = useState<InternshipPosting | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isSaved, toggleSaved } = useSavedOpportunities();
  const bookmarked = isSaved(type, id);

  useEffect(() => {
    setLoading(true);
    setError(null);
    if (type === 'job') {
      apiRequest<{ job: JobPosting; company: Company | null; alreadyApplied: boolean }>(`/api/jobs/${id}`)
        .then((d) => {
          setJob(d.job);
          setCompany(d.company);
          setAlreadyApplied(d.alreadyApplied);
        })
        .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load job details.'))
        .finally(() => setLoading(false));
    } else {
      apiRequest<{ internship: InternshipPosting; company: Company | null; alreadyApplied: boolean }>(`/api/internships/${id}`)
        .then((d) => {
          setInternship(d.internship);
          setCompany(d.company);
          setAlreadyApplied(d.alreadyApplied);
        })
        .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load internship details.'))
        .finally(() => setLoading(false));
    }
  }, [type, id]);

  if (loading) {
    return <div className="max-w-[1000px] mx-auto px-4 py-16 text-sm text-slate-500">Loading details...</div>;
  }
  if (error || (type === 'job' && !job) || (type === 'internship' && !internship)) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 py-16">
        <p className="text-red-700 text-sm mb-4">{error ?? 'Opportunity not found.'}</p>
        <button type="button" onClick={() => onNavigate(type === 'job' ? 'jobs' : 'internships')} className="text-sm font-semibold text-[#008BDC] hover:underline cursor-pointer">
          Back to listings
        </button>
      </div>
    );
  }

  const title = type === 'job' ? job!.title : internship!.title;
  const location = type === 'job' ? job!.location : internship!.location;
  const workMode = type === 'job' ? job!.workMode : internship!.workMode;
  const description = type === 'job' ? job!.description : internship!.description;
  const qualification = type === 'job' ? job!.qualification : internship!.qualification;
  const skillsRequired = type === 'job' ? job!.skillsRequired : internship!.skillsRequired;
  const deadline = type === 'job' ? job!.deadline : internship!.deadline;
  const openings = type === 'job' ? job!.openings : internship!.openings;
  const categoryName = type === 'job' ? job!.categoryName : internship!.categoryName;
  const safeWebsite = company ? safeHref(company.website) : null;

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate(type === 'job' ? 'jobs' : 'internships')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {type === 'job' ? 'Jobs' : 'Internships'}
      </button>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-7 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-semibold text-slate-800">{company?.name}</span>
              {company?.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#008BDC]" />}
              <span aria-hidden="true">·</span>
              <span>{categoryName}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">{title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 mt-3 tabular-nums">
              <span>{location}</span>
              <span aria-hidden="true">·</span>
              <span>{workMode}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#0B1F3A]">
                {type === 'job'
                  ? formatSalaryRange(job!.salaryMin, job!.salaryMax)
                  : `${formatStipend(internship!.stipendMonthly)} · ${internship!.durationMonths} months`}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-2">Role Overview</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{description}</p>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-3">
              {type === 'job' ? 'Key Responsibilities' : 'Internship Perks'}
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
              {(type === 'job' ? job!.responsibilities : internship!.perks).map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-2">Eligibility &amp; Required Skills</h2>
            <p className="text-sm text-slate-700 mb-3">
              <span className="font-semibold">Qualification:</span> {qualification}
            </p>
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Skills:</span> {skillsRequired.join(' · ')}
            </p>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="space-y-2 text-sm text-slate-600 tabular-nums">
              <div className="flex justify-between">
                <span>Openings</span>
                <span className="font-semibold text-[#0B1F3A]">{openings}</span>
              </div>
              <div className="flex justify-between">
                <span>Deadline</span>
                <span className="font-semibold text-[#0B1F3A]">{formatDate(deadline)}</span>
              </div>
              {type === 'job' && (
                <div className="flex justify-between">
                  <span>Experience</span>
                  <span className="font-semibold text-[#0B1F3A]">{job!.experienceLevel}</span>
                </div>
              )}
            </div>

            {alreadyApplied ? (
              <button
                type="button"
                onClick={() => onNavigate('my-applications')}
                className="w-full py-2.5 text-sm font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg cursor-pointer"
              >
                Already Applied — View Status
              </button>
            ) : user?.role === 'student' ? (
              <button
                type="button"
                onClick={() => onNavigate(type === 'job' ? 'apply-job' : 'apply-internship', id)}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] transition-colors cursor-pointer"
              >
                Apply Now
              </button>
            ) : user ? (
              <p className="text-xs text-slate-500 text-center">
                Signed in as {user.role}. Only student accounts can apply for listings.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(type === 'job' ? 'apply-job' : 'apply-internship', id)}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] transition-colors cursor-pointer"
              >
                Apply Now
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleSaved(type, id)}
              className={`w-full py-2.5 text-sm font-semibold rounded-lg border inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                bookmarked
                  ? 'bg-[#EAF3FF] border-[#008BDC] text-[#008BDC]'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-[#008BDC]' : ''}`} />
              {bookmarked ? 'Saved' : `Save ${type === 'job' ? 'Job' : 'Internship'}`}
            </button>
          </div>

          {company && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">{company.name}</h3>
                {company.isVerified && <ShieldCheck className="w-4 h-4 text-[#008BDC]" />}
              </div>
              <p className="text-xs text-slate-500">{company.industry} · {company.size}</p>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">{company.description}</p>
              {safeWebsite && (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs font-semibold text-[#008BDC] hover:underline pt-2"
                >
                  Visit company website
                </a>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export function ApplyOpportunityPage({
  type,
  id,
  user,
  onNavigate,
}: {
  type: 'job' | 'internship';
  id: string;
  user: PublicUser | null;
  onNavigate: (page: PageRoute, id?: string) => void;
}) {
  const [job, setJob] = useState<JobPosting | null>(null);
  const [internship, setInternship] = useState<InternshipPosting | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [folders, setFolders] = useState<ResumeFolder[]>([]);
  const [uploadFolderId, setUploadFolderId] = useState('');
  const [resumeId, setResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneAppId, setDoneAppId] = useState<string | null>(null);

  const isStudent = user?.role === 'student';

  useEffect(() => {
    setLoading(true);
    setError(null);
    const endpoint = type === 'job' ? `/api/jobs/${id}` : `/api/internships/${id}`;
    const oppPromise =
      type === 'job'
        ? apiRequest<{ job: JobPosting; company: Company | null; alreadyApplied: boolean }>(endpoint)
        : apiRequest<{ internship: InternshipPosting; company: Company | null; alreadyApplied: boolean }>(endpoint);

    const profilePromise = isStudent
      ? apiRequest<{
          resumes: ResumeRecord[];
          folders?: ResumeFolder[];
          profile: { activeResumeId: string | null };
        }>('/api/student/profile')
      : Promise.resolve(null);

    Promise.all([oppPromise, profilePromise])
      .then(([opp, st]) => {
        if (type === 'job' && 'job' in opp) {
          setJob(opp.job);
        } else if (type === 'internship' && 'internship' in opp) {
          setInternship(opp.internship);
        }
        setCompany(opp.company ?? null);
        setAlreadyApplied(Boolean(opp.alreadyApplied));
        if (st) {
          setResumes(st.resumes.map((r) => ({ ...r, folderId: r.folderId ?? null })));
          setFolders(st.folders ?? []);
          setResumeId(st.profile.activeResumeId ?? st.resumes[0]?.id ?? '');
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load application page.'))
      .finally(() => setLoading(false));
  }, [type, id, isStudent]);

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file.');
      return;
    }
    setUploading(true);
    setError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest<{ resume: ResumeRecord }>('/api/student/resume', {
          method: 'POST',
          body: {
            fileName: file.name,
            contentBase64: String(reader.result),
            folderId: uploadFolderId || null,
          },
        });
        setResumes((prev) => [res.resume, ...prev]);
        setResumeId(res.resume.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Resume upload failed.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ application: { id: string } }>('/api/applications', {
        method: 'POST',
        body: { type, postingId: id, resumeId: resumeId || null, coverLetter, availability },
      });
      setDoneAppId(res.application.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const activePosting = type === 'job' ? job : internship;
  const title = activePosting?.title ?? 'Opportunity';
  const companyName = company?.name ?? activePosting?.companyName ?? '';
  const initials = (companyName || 'CC')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  if (doneAppId) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">Application Submitted</h1>
          <p className="text-sm text-slate-600">
            Your application for <span className="font-semibold text-slate-900">{title}</span> at {companyName} has been received.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('application-tracking', doneAppId)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] cursor-pointer"
            >
              Track Status
            </button>
            <button
              type="button"
              onClick={() => onNavigate('my-applications')}
              className="px-4 py-2 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              My Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-140px)] bg-[#F5F7FA] py-6 sm:py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Top Modal-Style Header */}
        <div className="relative flex items-center justify-center px-12 py-4 border-b border-slate-200 bg-[#FAFBFD]">
          <h1 className="text-sm sm:text-base font-medium text-[#1E242B] text-center truncate">
            Applying to <span className="font-semibold">{title}</span> {type === 'job' ? 'job' : 'internship'}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate(type === 'job' ? 'job-details' : 'internship-details', id)}
            aria-label="Close application view"
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-[#1E242B] hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 space-y-4">
            <div className="h-7 w-1/2 bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-1/3 bg-slate-100 rounded animate-pulse" />
            <div className="h-28 bg-slate-100 rounded-xl animate-pulse" />
          </div>
        ) : !activePosting ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-rose-700">{error ?? 'Opportunity could not be loaded.'}</p>
            <button
              type="button"
              onClick={() => onNavigate(type === 'job' ? 'jobs' : 'internships')}
              className="text-sm font-semibold text-[#008BDC] hover:underline cursor-pointer"
            >
              Back to {type === 'job' ? 'Jobs' : 'Internships'}
            </button>
          </div>
        ) : (
          <>
            {/* Top Role Summary Section */}
            <div className="px-6 sm:px-8 py-6 border-b border-slate-100">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1E242B] leading-snug">
                    {activePosting.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-600">{companyName}</span>
                    {company?.isVerified && (
                      <ShieldCheck className="w-4 h-4 text-[#008BDC] shrink-0" />
                    )}
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EAF5FF] text-[#008BDC] text-[11px] font-semibold">
                      Actively hiring
                    </span>
                  </div>
                </div>

                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00559B] to-[#008BDC] text-white font-display font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                  {initials || 'CC'}
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-sm text-slate-600">
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Banknote className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    {type === 'job'
                      ? formatSalaryRange(job!.salaryMin, job!.salaryMax)
                      : formatStipend(internship!.stipendMonthly)}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    {activePosting.workMode === 'Remote' ? 'Work from home' : activePosting.location}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  {type === 'job' ? (
                    <>
                      <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{job!.experienceLevel}</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{internship!.durationMonths} months</span>
                    </>
                  )}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  Deadline: {formatDate(activePosting.deadline)}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                  {activePosting.workMode}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium tabular-nums">
                  {activePosting.openings} {activePosting.openings === 1 ? 'vacancy' : 'vacancies'}
                </span>
              </div>
            </div>

            {/* Structured About Section */}
            <div className="px-6 sm:px-8 py-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-lg font-bold text-[#1E242B]">
                  About the {type === 'job' ? 'job' : 'internship'}
                </h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Role Summary
                </span>
              </div>

              {/* Role Overview */}
              <div>
                <h4 className="text-sm font-bold text-[#1E242B] mb-2">Role Overview:</h4>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
                  <li>{activePosting.description}</li>
                  {(type === 'job' ? job!.responsibilities : internship!.perks)
                    .slice(0, 3)
                    .map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                </ul>
              </div>

              {/* Requirements */}
              <div>
                <h4 className="text-sm font-bold text-[#1E242B] mb-2">Requirements:</h4>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
                  <li>
                    <span className="font-semibold">Qualification:</span> {activePosting.qualification}
                  </li>
                  {type === 'job' && (
                    <li>
                      <span className="font-semibold">Experience:</span> {job!.experienceLevel}
                    </li>
                  )}
                  <li>
                    <span className="font-semibold">Skills:</span>{' '}
                    {activePosting.skillsRequired.join(', ')}.
                  </li>
                </ul>
              </div>

              {/* About Company */}
              <div>
                <h4 className="text-sm font-bold text-[#1E242B] mb-2">About {companyName}:</h4>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
                  <li>
                    {company?.description ||
                      `${companyName} is hiring for ${activePosting.categoryName} opportunities on CareerConnect.`}
                  </li>
                  <li>
                    <span className="font-semibold">Details on CareerConnect:</span>{' '}
                    {[
                      company?.industry,
                      company?.size ? `Team size: ${company.size}` : null,
                      company?.isVerified ? 'Verified Employer' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || `Category: ${activePosting.categoryName}`}
                  </li>
                </ul>
              </div>

              <p className="text-sm text-slate-600 pt-1">
                View full {type === 'job' ? 'job' : 'internship'} description -{' '}
                <button
                  type="button"
                  onClick={() => onNavigate(type === 'job' ? 'job-details' : 'internship-details', id)}
                  className="font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
                >
                  here
                </button>
                .
              </p>
            </div>

            {/* Soft Sky-Blue Apply Band */}
            <div className="px-6 sm:px-8 py-7 bg-[#EEF8FF] border-t border-[#DCEBF7]">
              {alreadyApplied ? (
                <div className="text-center space-y-3 py-2">
                  <p className="font-display text-lg font-bold text-[#0B1F3A]">
                    You have already applied to this role
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('my-applications')}
                    className="inline-flex items-center px-6 py-2.5 rounded-lg bg-[#008BDC] hover:bg-[#0073B8] text-white text-sm font-bold cursor-pointer"
                  >
                    View My Applications
                  </button>
                </div>
              ) : isStudent ? (
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1E242B] mb-1">
                    Interested? Apply now
                  </h3>
                  <p className="text-xs text-slate-600 mb-5">
                    Attach your PDF resume and share a brief note highlighting why you fit this role.
                  </p>

                  {error && (
                    <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Select PDF Resume
                      </label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <select
                          value={resumeId}
                          onChange={(e) => setResumeId(e.target.value)}
                          className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                        >
                          <option value="">No resume attached (optional)</option>
                          {resumes.map((r) => {
                            const folderName = r.folderId
                              ? folders.find((f) => f.id === r.folderId)?.name
                              : null;
                            const label =
                              folders.length > 0
                                ? `${r.originalName} — ${folderName ?? 'Unfiled'}`
                                : r.originalName;
                            return (
                              <option key={r.id} value={r.id}>
                                {label}
                              </option>
                            );
                          })}
                        </select>
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0">
                          <Upload className="w-4 h-4" />
                          {uploading ? 'Uploading...' : 'Upload PDF'}
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            className="hidden"
                            onChange={handleResumeUpload}
                          />
                        </label>
                      </div>
                      {folders.length > 0 && (
                        <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2">
                          <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                            Save new uploads to folder:
                          </span>
                          <select
                            value={uploadFolderId}
                            onChange={(e) => setUploadFolderId(e.target.value)}
                            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-[#008BDC]"
                          >
                            <option value="">Unfiled</option>
                            {folders.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      {resumeId && (
                        <p className="text-xs text-emerald-700 mt-1.5 inline-flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" />
                          Attached resume will be shared securely with the hiring team.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Availability to Join
                      </label>
                      <select
                        value={availability}
                        onChange={(e) => setAvailability(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                      >
                        <option value="Immediate">Immediate</option>
                        <option value="Within 15 days">Within 15 days</option>
                        <option value="Within 30 days">Within 30 days</option>
                        <option value="After final exams">After final exams</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Cover Letter / Statement of Interest
                      </label>
                      <textarea
                        rows={4}
                        required
                        minLength={20}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] bg-white"
                        placeholder="Summarize your relevant academic projects, technical skills, and why you're interested in this role..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 text-sm font-bold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Submitting Application...' : 'Submit Application'}
                    </button>
                  </form>
                </div>
              ) : user ? (
                <div className="text-center space-y-2 py-2">
                  <h3 className="font-display text-lg font-bold text-[#1E242B]">
                    Student account required
                  </h3>
                  <p className="text-sm text-slate-600">
                    You are signed in as an <span className="font-semibold capitalize">{user.role}</span>. Only student accounts can apply for job and internship listings.
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-3 py-2">
                  <h3 className="font-display text-xl font-bold text-[#1E242B]">
                    Interested? Apply now
                  </h3>
                  <div className="flex flex-col items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('login')}
                      className="w-full max-w-sm py-3 px-5 rounded-lg bg-[#008BDC] hover:bg-[#0073B8] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      Sign in with Email to Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('register-student')}
                      className="text-sm font-semibold text-[#008BDC] underline underline-offset-2 hover:text-[#0069B4] cursor-pointer"
                    >
                      Create a Student Account
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1">
                    Use your CareerConnect student account to attach your PDF resume and track application status.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
