import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Code2,
  Palette,
  Search,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type { PageRoute } from '../types.ts';

interface CompetitionsPageProps {
  onNavigate: (page: PageRoute) => void;
}

type CompCategory = 'All' | 'Hackathons' | 'Case Studies' | 'Coding' | 'Design';

interface CompetitionItem {
  id: string;
  title: string;
  organizer: string;
  category: Exclude<CompCategory, 'All'>;
  mode: 'Online' | 'Hybrid';
  teamSize: string;
  timeline: string;
  reward: string;
  summary: string;
  eligibility: string;
  stages: string[];
  accent: string;
}

const COMPETITIONS: CompetitionItem[] = [
  {
    id: 'comp_ai_hack',
    title: 'Applied AI Campus Builder Challenge',
    organizer: 'CareerConnect Skill Community',
    category: 'Hackathons',
    mode: 'Online',
    teamSize: '1–4 members',
    timeline: '4-week sprint',
    reward: 'Certificate + Portfolio Feature',
    summary:
      'Design and ship a working prototype that solves a real campus productivity, accessibility, or study workflow problem using modern web and AI tools.',
    eligibility: 'Undergraduate & postgraduate students (any stream)',
    stages: ['Problem statement submission', 'Prototype build sprint', 'Demo video & README review'],
    accent: 'from-[#06245B] to-[#008BDC]',
  },
  {
    id: 'comp_sql_sprint',
    title: 'Data Analytics & SQL Case Sprint',
    organizer: 'Analytics Learning Circle',
    category: 'Case Studies',
    mode: 'Online',
    teamSize: '1–2 members',
    timeline: '2-week challenge',
    reward: 'Merit Certificate + Resume Badge',
    summary:
      'Clean a sample business dataset, craft actionable SQL insights, and present a crisp 5-slide executive recommendation deck.',
    eligibility: 'BCA, B.Sc, B.Com, BBA, MCA, and MBA learners',
    stages: ['Dataset briefing', 'SQL notebook & visual report', 'Deck evaluation & feedback'],
    accent: 'from-[#0E7490] to-[#0891B2]',
  },
  {
    id: 'comp_dsa_cup',
    title: 'Fresher Coding & Debugging Cup',
    organizer: 'CareerConnect Dev Practice',
    category: 'Coding',
    mode: 'Online',
    teamSize: 'Individual',
    timeline: 'Weekend contest',
    reward: 'Leaderboard Recognition + Certificate',
    summary:
      'Solve practical algorithmic challenges, debug real-world API edge cases, and practice timed technical interview problems in Python, Java, or JS.',
    eligibility: 'Open to all students and fresh graduates',
    stages: ['Warm-up practice set', 'Timed problem round', 'Editorial walkthrough session'],
    accent: 'from-[#4338CA] to-[#6366F1]',
  },
  {
    id: 'comp_ux_jam',
    title: 'Accessible UI/UX Design Jam',
    organizer: 'Product Design Track',
    category: 'Design',
    mode: 'Online',
    teamSize: '1–2 members',
    timeline: '10-day jam',
    reward: 'Portfolio Showcase + Certificate',
    summary:
      'Redesign an everyday student mobile workflow with strong visual hierarchy, readable contrast, clear empty states, and Figma component structure.',
    eligibility: 'Students interested in UI/UX and product design',
    stages: ['User journey audit', 'Wireframe & prototype link', 'Design critique & showcase'],
    accent: 'from-[#BE123C] to-[#E11D48]',
  },
  {
    id: 'comp_growth_case',
    title: 'Campus Digital Growth Case Challenge',
    organizer: 'Marketing & Growth Track',
    category: 'Case Studies',
    mode: 'Hybrid',
    teamSize: '2–3 members',
    timeline: '3-week challenge',
    reward: 'Certificate + Case Playbook Feature',
    summary:
      'Plan a realistic student-community launch campaign covering positioning, content calendar, SEO topics, and measurable funnel metrics.',
    eligibility: 'BBA, MBA, MA, and marketing enthusiasts',
    stages: ['Brief download', 'Campaign strategy submission', 'Presentation review'],
    accent: 'from-[#B45309] to-[#D97706]',
  },
  {
    id: 'comp_fullstack_build',
    title: 'Full-Stack Web Mini-Hackathon',
    organizer: 'Engineering Practice Guild',
    category: 'Hackathons',
    mode: 'Online',
    teamSize: '1–3 members',
    timeline: '48-hour weekend',
    reward: 'Certificate + Featured Repo',
    summary:
      'Build a responsive CRUD web app featuring authentication, search filters, clean error handling, and deployable documentation.',
    eligibility: 'Open to web development learners and final-year students',
    stages: ['Kickoff & theme reveal', '48-hour coding window', 'Live project showcase'],
    accent: 'from-[#047857] to-[#0D9488]',
  },
];

const REG_KEY = 'cc_registered_competitions_v1';

