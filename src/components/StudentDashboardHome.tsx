import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Code2,
  Compass,
  Cpu,
  FileText,
  Flame,
  GraduationCap,
  Hand,
  LayoutDashboard,
  LogOut,
  MapPin,
  Sparkles,
  TrendingUp,
  Trophy,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import { CAREER_TRACKS } from '../data/careerTracksData.ts';
import { formatDate, formatSalaryRange, formatStipend } from '../lib/api.ts';
import { useSavedOpportunities } from '../lib/savedOpportunities.ts';
import { ApplicationStatusText } from './StatusText.tsx';
import type {
  ApplicationRecord,
  InternshipPosting,
  JobPosting,
  NotificationItem,
  PageRoute,
  PublicUser,
} from '../types.ts';

export interface StudentDashboardPayload {
  stats: {
    totalApplied: number;
    shortlisted: number;
    selected: number;
    unreadNotifications: number;
    profileCompletion: number;
  };
  applications: ApplicationRecord[];
  recommendedJobs: JobPosting[];
  recommendedInternships: InternshipPosting[];
  notifications: NotificationItem[];
}

interface StudentDashboardHomeProps {
  user: PublicUser;
  data: StudentDashboardPayload | null;
  loading: boolean;
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch?: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
  onLogout: () => void;
}

const INTERNSHIP_PLACES = [
  'Bengaluru',
  'Delhi NCR',
  'Hyderabad',
  'Mumbai',
  'Chennai',
  'Pune',
  'Kolkata',
  'Gurgaon',
];

const INTERNSHIP_STREAMS = [
  { label: 'Computer Science Internship', q: '', categoryId: 'cat_software' },
  { label: 'Data & Analytics Internship', q: '', categoryId: 'cat_data' },
  { label: 'UI/UX Design Internship', q: '', categoryId: 'cat_design' },
  { label: 'Cloud & DevOps Internship', q: '', categoryId: 'cat_cloud' },
  { label: 'Marketing Internship', q: '', categoryId: 'cat_marketing' },
  { label: 'Cybersecurity Internship', q: '', categoryId: 'cat_security' },
  { label: 'QA & Testing Internship', q: '', categoryId: 'cat_qa' },
];

const JOB_PLACES = [
  'Bengaluru',
  'Delhi NCR',
  'Hyderabad',
  'Gurgaon',
  'Kolkata',
  'Mumbai',
  'Pune',
  'Chennai',
  'Kochi',
];

const JOB_TYPES = [
  { label: 'Software Developer Jobs', q: 'Developer', categoryId: 'cat_software' },
  { label: 'Data Analytics Jobs', q: 'Analytics', categoryId: 'cat_data' },
  { label: 'Digital Marketing Jobs', q: '', categoryId: 'cat_marketing' },
  { label: 'Cloud & DevOps Jobs', q: '', categoryId: 'cat_cloud' },
  { label: 'Cybersecurity Jobs', q: '', categoryId: 'cat_security' },
  { label: 'UI/UX Design Jobs', q: '', categoryId: 'cat_design' },
  { label: 'Python Jobs', q: 'Python', categoryId: '' },
  { label: 'QA Testing Jobs', q: '', categoryId: 'cat_qa' },
];

const FRESHER_PLACES = [
  'Bengaluru',
  'Delhi NCR',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Mumbai',
  'Kolkata',
  'Kochi',
];

const FRESHER_TYPES = [
  { label: 'Java Fresher Job', q: 'Java' },
  { label: 'Python Fresher Job', q: 'Python' },
  { label: 'Digital Marketing Fresher Job', q: 'Marketing' },
  { label: 'Business Analyst Fresher Job', q: 'Analyst' },
  { label: 'Software Testing Fresher Job', q: 'QA' },
  { label: 'Web Developer Fresher Job', q: 'Web' },
];

