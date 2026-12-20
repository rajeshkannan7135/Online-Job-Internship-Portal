import React, { useEffect, useState } from 'react';
import { ArrowRight, MapPin, Search, ShieldCheck, Briefcase, GraduationCap, Building2 } from 'lucide-react';
import { apiRequest, formatSalaryRange, formatStipend } from '../lib/api.ts';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import type { InternshipPosting, JobPosting, PageRoute, PortalPublicStats } from '../types.ts';

interface HomePageProps {
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (type: 'jobs' | 'internships', query: string, location: string) => void;
}

export function HomePage({ onNavigate, onQuickSearch }: HomePageProps) {
  const [searchType, setSearchType] = useState<'jobs' | 'internships'>('jobs');
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [stats, setStats] = useState<PortalPublicStats | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [internships, setInternships] = useState<InternshipPosting[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<PortalPublicStats>('/api/public/stats'),
      apiRequest<{ jobs: JobPosting[] }>('/api/jobs'),
      apiRequest<{ internships: InternshipPosting[] }>('/api/internships'),
    ])
      .then(([s, j, i]) => {
        if (!active) return;
        setStats(s);
        setJobs(j.jobs.slice(0, 6));
        setInternships(i.internships.slice(0, 6));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(searchType, query.trim(), location.trim());
  };

  return (
    <div>
      {/* Hero Section — balanced 2-column split with dominant focal image */}
      <section className="bg-[#0B1F3A] text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 lg:py-12 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1 className="font-display text-[clamp(2rem,3.4vw,3.15rem)] font-bold leading-[1.1] tracking-tight text-white mb-4">
              Connect students and freshers with verified careers
            </h1>
            <p className="text-base text-slate-200/90 leading-relaxed max-w-xl mb-6">
              Search full-time graduate roles and hands-on internships, upload your PDF resume once, and track every application status transparently.
            </p>

            {/* Functional Search Bar */}
            <form onSubmit={handleSearch} className="bg-white rounded-xl p-2 shadow-lg text-slate-900">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-2 w-fit">
                <button
                  type="button"
                  onClick={() => setSearchType('jobs')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    searchType === 'jobs' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Jobs
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType('internships')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    searchType === 'internships' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Internships
                </button>
              </div>
              <div className="grid sm:grid-cols-[1fr_160px_auto] gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Role, skill (Python, SQL, React)"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-6">
            <div className="h-[260px] sm:h-[320px] lg:h-[360px] rounded-xl overflow-hidden border border-white/10">
              <ImageWithFallback
                src="/src/assets/images/hero_career_campus_1797754247064.jpg"
                alt="University graduates and hiring teams collaborating inside a sunlit modern office atrium"
                className="w-full h-full object-cover"
                fallbackTitle="CareerConnect Placement Hub"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column live KPI strip below hero split */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-display text-3xl font-bold text-[#0B1F3A] tabular-nums">
              {stats ? stats.activeJobs : '—'}
            </p>
            <p className="text-sm text-slate-600 mt-1">Approved Job Openings</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#0B1F3A] tabular-nums">
              {stats ? stats.activeInternships : '—'}
            </p>
            <p className="text-sm text-slate-600 mt-1">Active Internships</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#0B1F3A] tabular-nums">
              {stats ? stats.verifiedCompanies : '—'}
            </p>
            <p className="text-sm text-slate-600 mt-1">Verified Employers</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#0B1F3A] tabular-nums">
              {stats ? stats.categoriesCount : '—'}
            </p>
            <p className="text-sm text-slate-600 mt-1">Career Categories</p>
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              Featured graduate jobs
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Full-time fresher and entry-level roles verified by portal administrators.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse all jobs
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <button
              key={job.id}
              type="button"
              onClick={() => onNavigate('job-details', job.id)}
              className="text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-[#1D4ED8]/50 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-slate-700">{job.companyName}</span>
                {job.companyVerified && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" aria-label="Verified company" />
                )}
                <span aria-hidden="true">·</span>
                <span>{job.categoryName}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A] group-hover:text-[#1D4ED8] transition-colors">
                {job.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-3 tabular-nums">
                <span>{job.location}</span>
                <span aria-hidden="true">·</span>
                <span>{job.workMode}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#0B1F3A]">
                  {formatSalaryRange(job.salaryMin, job.salaryMax)}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                {job.description}
              </p>
              <p className="text-xs text-slate-500 mt-4">
                Skills: {job.skillsRequired.slice(0, 4).join(' · ')}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Internships */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              Latest internships
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Structured 3 to 6 month paid internships for final-year BCA, B.Sc CS, MCA, and engineering students.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('internships')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse all internships
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {internships.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate('internship-details', item.id)}
              className="text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-[#1D4ED8]/50 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-slate-700">{item.companyName}</span>
                {item.companyVerified && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" aria-label="Verified company" />
                )}
                <span aria-hidden="true">·</span>
                <span>{item.durationMonths} months</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A] group-hover:text-[#1D4ED8] transition-colors">
                {item.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-3 tabular-nums">
                <span>{item.location}</span>
                <span aria-hidden="true">·</span>
                <span>{item.workMode}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#0B1F3A]">
                  {formatStipend(item.stipendMonthly)}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                {item.description}
              </p>
              <p className="text-xs text-slate-500 mt-4">
                Skills: {item.skillsRequired.slice(0, 4).join(' · ')}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Role Workflows Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-20">
        <div className="grid lg:grid-cols-2 gap-10 items-stretch">
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
            <ImageWithFallback
              src="/src/assets/images/student_workspace_1797754247722.jpg"
              alt="Computer science student preparing applications on a laptop"
              className="w-full h-56 object-cover"
              fallbackTitle="Student Career Desk"
            />
            <div className="p-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] mb-2">
                <GraduationCap className="w-4 h-4" />
                For Students &amp; Freshers
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A] mb-3">
                Build your profile, apply once, track every step
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Maintain your academic qualifications, technical skills, and PDF resume. Filter jobs by salary or stipend, see skill-matched recommendations, and receive notifications when recruiters shortlist you.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('register-student')}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Register as Student
              </button>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
            <ImageWithFallback
              src="/src/assets/images/employer_interview_1797754248215.jpg"
              alt="Hiring manager interviewing a graduate candidate"
              className="w-full h-56 object-cover"
              fallbackTitle="Employer Hiring Desk"
            />
            <div className="p-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A] mb-2">
                <Building2 className="w-4 h-4" />
                For Employers &amp; Recruiters
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A] mb-3">
                Publish vacancies and shortlist verified talent
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Create your company profile, publish full-time jobs and internships, inspect candidate education and PDF resumes, and update statuses from review to selection with automated candidate alerts.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('register-employer')}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] transition-colors cursor-pointer"
              >
                Register as Employer
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BCA Project Documentation Banner */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] mb-2">
              <Briefcase className="w-4 h-4" />
              BCA Final-Year Academic Reference
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A] mb-2">
              Step-by-step Django &amp; MySQL implementation guide included
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Access all 24 beginner-friendly setup steps starting from Python, VS Code, and MySQL Workbench installation, downloadable <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">careerconnect_db</code> SQL scripts, Django models, and DFD/ER/UML diagrams.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('project-guide')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Project Guide
          </button>
        </div>
      </section>
    </div>
  );
}