export function CompetitionsPage({ onNavigate }: CompetitionsPageProps) {
  const [category, setCategory] = useState<CompCategory>('All');
  const [query, setQuery] = useState('');
  const [activeComp, setActiveComp] = useState<CompetitionItem | null>(null);
  const [registeredIds, setRegisteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(REG_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveComp(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleRegister = (id: string) => {
    setRegisteredIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(REG_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPETITIONS.filter((c) => {
      const matchesCat = category === 'All' || c.category === category;
      const matchesQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.organizer.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [category, query]);

  return (
    <div className="w-full bg-gradient-to-br from-[#F4F9FF] via-[#FAF8FF] to-[#FFFBEB] text-[#1E242B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#312E81] via-[#4F46E5] to-[#0070C9] text-white">
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, rgba(250,204,21,0.55) 0%, transparent 45%), radial-gradient(circle at 14% 86%, rgba(236,72,153,0.45) 0%, transparent 42%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-[#FACC15]">
            <Trophy className="w-3.5 h-3.5 text-[#FACC15]" />
            Competitions &amp; Hackathons
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Build Projects. Stand Out to <span className="text-[#FACC15]">Recruiters.</span>
          </h1>
          <p className="text-sm sm:text-base text-indigo-50/95 max-w-2xl mx-auto">
            Practice real-world skills through structured student hackathons, SQL case sprints,
            coding contests, and UI/UX design jams.
          </p>

          <div className="max-w-md mx-auto pt-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hackathons, coding, case studies..."
              className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 rounded-full border border-white/30 bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 cc-no-scrollbar">
            {(['All', 'Hackathons', 'Case Studies', 'Coding', 'Design'] as CompCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#FACC15] border-[#FACC15] text-[#0B1F3A] shadow-xs'
                      : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const isReg = registeredIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-[#008BDC]/40 transition-all"
              >
                <div className={`h-28 bg-gradient-to-br ${item.accent} p-5 flex items-end justify-between text-white`}>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/20 text-[11px] font-bold">
                    {item.category === 'Coding' ? (
                      <Code2 className="w-3.5 h-3.5" />
                    ) : item.category === 'Design' ? (
                      <Palette className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {item.category}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/20 text-[11px] font-semibold">
                    {item.mode}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold text-[#008BDC]">{item.organizer}</p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#1E242B] leading-snug">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed flex-1">
                    {item.summary}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {item.teamSize}
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {item.timeline}
                    </p>
                    <p className="flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      {item.reward}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center gap-2.5 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => setActiveComp(item)}
                    className="flex-1 py-2 px-3 rounded-lg border border-slate-200 bg-white hover:border-[#008BDC] text-xs font-bold text-[#1E242B] cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleRegister(item.id)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      isReg
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-[#008BDC] hover:bg-[#0073B8] text-white'
                    }`}
                  >
                    {isReg ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                      </>
                    ) : (
                      'Register'
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-[#DCEBF7] bg-[#F4FAFF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              Preparing for your next challenge or interview?
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Pair your project submission with an ATS-friendly resume and cover letter template.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('resume-maker')}
              className="px-4 py-2 rounded-lg bg-[#008BDC] text-white text-xs font-bold hover:bg-[#0073B8] cursor-pointer"
            >
              Open Resume Maker
            </button>
            <button
              type="button"
              onClick={() => onNavigate('career-hub')}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-[#0B1F3A] text-xs font-bold hover:border-[#008BDC] cursor-pointer"
            >
              Interview Prep Hub
            </button>
          </div>
        </div>
      </section>

      {/* Details Modal */}
      {activeComp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setActiveComp(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`px-6 py-5 bg-gradient-to-r ${activeComp.accent} text-white flex items-start justify-between gap-4`}>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  {activeComp.category} · {activeComp.mode}
                </p>
                <h3 className="font-display text-xl font-bold mt-0.5">{activeComp.title}</h3>
                <p className="text-xs text-white/85 mt-1">{activeComp.organizer}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveComp(null)}
                aria-label="Close details"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm text-slate-700">
              <p className="leading-relaxed">{activeComp.summary}</p>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-xs">
                <p><strong>Eligibility:</strong> {activeComp.eligibility}</p>
                <p><strong>Team Size:</strong> {activeComp.teamSize}</p>
                <p><strong>Timeline:</strong> {activeComp.timeline}</p>
                <p><strong>Recognition:</strong> {activeComp.reward}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Challenge Stages
                </p>
                <ul className="space-y-1.5 text-xs">
                  {activeComp.stages.map((st) => (
                    <li key={st} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{st}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => toggleRegister(activeComp.id)}
                className={`w-full py-2.5 rounded-lg text-sm font-bold cursor-pointer ${
                  registeredIds.includes(activeComp.id)
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-[#008BDC] hover:bg-[#0073B8] text-white'
                }`}
              >
                {registeredIds.includes(activeComp.id)
                  ? 'Registered / Saved Locally'
                  : 'Save & Register Interest'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