const TRENDING_SLIDES = [
  {
    id: 'tr_cc',
    kicker: 'CareerConnect Portal',
    title: 'Stand out with career-ready skills!',
    subtitle: 'Connect your resume with verified internships, jobs, and certification pathways.',
    cta: 'Explore pathways',
    image: '/src/assets/images/careerconnect_portal_clean_1797794493096.jpg',
    overlay: 'from-[#0B2D6E]/92 via-[#026AA2]/80 to-[#06B6D4]/30',
    ctaClass: 'bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A]',
    route: 'trainings' as PageRoute,
  },
  {
    id: 'tr_jobs',
    kicker: 'Job Opportunities',
    title: 'Discover fresher & graduate hiring roles',
    subtitle: 'Browse active openings with salary visibility, remote filters, and live tracking.',
    cta: 'Explore jobs',
    image: '/src/assets/images/job_opportunity_banner_1797794456749.jpg',
    overlay: 'from-[#064E3B]/92 via-[#047857]/78 to-[#14B8A6]/30',
    ctaClass: 'bg-white hover:bg-emerald-50 text-[#064E3B]',
    route: 'jobs' as PageRoute,
  },
  {
    id: 'tr_ai',
    kicker: 'Universal AI Program',
    title: 'Build AI fluency for an AI-first career',
    subtitle: 'Modular applied AI curriculum covering software, analytics, design, and systems.',
    cta: 'Explore program',
    image: '/src/assets/images/hero_career_campus_1797754247064.jpg',
    overlay: 'from-[#881337]/92 via-[#BE123C]/78 to-[#F97316]/35',
    ctaClass: 'bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A]',
    route: 'universal-ai' as PageRoute,
  },
  {
    id: 'tr_deg',
    kicker: 'Online Degrees',
    title: 'UGC-entitled online degree pathways',
    subtitle: 'Compare MCA, MBA, BCA, BBA, MA, MSc, and MCom syllabi aligned to portal careers.',
    cta: 'View degrees',
    image: '/src/assets/images/student_workspace_1797754247722.jpg',
    overlay: 'from-[#312E81]/92 via-[#4338CA]/78 to-[#0EA5E9]/35',
    ctaClass: 'bg-white hover:bg-indigo-50 text-[#312E81]',
    route: 'online-degrees' as PageRoute,
  },
];

const WORKSHOP_SLIDES = [
  {
    id: 'ws_1',
    tag: 'Masterclass',
    title: 'Communication Skills: Speaking with Confidence',
    meta: 'Interview & Workplace Prep',
    speakerRole: 'Career Readiness Series',
    cta: 'Explore track',
    gradient: 'from-[#1D4ED8] via-[#0284C7] to-[#06B6D4]',
    image: '/src/assets/images/faculty_applied_ai_1797788647070.jpg',
    route: 'trainings' as PageRoute,
  },
  {
    id: 'ws_2',
    tag: 'Masterclass',
    title: 'From Classroom to Workplace Projects',
    meta: 'Portfolio & Capstone Guide',
    speakerRole: 'Industry Mentorship Series',
    cta: 'Explore track',
    gradient: 'from-[#9F1239] via-[#E11D48] to-[#F97316]',
    image: '/src/assets/images/faculty_software_sys_1797788646996.jpg',
    route: 'trainings' as PageRoute,
  },
  {
    id: 'ws_3',
    tag: 'Workshop',
    title: 'How Tech Teams Evaluate Fresher Resumes',
    meta: 'Hiring Criteria & Skills',
    speakerRole: 'Recruiter Insight Series',
    cta: 'Browse jobs',
    gradient: 'from-[#0F766E] via-[#0D9488] to-[#10B981]',
    image: '/src/assets/images/faculty_data_analytics_1797788647921.jpg',
    route: 'jobs' as PageRoute,
  },
  {
    id: 'ws_4',
    tag: 'Workshop',
    title: 'Building an Applied AI Portfolio from Scratch',
    meta: 'Projects & Case Studies',
    speakerRole: 'Universal AI Series',
    cta: 'Explore AI',
    gradient: 'from-[#4338CA] via-[#6366F1] to-[#0EA5E9]',
    image: '/src/assets/images/faculty_product_design_1797788647603.jpg',
    route: 'universal-ai' as PageRoute,
  },
];

function CarouselControls({
  index,
  maxIndex,
  onPrev,
  onNext,
  label,
}: {
  index: number;
  maxIndex: number;
  onPrev: () => void;
  onNext: () => void;
  label: string;
}) {
  if (maxIndex <= 0) return null;
  const pct = Math.max(25, Math.min(100, ((index + 1) / (maxIndex + 1)) * 100));
  return (
    <div className="mt-6 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={onPrev}
        disabled={index === 0}
        aria-label={`Previous ${label}`}
        className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] hover:bg-sky-50 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <div className="w-28 h-2 rounded-full bg-slate-200/80 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0073C6] via-[#0EA5E9] to-[#14B8A6] transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
      <button
        type="button"
        onClick={onNext}
        disabled={index >= maxIndex}
        aria-label={`Next ${label}`}
        className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC] hover:bg-sky-50 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

type RecFilter = 'all' | 'job' | 'internship' | 'course';

