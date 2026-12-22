import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Laptop,
  Layers,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DEGREE_TYPES,
  ONLINE_DEGREE_PROGRAMS,
  type DegreeType,
  type OnlineDegreeProgram,
} from '../data/onlineDegreesData.ts';
import { apiRequest } from '../lib/api.ts';
import type { PageRoute } from '../types.ts';

interface OnlineDegreesPageProps {
  initialDegree?: string;
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
}

const JOB_PLACES = ['Bengaluru', 'Delhi NCR', 'Hyderabad', 'Mumbai', 'Pune', 'Chennai', 'Kolkata', 'Kochi'];
const INTERNSHIP_PLACES = ['Bengaluru', 'Delhi NCR', 'Hyderabad', 'Mumbai', 'Chennai', 'Pune', 'Kolkata', 'Gurgaon'];
const FRESHER_PLACES = ['Bengaluru', 'Hyderabad', 'Pune', 'Mumbai', 'Chennai', 'Delhi NCR', 'Kochi'];

const JOB_TYPES = [
  { label: 'Software Developer Jobs', q: 'Developer', categoryId: 'cat_software', workMode: '' },
  { label: 'Data & Analytics Jobs', q: 'Analytics', categoryId: 'cat_data', workMode: '' },
  { label: 'Python Jobs', q: 'Python', categoryId: '', workMode: '' },
  { label: 'UI/UX Design Jobs', q: '', categoryId: 'cat_design', workMode: '' },
  { label: 'Cloud & DevOps Jobs', q: '', categoryId: 'cat_cloud', workMode: '' },
  { label: 'Digital Marketing Jobs', q: '', categoryId: 'cat_marketing', workMode: '' },
  { label: 'Remote Jobs', q: '', categoryId: '', workMode: 'Remote' },
  { label: 'QA & Testing Jobs', q: '', categoryId: 'cat_qa', workMode: '' },
];

const PLACEMENT_COURSES = [
  'Full Stack Development Course',
  'Data Science & Analytics Course',
  'UI/UX Design Course',
  'Cloud & DevOps Course',
  'Digital Marketing Course',
  'Cybersecurity Course',
];

const CERTIFICATION_COURSES = [
  'Full Stack Web Development with AI',
  'Programming with Python & AI',
  'Data Analytics with SQL & BI',
  'UI/UX Design with Figma & AI',
  'Digital Marketing & SEO',
  'Cloud Computing with AWS',
  'Cybersecurity Fundamentals',
  'Advanced Excel & Analytics',
];

function isDegreeType(value?: string): value is DegreeType {
  return Boolean(value && (DEGREE_TYPES as string[]).includes(value));
}

