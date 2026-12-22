import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Code2,
  Database,
  FileCheck2,
  Megaphone,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { PasswordInput } from './PasswordInput.tsx';
import type { PageRoute, PortalPublicStats, PublicUser } from '../types.ts';

interface EmployerLandingPageProps {
  onAuthSuccess: (token: string, user: PublicUser) => void;
  onNavigate: (page: PageRoute) => void;
}

interface HiringPlaybook {
  id: string;
  code: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  objective: string;
  requirements: string;
  timeline: string;
  metrics: { label: string; value: string }[];
  takeaway: string;
  roleFocus: string;
}

const HIRING_PLAYBOOKS: HiringPlaybook[] = [
  {
    id: 'pb_swe',
    code: 'SWE',
    badgeColor: 'from-[#00559B] to-[#008BDC]',
    title: 'Graduate Software Engineering Drive',
    subtitle: 'Illustrative Technical Hiring Playbook',
    objective: 'Build a structured shortlist for junior full-stack and Python developer trainees',
    requirements: 'BCA / MCA / B.Tech background | Python, React, or SQL skills | Portfolio or academic project',
    timeline: '4-stage review flow',
    metrics: [
      { label: 'Discovery', value: 'Skill Match' },
      { label: 'Review', value: 'PDF Resume' },
      { label: 'Pipeline', value: 'Shortlist' },
      { label: 'Updates', value: 'Auto Alerts' },
    ],
    takeaway:
      'Posting clear tech-stack requirements and realistic salary bands helps recruiters compare applicant profiles faster inside the Manage Postings queue.',
    roleFocus: 'Software & IT Hiring Workflow',
  },
  {
    id: 'pb_data',
    code: 'DA',
    badgeColor: 'from-[#0E7490] to-[#0891B2]',
    title: 'Data & Analytics Internship Cohort',
    subtitle: 'Illustrative Internship Cohort Playbook',
    objective: 'Recruit final-year interns for SQL reporting, dashboards, and business analytics tasks',
    requirements: 'Strong Excel & SQL basics | Statistical reasoning | Available 3–6 months (hybrid or remote)',
    timeline: 'Rolling intake flow',
    metrics: [
      { label: 'Filtering', value: 'Work Mode' },
      { label: 'Stipend', value: 'Transparent' },
      { label: 'Screening', value: 'Notes Log' },
      { label: 'Outcome', value: 'Offer Ready' },
    ],
    takeaway:
      'Highlighting monthly stipends, duration, and hands-on tooling upfront attracts high-intent applicants with verified academic foundations.',
    roleFocus: 'Analytics & BI Internship Workflow',
  },
  {
    id: 'pb_mkt',
    code: 'MKT',
    badgeColor: 'from-[#BE123C] to-[#E11D48]',
    title: 'Digital Marketing & Growth Associates',
    subtitle: 'Illustrative Creative & Growth Playbook',
    objective: 'Hire early-career content, SEO, and campaign executives across regional offices',
    requirements: 'Portfolio of writing or campaign samples | Social analytics familiarity | Clear communication',
    timeline: 'Portfolio-first review',
    metrics: [
      { label: 'Profile', value: 'Link Ready' },
      { label: 'Location', value: 'Multi-City' },
      { label: 'Stages', value: 'Interview' },
      { label: 'Comms', value: 'In-Portal' },
    ],
    takeaway:
      'Students include LinkedIn and portfolio URLs directly in their CareerConnect profiles, streamlining portfolio screening before scheduling interviews.',
    roleFocus: 'Growth & Content Hiring Workflow',
  },
  {
    id: 'pb_qa',
    code: 'QA',
    badgeColor: 'from-[#047857] to-[#0D9488]',
    title: 'Campus QA & Cloud Support Batch',
    subtitle: 'Illustrative Operations & Testing Playbook',
    objective: 'Coordinate fresher hiring for manual/automated QA testers and cloud support engineers',
    requirements: 'Debugging mindset | Familiarity with test cases or Linux basics | Shift readiness',
    timeline: 'Batch shortlist flow',
    metrics: [
      { label: 'Tracking', value: 'Centralized' },
      { label: 'Records', value: 'Status Log' },
      { label: 'Security', value: 'PDF Only' },
      { label: 'Teamwork', value: 'Admin Safe' },
    ],
    takeaway:
      'Structured applicant statuses—Applied, Under Review, Shortlisted, Interview, and Selected—keep candidates informed and reduce repetitive follow-up emails.',
    roleFocus: 'QA & Support Hiring Workflow',
  },
];

