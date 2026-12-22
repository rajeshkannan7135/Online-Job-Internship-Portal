import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  Copy,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { PageRoute } from '../types.ts';

interface CareerHubPageProps {
  onNavigate: (page: PageRoute) => void;
  onQuickSearch: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
}

interface AlertPref {
  id: string;
  type: 'jobs' | 'internships';
  keyword: string;
  location: string;
  workMode: string;
}

const ALERT_KEY = 'cc_saved_alerts_hub_v1';

const GUIDES = [
  {
    id: 'g_resume',
    tag: 'Resume Guide',
    title: 'How to Build a Clean 1-Page Fresher Resume',
    summary: 'Focus on measurable academic projects, core stack keywords, and crisp bullet points recruiters scan in 10 seconds.',
    tips: [
      'Start with a focused 2-line objective matching the target role.',
      'List 2–3 real projects with tech stack, your contribution, and outcome.',
      'Keep skills grouped honestly by what you can discuss confidently in an interview.',
      'Export cleanly as a PDF with consistent margins and readable typography.',
    ],
  },
  {
    id: 'g_interview',
    tag: 'Interview Prep',
    title: 'Answering "Tell Me About Yourself" with Structure',
    summary: 'Use the Present → Past → Future format to stay clear, concise, and role-relevant within 90 seconds.',
    tips: [
      'Present: Your degree, specialization, and current focus area.',
      'Past: One project, internship, or campus club experience demonstrating hands-on effort.',
      'Future: Why this exact role and team align with your next growth step.',
    ],
  },
  {
    id: 'g_tech',
    tag: 'Technical Prep',
    title: 'Essential SQL, Git & Web Basics for Fresher Interviews',
    summary: 'Most graduate engineering rounds test fundamentals deeply rather than obscure frameworks.',
    tips: [
      'Practice SQL JOINs, GROUP BY, indexing basics, and schema normalization.',
      'Be comfortable explaining REST API status codes, auth tokens, and error handling.',
      'Prepare a clean 2-minute walkthrough of your favorite repository or capstone project.',
    ],
  },
  {
    id: 'g_remote',
    tag: 'Internship Tips',
    title: 'Standing Out in Remote & Hybrid Internships',
    summary: 'Proactive written updates and dependable delivery often convert internships into full-time offers.',
    tips: [
      'Post concise daily progress updates with links to demos or pull requests.',
      'Clarify requirements early before spending hours on the wrong assumption.',
      'Keep concise notes on every feedback round and revisit them before your review.',
    ],
  },
];

const COVER_LETTERS = [
  {
    id: 'cl_swe',
    role: 'Software Developer / Full-Stack Trainee',
    body: `Dear Hiring Team,

I am excited to apply for the [Role Title] position at [Company Name]. As a [Degree] student specializing in web engineering and relational databases, I have built full-stack projects using React, TypeScript, Python/Django, and SQL.

In my recent project, [Project Name], I implemented responsive user interfaces, REST APIs, and structured form validation. I would love to bring my curiosity, clean coding habits, and readiness to learn to your engineering team.

Thank you for considering my application. My PDF resume is attached for review.

Best regards,
[Your Name]`,
  },
  {
    id: 'cl_data',
    role: 'Data & Analytics Intern',
    body: `Dear Hiring Team,

I am writing to express my interest in the [Role Title] internship at [Company Name]. Through coursework and hands-on practice in SQL, Python, and Excel modeling, I enjoy turning raw datasets into clear, practical reports.

During [Project / Coursework Name], I cleaned multi-table datasets, wrote aggregation queries, and summarized key trends for presentation. I am eager to support your analytics team and deepen my real-world reporting skills.

Sincerely,
[Your Name]`,
  },
  {
    id: 'cl_design',
    role: 'UI/UX & Product Design Intern',
    body: `Dear Hiring Team,

I would love to contribute to [Company Name] as a [Role Title] intern. I focus on clear visual hierarchy, accessible contrast, and practical Figma prototypes that make workflows effortless for everyday users.

You can explore my recent interface redesigns at [Portfolio URL], including [Project Name], where I mapped user journeys and refined mobile usability. I look forward to collaborating with your product and engineering team.

Warm regards,
[Your Name]`,
  },
  {
    id: 'cl_mkt',
    role: 'Digital Marketing & Growth Intern',
    body: `Dear Hiring Team,

I am applying for the [Role Title] internship at [Company Name]. I combine structured writing with an analytical interest in SEO, social media engagement, and campaign metrics.

Recently, I drafted content plans and analyzed audience reach for [Project / Campus Club]. I am excited to learn from your team and help grow [Company Name]'s community presence.

Best regards,
[Your Name]`,
  },
];