export function OnlineDegreesPage({
  initialDegree,
  onNavigate,
  onQuickSearch,
}: OnlineDegreesPageProps) {
  const [selectedDegree, setSelectedDegree] = useState<'All Degrees' | DegreeType>(() =>
    isDegreeType(initialDegree) ? initialDegree : 'All Degrees'
  );
  const [selectedPathway, setSelectedPathway] = useState<string>('All Pathways');
  const [detailProgram, setDetailProgram] = useState<OnlineDegreeProgram | null>(null);
  const [counsellingOpen, setCounsellingOpen] = useState(false);

  // Counselling inquiry state (real POST /api/contact)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [targetDegree, setTargetDegree] = useState<DegreeType>('Online MCA');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isDegreeType(initialDegree)) {
      setSelectedDegree(initialDegree);
      setTargetDegree(initialDegree);
      setSelectedPathway('All Pathways');
    } else if (initialDegree === '') {
      setSelectedDegree('All Degrees');
      setSelectedPathway('All Pathways');
    }
  }, [initialDegree]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (counsellingOpen) setCounsellingOpen(false);
        else if (detailProgram) setDetailProgram(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [counsellingOpen, detailProgram]);

  const pathwayOptions = useMemo(() => {
    const pool =
      selectedDegree === 'All Degrees'
        ? ONLINE_DEGREE_PROGRAMS
        : ONLINE_DEGREE_PROGRAMS.filter((p) => p.degreeType === selectedDegree);
    return Array.from(new Set(pool.map((p) => p.pathwayLabel)));
  }, [selectedDegree]);

  const filteredPrograms = useMemo(() => {
    return ONLINE_DEGREE_PROGRAMS.filter((p) => {
      const matchesDegree = selectedDegree === 'All Degrees' || p.degreeType === selectedDegree;
      const matchesPathway = selectedPathway === 'All Pathways' || p.pathwayLabel === selectedPathway;
      return matchesDegree && matchesPathway;
    });
  }, [selectedDegree, selectedPathway]);

  const scrollToPrograms = (degreeFilter?: 'All Degrees' | DegreeType) => {
    if (degreeFilter) {
      setSelectedDegree(degreeFilter);
      setSelectedPathway('All Pathways');
    }
    const el = document.getElementById('discover-degrees');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openCounselling = (presetDegree?: DegreeType, presetNote?: string) => {
    if (presetDegree) setTargetDegree(presetDegree);
    else if (selectedDegree !== 'All Degrees') setTargetDegree(selectedDegree);
    if (presetNote) setNotes(presetNote);
    setSubmitStatus(null);
    setCounsellingOpen(true);
  };

  const handleCounsellingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);
    setSubmitting(true);
    try {
      await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: {
          name: fullName.trim(),
          email: email.trim(),
          subject: `Online Degree Counselling: ${targetDegree}`,
          message: `Phone: ${phone.trim() || 'Not provided'}\nPreferred Degree: ${targetDegree}\nNotes: ${
            notes.trim() || 'Requesting structured guidance on online degree pathways and career alignment.'
          }`,
        },
      });
      setSubmitStatus({
        type: 'success',
        text: `Thanks ${fullName.trim() || 'there'}! Your counselling request for ${targetDegree} has been saved. Our advisor team will follow up via email.`,
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send your request right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white text-[#1E242B]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#E6F4FF] via-[#F4FAFF] to-white border-b border-[#DCEBF7]">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[#008BDC]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -left-20 w-80 h-80 rounded-full bg-[#00337C]/5 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#CBE4F8] text-xs font-semibold text-[#00559B] shadow-sm">
                  <Laptop className="w-3.5 h-3.5 text-[#008BDC]" />
                  100% online
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#CBE4F8] text-xs font-semibold text-[#00559B] shadow-sm">
                  <Clock className="w-3.5 h-3.5 text-[#008BDC]" />
                  Flexible study
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1] text-[#00337C]">
                  Make your next{' '}
                  <span className="text-[#008BDC]">career move</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                  Explore UGC-recognised online degree pathways tailored to software engineering, data
                  analytics, management, commerce, and communication roles.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToPrograms()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#00337C] hover:bg-[#00245C] text-white text-sm font-bold shadow-md shadow-[#00337C]/20 transition-colors cursor-pointer"
                >
                  Explore programs
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openCounselling()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-[#F0F8FF] text-[#00337C] border border-[#00337C]/25 text-sm font-bold transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#008BDC]" />
                  Get free counselling
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  7 degree pathways
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  16 structured curriculum tracks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Direct job &amp; internship links
                </span>
              </div>
            </div>

            {/* Right Visual with Floating Degree Pathway Badges */}
            <div className="lg:col-span-6 relative">
              <div className="relative max-w-lg mx-auto">
                <div className="rounded-3xl overflow-hidden border-4 border-white shadow-2xl shadow-[#00337C]/15 aspect-[4/3] bg-slate-100">
                  <img
                    src="/src/assets/images/student_workspace_1797754247722.jpg"
                    alt="Student exploring online degree pathways from a study workspace"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Discover Online Degrees Section */}
      <section id="discover-degrees" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 scroll-mt-16">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E242B]">
              Discover <span className="text-[#008BDC]">online degrees</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto">
              Structured pathway guides comparing syllabus focus, format, eligibility, and matching careers.
              Filter by degree type or specialization track below.
            </p>
          </div>

          {/* Two Dropdown Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-xl mx-auto">
            <div className="relative flex-1">
              <label htmlFor="degree-filter" className="sr-only">
                Online Degree
              </label>
              <select
                id="degree-filter"
                value={selectedDegree}
                onChange={(e) => {
                  const val = e.target.value as 'All Degrees' | DegreeType;
                  setSelectedDegree(val);
                  setSelectedPathway('All Pathways');
                }}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white pl-4 pr-10 py-2.5 text-sm font-medium text-[#1E242B] shadow-sm hover:border-[#008BDC]/60 focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15 cursor-pointer"
              >
                <option value="All Degrees">All Online Degrees</option>
                {DEGREE_TYPES.map((deg) => (
                  <option key={deg} value={deg}>
                    {deg}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            <div className="relative flex-1">
              <label htmlFor="pathway-filter" className="sr-only">
                Specialization Pathway
              </label>
              <select
                id="pathway-filter"
                value={selectedPathway}
                onChange={(e) => setSelectedPathway(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white pl-4 pr-10 py-2.5 text-sm font-medium text-[#1E242B] shadow-sm hover:border-[#008BDC]/60 focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15 cursor-pointer"
              >
                <option value="All Pathways">All Pathways</option>
                {pathwayOptions.map((pw) => (
                  <option key={pw} value={pw}>
                    {pw}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Quick Degree Switcher Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 cc-no-scrollbar">
            {(['All Degrees', ...DEGREE_TYPES] as const).map((deg) => {
              const active = selectedDegree === deg;
              return (
                <button
                  key={deg}
                  type="button"
                  onClick={() => {
                    setSelectedDegree(deg);
                    setSelectedPathway('All Pathways');
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#008BDC] border-[#008BDC] text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-[#008BDC] hover:text-[#008BDC]'
                  }`}
                >
                  {deg}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Program Cards Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPrograms.map((prog) => (
            <article
              key={prog.id}
              className="flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:border-[#008BDC]/40 transition-all overflow-hidden"
            >
              <div className="p-6 flex-1 flex flex-col">
                {/* Top Monogram Badge & Duration Tag */}
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="inline-flex items-center gap-3 px-3 py-2 rounded-xl border border-slate-200 bg-white shadow-xs">
                    <span
                      className={`w-10 h-10 rounded-lg bg-gradient-to-br ${prog.monogramColor} text-white font-display font-extrabold text-sm flex items-center justify-center tracking-wide shrink-0`}
                    >
                      {prog.monogram}
                    </span>
                    <div className="leading-tight pr-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Pathway Guide
                      </p>
                      <p className="text-xs font-bold text-[#1E242B]">{prog.degreeType}</p>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F0F7FC] text-[#00559B] text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[#008BDC]" />
                    {prog.duration}
                  </span>
                </div>

                {/* Title & Pathway */}
                <h3 className="font-display text-xl font-bold text-[#1E242B] leading-snug">
                  {prog.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-slate-400">{prog.pathwayLabel}</p>

                {/* Description */}
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{prog.description}</p>

                {/* Optional Knowledge Focus Row */}
                {prog.knowledgePartners && prog.knowledgePartners.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                      Knowledge Focus
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {prog.knowledgePartners.map((kp) => (
                        <div
                          key={kp.name}
                          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70"
                        >
                          <span className="text-[10px] font-extrabold tracking-wide px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[#00337C]">
                            {kp.code}
                          </span>
                          <span className="text-xs font-medium text-slate-700">{kp.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Program Format Notes */}
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Program Format
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {prog.formatNotes.map((note, idx) => (
                      <div key={note} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        {idx === 0 ? (
                          <GraduationCap className="w-3.5 h-3.5 text-[#008BDC] shrink-0" />
                        ) : idx === 1 ? (
                          <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        ) : idx === 2 ? (
                          <Layers className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        )}
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Action Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-white">
                <button
                  type="button"
                  onClick={() => setDetailProgram(prog)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-[#00A5EC] hover:bg-[#008BDC] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  View program
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredPrograms.length === 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-base font-bold text-[#1E242B]">No degree pathways matched this filter.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedDegree('All Degrees');
                setSelectedPathway('All Pathways');
              }}
              className="mt-3 text-sm font-semibold text-[#008BDC] hover:underline cursor-pointer"
            >
              Show all online degree pathways
            </button>
          </div>
        )}

        {/* Helpful disclaimer for honest framing */}
        <p className="mt-8 text-center text-xs text-slate-400">
          Note: These guides outline typical UGC-entitled online degree curricula and CareerConnect role alignment.
          They are informational pathways rather than official university admissions listings.
        </p>
      </section>

      {/* Bottom Warm-Grey Directory Band */}
      <section className="w-full bg-[#F7F7F5] border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          {/* Jobs by Places */}
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2.5">Jobs by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {JOB_PLACES.map((city) => (
                <React.Fragment key={`jb-city-${city}`}>
                  <button
                    type="button"
                    onClick={() => onQuickSearch('jobs', '', city)}
                    className="hover:text-[#008BDC] transition-colors cursor-pointer"
                  >
                    Jobs in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onQuickSearch('jobs', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Jobs by Type */}
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2.5">Jobs by Type</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {JOB_TYPES.map((jt) => (
                <React.Fragment key={jt.label}>
                  <button
                    type="button"
                    onClick={() => onQuickSearch('jobs', jt.q, '', jt.categoryId, jt.workMode)}
                    className="hover:text-[#008BDC] transition-colors cursor-pointer"
                  >
                    {jt.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onQuickSearch('jobs', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Fresher Jobs by Places */}
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2.5">Fresher Jobs by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {FRESHER_PLACES.map((city) => (
                <React.Fragment key={`fr-city-${city}`}>
                  <button
                    type="button"
                    onClick={() => onQuickSearch('jobs', 'Trainee', city)}
                    className="hover:text-[#008BDC] transition-colors cursor-pointer"
                  >
                    Fresher Jobs in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onQuickSearch('jobs', 'Trainee', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all fresher jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Placement Assistance Courses */}
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2.5">Placement Assistance Courses</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {PLACEMENT_COURSES.map((course) => (
                <React.Fragment key={course}>
                  <button
                    type="button"
                    onClick={() => onNavigate('trainings')}
                    className="hover:text-[#008BDC] transition-colors cursor-pointer"
                  >
                    {course}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('trainings')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all courses
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Certification Courses */}
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2.5">Certification Courses</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {CERTIFICATION_COURSES.map((course) => (
                <React.Fragment key={course}>
                  <button
                    type="button"
                    onClick={() => onNavigate('trainings')}
                    className="hover:text-[#008BDC] transition-colors cursor-pointer"
                  >
                    {course}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('trainings')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all certifications
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Internships by Places */}
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2.5">Internships by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {INTERNSHIP_PLACES.map((city) => (
                <React.Fragment key={`int-city-${city}`}>
                  <button
                    type="button"
                    onClick={() => onQuickSearch('internships', '', city)}
                    className="hover:text-[#008BDC] transition-colors cursor-pointer"
                  >
                    Internship in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onQuickSearch('internships', '', '', '', 'Remote')}
                className="hover:text-[#008BDC] transition-colors cursor-pointer"
              >
                Work From Home Internships
              </button>
              <span className="mx-2.5 text-slate-300">|</span>
              <button
                type="button"
                onClick={() => onQuickSearch('internships', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all internships
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Program Detail Modal */}
      {detailProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setDetailProgram(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="degree-detail-title"
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-white border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <span
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${detailProgram.monogramColor} text-white font-display font-extrabold text-base flex items-center justify-center shrink-0`}
                >
                  {detailProgram.monogram}
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#008BDC]">
                    {detailProgram.degreeType}
                  </p>
                  <h3 id="degree-detail-title" className="font-display text-lg sm:text-xl font-bold text-[#1E242B]">
                    {detailProgram.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{detailProgram.pathwayLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailProgram(null)}
                aria-label="Close program details"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm text-slate-600 leading-relaxed">{detailProgram.description}</p>

              {/* Quick Facts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#F4FAFF] border border-[#DCEBF7] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Duration</p>
                  <p className="text-sm font-bold text-[#00337C] mt-1">{detailProgram.duration}</p>
                </div>
                <div className="rounded-xl bg-[#F4FAFF] border border-[#DCEBF7] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Semesters</p>
                  <p className="text-sm font-bold text-[#00337C] mt-1">{detailProgram.semesters} Semesters</p>
                </div>
                <div className="rounded-xl bg-[#F4FAFF] border border-[#DCEBF7] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Mode</p>
                  <p className="text-sm font-bold text-[#00337C] mt-1">100% Online</p>
                </div>
              </div>

              {/* Eligibility */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Typical Eligibility
                </p>
                <p className="text-sm text-slate-700">{detailProgram.eligibility}</p>
              </div>

              {/* Core Subjects */}
              <div>
                <h4 className="inline-flex items-center gap-2 text-sm font-bold text-[#1E242B] mb-3">
                  <BookOpen className="w-4 h-4 text-[#008BDC]" />
                  Core Subjects &amp; Modules
                </h4>
                <ul className="space-y-2">
                  {detailProgram.coreSubjects.map((subj) => (
                    <li
                      key={subj}
                      className="flex items-start gap-2.5 text-sm text-slate-700 rounded-lg border border-slate-100 bg-white px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{subj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Career Roles */}
              <div>
                <h4 className="inline-flex items-center gap-2 text-sm font-bold text-[#1E242B] mb-3">
                  <Briefcase className="w-4 h-4 text-[#008BDC]" />
                  Target Career Roles
                </h4>
                <div className="flex flex-wrap gap-2">
                  {detailProgram.careerRoles.map((role) => (
                    <span
                      key={role}
                      className="px-3 py-1.5 rounded-full bg-[#EAF6FF] border border-[#CBE4F8] text-xs font-semibold text-[#00559B]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const prog = detailProgram;
                    setDetailProgram(null);
                    onQuickSearch('jobs', '', '', prog.categoryId, '');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#008BDC] hover:bg-[#0074B8] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Browse Matching Jobs
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const prog = detailProgram;
                    setDetailProgram(null);
                    onQuickSearch('internships', '', '', prog.categoryId, '');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#008BDC] text-[#1E242B] hover:text-[#008BDC] text-sm font-bold transition-colors cursor-pointer"
                >
                  Explore Internships
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const prog = detailProgram;
                    setDetailProgram(null);
                    openCounselling(
                      prog.degreeType,
                      `Interested in the ${prog.pathwayLabel} for ${prog.degreeType}.`
                    );
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#00337C] hover:bg-[#00245C] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Free Counselling
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Counselling Inquiry Modal */}
      {counsellingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setCounsellingOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="counselling-modal-title"
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 bg-gradient-to-r from-[#00337C] to-[#0069B4] text-white">
              <div>
                <h3 id="counselling-modal-title" className="font-display text-xl font-bold">
                  Get Free Degree Counselling
                </h3>
                <p className="text-xs text-sky-100 mt-1">
                  Share your goals and our team will suggest matching online degree tracks and CareerConnect roles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCounsellingOpen(false)}
                aria-label="Close counselling form"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCounsellingSubmit} className="p-6 space-y-4">
              {submitStatus && (
                <div
                  className={`rounded-lg px-4 py-3 text-sm font-medium ${
                    submitStatus.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  {submitStatus.text}
                </div>
              )}

              <div>
                <label htmlFor="counsel-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="counsel-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your Name"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="counsel-email" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="counsel-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15"
                  />
                </div>

                <div>
                  <label htmlFor="counsel-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="counsel-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="xxxxxxxxxx"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="counsel-degree" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target Online Degree
                </label>
                <div className="relative">
                  <select
                    id="counsel-degree"
                    value={targetDegree}
                    onChange={(e) => setTargetDegree(e.target.value as DegreeType)}
                    className="w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15 cursor-pointer"
                  >
                    {DEGREE_TYPES.map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label htmlFor="counsel-notes" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Notes or Questions (optional)
                </label>
                <textarea
                  id="counsel-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about your current qualification or preferred career track..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15 resize-none"
                />
              </div>

              <div className="pt-1 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCounsellingOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#008BDC] hover:bg-[#0074B8] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Request Counselling'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