const EMPLOYER_FAQS = [
  {
    q: 'What makes CareerConnect effective for early-talent hiring?',
    a: 'CareerConnect focuses cleanly on students, fresh graduates, and entry-level roles. Employers publish jobs and internships in one dashboard, review PDF resumes securely, and track candidates across every review stage without switching tools.',
  },
  {
    q: 'Can I hire both interns and full-time freshers from the same account?',
    a: 'Yes. Once your employer account is registered, you can create and manage both full-time job vacancies and structured internships from the Manage Postings workspace.',
  },
  {
    q: 'How does candidate verification and screening work?',
    a: 'Students complete structured academic profiles with skills, passing year, portfolio links, and uploaded PDF resumes. The portal computes skill-match indicators against your role requirements so your team can prioritize relevant applicants quickly.',
  },
  {
    q: 'How long does it take to start posting after registration?',
    a: 'You can create your company account in under two minutes using the registration form below. Newly registered company profiles and listings appear cleanly in the admin moderation queue to maintain verified quality across the portal.',
  },
  {
    q: 'Can we share updates with shortlisted or interviewed candidates?',
    a: 'Yes. Updating an applicant status in your employer dashboard automatically creates an in-portal notification for the student, keeping interview schedules and decisions transparent.',
  },
  {
    q: 'Who can we contact for custom campus hiring questions?',
    a: 'Use the "Get in touch" or "Send us a query now" buttons on this page to submit your requirement directly to the CareerConnect team through our contact inquiry workflow.',
  },
];

