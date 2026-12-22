import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import type { PageRoute, PublicUser, StudentProfile } from '../types.ts';

interface ResumeMakerPageProps {
  user: PublicUser | null;
  onNavigate: (page: PageRoute) => void;
}

interface EduItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  grade: string;
}

interface ExpItem {
  id: string;
  role: string;
  company: string;
  duration: string;
  summary: string;
}

interface ProjItem {
  id: string;
  title: string;
  tech: string;
  summary: string;
}

interface ResumeDraft {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  objective: string;
  skills: string;
  certifications: string;
  achievements: string;
  education: EduItem[];
  experience: ExpItem[];
  projects: ProjItem[];
  template: 'modern' | 'classic';
}

const DRAFT_KEY = 'cc_resume_maker_draft_v1';

const DEFAULT_DRAFT: ResumeDraft = {
  fullName: '',
  headline: 'Final-Year Computer Applications Student',
  email: '',
  phone: '',
  location: 'Bengaluru',
  linkedin: '',
  portfolio: '',
  objective:
    'Motivated graduate seeking a software engineering or analytics internship to apply Python, SQL, and web development fundamentals to production projects.',
  skills: 'Python, Django, React, TypeScript, SQL, HTML, CSS, Git',
  certifications: 'Full-Stack Web Development with AI (CareerConnect Track)\nProgramming with Python & SQL',
  achievements: 'Built a full-stack recruitment portal project with PDF resume management.\nActive contributor to college coding club workshops.',
  education: [
    {
      id: 'edu_1',
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Your College / University',
      year: '2026',
      grade: '8.4 CGPA',
    },
  ],
  experience: [
    {
      id: 'exp_1',
      role: 'Web Development Intern',
      company: 'Sample Tech Studio',
      duration: 'Jun 2025 – Aug 2025',
      summary: 'Built responsive dashboards with React and REST APIs; collaborated on UI accessibility improvements.',
    },
  ],
  projects: [
    {
      id: 'proj_1',
      title: 'CareerConnect Job & Internship Portal',
      tech: 'React, TypeScript, Express, SQL',
      summary: 'Designed search filters, student resume folders, application status tracking, and recruiter moderation flows.',
    },
  ],
  template: 'modern',
};

function loadDraft(): ResumeDraft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return DEFAULT_DRAFT;
    return { ...DEFAULT_DRAFT, ...(JSON.parse(raw) as Partial<ResumeDraft>) };
  } catch {
    return DEFAULT_DRAFT;
  }
}

