import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, MapPin, Search, ShieldCheck, Upload } from 'lucide-react';
import { apiRequest, formatDate, formatSalaryRange, formatStipend, safeHref } from '../lib/api.ts';
import type { Category, Company, InternshipPosting, JobPosting, PageRoute, PublicUser, ResumeRecord } from '../types.ts';

interface SearchProps {
  initialQuery?: string;
  initialLocation?: string;
  onNavigate: (page: PageRoute, id?: string) => void;
}

export function JobSearchPage({ initialQuery = '', initialLocation = '', onNavigate }: SearchProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const [categoryId, setCategoryId] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [skill, setSkill] = useState('');
  const [minSalary, setMinSalary] = useState('');

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/api/categories').then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (location.trim()) params.set('location', location.trim());
    if (categoryId) params.set('categoryId', categoryId);
    if (workMode) params.set('workMode', workMode);
    if (skill.trim()) params.set('skill', skill.trim());
    if (minSalary) params.set('minSalary', minSalary);

    setLoading(true);
    apiRequest<{ jobs: JobPosting[] }>(`/api/jobs?${params.toString()}`)
      .then((d) => setJobs(d.jobs))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [q, location, categoryId, workMode, skill, minSalary]);

  const clearFilters = () => {
    setQ('');
    setLocation('');
    setCategoryId('');
    setWorkMode('');
    setSkill('');
    setMinSalary('');
  };

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F8FAFC]">
      <aside className="w-full lg:w-72 lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 lg:p-6 space-y-4 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Job Filters</h2>
          <button type="button" onClick={clearFilters} className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
            Reset
          </button>
        </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Keyword</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Title or company"
                className="w-full pl-8 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Bengaluru, Mumbai..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Work Mode</label>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white"
            >
              <option value="">Any Mode</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Skill</label>
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="Django, MySQL, React..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Minimum Max Salary</label>
            <select
              value={minSalary}
              onChange={(e) => setMinSalary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white"
            >
              <option value="">Any Salary</option>
              <option value="400000">₹4 LPA+</option>
              <option value="500000">₹5 LPA+</option>
              <option value="600000">₹6 LPA+</option>
              <option value="700000">₹7 LPA+</option>
            </select>
          </div>
        </aside>

        <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-8 lg:py-10 space-y-4">
          <div className="mb-4">
            <h1 className="font-display text-3xl font-bold text-[#0B1F3A] mb-1">Job Search</h1>
            <p className="text-sm text-slate-600">
              Filter approved full-time positions by location, category, salary package, work mode, and skills.
            </p>
          </div>
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span className="tabular-nums">{loading ? 'Searching...' : `${jobs.length} jobs found`}</span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((k) => (
                <div key={k} className="bg-white border border-slate-200 rounded-xl p-6 h-36 animate-pulse" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">No matching jobs found</p>
              <p className="text-sm text-slate-600 mb-4">Try clearing some filters or broadening your keyword search.</p>
              <button type="button" onClick={clearFilters} className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer">
                Reset Filters
              </button>
            </div>
          ) : (
            jobs.map((job) => (
              <div key={job.id} className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#1D4ED8]/40 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-semibold text-slate-800">{job.companyName}</span>
                      {job.companyVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" aria-label="Verified" />}
                      <span aria-hidden="true">·</span>
                      <span>{job.categoryName}</span>
                      {job.matchScore !== undefined && job.matchScore > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700 tabular-nums">{job.matchScore}% skill match</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0B1F3A]">{job.title}</h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-2 tabular-nums">
                      <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.workMode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.experienceLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0B1F3A]">{formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">{job.description}</p>
                    <p className="text-xs text-slate-500 mt-3">
                      {job.skillsRequired.join(' · ')}
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('job-details', job.id)}
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      View Details
                    </button>
                    <span className="text-xs text-slate-500 tabular-nums">
                      Apply by {formatDate(job.deadline)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
    </div>
  );
}

export function InternshipSearchPage({ initialQuery = '', initialLocation = '', onNavigate }: SearchProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [internships, setInternships] = useState<InternshipPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const [categoryId, setCategoryId] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [skill, setSkill] = useState('');
  const [minStipend, setMinStipend] = useState('');
  const [maxDuration, setMaxDuration] = useState('');

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/api/categories').then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (location.trim()) params.set('location', location.trim());
    if (categoryId) params.set('categoryId', categoryId);
    if (workMode) params.set('workMode', workMode);
    if (skill.trim()) params.set('skill', skill.trim());
    if (minStipend) params.set('minStipend', minStipend);
    if (maxDuration) params.set('maxDuration', maxDuration);

    setLoading(true);
    apiRequest<{ internships: InternshipPosting[] }>(`/api/internships?${params.toString()}`)
      .then((d) => setInternships(d.internships))
      .catch(() => setInternships([]))
      .finally(() => setLoading(false));
  }, [q, location, categoryId, workMode, skill, minStipend, maxDuration]);

  const clearFilters = () => {
    setQ('');
    setLocation('');
    setCategoryId('');
    setWorkMode('');
    setSkill('');
    setMinStipend('');
    setMaxDuration('');
  };

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F8FAFC]">
      <aside className="w-full lg:w-72 lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 lg:p-6 space-y-4 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Internship Filters</h2>
          <button type="button" onClick={clearFilters} className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
            Reset
          </button>
        </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Keyword</label>
            <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title or company" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Chennai, Pune..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white">
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Work Mode</label>
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white">
              <option value="">Any Mode</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Minimum Stipend</label>
            <select value={minStipend} onChange={(e) => setMinStipend(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white">
              <option value="">Any Stipend</option>
              <option value="10000">₹10,000/mo+</option>
              <option value="15000">₹15,000/mo+</option>
              <option value="18000">₹18,000/mo+</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Max Duration</label>
            <select value={maxDuration} onChange={(e) => setMaxDuration(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white">
              <option value="">Any Duration</option>
              <option value="3">Up to 3 months</option>
              <option value="4">Up to 4 months</option>
              <option value="6">Up to 6 months</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Skill</label>
            <input type="text" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Python, Figma, SQL..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
          </div>
        </aside>

        <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-8 lg:py-10 space-y-4">
          <div className="mb-4">
            <h1 className="font-display text-3xl font-bold text-[#0B1F3A] mb-1">Internship Search</h1>
            <p className="text-sm text-slate-600">
              Discover paid internships tailored for final-year BCA, B.Sc, MCA, and engineering students.
            </p>
          </div>
          <p className="text-sm text-slate-600 tabular-nums">
            {loading ? 'Searching...' : `${internships.length} internships found`}
          </p>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((k) => (
                <div key={k} className="bg-white border border-slate-200 rounded-xl p-6 h-36 animate-pulse" />
              ))}
            </div>
          ) : internships.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">No matching internships found</p>
              <button type="button" onClick={clearFilters} className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer">
                Reset Filters
              </button>
            </div>
          ) : (
            internships.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#1D4ED8]/40 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-semibold text-slate-800">{item.companyName}</span>
                      {item.companyVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />}
                      <span aria-hidden="true">·</span>
                      <span>{item.categoryName}</span>
                      {item.matchScore !== undefined && item.matchScore > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700 tabular-nums">{item.matchScore}% skill match</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0B1F3A]">{item.title}</h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-2 tabular-nums">
                      <span>{item.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.workMode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.durationMonths} months</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0B1F3A]">{formatStipend(item.stipendMonthly)}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-3 line-clamp-2">{item.description}</p>
                    <p className="text-xs text-slate-500 mt-3">{item.skillsRequired.join(' · ')}</p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('internship-details', item.id)}
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      View Details
                    </button>
                    <span className="text-xs text-slate-500 tabular-nums">Apply by {formatDate(item.deadline)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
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
        <button type="button" onClick={() => onNavigate(type === 'job' ? 'jobs' : 'internships')} className="text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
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
              {company?.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />}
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
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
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
                onClick={() => onNavigate('login')}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Sign In as Student to Apply
              </button>
            )}
          </div>

          {company && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">{company.name}</h3>
                {company.isVerified && <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />}
              </div>
              <p className="text-xs text-slate-500">{company.industry} · {company.size}</p>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">{company.description}</p>
              {safeWebsite && (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs font-semibold text-[#1D4ED8] hover:underline pt-2"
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
  onNavigate,
}: {
  type: 'job' | 'internship';
  id: string;
  onNavigate: (page: PageRoute, id?: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [resumeId, setResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneAppId, setDoneAppId] = useState<string | null>(null);

  useEffect(() => {
    const endpoint = type === 'job' ? `/api/jobs/${id}` : `/api/internships/${id}`;
    Promise.all([
      apiRequest<Record<string, { title?: string; companyName?: string }>>(endpoint),
      apiRequest<{ resumes: ResumeRecord[]; profile: { activeResumeId: string | null } }>('/api/student/profile'),
    ])
      .then(([opp, st]) => {
        const item = type === 'job' ? opp.job : opp.internship;
        setTitle(item?.title ?? 'Opportunity');
        setCompanyName(item?.companyName ?? '');
        setResumes(st.resumes);
        setResumeId(st.profile.activeResumeId ?? st.resumes[0]?.id ?? '');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load application form.'));
  }, [type, id]);

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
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
          body: { fileName: file.name, contentBase64: String(reader.result) },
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

  if (doneAppId) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">Application Submitted</h1>
          <p className="text-sm text-slate-600">
            Your application for <span className="font-semibold text-slate-900">{title}</span> at {companyName} has been received.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('application-tracking', doneAppId)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] cursor-pointer"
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
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate(type === 'job' ? 'job-details' : 'internship-details', id)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Details
      </button>

      <div className="bg-white border border-slate-200 rounded-xl p-7 sm:p-8">
        <p className="text-xs font-semibold text-[#1D4ED8] mb-1">
          Apply for {type === 'job' ? 'Job' : 'Internship'}
        </p>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mb-1">{title}</h1>
        <p className="text-sm text-slate-600 mb-6">{companyName}</p>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Select PDF Resume</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white"
              >
                <option value="">No resume attached (optional)</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.originalName}</option>
                ))}
              </select>
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 cursor-pointer whitespace-nowrap">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload PDF'}
                <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={handleResumeUpload} />
              </label>
            </div>
            {resumeId && (
              <p className="text-xs text-emerald-700 mt-1.5 inline-flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                Attached resume will be shared securely with the hiring team.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Availability to Join</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] bg-white"
            >
              <option value="Immediate">Immediate</option>
              <option value="Within 15 days">Within 15 days</option>
              <option value="Within 30 days">Within 30 days</option>
              <option value="After final exams">After final exams</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Cover Letter / Statement of Interest</label>
            <textarea
              rows={5}
              required
              minLength={20}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              placeholder="Summarize your relevant academic projects, technical skills, and why you're interested in this role..."
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting Application...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