export function StudentDashboardHome({
  user,
  data,
  loading,
  onNavigate,
  onQuickSearch,
  onLogout,
}: StudentDashboardHomeProps) {
  const [trendIdx, setTrendIdx] = useState(0);
  const [recIdx, setRecIdx] = useState(0);
  const [recFilter, setRecFilter] = useState<RecFilter>('all');
  const [courseIdx, setCourseIdx] = useState(0);
  const [wsIdx, setWsIdx] = useState(0);
  const { savedJobs, savedInternships } = useSavedOpportunities();

  const rawFirstName = (user.fullName || 'Student').trim().split(/\s+/)[0];
  const firstName =
    rawFirstName.length > 0
      ? rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1).toLowerCase()
      : 'Student';

  const quickSearch = (
    type: 'jobs' | 'internships',
    q: string,
    location: string,
    categoryId = '',
    workMode = ''
  ) => {
    if (onQuickSearch) {
      onQuickSearch(type, q, location, categoryId, workMode);
    } else {
      onNavigate(type);
    }
  };

  type RecommendedCard =
    | { kind: 'course'; id: string }
    | { kind: 'job'; id: string; item: JobPosting }
    | { kind: 'internship'; id: string; item: InternshipPosting };

  const allRecommendedCards = useMemo<RecommendedCard[]>(() => {
    const list: RecommendedCard[] = [{ kind: 'course', id: 'rec_course_highlight' }];
    if (data?.recommendedJobs) {
      data.recommendedJobs.slice(0, 6).forEach((item) => list.push({ kind: 'job', id: `j_${item.id}`, item }));
    }
    if (data?.recommendedInternships) {
      data.recommendedInternships
        .slice(0, 6)
        .forEach((item) => list.push({ kind: 'internship', id: `i_${item.id}`, item }));
    }
    return list;
  }, [data]);

  const filteredRecs = useMemo(() => {
    if (recFilter === 'all') return allRecommendedCards;
    return allRecommendedCards.filter((card) => card.kind === recFilter);
  }, [allRecommendedCards, recFilter]);

  const todoItems = useMemo(() => {
    const list: {
      id: string;
      title: string;
      subtitle: string;
      tone: 'teal' | 'blue' | 'amber';
      route: PageRoute;
    }[] = [];

    if (!data || data.stats.profileCompletion < 100) {
      list.push({
        id: 'todo_profile',
        title: 'Complete your profile',
        subtitle: `${data?.stats.profileCompletion ?? 0}% done · Add resume & education`,
        tone: 'amber',
        route: 'student-profile',
      });
    }
    if (data && data.stats.unreadNotifications > 0) {
      list.push({
        id: 'todo_notif',
        title: `${data.stats.unreadNotifications} unread update${data.stats.unreadNotifications > 1 ? 's' : ''}`,
        subtitle: 'Check shortlists, interviews & employer notes',
        tone: 'teal',
        route: 'notifications',
      });
    }
    if (data && data.stats.totalApplied > 0) {
      list.push({
        id: 'todo_apps',
        title: 'Track your applications',
        subtitle: `${data.stats.totalApplied} submitted · ${data.stats.shortlisted} shortlisted`,
        tone: 'blue',
        route: 'my-applications',
      });
    }
    if (list.length === 0) {
      list.push({
        id: 'todo_explore',
        title: 'Explore open roles',
        subtitle: 'Apply to freshly posted jobs & internships',
        tone: 'blue',
        route: 'jobs',
      });
    }
    return list;
  }, [data]);

  const trendMax = Math.max(0, TRENDING_SLIDES.length - 3);
  const recMax = Math.max(0, filteredRecs.length - 3);
  const safeRecIdx = Math.min(recIdx, recMax);
  const courseList = useMemo(() => CAREER_TRACKS.slice(0, 6), []);
  const courseMax = Math.max(0, courseList.length - 3);
  const wsMax = Math.max(0, WORKSHOP_SLIDES.length - 3);

  const visibleTrends = TRENDING_SLIDES.slice(trendIdx, trendIdx + 3);
  const visibleRecs = filteredRecs.slice(safeRecIdx, safeRecIdx + 3);
  const visibleCourses = courseList.slice(courseIdx, courseIdx + 3);
  const visibleWorkshops = WORKSHOP_SLIDES.slice(wsIdx, wsIdx + 3);

  const completionPct = data?.stats.profileCompletion ?? 0;

  return (
    <div className="w-full bg-[#F8FBFF] text-[#1E242B]">
      {/* Vibrant Welcome Hero Band */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#00A8B5] text-white">
        <div
          className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-[#FACC15]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#2DD4BF]/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-7 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white inline-flex items-center gap-2.5 tracking-tight">
                <span>Hi, {firstName}!</span>
                <Hand className="w-7 h-7 text-[#FACC15] -rotate-12" />
              </h1>
              <p className="mt-1.5 text-sm sm:text-[15px] text-sky-50/95">
                {loading
                  ? 'Loading your personalized CareerConnect workspace...'
                  : completionPct < 100
                  ? `Your profile is ${completionPct}% complete — add your resume and skills to unlock stronger matches.`
                  : 'All set to apply! Explore active vacancies, track updates, and build career-ready skills.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A] text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Browse Jobs{savedJobs.length > 0 ? ` (${savedJobs.length} saved)` : ''}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('internships')}
                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs sm:text-sm font-semibold backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                Browse Internships{savedInternships.length > 0 ? ` (${savedInternships.length} saved)` : ''}
              </button>
            </div>
          </div>

          {/* 4 Colorful Interactive Live Stat Tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('my-applications')}
              className="text-left rounded-2xl bg-white/95 hover:bg-white p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5 cursor-pointer group"
            >
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Briefcase className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 truncate">Applications Sent</p>
                <p className="font-display text-2xl font-extrabold text-[#0B1F3A] tabular-nums leading-tight mt-0.5">
                  {loading ? '—' : data?.stats.totalApplied ?? 0}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('my-applications')}
              className="text-left rounded-2xl bg-white/95 hover:bg-white p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5 cursor-pointer group"
            >
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                <TrendingUp className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 truncate">Shortlisted</p>
                <p className="font-display text-2xl font-extrabold text-[#3730A3] tabular-nums leading-tight mt-0.5">
                  {loading ? '—' : data?.stats.shortlisted ?? 0}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('my-applications')}
              className="text-left rounded-2xl bg-white/95 hover:bg-white p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5 cursor-pointer group"
            >
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#059669] to-[#14B8A6] text-white flex items-center justify-center shrink-0 shadow-xs">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 truncate">Selected Offers</p>
                <p className="font-display text-2xl font-extrabold text-[#047857] tabular-nums leading-tight mt-0.5">
                  {loading ? '—' : data?.stats.selected ?? 0}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('student-profile')}
              className="text-left rounded-2xl bg-white/95 hover:bg-white p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5 cursor-pointer group"
            >
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#EA580C] to-[#F59E0B] text-white flex items-center justify-center shrink-0 shadow-xs">
                <UserCircle2 className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-500 truncate">Profile Ready</p>
                  <span className="font-display text-sm font-extrabold text-[#C2410C] tabular-nums">
                    {loading ? '—' : `${completionPct}%`}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-orange-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#EA580C] to-[#FACC15] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.04, Math.min(1, completionPct / 100))})` }}
                  />
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Colorful Left Sticky Rail | Vibrant Stacked Discovery Bands */}
      <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Left Sticky Sidebar */}
        <aside className="px-4 sm:px-6 py-7 bg-gradient-to-b from-[#EFF6FF] via-white to-[#F0FDFA] border-b lg:border-b-0 lg:border-r border-slate-200/80">
          <div className="lg:sticky lg:top-20 space-y-6">
            {/* Actionable To-do list */}
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0B1F3A] mb-3.5">
                To do list ({todoItems.length})
              </h2>
              <div className="space-y-2.5">
                {todoItems.map((todo) => (
                  <button
                    key={todo.id}
                    type="button"
                    onClick={() => onNavigate(todo.route)}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-all group cursor-pointer ${
                      todo.tone === 'teal'
                        ? 'bg-emerald-50/75 border-emerald-200/70 hover:bg-emerald-50 hover:shadow-xs'
                        : todo.tone === 'amber'
                        ? 'bg-amber-50/75 border-amber-200/70 hover:bg-amber-50 hover:shadow-xs'
                        : 'bg-sky-50/80 border-sky-200/70 hover:bg-sky-50 hover:shadow-xs'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
                        todo.tone === 'teal'
                          ? 'bg-gradient-to-br from-[#059669] to-[#14B8A6]'
                          : todo.tone === 'amber'
                          ? 'bg-gradient-to-br from-[#EA580C] to-[#F59E0B]'
                          : 'bg-gradient-to-br from-[#0284C7] to-[#2563EB]'
                      }`}
                    >
                      {todo.tone === 'teal' ? (
                        <Bell className="w-4 h-4" />
                      ) : todo.tone === 'amber' ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <Compass className="w-4 h-4" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#0B1F3A] group-hover:text-[#0070C9] transition-colors">
                        {todo.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-snug">{todo.subtitle}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0070C9] shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>

            {/* Colorful Quick Tools Strip */}
            <div className="pt-4 border-t border-slate-200/70">
              <p className="text-xs font-bold text-[#0B1F3A] mb-2.5">Quick Career Tools</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('resume-maker')}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-sky-50 to-blue-100/80 border border-sky-200/70 hover:border-sky-400 text-center transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#0284C7] mx-auto mb-1" />
                  <span className="block text-[11px] font-bold text-[#0B3A7E] leading-tight">Resume</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('competitions')}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-amber-50 to-orange-100/80 border border-amber-200/70 hover:border-amber-400 text-center transition-all cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-[#D97706] mx-auto mb-1" />
                  <span className="block text-[11px] font-bold text-[#9A3412] leading-tight">Contests</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('career-hub')}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100/80 border border-emerald-200/70 hover:border-emerald-400 text-center transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#059669] mx-auto mb-1" />
                  <span className="block text-[11px] font-bold text-[#065F46] leading-tight">Prep Hub</span>
                </button>
              </div>
            </div>

            {/* Student Portal Navigation */}
            <div className="pt-4 border-t border-slate-200/70">
              <p className="text-xs font-bold text-slate-500 mb-2">Student Portal</p>
              <nav className="space-y-1">
                {[
                  { id: 'student-dashboard' as PageRoute, label: 'Dashboard', icon: LayoutDashboard, iconColor: 'text-white' },
                  { id: 'student-profile' as PageRoute, label: 'Profile & Resume', icon: UserCircle2, iconColor: 'text-[#0284C7]' },
                  { id: 'resume-maker' as PageRoute, label: 'Resume Maker', icon: FileText, iconColor: 'text-[#4F46E5]' },
                  { id: 'my-applications' as PageRoute, label: 'My Applications', icon: ClipboardList, iconColor: 'text-[#0D9488]' },
                  { id: 'competitions' as PageRoute, label: 'Competitions', icon: Trophy, iconColor: 'text-[#D97706]' },
                  { id: 'career-hub' as PageRoute, label: 'CareerPrep Hub', icon: BookOpen, iconColor: 'text-[#059669]' },
                  { id: 'online-degrees' as PageRoute, label: 'Online Degrees', icon: GraduationCap, iconColor: 'text-[#E11D48]' },
                  { id: 'trainings' as PageRoute, label: 'Certification Courses', icon: Award, iconColor: 'text-[#7C3AED]' },
                  {
                    id: 'notifications' as PageRoute,
                    label: 'Notifications',
                    icon: Bell,
                    iconColor: 'text-[#EA580C]',
                    badge: data?.stats.unreadNotifications,
                  },
                ].map((navItem) => {
                  const Icon = navItem.icon;
                  const active = navItem.id === 'student-dashboard';
                  return (
                    <button
                      key={navItem.id}
                      type="button"
                      onClick={() => onNavigate(navItem.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#0070C9] to-[#00A8B5] text-white shadow-xs'
                          : 'text-slate-700 hover:bg-sky-50 hover:text-[#0B3A7E]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : navItem.iconColor}`} />
                        <span className="truncate">{navItem.label}</span>
                      </span>
                      {navItem.badge && navItem.badge > 0 ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold tabular-nums">
                          {navItem.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer mt-2"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Sign out</span>
                </button>
              </nav>
            </div>
          </div>
        </aside>

        {/* Right Content Bands */}
        <div className="min-w-0">
          {/* Band 1: Trending on CareerConnect */}
          <section className="px-4 sm:px-6 lg:px-10 py-9 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <h2 className="font-display text-2xl font-extrabold text-[#0B1F3A] inline-flex items-center gap-2">
                <span>Trending on CareerConnect</span>
                <Flame className="w-6 h-6 text-[#F97316]" />
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('trainings')}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0070C9] hover:text-[#0B3A7E] cursor-pointer w-fit"
              >
                Explore all programs
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleTrends.map((slide) => (
                <article
                  key={slide.id}
                  className="relative h-56 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow group cursor-pointer"
                  onClick={() => onNavigate(slide.route)}
                >
                  <img
                    src={slide.image}
                    alt={slide.kicker}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${slide.overlay}`} />
                  <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-white/90 tracking-wide">
                        {slide.kicker}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-extrabold text-white leading-snug max-w-[94%]">
                        {slide.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-white/90 leading-relaxed line-clamp-2 max-w-[95%]">
                        {slide.subtitle}
                      </p>
                    </div>
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors ${slide.ctaClass}`}
                      >
                        {slide.cta}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <CarouselControls
              index={trendIdx}
              maxIndex={trendMax}
              onPrev={() => setTrendIdx((i) => Math.max(0, i - 1))}
              onNext={() => setTrendIdx((i) => Math.min(trendMax, i + 1))}
              label="trending banners"
            />
          </section>

          {/* Band 2: Recommended for you (Sky -> Lavender -> Mint wash + live filter tabs) */}
          <section className="px-4 sm:px-6 lg:px-10 py-10 bg-gradient-to-br from-[#EBF5FF] via-[#F2F0FF] to-[#E6FBF6] border-y border-sky-100/80">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
                  Recommended for you
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Tailored roles and tracks based on your{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('student-profile')}
                    className="font-bold text-[#0070C9] hover:underline cursor-pointer"
                  >
                    profile preferences
                  </button>
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/90 border border-sky-200/80 w-fit shadow-2xs">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'job', label: 'Jobs' },
                    { id: 'internship', label: 'Internships' },
                    { id: 'course', label: 'Courses' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setRecFilter(t.id);
                      setRecIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      recFilter === t.id
                        ? 'bg-gradient-to-r from-[#0070C9] to-[#00A8B5] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-sky-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[1, 2, 3].map((k) => (
                  <div key={k} className="h-56 bg-white/90 rounded-2xl border border-slate-100 animate-pulse" />
                ))}
              </div>
            ) : visibleRecs.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
                <p className="text-sm font-semibold text-[#0B1F3A]">No items match this filter yet.</p>
                <button
                  type="button"
                  onClick={() => setRecFilter('all')}
                  className="mt-3 px-4 py-2 rounded-lg bg-[#0070C9] text-white text-xs font-bold cursor-pointer"
                >
                  Show all recommendations
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {visibleRecs.map((card) => {
                    if (card.kind === 'course') {
                      return (
                        <article
                          key={card.id}
                          onClick={() => onNavigate('trainings')}
                          className="bg-white rounded-2xl border border-indigo-200/70 hover:border-indigo-400 shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between min-h-[240px] cursor-pointer"
                        >
                          <div>
                            <div className="h-2 bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#EC4899]" />
                            <div className="p-5">
                              <p className="text-xs font-semibold text-[#6D28D9]">
                                Certification Course · 4–8 weeks
                              </p>
                              <h3 className="mt-1.5 font-display text-base font-extrabold text-[#0B1F3A]">
                                AI-Ready Career Tracks
                              </h3>
                              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                Guided syllabus, hands-on capstone projects, and certificate previews across 10 domains.
                              </p>
                              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-[#6D28D9]" />
                                  Self-paced
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
                                  Capstone ready
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="px-5 pb-5 flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500">Course</span>
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#4F46E5]">
                              Explore now
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </article>
                      );
                    }

                    if (card.kind === 'job') {
                      const j = card.item;
                      return (
                        <article
                          key={card.id}
                          onClick={() => onNavigate('job-details', j.id)}
                          className="bg-white rounded-2xl border border-sky-200/70 hover:border-[#0070C9] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between min-h-[240px] cursor-pointer"
                        >
                          <div>
                            <div className="h-2 bg-gradient-to-r from-[#0284C7] via-[#0070C9] to-[#2563EB]" />
                            <div className="p-5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-[#0070C9]">Actively hiring</span>
                                {j.matchScore !== undefined && j.matchScore > 0 && (
                                  <span className="font-bold text-emerald-700 tabular-nums">
                                    {j.matchScore}% match
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-1.5 font-display text-[15px] font-bold text-[#0B1F3A] leading-snug line-clamp-2">
                                {j.title}
                              </h3>
                              <p className="text-xs text-slate-500 mt-1 truncate">{j.companyName}</p>
                              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                                <p className="inline-flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                                  <span className="truncate">{j.location} · {j.workMode}</span>
                                </p>
                                <p className="flex items-center gap-1.5 tabular-nums font-medium text-slate-800">
                                  <Wallet className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                                  <span>{formatSalaryRange(j.salaryMin, j.salaryMax)}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="px-5 pb-5 flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500">Full-Time Job</span>
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#0070C9]">
                              View details
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </article>
                      );
                    }

                    const intern = card.item;
                    return (
                      <article
                        key={card.id}
                        onClick={() => onNavigate('internship-details', intern.id)}
                        className="bg-white rounded-2xl border border-emerald-200/70 hover:border-[#0D9488] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between min-h-[240px] cursor-pointer"
                      >
                        <div>
                          <div className="h-2 bg-gradient-to-r from-[#059669] via-[#0D9488] to-[#06B6D4]" />
                          <div className="p-5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-[#0D9488]">Actively hiring</span>
                              {intern.matchScore !== undefined && intern.matchScore > 0 && (
                                <span className="font-bold text-emerald-700 tabular-nums">
                                  {intern.matchScore}% match
                                </span>
                              )}
                            </div>
                            <h3 className="mt-1.5 font-display text-[15px] font-bold text-[#0B1F3A] leading-snug line-clamp-2">
                              {intern.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 truncate">{intern.companyName}</p>
                            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                              <p className="inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                                <span>{intern.durationMonths} months · {intern.workMode}</span>
                              </p>
                              <p className="flex items-center gap-1.5 tabular-nums font-medium text-slate-800">
                                <Wallet className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                                <span>{formatStipend(intern.stipendMonthly)}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="px-5 pb-5 flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-500">Internship</span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#0D9488]">
                            View details
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <CarouselControls
                  index={safeRecIdx}
                  maxIndex={recMax}
                  onPrev={() => setRecIdx((i) => Math.max(0, i - 1))}
                  onNext={() => setRecIdx((i) => Math.min(recMax, i + 1))}
                  label="recommendations"
                />
              </>
            )}
          </section>

          {/* Band 3: Certification courses for you (Subtle warm sunlit gradient) */}
          <section className="px-4 sm:px-6 lg:px-10 py-10 bg-gradient-to-r from-[#FFF9F0] via-white to-[#F0F7FF]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <h2 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
                Certification courses for you
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('trainings')}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0070C9] hover:text-[#0B3A7E] cursor-pointer w-fit"
              >
                View all 10 tracks
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleCourses.map((track, idx) => (
                <article
                  key={track.id}
                  onClick={() => onNavigate('trainings')}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-[#0070C9]/60 shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col cursor-pointer group"
                >
                  <div className={`h-32 bg-gradient-to-br ${track.heroGradient} p-4 flex items-end justify-between relative overflow-hidden`}>
                    <div className="pointer-events-none absolute -right-5 -top-5 w-24 h-24 rounded-full bg-white/15" />
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white drop-shadow-xs">
                      {idx % 2 === 0 ? <Code2 className="w-4 h-4" /> : <Cpu className="w-4 h-4" />}
                      {track.group}
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white border border-white/25 group-hover:scale-105 transition-transform">
                      <GraduationCap className="w-5 h-5" />
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {track.durationWeeks} weeks · {track.level}
                      </p>
                      <h3 className="mt-1.5 font-display text-[15px] font-bold text-[#0B1F3A] leading-snug">
                        {track.title} {track.titleAccent}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-0.5 text-xs font-bold text-[#0070C9] group-hover:underline w-fit">
                      Know more
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <CarouselControls
              index={courseIdx}
              maxIndex={courseMax}
              onPrev={() => setCourseIdx((i) => Math.max(0, i - 1))}
              onNext={() => setCourseIdx((i) => Math.min(courseMax, i + 1))}
              label="certification courses"
            />
          </section>

          {/* Band 4: Start Confident: Live Sessions & Workshops */}
          <section className="px-4 sm:px-6 lg:px-10 py-10 bg-gradient-to-br from-[#EAF6FF] via-[#EEF2FF] to-[#FFF1F2] border-y border-indigo-100/70">
            <h2 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
              Start Confident: Live Sessions &amp; Workshops
            </h2>
            <div className="mt-2 mb-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600">
              <span>Insights and practical skills for interviews</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B3A7E]">
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Recruiter sessions
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B3A7E]">
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Free to attend
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleWorkshops.map((ws) => (
                <article
                  key={ws.id}
                  onClick={() => onNavigate(ws.route)}
                  className={`relative h-52 rounded-2xl overflow-hidden bg-gradient-to-br ${ws.gradient} p-5 text-white shadow-md hover:shadow-xl transition-shadow cursor-pointer group`}
                >
                  <div className="relative z-10 h-full flex flex-col justify-between max-w-[66%]">
                    <div>
                      <p className="text-[11px] font-bold text-white/90">{ws.tag}</p>
                      <h3 className="mt-1.5 font-display text-base font-extrabold leading-snug">
                        {ws.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] text-white/85">{ws.meta}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FACC15] text-[#0B1F3A] text-xs font-bold w-fit group-hover:bg-[#EAB308] transition-colors">
                      {ws.cta}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <img
                    src={ws.image}
                    alt={ws.speakerRole}
                    referrerPolicy="no-referrer"
                    className="absolute right-0 bottom-0 h-[88%] w-[42%] object-cover object-top rounded-tl-2xl border-l-2 border-t-2 border-white/30 group-hover:scale-105 transition-transform duration-500"
                  />
                </article>
              ))}
            </div>

            <CarouselControls
              index={wsIdx}
              maxIndex={wsMax}
              onPrev={() => setWsIdx((i) => Math.max(0, i - 1))}
              onNext={() => setWsIdx((i) => Math.min(wsMax, i + 1))}
              label="live sessions"
            />
          </section>

          {/* Band 5: Recent Applications */}
          {!loading && data && (
            <section className="px-4 sm:px-6 lg:px-10 py-10 bg-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <h2 className="font-display text-xl font-extrabold text-[#0B1F3A]">
                  Recent Applications
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('my-applications')}
                  className="inline-flex items-center gap-1 text-sm font-bold text-[#0070C9] hover:underline cursor-pointer w-fit"
                >
                  View all applications
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {data.applications.length === 0 ? (
                <div className="rounded-2xl bg-gradient-to-r from-[#0B3A7E] via-[#0284C7] to-[#0D9488] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
                  <div className="flex items-center gap-3.5">
                    <span className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-[#FACC15]" />
                    </span>
                    <div>
                      <p className="text-base font-bold">Ready to send your first application?</p>
                      <p className="text-xs text-sky-50/90 mt-0.5">
                        Apply to verified roles and track every status update right from your dashboard.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('jobs')}
                      className="px-4 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Find Jobs
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('internships')}
                      className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Find Internships
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-2xs">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 bg-gradient-to-r from-sky-50 to-teal-50/70 text-xs text-slate-600">
                      <tr>
                        <th className="py-3 px-4 font-bold">Opportunity</th>
                        <th className="py-3 px-4 font-bold">Type</th>
                        <th className="py-3 px-4 font-bold">Status</th>
                        <th className="py-3 px-4 font-bold">Updated</th>
                        <th className="py-3 px-4 font-bold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.applications.slice(0, 5).map((app) => (
                        <tr key={app.id} className="hover:bg-sky-50/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-[#0B1F3A]">{app.postingTitle}</p>
                            <p className="text-xs text-slate-500">{app.companyName}</p>
                          </td>
                          <td className="py-3.5 px-4 text-xs capitalize text-slate-600">{app.type}</td>
                          <td className="py-3.5 px-4">
                            <ApplicationStatusText status={app.status} />
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums">
                            {formatDate(app.updatedAt)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => onNavigate('application-tracking', app.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EAF3FF] hover:bg-[#0070C9] text-[#0070C9] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              Track
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Full-Width Directory Band */}
      <section className="w-full bg-[#F1F5F9] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-7">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Internship by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {INTERNSHIP_PLACES.map((city) => (
                <React.Fragment key={`dash-int-${city}`}>
                  <button
                    type="button"
                    onClick={() => quickSearch('internships', '', city)}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    Internship in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('internships', '', '', '', 'Remote')}
                className="hover:text-[#0070C9] cursor-pointer"
              >
                Work From Home Internships
              </button>
              <span className="mx-2.5 text-slate-300">|</span>
              <button
                type="button"
                onClick={() => quickSearch('internships', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all internships
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Internship by Stream</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {INTERNSHIP_STREAMS.map((st) => (
                <React.Fragment key={st.label}>
                  <button
                    type="button"
                    onClick={() => quickSearch('internships', st.q, '', st.categoryId)}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    {st.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('internships', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all internships
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Jobs by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {JOB_PLACES.map((city) => (
                <React.Fragment key={`dash-jb-${city}`}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', '', city)}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    Jobs in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Jobs by Type</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {JOB_TYPES.map((jt) => (
                <React.Fragment key={jt.label}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', jt.q, '', jt.categoryId)}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    {jt.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Fresher Jobs by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {FRESHER_PLACES.map((city) => (
                <React.Fragment key={`dash-fr-${city}`}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', 'Trainee', city)}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    Fresher Jobs in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', 'Trainee', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all fresher jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Fresher Jobs by Type</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {FRESHER_TYPES.map((ft) => (
                <React.Fragment key={ft.label}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', ft.q, '')}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    {ft.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', 'Trainee', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all fresher jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">Certification Courses</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {CAREER_TRACKS.slice(0, 8).map((track) => (
                <React.Fragment key={`dir-${track.id}`}>
                  <button
                    type="button"
                    onClick={() => onNavigate('trainings')}
                    className="hover:text-[#0070C9] cursor-pointer"
                  >
                    {track.title} {track.titleAccent}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('trainings')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#0B1F3A] underline underline-offset-2 hover:text-[#0070C9] cursor-pointer"
              >
                View all courses
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