export function ResumeMakerPage({ user, onNavigate }: ResumeMakerPageProps) {
  const [draft, setDraft] = useState<ResumeDraft>(() => loadDraft());
  const [notice, setNotice] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage error
    }
  }, [draft]);

  const handleLoadFromProfile = async () => {
    if (!user || user.role !== 'student') {
      onNavigate('login');
      return;
    }
    setSyncing(true);
    setNotice(null);
    try {
      const res = await apiRequest<{ user: PublicUser; profile: StudentProfile }>(
        '/api/student/profile'
      );
      setDraft((prev) => ({
        ...prev,
        fullName: res.user.fullName || prev.fullName,
        email: res.user.email || prev.email,
        phone: res.profile.phone || prev.phone,
        location: res.profile.location || prev.location,
        headline: res.profile.headline || prev.headline,
        objective: res.profile.bio || prev.objective,
        skills: res.profile.skills.length > 0 ? res.profile.skills.join(', ') : prev.skills,
        linkedin: res.profile.linkedinUrl || prev.linkedin,
        portfolio: res.profile.portfolioUrl || prev.portfolio,
        education:
          res.profile.education.length > 0
            ? res.profile.education.map((e) => ({
                id: e.id,
                degree: e.degree,
                institution: e.institution,
                year: e.year,
                grade: e.grade ?? '',
              }))
            : prev.education,
      }));
      setNotice('Loaded your latest details from your CareerConnect student profile.');
    } catch {
      setNotice('Unable to sync profile right now. You can continue editing manually.');
    } finally {
      setSyncing(false);
    }
  };

  const handleReset = () => {
    setDraft(DEFAULT_DRAFT);
    setNotice('Reset resume builder to starter template.');
  };

  const handlePrint = () => {
    window.print();
  };

  const skillList = draft.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const certLines = draft.certifications
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const achLines = draft.achievements
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="w-full bg-gradient-to-br from-[#F0F7FF] via-[#F7F5FF] to-[#EFFCF8] min-h-screen">
      {/* Top Toolbar (hidden on print) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] text-white print:hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(250,204,21,0.55) 0%, transparent 45%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FACC15] mb-1">
              <FileText className="w-4 h-4" />
              CareerConnect Resume Maker
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Build an ATS-Friendly Resume
            </h1>
            <p className="text-xs sm:text-sm text-sky-50/90 mt-0.5">
              Edit on the left, preview live on the right, and export directly to PDF using Print.
              Drafts save automatically in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user?.role === 'student' && (
              <button
                type="button"
                onClick={handleLoadFromProfile}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
                {syncing ? 'Syncing...' : 'Auto-fill from Profile'}
              </button>
            )}
            <div className="inline-flex rounded-lg border border-white/25 bg-white/10 p-0.5">
              {(['modern', 'classic'] as const).map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, template: tpl }))}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    draft.template === tpl ? 'bg-white text-[#0B3A7E] shadow-xs' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {tpl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0B1F3A] text-xs font-extrabold shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF / Print
            </button>
          </div>
        </div>
        {notice && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {notice}
            </div>
          </div>
        )}
      </div>

      {/* Split Editor + Live Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Editor Panel (hidden on print) */}
        <div className="lg:col-span-5 space-y-5 print:hidden">
          {/* Personal Info */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 shadow-xs">
            <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Personal Details</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Enter your Name"
                value={draft.fullName}
                onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
              />
              <input
                type="text"
                placeholder="Headline (e.g. BCA Student)"
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
              />
              <input
                type="email"
                placeholder="name@example.com"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
              />
              <input
                type="tel"
                placeholder="xxxxxxxxxx"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
              />
              <input
                type="text"
                placeholder="City / Location"
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
              />
              <input
                type="url"
                placeholder="LinkedIn URL (optional)"
                value={draft.linkedin}
                onChange={(e) => setDraft({ ...draft, linkedin: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
              />
            </div>
            <input
              type="url"
              placeholder="Portfolio / GitHub URL (optional)"
              value={draft.portfolio}
              onChange={(e) => setDraft({ ...draft, portfolio: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
            />
            <textarea
              rows={3}
              placeholder="Career Objective / Summary"
              value={draft.objective}
              onChange={(e) => setDraft({ ...draft, objective: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
            />
          </section>

          {/* Skills */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Skills (comma-separated)</h2>
            <input
              type="text"
              value={draft.skills}
              onChange={(e) => setDraft({ ...draft, skills: e.target.value })}
              placeholder="Python, React, SQL, Excel"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
            />
          </section>

          {/* Education */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Education</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    education: [
                      ...p.education,
                      { id: `edu_${Date.now()}`, degree: '', institution: '', year: '', grade: '' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {draft.education.map((edu, idx) => (
              <div key={edu.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-400">Entry {idx + 1}</span>
                  {draft.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          education: p.education.filter((x) => x.id !== edu.id),
                        }))
                      }
                      aria-label="Remove education entry"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      education: p.education.map((x) =>
                        x.id === edu.id ? { ...x, degree: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="College / University"
                  value={edu.institution}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      education: p.education.map((x) =>
                        x.id === edu.id ? { ...x, institution: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Year (e.g. 2026)"
                    value={edu.year}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id ? { ...x, year: e.target.value } : x
                        ),
                      }))
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    placeholder="Score / CGPA"
                    value={edu.grade}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id ? { ...x, grade: e.target.value } : x
                        ),
                      }))
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Experience */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Internships &amp; Experience</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    experience: [
                      ...p.experience,
                      { id: `exp_${Date.now()}`, role: '', company: '', duration: '', summary: '' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {draft.experience.map((exp, idx) => (
              <div key={exp.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-400">Role {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.filter((x) => x.id !== exp.id),
                      }))
                    }
                    aria-label="Remove experience entry"
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Role Title"
                  value={exp.role}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      experience: p.experience.map((x) =>
                        x.id === exp.id ? { ...x, role: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.map((x) =>
                          x.id === exp.id ? { ...x, company: e.target.value } : x
                        ),
                      }))
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    placeholder="Duration"
                    value={exp.duration}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.map((x) =>
                          x.id === exp.id ? { ...x, duration: e.target.value } : x
                        ),
                      }))
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Key responsibilities & results..."
                  value={exp.summary}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      experience: p.experience.map((x) =>
                        x.id === exp.id ? { ...x, summary: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            ))}
          </section>

          {/* Projects */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#0B1F3A]">Projects</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      { id: `proj_${Date.now()}`, title: '', tech: '', summary: '' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {draft.projects.map((proj, idx) => (
              <div key={proj.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-400">Project {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        projects: p.projects.filter((x) => x.id !== proj.id),
                      }))
                    }
                    aria-label="Remove project"
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id ? { ...x, title: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="Technologies used"
                  value={proj.tech}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id ? { ...x, tech: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <textarea
                  rows={2}
                  placeholder="What did you build and achieve?"
                  value={proj.summary}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      projects: p.projects.map((x) =>
                        x.id === proj.id ? { ...x, summary: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            ))}
          </section>

          {/* Certifications & Achievements */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <h2 className="font-display text-sm font-bold text-[#0B1F3A]">
              Certifications (one per line)
            </h2>
            <textarea
              rows={3}
              value={draft.certifications}
              onChange={(e) => setDraft({ ...draft, certifications: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
            />
            <h2 className="font-display text-sm font-bold text-[#0B1F3A] pt-1">
              Achievements (one per line)
            </h2>
            <textarea
              rows={3}
              value={draft.achievements}
              onChange={(e) => setDraft({ ...draft, achievements: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
            />
          </section>
        </div>

        {/* Right Live Resume Sheet Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-20 print:col-span-12 print:static">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden print:shadow-none print:border-0 print:rounded-none">
            <div
              className={
                draft.template === 'modern'
                  ? 'px-8 py-7 bg-[#0B2D6E] text-white'
                  : 'px-8 py-7 bg-white border-b-2 border-slate-800 text-slate-900'
              }
            >
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                {draft.fullName.trim() || 'Your Full Name'}
              </h2>
              {draft.headline && (
                <p
                  className={`text-sm mt-1 ${
                    draft.template === 'modern' ? 'text-sky-200' : 'text-slate-600'
                  }`}
                >
                  {draft.headline}
                </p>
              )}
              <div
                className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs ${
                  draft.template === 'modern' ? 'text-sky-100/90' : 'text-slate-600'
                }`}
              >
                {draft.email && <span>{draft.email}</span>}
                {draft.phone && <span>{draft.phone}</span>}
                {draft.location && <span>{draft.location}</span>}
                {draft.linkedin && <span>{draft.linkedin}</span>}
                {draft.portfolio && <span>{draft.portfolio}</span>}
              </div>
            </div>

            <div className="p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
              {draft.objective && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Career Objective
                  </h3>
                  <p className="text-xs sm:text-sm">{draft.objective}</p>
                </section>
              )}

              {skillList.length > 0 && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Skills
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {skillList.map((sk) => (
                      <span
                        key={sk}
                        className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                          draft.template === 'modern'
                            ? 'bg-[#EAF3FF] text-[#00559B]'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {draft.education.length > 0 && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Education
                  </h3>
                  <div className="space-y-2.5">
                    {draft.education.map((edu) => (
                      <div key={edu.id} className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-bold text-[#1E242B]">{edu.degree || 'Degree'}</p>
                          <p className="text-xs text-slate-600">{edu.institution || 'Institution'}</p>
                        </div>
                        <div className="text-right text-xs text-slate-500 shrink-0 tabular-nums">
                          <p className="font-semibold text-slate-700">{edu.year}</p>
                          {edu.grade && <p>{edu.grade}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {draft.experience.length > 0 && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Internships &amp; Experience
                  </h3>
                  <div className="space-y-3">
                    {draft.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-bold text-[#1E242B]">
                            {exp.role || 'Role'}{' '}
                            <span className="font-normal text-slate-500">
                              — {exp.company || 'Organization'}
                            </span>
                          </p>
                          <span className="text-xs text-slate-500 shrink-0">{exp.duration}</span>
                        </div>
                        {exp.summary && <p className="text-xs text-slate-600 mt-1">{exp.summary}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {draft.projects.length > 0 && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Projects
                  </h3>
                  <div className="space-y-3">
                    {draft.projects.map((proj) => (
                      <div key={proj.id}>
                        <p className="font-bold text-[#1E242B]">
                          {proj.title || 'Project Title'}{' '}
                          {proj.tech && (
                            <span className="text-xs font-medium text-[#008BDC]">({proj.tech})</span>
                          )}
                        </p>
                        {proj.summary && <p className="text-xs text-slate-600 mt-0.5">{proj.summary}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {certLines.length > 0 && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Certifications
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                    {certLines.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </section>
              )}

              {achLines.length > 0 && (
                <section>
                  <h3
                    className={`text-xs font-extrabold uppercase tracking-wider mb-2 ${
                      draft.template === 'modern'
                        ? 'text-[#008BDC] border-b border-sky-100 pb-1'
                        : 'text-slate-900 border-b border-slate-300 pb-1'
                    }`}
                  >
                    Achievements
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                    {achLines.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-slate-500 print:hidden inline-flex items-center justify-center gap-1.5 w-full">
            <Printer className="w-3.5 h-3.5" />
            Tip: Click <strong>Download PDF / Print</strong> and choose &ldquo;Save as PDF&rdquo; as your destination.
          </p>
        </div>
      </div>
    </div>
  );
}