export function CareerHubPage({ onNavigate, onQuickSearch }: CareerHubPageProps) {
  const [tab, setTab] = useState<'guides' | 'letters' | 'alerts'>('guides');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<AlertPref[]>(() => {
    try {
      const raw = localStorage.getItem(ALERT_KEY);
      return raw ? (JSON.parse(raw) as AlertPref[]) : [];
    } catch {
      return [];
    }
  });
  const [newType, setNewType] = useState<'jobs' | 'internships'>('jobs');
  const [newKeyword, setNewKeyword] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newMode, setNewMode] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(ALERT_KEY, JSON.stringify(alerts));
    } catch {
      // Ignore storage errors
    }
  }, [alerts]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyword.trim() && !newLocation.trim() && !newMode) return;
    setAlerts((prev) => [
      {
        id: `al_${Date.now()}`,
        type: newType,
        keyword: newKeyword.trim(),
        location: newLocation.trim(),
        workMode: newMode,
      },
      ...prev,
    ]);
    setNewKeyword('');
    setNewLocation('');
    setNewMode('');
  };

  return (
    <div className="w-full bg-gradient-to-br from-[#F4F9FF] via-[#FAF8FF] to-[#EFFCF8] text-[#1E242B]">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] text-white">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(circle at 84% 25%, rgba(250,204,21,0.5) 0%, transparent 45%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15] mb-2">
            CareerPrep Hub
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Interview Guides, Cover Letters &amp; Free Job Alerts
          </h1>
          <p className="text-sm sm:text-base text-sky-50/90 mt-2 max-w-2xl">
            Everything you need to prepare applications, write sharp cover notes, and keep quick
            search alerts ready across CareerConnect.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { id: 'guides' as const, label: 'Interview Prep & Blog', icon: BookOpen },
              { id: 'letters' as const, label: 'Cover Letter Templates', icon: FileText },
              { id: 'alerts' as const, label: 'Free Job Alerts', icon: Bell },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'bg-[#FACC15] border-[#FACC15] text-[#0B1F3A] shadow-xs'
                      : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {tab === 'guides' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GUIDES.map((g) => (
              <article key={g.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#EAF3FF] text-[#00559B] text-[11px] font-bold">
                  {g.tag}
                </span>
                <h2 className="mt-2.5 font-display text-xl font-bold text-[#1E242B]">{g.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{g.summary}</p>
                <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                  {g.tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {tab === 'letters' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {COVER_LETTERS.map((cl) => {
              const copied = copiedId === cl.id;
              return (
                <article key={cl.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h2 className="font-display text-base font-bold text-[#1E242B]">{cl.role}</h2>
                    <button
                      type="button"
                      onClick={() => handleCopy(cl.id, cl.body)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer ${
                        copied
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                          : 'bg-[#EAF3FF] text-[#00559B] hover:bg-[#DCEBFF]'
                      }`}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4 flex-1">
                    {cl.body}
                  </pre>
                </article>
              );
            })}
          </div>
        )}

        {tab === 'alerts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddAlert}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
            >
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Create Saved Search Alert</h2>
              <p className="text-xs text-slate-500">
                Save your preferred role, city, and work mode locally for one-click access to fresh listings.
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Opportunity Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as 'jobs' | 'internships')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="jobs">Jobs</option>
                  <option value="internships">Internships</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Role / Skill Keyword</label>
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="e.g. Python, React, Analyst"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred City</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. Bengaluru, Hyderabad"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work Mode</label>
                <select
                  value={newMode}
                  onChange={(e) => setNewMode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="">Any mode</option>
                  <option value="Remote">Work from Home / Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Onsite">On-site</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#008BDC] hover:bg-[#0073B8] text-white text-sm font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Save Alert
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Your Saved Alerts ({alerts.length})
              </h2>
              {alerts.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
                  No alerts saved yet. Create your first alert on the left to jump straight into matching jobs or internships.
                </div>
              ) : (
                alerts.map((al) => (
                  <div
                    key={al.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-[#EAF3FF] text-[#00559B] text-[10px] font-bold uppercase mb-1">
                        {al.type}
                      </span>
                      <p className="text-sm font-bold text-[#1E242B]">
                        {al.keyword || 'All matching roles'}
                        {al.location ? ` · ${al.location}` : ''}
                        {al.workMode ? ` · ${al.workMode}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onQuickSearch(al.type, al.keyword, al.location, '', al.workMode)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#008BDC] text-white text-xs font-bold hover:bg-[#0073B8] cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        View Listings
                      </button>
                      <button
                        type="button"
                        onClick={() => setAlerts((p) => p.filter((x) => x.id !== al.id))}
                        aria-label="Delete alert"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Ready to apply? Build your resume and explore active listings.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate('resume-maker')}
              className="px-4 py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold hover:bg-[#132C4E] cursor-pointer"
            >
              Open Resume Maker
            </button>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-[#1E242B] hover:border-[#008BDC] cursor-pointer"
            >
              Browse Jobs
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
