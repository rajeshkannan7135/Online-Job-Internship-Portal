import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Bell,
  BookOpen,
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
    badge: 'CareerConnect Portal',
    title: 'Stand out with career-ready skills!',
    subtitle: 'Connect your resume with verified internships, jobs, and certification pathways.',
    cta: 'Explore pathways',
    image: '/src/assets/images/careerconnect_portal_clean_1797794493096.jpg',
    overlay: 'from-[#0B2D6E]/90 via-[#0E5AA7]/75 to-[#008BDC]/20',
    ctaClass: 'bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A]',
    route: 'trainings' as PageRoute,
  },
  {
    id: 'tr_jobs',
    badge: 'Job Opportunities',
    title: 'Discover fresher & graduate hiring roles',
    subtitle: 'Browse active openings with salary visibility, remote filters, and instant status tracking.',
    cta: 'Explore jobs',
    image: '/src/assets/images/job_opportunity_banner_1797794456749.jpg',
    overlay: 'from-[#0F172A]/90 via-[#1E3A8A]/70 to-[#0284C7]/20',
    ctaClass: 'bg-white hover:bg-sky-50 text-[#00337C]',
    route: 'jobs' as PageRoute,
  },
  {
    id: 'tr_ai',
    badge: 'Universal AI Program',
    title: 'Build AI fluency for an AI-first career',
    subtitle: 'Modular applied AI curriculum covering software, analytics, design, and responsible systems.',
    cta: 'Explore program',
    image: '/src/assets/images/hero_career_campus_1797754247064.jpg',
    overlay: 'from-[#0F172A]/92 via-[#1E293B]/78 to-[#334155]/30',
    ctaClass: 'bg-[#E11D48] hover:bg-[#BE123C] text-white',
    route: 'universal-ai' as PageRoute,
  },
  {
    id: 'tr_deg',
    badge: 'Online Degrees',
    title: 'UGC-entitled online degree pathways',
    subtitle: 'Compare MCA, MBA, BCA, BBA, MA, MSc, and MCom syllabi aligned to portal careers.',
    cta: 'View degrees',
    image: '/src/assets/images/student_workspace_1797754247722.jpg',
    overlay: 'from-[#0F3D5E]/92 via-[#0069B4]/72 to-[#0EA5E9]/25',
    ctaClass: 'bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A]',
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
    gradient: 'from-[#1E3A8A] via-[#1D4ED8] to-[#0284C7]',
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
    gradient: 'from-[#881337] via-[#BE123C] to-[#E11D48]',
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
    gradient: 'from-[#0C4A6E] via-[#0369A1] to-[#0EA5E9]',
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
    gradient: 'from-[#065F46] via-[#047857] to-[#0D9488]',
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
        className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <div className="w-24 h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#008BDC] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <button
        type="button"
        onClick={onNext}
        disabled={index >= maxIndex}
        aria-label={`Next ${label}`}
        className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-[#008BDC] hover:text-[#008BDC] disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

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
  const [courseIdx, setCourseIdx] = useState(0);
  const [wsIdx, setWsIdx] = useState(0);
  const { savedJobs, savedInternships } = useSavedOpportunities();

  const firstName = (user.fullName || 'Student').trim().split(/\s+/)[0];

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

  const recommendedCards = useMemo<RecommendedCard[]>(() => {
    const list: RecommendedCard[] = [{ kind: 'course', id: 'rec_course_highlight' }];
    if (data?.recommendedJobs) {
      data.recommendedJobs.slice(0, 4).forEach((item) => list.push({ kind: 'job', id: `j_${item.id}`, item }));
    }
    if (data?.recommendedInternships) {
      data.recommendedInternships
        .slice(0, 3)
        .forEach((item) => list.push({ kind: 'internship', id: `i_${item.id}`, item }));
    }
    return list;
  }, [data]);

  const todoItems = useMemo(() => {
    const list: {
      id: string;
      title: string;
      subtitle: string;
      accent: 'blue' | 'amber' | 'sky';
      route: PageRoute;
    }[] = [];

    if (!data || data.stats.profileCompletion < 100) {
      list.push({
        id: 'todo_profile',
        title: 'Complete your profile',
        subtitle: `${data?.stats.profileCompletion ?? 0}% complete · Add resume & education`,
        accent: 'blue',
        route: 'student-profile',
      });
      list.push({
        id: 'todo_skills',
        title: 'Skills missing',
        subtitle: 'Add your technical skills to improve role matches',
        accent: 'amber',
        route: 'student-profile',
      });
    }
    if (data && data.stats.unreadNotifications > 0) {
      list.push({
        id: 'todo_notif',
        title: `${data.stats.unreadNotifications} unread update${data.stats.unreadNotifications > 1 ? 's' : ''}`,
        subtitle: 'Check shortlists, interviews & employer notes',
        accent: 'sky',
        route: 'notifications',
      });
    }
    if (data && data.stats.totalApplied > 0) {
      list.push({
        id: 'todo_apps',
        title: 'Track your applications',
        subtitle: `${data.stats.totalApplied} submitted · ${data.stats.shortlisted} shortlisted`,
        accent: 'blue',
        route: 'my-applications',
      });
    }
    if (list.length === 0) {
      list.push({
        id: 'todo_explore',
        title: 'Explore open roles',
        subtitle: 'Apply to freshly posted jobs & internships',
        accent: 'blue',
        route: 'jobs',
      });
    }
    return list;
  }, [data]);

  const trendMax = Math.max(0, TRENDING_SLIDES.length - 3);
  const recMax = Math.max(0, recommendedCards.length - 3);
  const courseList = useMemo(() => CAREER_TRACKS.slice(0, 6), []);
  const courseMax = Math.max(0, courseList.length - 3);
  const wsMax = Math.max(0, WORKSHOP_SLIDES.length - 3);

  const visibleTrends = TRENDING_SLIDES.slice(trendIdx, trendIdx + 3);
  const visibleRecs = recommendedCards.slice(recIdx, recIdx + 3);
  const visibleCourses = courseList.slice(courseIdx, courseIdx + 3);
  const visibleWorkshops = WORKSHOP_SLIDES.slice(wsIdx, wsIdx + 3);

  return (
    <div className="w-full bg-white text-[#1E242B]">
      {/* Greeting Strip */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 border-b border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E242B] inline-flex items-center gap-2">
              <span>Hi, {firstName}!</span>
              <Hand className="w-7 h-7 text-amber-500 -rotate-12" />
            </h1>
            {data && data.stats.profileCompletion < 100 ? (
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                <button
                  type="button"
                  onClick={() => onNavigate('student-profile')}
                  className="font-semibold text-[#008BDC] hover:underline cursor-pointer"
                >
                  Complete your profile
                </button>{' '}
                to start applying for internships and jobs
              </p>
            ) : (
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                {loading
                  ? 'Loading your personalized CareerConnect dashboard...'
                  : `${data?.stats.totalApplied ?? 0} applications sent · ${data?.stats.shortlisted ?? 0} shortlisted · ${data?.stats.selected ?? 0} selected`}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="px-4 py-2 rounded-lg bg-[#008BDC] hover:bg-[#0074B8] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Browse Jobs{savedJobs.length > 0 ? ` (${savedJobs.length} saved)` : ''}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('internships')}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#008BDC] text-[#1E242B] hover:text-[#008BDC] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Browse Internships{savedInternships.length > 0 ? ` (${savedInternships.length} saved)` : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Sticky To-Do + Portal Rail | Right Stacked Discovery Bands */}
      <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* Left Sticky Sidebar */}
        <aside className="px-4 sm:px-6 lg:px-7 py-7 bg-white border-b lg:border-b-0 lg:border-r border-slate-100">
          <div className="lg:sticky lg:top-20 space-y-7">
            {/* To-do list matching reference */}
            <div>
              <h2 className="font-display text-lg font-bold text-[#1E242B] mb-4">
                To do list ({todoItems.length})
              </h2>
              <div className="space-y-3">
                {todoItems.map((todo) => (
                  <button
                    key={todo.id}
                    type="button"
                    onClick={() => onNavigate(todo.route)}
                    className="w-full text-left flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl hover:bg-[#F4FAFF] transition-colors group cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        todo.accent === 'blue'
                          ? 'bg-[#00A5EC] text-white'
                          : todo.accent === 'amber'
                          ? 'bg-[#EAF3FF] text-[#008BDC]'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {todo.accent === 'blue' ? (
                        <Compass className="w-4 h-4" />
                      ) : todo.accent === 'amber' ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <Bell className="w-4 h-4" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1E242B] group-hover:text-[#008BDC] transition-colors">
                        {todo.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">{todo.subtitle}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#008BDC] shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>

            {/* Compact Student Portal Navigation */}
            <div className="pt-5 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Student Portal
              </p>
              <nav className="space-y-1">
                {[
                  { id: 'student-dashboard' as PageRoute, label: 'Dashboard', icon: LayoutDashboard },
                  { id: 'student-profile' as PageRoute, label: 'Profile & Resume', icon: UserCircle2 },
                  { id: 'resume-maker' as PageRoute, label: 'Resume Maker', icon: FileText },
                  { id: 'my-applications' as PageRoute, label: 'My Applications', icon: ClipboardList },
                  { id: 'competitions' as PageRoute, label: 'Competitions', icon: Trophy },
                  { id: 'career-hub' as PageRoute, label: 'CareerPrep Hub', icon: BookOpen },
                  { id: 'online-degrees' as PageRoute, label: 'Online Degrees', icon: GraduationCap },
                  { id: 'trainings' as PageRoute, label: 'Certification Courses', icon: Award },
                  {
                    id: 'notifications' as PageRoute,
                    label: 'Notifications',
                    icon: Bell,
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
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EAF3FF] text-[#008BDC]'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-[#1E242B]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer mt-2"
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
            <h2 className="font-display text-2xl font-extrabold text-[#1E242B] inline-flex items-center gap-2 mb-6">
              <span>Trending on CareerConnect</span>
              <Flame className="w-6 h-6 text-orange-500" />
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleTrends.map((slide) => (
                <article
                  key={slide.id}
                  className="relative h-56 rounded-2xl overflow-hidden shadow-md group cursor-pointer"
                  onClick={() => onNavigate(slide.route)}
                >
                  <img
                    src={slide.image}
                    alt={slide.badge}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`} />
                  <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-white/20 backdrop-blur-xs text-[11px] font-bold text-white border border-white/25">
                        {slide.badge}
                      </span>
                      <h3 className="mt-2.5 font-display text-lg font-extrabold text-white leading-snug max-w-[92%]">
                        {slide.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-white/90 leading-relaxed line-clamp-2 max-w-[95%]">
                        {slide.subtitle}
                      </p>
                    </div>
                    <div>
                      <span
                        className={`inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-colors ${slide.ctaClass}`}
                      >
                        {slide.cta}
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

          {/* Band 2: Recommended for you (sky blue tint) */}
          <section className="px-4 sm:px-6 lg:px-10 py-10 bg-[#EEF8FF]">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-extrabold text-[#1E242B]">
                Recommended for you
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                as per your{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('student-profile')}
                  className="font-semibold text-[#008BDC] hover:underline cursor-pointer"
                >
                  preferences
                </button>
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[1, 2, 3].map((k) => (
                  <div key={k} className="h-56 bg-white rounded-2xl border border-slate-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {visibleRecs.map((card) => {
                    if (card.kind === 'course') {
                      return (
                        <article
                          key={card.id}
                          className="bg-white rounded-2xl p-5 border border-[#DCEBF7] shadow-xs flex flex-col justify-between min-h-[230px]"
                        >
                          <div>
                            <h3 className="font-display text-base font-bold text-[#1E242B]">
                              Certification courses
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              Structured skill-building with real projects
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#008BDC]" />
                                4–8 weeks
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5 text-[#008BDC]" />
                                AI-ready tracks
                              </span>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                Includes
                              </p>
                              <div className="grid grid-cols-2 gap-2">
                                <span className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-[#00337C] text-center">
                                  Guided Syllabus
                                </span>
                                <span className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-[#008BDC] text-center">
                                  Capstone Project
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-semibold text-slate-600">
                              Course
                            </span>
                            <button
                              type="button"
                              onClick={() => onNavigate('trainings')}
                              className="inline-flex items-center gap-0.5 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
                            >
                              Explore now
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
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
                          className="bg-white rounded-2xl p-5 border border-[#DCEBF7] hover:border-[#008BDC]/50 shadow-xs hover:shadow-md transition-all flex flex-col justify-between min-h-[230px] cursor-pointer"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#008BDC]/30 bg-[#F0F9FF] text-[11px] font-semibold text-[#008BDC]">
                                <TrendingUp className="w-3 h-3" />
                                Actively hiring
                              </span>
                              {j.matchScore !== undefined && j.matchScore > 0 && (
                                <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                                  {j.matchScore}% match
                                </span>
                              )}
                            </div>
                            <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#1E242B] leading-snug line-clamp-2">
                              {j.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 truncate">{j.companyName}</p>
                            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                              <p className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{j.location}</span>
                              </p>
                              <p className="flex items-center gap-1.5 tabular-nums">
                                <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{formatSalaryRange(j.salaryMin, j.salaryMax)}</span>
                              </p>
                            </div>
                          </div>
                          <div className="mt-4 flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-semibold text-slate-600">
                              Job
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#008BDC]">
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
                        className="bg-white rounded-2xl p-5 border border-[#DCEBF7] hover:border-[#008BDC]/50 shadow-xs hover:shadow-md transition-all flex flex-col justify-between min-h-[230px] cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#008BDC]/30 bg-[#F0F9FF] text-[11px] font-semibold text-[#008BDC]">
                              <TrendingUp className="w-3 h-3" />
                              Actively hiring
                            </span>
                            {intern.matchScore !== undefined && intern.matchScore > 0 && (
                              <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                                {intern.matchScore}% match
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#1E242B] leading-snug line-clamp-2">
                            {intern.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 truncate">{intern.companyName}</p>
                          <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                            <p className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{intern.durationMonths} months · {intern.workMode}</span>
                            </p>
                            <p className="flex items-center gap-1.5 tabular-nums">
                              <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{formatStipend(intern.stipendMonthly)}</span>
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-semibold text-slate-600">
                            Internship
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#008BDC]">
                            View details
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <CarouselControls
                  index={recIdx}
                  maxIndex={recMax}
                  onPrev={() => setRecIdx((i) => Math.max(0, i - 1))}
                  onNext={() => setRecIdx((i) => Math.min(recMax, i + 1))}
                  label="recommendations"
                />
              </>
            )}
          </section>

          {/* Band 3: Certification courses for you */}
          <section className="px-4 sm:px-6 lg:px-10 py-10 bg-white">
            <h2 className="font-display text-2xl font-extrabold text-[#1E242B] mb-6">
              Certification courses for you
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleCourses.map((track, idx) => (
                <article
                  key={track.id}
                  onClick={() => onNavigate('trainings')}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-[#008BDC]/50 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
                >
                  <div className={`h-28 bg-gradient-to-br ${track.heroGradient} p-4 flex items-end justify-between relative overflow-hidden`}>
                    <div className="pointer-events-none absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-xs text-[11px] font-bold text-white border border-white/20">
                      {idx % 2 === 0 ? <Code2 className="w-3.5 h-3.5" /> : <Cpu className="w-3.5 h-3.5" />}
                      {track.group}
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white border border-white/25">
                      <GraduationCap className="w-5 h-5" />
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{track.durationWeeks} weeks</p>
                      <h3 className="mt-1 font-display text-sm sm:text-[15px] font-bold text-[#1E242B] leading-snug">
                        {track.title} {track.titleAccent}
                      </h3>
                      <p className="mt-2 text-xs text-slate-500">{track.level}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate('trainings');
                      }}
                      className="mt-4 inline-flex items-center gap-0.5 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer w-fit"
                    >
                      Know more
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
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
          <section className="px-4 sm:px-6 lg:px-10 py-10 bg-[#EEF8FF]">
            <h2 className="font-display text-2xl font-extrabold text-[#1E242B]">
              Start Confident: Live Sessions &amp; Workshops
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Insights and practical skills that get you ready for interviews
            </p>
            <div className="mt-4 mb-6 flex flex-wrap items-center gap-2.5">
              {['Live recruiter sessions', 'Skilling Masterclasses', 'Free to attend'].map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#CBE4F8] text-xs font-semibold text-slate-700 shadow-2xs"
                >
                  <Check className="w-3.5 h-3.5 text-[#008BDC]" />
                  {chip}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleWorkshops.map((ws) => (
                <article
                  key={ws.id}
                  onClick={() => onNavigate(ws.route)}
                  className={`relative h-48 rounded-2xl overflow-hidden bg-gradient-to-br ${ws.gradient} p-5 text-white shadow-md cursor-pointer group`}
                >
                  <div className="relative z-10 h-full flex flex-col justify-between max-w-[68%]">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-white/20 text-[10px] font-bold uppercase tracking-wider">
                        {ws.tag}
                      </span>
                      <h3 className="mt-2 font-display text-base font-extrabold leading-snug">
                        {ws.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] text-white/85">{ws.meta}</p>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-md bg-[#FACC15] text-[#0B1F3A] text-xs font-bold w-fit group-hover:bg-[#EAB308] transition-colors">
                      {ws.cta}
                    </span>
                  </div>
                  <img
                    src={ws.image}
                    alt={ws.speakerRole}
                    className="absolute right-0 bottom-0 h-[88%] w-[42%] object-cover object-top rounded-tl-2xl border-l-2 border-t-2 border-white/25 group-hover:scale-105 transition-transform duration-500"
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

          {/* Band 5: Compact Application Progress & History (preserves real portal tracking) */}
          {!loading && data && (
            <section className="px-4 sm:px-6 lg:px-10 py-10 bg-white border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <h2 className="font-display text-xl font-extrabold text-[#1E242B]">
                  Your Application Overview
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('my-applications')}
                  className="text-sm font-semibold text-[#008BDC] hover:underline cursor-pointer w-fit"
                >
                  View all applications
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="text-xs font-medium text-slate-500">Applications Sent</p>
                  <p className="font-display text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
                    {data.stats.totalApplied}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="text-xs font-medium text-slate-500">Shortlisted / Interview</p>
                  <p className="font-display text-2xl font-bold text-[#008BDC] mt-1 tabular-nums">
                    {data.stats.shortlisted}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="text-xs font-medium text-slate-500">Selected</p>
                  <p className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                    {data.stats.selected}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="text-xs font-medium text-slate-500">Profile Completion</p>
                  <p className="font-display text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
                    {data.stats.profileCompletion}%
                  </p>
                </div>
              </div>

              {data.applications.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#EAF3FF] text-[#008BDC] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#1E242B]">No applications yet</p>
                      <p className="text-xs text-slate-500">
                        Start applying to roles from the recommendations above to track progress here.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('jobs')}
                      className="px-3.5 py-2 rounded-lg bg-[#008BDC] text-white text-xs font-semibold hover:bg-[#0074B8] cursor-pointer"
                    >
                      Find Jobs
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('internships')}
                      className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-[#1E242B] text-xs font-semibold hover:border-[#008BDC] cursor-pointer"
                    >
                      Find Internships
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Opportunity</th>
                        <th className="py-3 px-4 font-semibold">Type</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Updated</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.applications.slice(0, 5).map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#0B1F3A]">{app.postingTitle}</p>
                            <p className="text-xs text-slate-500">{app.companyName}</p>
                          </td>
                          <td className="py-3 px-4 text-xs capitalize text-slate-600">{app.type}</td>
                          <td className="py-3 px-4">
                            <ApplicationStatusText status={app.status} />
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                            {formatDate(app.updatedAt)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => onNavigate('application-tracking', app.id)}
                              className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
                            >
                              Track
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

      {/* Full-Width Warm-Grey Directory Band matching reference */}
      <section className="w-full bg-[#F7F7F5] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-7">
          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2">Internship by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {INTERNSHIP_PLACES.map((city) => (
                <React.Fragment key={`dash-int-${city}`}>
                  <button
                    type="button"
                    onClick={() => quickSearch('internships', '', city)}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    Internship in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('internships', '', '', '', 'Remote')}
                className="hover:text-[#008BDC] cursor-pointer"
              >
                Work From Home Internships
              </button>
              <span className="mx-2.5 text-slate-300">|</span>
              <button
                type="button"
                onClick={() => quickSearch('internships', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all internships
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2">Internship by Stream</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {INTERNSHIP_STREAMS.map((st) => (
                <React.Fragment key={st.label}>
                  <button
                    type="button"
                    onClick={() => quickSearch('internships', st.q, '', st.categoryId)}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    {st.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('internships', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all internships
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2">Jobs by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {JOB_PLACES.map((city) => (
                <React.Fragment key={`dash-jb-${city}`}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', '', city)}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    Jobs in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2">Jobs by Type</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {JOB_TYPES.map((jt) => (
                <React.Fragment key={jt.label}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', jt.q, '', jt.categoryId)}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    {jt.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', '', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2">Fresher Jobs by Places</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {FRESHER_PLACES.map((city) => (
                <React.Fragment key={`dash-fr-${city}`}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', 'Trainee', city)}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    Fresher Jobs in {city}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', 'Trainee', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all fresher jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2">Fresher Jobs by Type</h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {FRESHER_TYPES.map((ft) => (
                <React.Fragment key={ft.label}>
                  <button
                    type="button"
                    onClick={() => quickSearch('jobs', ft.q, '')}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    {ft.label}
                  </button>
                  <span className="mx-2.5 text-slate-300">|</span>
                </React.Fragment>
              ))}
              <button
                type="button"
                onClick={() => quickSearch('jobs', 'Trainee', '')}
                className="inline-flex items-center gap-0.5 font-semibold text-[#1E242B] underline underline-offset-2 hover:text-[#008BDC] cursor-pointer"
              >
                View all fresher jobs
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E242B] mb-2 flex items-center gap-2">
              <span>Certification Courses</span>
              <span className="px-1.5 py-0.5 rounded bg-orange-500 text-white text-[10px] font-bold uppercase">
                New
              </span>
            </h3>
            <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
              {CAREER_TRACKS.slice(0, 8).map((track) => (
                <React.Fragment key={`dir-${track.id}`}>
                  <button
                    type="button"
                    onClick={() => onNavigate('trainings')}
                    className="hover:text-[#008BDC] cursor-pointer"
                  >
                    {track.title} {track.titleAccent}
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
        </div>
      </section>
    </div>
  );
}