export function EmployerLandingPage({ onAuthSuccess, onNavigate }: EmployerLandingPageProps) {
  const [stats, setStats] = useState<PortalPublicStats | null>(null);
  const [playbookIdx, setPlaybookIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Modals
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [scorecardOpen, setScorecardOpen] = useState(false);

  // Real Employer Registration state (POST /api/auth/register)
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('HR Recruiter');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Software & IT Services');
  const [location, setLocation] = useState('Bengaluru');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Real Contact Inquiry Modal state (POST /api/contact)
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqCompany, setInqCompany] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqStatus, setInqStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    apiRequest<PortalPublicStats>('/api/public/stats')
      .then(setStats)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (inquiryOpen) setInquiryOpen(false);
        else if (scorecardOpen) setScorecardOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inquiryOpen, scorecardOpen]);

  const scrollToSignup = () => {
    const el = document.getElementById('employer-signup-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openInquiry = (presetMsg?: string) => {
    if (presetMsg) setInqMessage(presetMsg);
    setInqStatus(null);
    setInquiryOpen(true);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/register', {
        method: 'POST',
        body: {
          role: 'employer',
          fullName,
          designation,
          email,
          phone,
          password,
          companyName,
          industry,
          location,
          website,
        },
      });
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqStatus(null);
    setInqSubmitting(true);
    try {
      await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: {
          name: inqName.trim(),
          email: inqEmail.trim(),
          subject: `Employer Hiring Inquiry${inqCompany.trim() ? `: ${inqCompany.trim()}` : ''}`,
          message: inqMessage.trim() || 'Interested in posting jobs and internships on CareerConnect.',
        },
      });
      setInqStatus({
        type: 'success',
        text: 'Thank you! Your hiring inquiry has been submitted. Our team will follow up via email.',
      });
      setInqName('');
      setInqEmail('');
      setInqCompany('');
      setInqMessage('');
    } catch (err) {
      setInqStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send inquiry right now.',
      });
    } finally {
      setInqSubmitting(false);
    }
  };

  const activePlaybook = HIRING_PLAYBOOKS[playbookIdx];

  return (
    <div className="w-full bg-white text-[#1E242B]">
      {/* 1. Deep Navy Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#06245B] via-[#08347B] to-[#0A47A6] text-white">
        <div className="pointer-events-none absolute top-0 right-0 w-[520px] h-[520px] rounded-full bg-[#00A5EC]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-[#1D4ED8]/25 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/25 text-xs font-semibold text-sky-100 backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
                AI-Assisted Early Talent Hiring
              </span>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Find the Brightest Next-gen Talent.
                <span className="block text-[#FACC15] mt-1">
                  Faster with CareerConnect
                </span>
              </h1>

              <p className="text-base sm:text-lg text-sky-100/90 max-w-xl leading-relaxed">
                Reach motivated students and graduates ready to contribute. Post roles, review PDF
                resumes, match skills, and shortlist applicants from one workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToSignup}
                  className="px-7 py-3 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A] text-sm font-extrabold shadow-lg shadow-black/15 transition-colors cursor-pointer"
                >
                  Post for free
                </button>
                <button
                  type="button"
                  onClick={() => openInquiry()}
                  className="px-7 py-3 rounded-lg bg-transparent hover:bg-white/10 text-white border border-white/45 text-sm font-bold transition-colors cursor-pointer"
                >
                  Get in touch
                </button>
              </div>

              {/* Bottom Live Stats Strip */}
              <div className="pt-4">
                <div className="inline-flex flex-wrap items-center gap-x-7 gap-y-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs px-6 py-4">
                  <div>
                    <p className="font-display text-2xl font-extrabold tabular-nums">
                      {stats ? stats.studentsCount : '—'}
                    </p>
                    <p className="text-xs text-sky-100/80">Registered Candidates</p>
                  </div>
                  <div className="hidden sm:block h-9 w-px bg-white/20" />
                  <div>
                    <p className="font-display text-2xl font-extrabold tabular-nums">
                      {stats ? stats.verifiedCompanies : '—'}
                    </p>
                    <p className="text-xs text-sky-100/80">Verified Companies</p>
                  </div>
                  <div className="hidden sm:block h-9 w-px bg-white/20" />
                  <div>
                    <p className="font-display text-2xl font-extrabold tabular-nums">
                      {stats ? stats.activeJobs + stats.activeInternships : '—'}
                    </p>
                    <p className="text-xs text-sky-100/80">Open Roles</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual: Illustrative Glass Candidate Screening Preview */}
            <div className="lg:col-span-6 relative">
              <div className="relative max-w-lg mx-auto py-4">
                {/* Back ghost card */}
                <div className="hidden sm:block absolute left-0 top-12 w-48 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-4 -rotate-3 opacity-60">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-8 h-8 rounded-full bg-sky-300/30" />
                    <div className="space-y-1">
                      <div className="w-20 h-2 rounded bg-white/40" />
                      <div className="w-12 h-1.5 rounded bg-white/25" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-1.5 rounded bg-white/25" />
                    <div className="h-1.5 w-4/5 rounded bg-white/25" />
                    <div className="h-1.5 w-3/5 rounded bg-white/25" />
                  </div>
                </div>

                {/* Main Candidate Match Card */}
                <div className="relative z-10 sm:ml-8 rounded-2xl bg-gradient-to-br from-[#2B66C2]/90 to-[#1A428A]/90 border border-white/30 backdrop-blur-md p-6 shadow-2xl">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src="/src/assets/images/faculty_product_design_1797788647603.jpg"
                        alt="Sample candidate preview"
                        className="w-14 h-14 rounded-full object-cover object-top border-2 border-white/60 shadow-md"
                      />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
                          Illustrative Preview
                        </p>
                        <p className="font-display text-lg font-bold text-white">Candidate Match View</p>
                        <p className="text-xs text-sky-100/80">Skill-aligned resume scoring</p>
                      </div>
                    </div>

                    <div className="w-20 h-20 rounded-full bg-emerald-400/20 border-4 border-emerald-300 flex flex-col items-center justify-center shrink-0 shadow-lg">
                      <span className="font-display text-xl font-extrabold text-emerald-200 tabular-nums leading-none">
                        90%
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-100">Match</span>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {[
                      { label: 'Technical Skills', pct: 'w-[92%]', score: '92%' },
                      { label: 'Problem Solving', pct: 'w-[86%]', score: '86%' },
                      { label: 'Communication', pct: 'w-[94%]', score: '94%' },
                      { label: 'Project Readiness', pct: 'w-[78%]', score: '78%' },
                    ].map((bar) => (
                      <div key={bar.label}>
                        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-sky-100/90 mb-1">
                          <span>{bar.label}</span>
                          <span className="tabular-nums">{bar.score}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                          <div className={`h-full ${bar.pct} rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE NETWORK Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#DCEEFF] text-[#00559B] text-xs font-extrabold uppercase tracking-wider">
          The Network
        </span>
        <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-[#1E242B]">
          The platform that streamlines early hiring.
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          You&apos;re not just posting a role — you&apos;re tapping into an organized early-career portal
          designed to connect verified companies with ready-to-apply students.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-xs grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-6">
            <p className="font-display text-3xl font-extrabold text-[#0055B8] tabular-nums">
              {stats ? stats.studentsCount : '—'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">Registered students &amp; freshers</p>
          </div>
          <div className="p-6">
            <p className="font-display text-3xl font-extrabold text-[#0055B8] tabular-nums">
              {stats ? stats.verifiedCompanies : '—'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">Verified employer profiles</p>
          </div>
          <div className="p-6">
            <p className="font-display text-3xl font-extrabold text-[#0055B8] tabular-nums">
              {stats ? stats.activeJobs + stats.activeInternships : '—'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">Active jobs &amp; internships</p>
          </div>
          <div className="p-6">
            <p className="font-display text-3xl font-extrabold text-[#0055B8] tabular-nums">
              {stats ? stats.applicationsCount : '—'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">Portal applications tracked</p>
          </div>
        </div>
      </section>

      {/* 3. OUR SOLUTIONS Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#DCEEFF] text-[#00559B] text-xs font-extrabold uppercase tracking-wider">
          Our Solutions
        </span>
        <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-[#1E242B]">
          One platform. Every stage of early talent hiring.
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Most teams juggle disconnected spreadsheets and inbox threads to hire a single batch of
          interns or graduates. CareerConnect brings them together.
        </p>

        <div className="mt-9 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Sourcing */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow">
            <div className="h-36 rounded-xl bg-gradient-to-br from-[#EAF5FF] to-[#D8ECFF] flex items-center justify-center relative overflow-hidden mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-14 rounded-lg bg-white/90 border border-[#CBE4F8] shadow-xs flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#008BDC]/70" />
                </div>
                <div className="w-16 h-16 rounded-full bg-[#0055B8] text-white shadow-lg flex items-center justify-center">
                  <Search className="w-7 h-7" />
                </div>
                <div className="w-12 h-14 rounded-lg bg-white/90 border border-[#CBE4F8] shadow-xs flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-[#008BDC]/70" />
                </div>
              </div>
            </div>

            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#008BDC]">Sourcing</p>
            <h3 className="mt-1.5 font-display text-xl font-bold text-[#1E242B] leading-snug">
              Access and reach job-ready early talent
            </h3>

            <ul className="mt-5 space-y-4 flex-1 text-sm">
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Briefcase className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Job &amp; internship listings</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Publish clear vacancies and internships with location, work mode, and compensation filters.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Database className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Skill-organized profiles</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Discover candidates tagged by degree, graduation year, portfolio URL, and key technical skills.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Megaphone className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Domain-specific categories</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Reach targeted talent across software, data, UI/UX, cloud, marketing, QA, and security.
                  </p>
                </div>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => openInquiry('Interested in Sourcing jobs and internships on CareerConnect.')}
              className="mt-7 w-full py-2.5 px-4 rounded-lg bg-[#00A5EC] hover:bg-[#008BDC] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Get in touch
              <ChevronRight className="w-4 h-4" />
            </button>
          </article>

          {/* Card 2: Screening */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow">
            <div className="h-36 rounded-xl bg-gradient-to-br from-[#EAF5FF] to-[#D8ECFF] flex items-center justify-center relative overflow-hidden mb-6">
              <div className="w-24 h-24 rounded-2xl bg-white border border-[#CBE4F8] shadow-md flex flex-col items-center justify-center gap-2">
                <FileCheck2 className="w-10 h-10 text-[#008BDC]" />
                <div className="w-12 h-1.5 rounded-full bg-emerald-400" />
              </div>
              <Sparkles className="absolute top-6 right-12 w-6 h-6 text-[#0055B8]" />
            </div>

            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#008BDC]">Screening</p>
            <h3 className="mt-1.5 font-display text-xl font-bold text-[#1E242B] leading-snug">
              Screen and evaluate applicants clearly
            </h3>

            <ul className="mt-5 space-y-4 flex-1 text-sm">
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Target className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Skill-match alignment</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Compare applicant skill lists directly against each posting&apos;s required competencies.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Code2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Protected PDF resume review</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Securely download candidate PDF resumes and review linked projects inside your console.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Structured shortlist pipeline</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Move applicants cleanly from Applied to Under Review, Shortlisted, Interview, and Selected.
                  </p>
                </div>
              </li>
            </ul>

            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                onClick={() => openInquiry('Interested in candidate Screening tools on CareerConnect.')}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#00A5EC] hover:bg-[#008BDC] text-white text-sm font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                Get in touch
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setScorecardOpen(true)}
                className="text-xs font-bold text-[#008BDC] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
              >
                Sample report
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* Card 3: Employer Branding */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow">
            <div className="h-36 rounded-xl bg-gradient-to-br from-[#EAF5FF] to-[#D8ECFF] flex items-center justify-center relative overflow-hidden mb-6">
              <div className="w-20 h-20 rounded-full bg-amber-100 border-2 border-amber-300 shadow-inner flex items-center justify-center">
                <Trophy className="w-10 h-10 text-amber-500" />
              </div>
            </div>

            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#008BDC]">
              Employer Branding
            </p>
            <h3 className="mt-1.5 font-display text-xl font-bold text-[#1E242B] leading-snug">
              Build trust with the next generation of talent
            </h3>

            <ul className="mt-5 space-y-4 flex-1 text-sm">
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Building2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Verified company profiles</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Showcase your industry, headquarters, website, and hiring culture on every listing.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <Award className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Transparent role expectations</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Clearly outline responsibilities, perks, and stipends to build candidate confidence.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-[#EEF6FF] text-[#008BDC] shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-[#1E242B]">Timely candidate updates</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Keep applicants informed with instant status alerts right inside the student dashboard.
                  </p>
                </div>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => openInquiry('Interested in Employer Branding and verified company setup.')}
              className="mt-7 w-full py-2.5 px-4 rounded-lg bg-[#00A5EC] hover:bg-[#008BDC] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Get in touch
              <ChevronRight className="w-4 h-4" />
            </button>
          </article>
        </div>
      </section>

      {/* 4. Employer Registration Form Section (real POST /api/auth/register) */}
      <section
        id="employer-signup-form"
        className="w-full bg-[#F4FAFF] border-y border-[#DCEBF7] py-16 scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Onboarding Guide */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#DCEEFF] text-[#00559B] text-xs font-extrabold uppercase tracking-wider">
                Create Employer Account
              </span>
              <h2 className="font-display text-3xl font-extrabold text-[#0B1F3A] leading-tight">
                Start hiring students and freshers in minutes.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Register your company to publish job openings, offer structured internships, download
                applicant PDF resumes, and manage your hiring stages online.
              </p>

              <ol className="space-y-4 pt-2">
                {[
                  {
                    step: '01',
                    title: 'Register your company profile',
                    desc: 'Add recruiter contact details, industry, headquarters, and website.',
                  },
                  {
                    step: '02',
                    title: 'Publish jobs & internships',
                    desc: 'Define required skills, stipend or salary bands, duration, and work mode.',
                  },
                  {
                    step: '03',
                    title: 'Screen & shortlist applicants',
                    desc: 'Review skill matches, download PDF resumes, and update candidate statuses.',
                  },
                ].map((item) => (
                  <li key={item.step} className="flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-lg bg-[#0B1F3A] text-[#FACC15] font-display text-xs font-extrabold flex items-center justify-center shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0B1F3A]">{item.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="rounded-xl border border-[#CBE4F8] bg-white p-4 text-xs text-slate-600">
                Already have an employer account?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="font-bold text-[#008BDC] hover:underline cursor-pointer"
                >
                  Sign in here
                </button>
              </div>
            </div>

            {/* Right Live Form */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-md">
                <h3 className="font-display text-xl font-bold text-[#0B1F3A] mb-1">
                  Employer / Recruiter Registration
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mb-6">
                  Complete the fields below to open your company hiring dashboard.
                </p>

                {error && (
                  <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Recruiter Name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="Enter your Name"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Designation
                      </label>
                      <input
                        type="text"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="Talent Acquisition Lead"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Work Email
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="name@company.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="xxxxxxxxxx"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Company Name
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="Horizon Software Labs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Industry
                      </label>
                      <input
                        type="text"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="Software & IT Services"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Headquarters City
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="Bengaluru"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Company Website (optional)
                      </label>
                      <input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                        placeholder="https://company.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Password
                    </label>
                    <PasswordInput
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] focus:ring-2 focus:ring-[#008BDC]/15"
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 text-sm font-bold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {loading ? 'Registering company...' : 'Register Company Account'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Hiring Playbooks Carousel (styled after reference Customer Stories) */}
      <section className="w-full bg-[#EEF6FF] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#CFE5FF] text-[#00559B] text-xs font-extrabold uppercase tracking-wider">
            Hiring Playbooks
          </span>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-[#1E242B]">
            How hiring teams run structured drives.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Illustrative workflows showing how CareerConnect organizes sourcing, screening, and applicant updates.
          </p>

          <div className="mt-8 rounded-2xl bg-white border border-[#D4E6F8] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-3 flex-1">
                <h3 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#1E242B]">
                  <Target className="w-5 h-5 text-[#008BDC]" />
                  <span>{activePlaybook.title}</span>
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                  <li>
                    <strong className="text-[#1E242B]">Objective:</strong> {activePlaybook.objective}
                  </li>
                  <li>
                    <strong className="text-[#1E242B]">Requirements:</strong> {activePlaybook.requirements}
                  </li>
                  <li>
                    <strong className="text-[#1E242B]">Workflow:</strong> {activePlaybook.timeline}
                  </li>
                </ul>
              </div>

              <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-xs flex items-center gap-3 self-start">
                <span
                  className={`w-11 h-11 rounded-lg bg-gradient-to-br ${activePlaybook.badgeColor} text-white font-display font-extrabold text-sm flex items-center justify-center`}
                >
                  {activePlaybook.code}
                </span>
                <div className="leading-tight">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Scenario
                  </p>
                  <p className="text-xs font-bold text-[#1E242B]">{activePlaybook.subtitle}</p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E242B] mb-3">
                <TrendingUp className="w-4 h-4 text-[#008BDC]" />
                Workflow Stages
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activePlaybook.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[#DCEBF7] bg-[#F8FBFF] px-4 py-3.5"
                  >
                    <p className="font-display text-base font-extrabold text-[#0055B8]">{m.value}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[#F8FBFF] border border-slate-200/80 border-l-4 border-l-[#008BDC] p-4 sm:p-5 flex items-start gap-4">
              <span className="w-10 h-10 rounded-full bg-[#EAF3FF] text-[#008BDC] flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm text-slate-700 leading-relaxed italic">
                  &ldquo;{activePlaybook.takeaway}&rdquo;
                </p>
                <p className="mt-2 text-xs font-bold text-[#1E242B]">{activePlaybook.roleFocus}</p>
              </div>
            </div>
          </div>

          {/* Pill Carousel Pagination */}
          <div className="mt-7 flex justify-center">
            <div className="inline-flex items-center gap-3 rounded-full bg-white border border-slate-200 px-3 py-1.5 shadow-xs">
              <button
                type="button"
                onClick={() =>
                  setPlaybookIdx((i) => (i === 0 ? HIRING_PLAYBOOKS.length - 1 : i - 1))
                }
                aria-label="Previous hiring playbook"
                className="p-1.5 rounded-full text-slate-500 hover:text-[#008BDC] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {HIRING_PLAYBOOKS.map((pb, idx) => (
                  <button
                    key={pb.id}
                    type="button"
                    onClick={() => setPlaybookIdx(idx)}
                    aria-label={`View ${pb.title}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === playbookIdx ? 'w-6 bg-[#008BDC]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPlaybookIdx((i) => (i + 1) % HIRING_PLAYBOOKS.length)}
                aria-label="Next hiring playbook"
                className="p-1.5 rounded-full text-slate-500 hover:text-[#008BDC] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQs Accordion */}
      <section className="w-full bg-[#F2F8FF] border-t border-[#DCEBF7] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#CFE5FF] text-[#00559B] text-xs font-extrabold uppercase tracking-wider">
            FAQs
          </span>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-[#1E242B]">
            Things your team will ask before signing off.
          </h2>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden shadow-xs">
            {EMPLOYER_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-[15px] font-bold text-[#1E242B]">
                      {item.q}
                    </span>
                    <span className="text-[#008BDC] shrink-0">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            Can&apos;t find the answer to your question?{' '}
            <button
              type="button"
              onClick={() => openInquiry()}
              className="font-bold text-[#008BDC] hover:underline cursor-pointer"
            >
              Send us a query now
            </button>
          </p>
        </div>
      </section>

      {/* 7. Bottom Royal-Blue CTA Banner */}
      <section className="w-full bg-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0044A9] via-[#005CC8] to-[#0074E0] p-8 sm:p-12 text-white shadow-xl">
            <div className="pointer-events-none absolute -right-24 -bottom-24 w-80 h-80 rounded-full bg-white/10" />
            <div className="relative z-10 max-w-2xl space-y-4">
              <p className="text-xs sm:text-sm font-bold text-sky-100">
                CareerConnect Early-Career Talent Portal
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                Hire your next cohort from one place.
              </h2>
              <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed">
                Don&apos;t juggle disconnected tools to hire one batch of interns or graduates. Bring
                posting, PDF resume review, and applicant status tracking into CareerConnect.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={scrollToSignup}
                  className="px-7 py-3 rounded-lg bg-[#FF7A00] hover:bg-[#E56D00] text-white text-sm font-extrabold shadow-md transition-colors cursor-pointer"
                >
                  Post for free
                </button>
                <button
                  type="button"
                  onClick={() => openInquiry()}
                  className="px-7 py-3 rounded-lg bg-transparent hover:bg-white/10 text-white border border-white/60 text-sm font-bold transition-colors cursor-pointer"
                >
                  Get in touch
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real Contact Inquiry Modal (POST /api/contact) */}
      {inquiryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setInquiryOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 bg-gradient-to-r from-[#06245B] to-[#0074B8] text-white">
              <div>
                <h3 className="font-display text-xl font-bold">Get in Touch with CareerConnect</h3>
                <p className="text-xs text-sky-100 mt-1">
                  Share your hiring goals and our portal team will respond by email.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryOpen(false)}
                aria-label="Close inquiry modal"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInquirySubmit} className="p-6 space-y-4">
              {inqStatus && (
                <div
                  className={`rounded-lg px-4 py-3 text-sm font-medium ${
                    inqStatus.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  {inqStatus.text}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={inqName}
                  onChange={(e) => setInqName(e.target.value)}
                  placeholder="Enter your Name"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Work Email</label>
                  <input
                    type="email"
                    required
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Company Name</label>
                  <input
                    type="text"
                    value={inqCompany}
                    onChange={(e) => setInqCompany(e.target.value)}
                    placeholder="Your Company"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">How can we help?</label>
                <textarea
                  rows={3}
                  required
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                  placeholder="Tell us the roles, locations, or timelines you are hiring for..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#008BDC] focus:outline-none focus:ring-2 focus:ring-[#008BDC]/15 resize-none"
                />
              </div>

              <div className="pt-1 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInquiryOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inqSubmitting}
                  className="px-5 py-2.5 rounded-lg bg-[#008BDC] hover:bg-[#0074B8] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {inqSubmitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sample Screening Scorecard Preview Modal */}
      {scorecardOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setScorecardOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#008BDC]">
                  Illustrative Preview
                </p>
                <h3 className="font-display text-lg font-bold text-[#1E242B]">
                  Sample Screening Scorecard
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setScorecardOpen(false)}
                aria-label="Close sample scorecard"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="rounded-xl bg-[#F4FAFF] border border-[#DCEBF7] p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0B1F3A]">Junior Software Trainee</p>
                  <p className="text-xs text-slate-500">Skills checked: Python, React, SQL, Git</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  4 / 4 Matched
                </span>
              </div>
              <div className="space-y-3 text-xs">
                {[
                  { label: 'Required Technical Skills', pct: 'w-[92%]', note: 'Matches listed stack' },
                  { label: 'Academic & Project Fit', pct: 'w-[85%]', note: 'PDF resume attached' },
                  { label: 'Location / Mode Alignment', pct: 'w-[100%]', note: 'Matches hybrid preference' },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between font-semibold text-slate-700 mb-1">
                      <span>{row.label}</span>
                      <span className="text-slate-500">{row.note}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full ${row.pct} rounded-full bg-[#008BDC]`} />
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setScorecardOpen(false);
                  scrollToSignup();
                }}
                className="w-full mt-2 py-2.5 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] text-white text-sm font-bold cursor-pointer"
              >
                Create Employer Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
