import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Plus,
  Trash2,
  Upload,
  UserCircle2,
} from 'lucide-react';
import {
  apiRequest,
  downloadProtectedFile,
  formatBytes,
  formatDate,
  formatSalaryRange,
  formatStipend,
} from '../lib/api.ts';
import { DashboardShell } from '../components/DashboardShell.tsx';
import { ApplicationStatusText } from '../components/StatusText.tsx';
import type {
  ApplicationRecord,
  ApplicationStatus,
  EducationEntry,
  InternshipPosting,
  JobPosting,
  NotificationItem,
  PageRoute,
  PublicUser,
  ResumeRecord,
  StudentProfile,
} from '../types.ts';

function StudentSidebarLayout({
  active,
  accountName,
  accountSub,
  unreadCount,
  onNavigate,
  onLogout,
  children,
}: {
  active: PageRoute;
  accountName: string;
  accountSub?: string;
  unreadCount?: number;
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const items = [
    { id: 'student-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'student-profile', label: 'Profile & Resume', icon: <UserCircle2 className="w-4 h-4" /> },
    { id: 'my-applications', label: 'My Applications', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'jobs', label: 'Browse Jobs', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'internships', label: 'Browse Internships', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: unreadCount },
  ];
  return (
    <DashboardShell
      roleLabel="Student Portal"
      accountName={accountName}
      accountSub={accountSub}
      items={items}
      activeId={active}
      onSelect={(id) => onNavigate(id as PageRoute)}
      onLogout={onLogout}
    >
      {children}
    </DashboardShell>
  );
}

export function StudentDashboardPage({
  user,
  onNavigate,
  onLogout,
}: {
  user: PublicUser;
  onNavigate: (page: PageRoute, id?: string) => void;
  onLogout: () => void;
}) {
  const [data, setData] = useState<{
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
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<NonNullable<typeof data>>('/api/student/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <StudentSidebarLayout
      active="student-dashboard"
      accountName={user.fullName}
      accountSub={user.email}
      unreadCount={data?.stats.unreadNotifications}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">
          Welcome, {user.fullName}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Student Dashboard · Track your applications, skill-matched roles, and placement notifications.
        </p>
      </div>

      {loading || !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Applications Sent</p>
              <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{data.stats.totalApplied}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Shortlisted / Interview</p>
              <p className="font-display text-3xl font-bold text-[#1D4ED8] mt-1 tabular-nums">{data.stats.shortlisted}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Selected</p>
              <p className="font-display text-3xl font-bold text-emerald-700 mt-1 tabular-nums">{data.stats.selected}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Profile Completion</p>
              <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{data.stats.profileCompletion}%</p>
            </div>
          </div>

          {data.stats.profileCompletion < 100 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-display text-base font-bold text-[#0B1F3A]">
                  Complete your profile to strengthen applications
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Add your education history, technical skills, and upload your latest PDF resume.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('student-profile')}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
              >
                Edit Profile &amp; Resume
              </button>
            </div>
          )}

          {/* Recent Applications */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Recent Applications</h2>
              <button
                type="button"
                onClick={() => onNavigate('my-applications')}
                className="text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            {data.applications.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                <p className="text-sm text-slate-600 mb-4">You have not applied to any jobs or internships yet.</p>
                <div className="flex justify-center gap-3">
                  <button type="button" onClick={() => onNavigate('jobs')} className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer">
                    Browse Jobs
                  </button>
                  <button type="button" onClick={() => onNavigate('internships')} className="px-4 py-2 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg cursor-pointer">
                    Browse Internships
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500">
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
                        <td className="py-3 px-4"><ApplicationStatusText status={app.status} /></td>
                        <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{formatDate(app.updatedAt)}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onNavigate('application-tracking', app.id)}
                            className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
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
          </div>

          {/* Skill-Matched Recommendations */}
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-4">Recommended Jobs</h2>
              <div className="space-y-3">
                {data.recommendedJobs.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => onNavigate('job-details', j.id)}
                    className="w-full text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#1D4ED8]/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                      <span>{j.companyName} · {j.location}</span>
                      {j.matchScore !== undefined && j.matchScore > 0 && (
                        <span className="font-semibold text-emerald-700 tabular-nums">{j.matchScore}% match</span>
                      )}
                    </div>
                    <p className="font-semibold text-[#0B1F3A]">{j.title}</p>
                    <p className="text-xs text-slate-600 mt-1 tabular-nums">{formatSalaryRange(j.salaryMin, j.salaryMax)}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-4">Recommended Internships</h2>
              <div className="space-y-3">
                {data.recommendedInternships.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => onNavigate('internship-details', i.id)}
                    className="w-full text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#1D4ED8]/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                      <span>{i.companyName} · {i.durationMonths} mo</span>
                      {i.matchScore !== undefined && i.matchScore > 0 && (
                        <span className="font-semibold text-emerald-700 tabular-nums">{i.matchScore}% match</span>
                      )}
                    </div>
                    <p className="font-semibold text-[#0B1F3A]">{i.title}</p>
                    <p className="text-xs text-slate-600 mt-1 tabular-nums">{formatStipend(i.stipendMonthly)}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </StudentSidebarLayout>
  );
}

export function StudentProfilePage({
  onNavigate,
  onLogout,
}: {
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
}) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [newEdu, setNewEdu] = useState({ degree: '', institution: '', year: '', grade: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ user: PublicUser; profile: StudentProfile; resumes: ResumeRecord[] }>('/api/student/profile')
      .then((d) => {
        setFullName(d.user?.fullName ?? '');
        setPhone(d.profile.phone);
        setLocation(d.profile.location);
        setHeadline(d.profile.headline);
        setBio(d.profile.bio);
        setSkillsInput(d.profile.skills.join(', '));
        setPortfolioUrl(d.profile.portfolioUrl);
        setLinkedinUrl(d.profile.linkedinUrl);
        setEducation(d.profile.education);
        setResumes(d.resumes);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load profile.'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const skills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await apiRequest('/api/student/profile', {
        method: 'PUT',
        body: { fullName, phone, location, headline, bio, skills, portfolioUrl, linkedinUrl, education },
      });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddEdu = () => {
    if (!newEdu.degree.trim() || !newEdu.institution.trim()) return;
    setEducation((prev) => [
      ...prev,
      { id: `edu_${Date.now()}`, ...newEdu },
    ]);
    setNewEdu({ degree: '', institution: '', year: '', grade: '' });
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are accepted.');
      return;
    }
    setUploading(true);
    setError(null);
    setMessage(null);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest<{ resume: ResumeRecord }>('/api/student/resume', {
          method: 'POST',
          body: { fileName: file.name, contentBase64: String(reader.result) },
        });
        setResumes((prev) => [res.resume, ...prev]);
        setMessage(`Uploaded "${res.resume.originalName}" successfully.`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <StudentSidebarLayout
      active="student-profile"
      accountName={fullName || 'Student Account'}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A] mb-1">Student Profile</h1>
        <p className="text-sm text-slate-600">Keep your education, skills, and PDF resume up to date.</p>
      </div>

      {message && (
        <div className="mb-6 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
        </div>
      )}
      {error && (
        <div className="mb-6 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSave} className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-7 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Personal &amp; Academic Details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Headline</label>
              <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Final-Year BCA Student" className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Technical &amp; Professional Skills (comma-separated)</label>
            <input type="text" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="Python, Django, MySQL, Bootstrap, JavaScript" className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Career Summary</label>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio URL</label>
              <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">Education Qualifications</h3>
            {education.map((edu) => (
              <div key={edu.id} className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 text-sm">
                <div>
                  <p className="font-semibold text-[#0B1F3A]">{edu.degree} — {edu.institution}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{edu.year}{edu.grade ? ` · ${edu.grade}` : ''}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEducation((prev) => prev.filter((item) => item.id !== edu.id))}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label="Remove education"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <div className="grid sm:grid-cols-4 gap-2 pt-2">
              <input type="text" placeholder="Degree (BCA)" value={newEdu.degree} onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })} className="px-3 py-2 text-xs border border-slate-300 rounded-lg" />
              <input type="text" placeholder="Institution" value={newEdu.institution} onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })} className="px-3 py-2 text-xs border border-slate-300 rounded-lg" />
              <input type="text" placeholder="Year (2026)" value={newEdu.year} onChange={(e) => setNewEdu({ ...newEdu, year: e.target.value })} className="px-3 py-2 text-xs border border-slate-300 rounded-lg" />
              <button type="button" onClick={handleAddEdu} className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] rounded-lg hover:bg-[#DBEAFE] cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">PDF Resumes</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Upload your resume in PDF format (up to 5 MB). Recruiters can download it directly from your applications.
          </p>
          <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading PDF...' : 'Upload New PDF Resume'}
            <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={handleResumeUpload} />
          </label>
          <div className="divide-y divide-slate-100">
            {resumes.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No resume uploaded yet.</p>
            ) : (
              resumes.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B1F3A] truncate inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                      {r.originalName}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">{formatBytes(r.sizeBytes)} · {formatDate(r.uploadedAt)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadProtectedFile(`/api/resumes/${r.id}`, r.originalName).catch((err) => setError(err.message))}
                    className="p-2 text-slate-600 hover:text-[#1D4ED8] cursor-pointer shrink-0"
                    aria-label="Download resume"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </StudentSidebarLayout>
  );
}

export function MyApplicationsPage({
  onNavigate,
  onLogout,
}: {
  onNavigate: (page: PageRoute, id?: string) => void;
  onLogout: () => void;
}) {
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [filter, setFilter] = useState<'all' | 'job' | 'internship'>('all');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest<{ applications: ApplicationRecord[] }>('/api/applications/mine')
      .then((d) => setApps(d.applications))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleWithdraw = async (id: string) => {
    await apiRequest(`/api/applications/${id}`, { method: 'DELETE' });
    load();
  };

  const visible = apps.filter((a) => filter === 'all' || a.type === filter);

  return (
    <StudentSidebarLayout
      active="my-applications"
      accountName="Student Account"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A] mb-1">My Applications</h1>
        <p className="text-sm text-slate-600">Review your full job and internship application history.</p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit mb-6">
        {(['all', 'job', 'internship'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilter(t)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
              filter === t ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {t === 'all' ? 'All Applications' : `${t}s`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : visible.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          No applications found in this category.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Compensation</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Applied</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#0B1F3A]">{app.postingTitle}</p>
                    <p className="text-xs text-slate-500">{app.companyName} · {app.location}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs capitalize text-slate-600">{app.type}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 tabular-nums">{app.compensationLabel}</td>
                  <td className="py-3.5 px-4"><ApplicationStatusText status={app.status} /></td>
                  <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums">{formatDate(app.createdAt)}</td>
                  <td className="py-3.5 px-4 text-right space-x-3 whitespace-nowrap">
                    <button type="button" onClick={() => onNavigate('application-tracking', app.id)} className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
                      Track
                    </button>
                    {app.status === 'Submitted' && (
                      <button type="button" onClick={() => handleWithdraw(app.id)} className="text-xs font-semibold text-red-600 hover:underline cursor-pointer">
                        Withdraw
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </StudentSidebarLayout>
  );
}

const TIMELINE_STEPS: ApplicationStatus[] = ['Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Selected'];

export function ApplicationTrackingPage({
  id,
  onNavigate,
}: {
  id: string;
  onNavigate: (page: PageRoute) => void;
}) {
  const [app, setApp] = useState<ApplicationRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ application: ApplicationRecord }>(`/api/applications/${id}`)
      .then((d) => setApp(d.application))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load application.'));
  }, [id]);

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <p className="text-sm text-red-700 mb-3">{error}</p>
        <button type="button" onClick={() => onNavigate('my-applications')} className="text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
          Back to My Applications
        </button>
      </div>
    );
  }
  if (!app) {
    return <div className="max-w-2xl mx-auto px-4 py-14 text-sm text-slate-500">Loading tracking timeline...</div>;
  }

  const activeStepIndex = app.status === 'Rejected' ? -1 : TIMELINE_STEPS.indexOf(app.status);

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-10">
      <button
        type="button"
        onClick={() => onNavigate('my-applications')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Applications
      </button>

      <div className="bg-white border border-slate-200 rounded-xl p-7 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8] capitalize mb-1">{app.type} Application</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{app.postingTitle}</h1>
            <p className="text-sm text-slate-600 mt-1">{app.companyName} · {app.location} · {app.compensationLabel}</p>
          </div>
          <ApplicationStatusText status={app.status} />
        </div>

        {/* Horizontal Progress Steps */}
        {app.status !== 'Rejected' && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {TIMELINE_STEPS.map((step, idx) => {
              const reached = idx <= activeStepIndex;
              return (
                <div key={step} className="space-y-2">
                  <div className={`h-1.5 rounded-full ${reached ? 'bg-[#1D4ED8]' : 'bg-slate-200'}`} />
                  <p className={`text-xs font-semibold ${reached ? 'text-[#0B1F3A]' : 'text-slate-400'}`}>{step}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* History Log */}
        <div className="border-t border-slate-200 pt-6">
          <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-4">Status Timeline</h2>
          <div className="space-y-4">
            {app.statusHistory.map((h, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-4 border-b border-slate-100 last:border-b-0">
                <div>
                  <ApplicationStatusText status={h.status} />
                  <p className="text-sm text-slate-600 mt-1">{h.note}</p>
                </div>
                <span className="text-xs text-slate-500 tabular-nums shrink-0">{formatDate(h.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-2">Submitted Cover Note</h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{app.coverLetter}</p>
          <p className="text-xs text-slate-500 mt-3">Availability: {app.availability}</p>
        </div>
      </div>
    </div>
  );
}

export function NotificationsPage({
  user,
  onNavigate,
  onLogout,
}: {
  user: PublicUser;
  onNavigate: (page: PageRoute, id?: string) => void;
  onLogout: () => void;
}) {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () => {
    apiRequest<{ notifications: NotificationItem[] }>('/api/notifications')
      .then((d) => setItems(d.notifications))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
    load();
  };

  const inner = (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">Notifications</h1>
          <p className="text-sm text-slate-600 mt-1">Updates on your applications, company verification, and postings.</p>
        </div>
        {items.some((i) => !i.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="px-4 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] rounded-lg hover:bg-[#DBEAFE] cursor-pointer whitespace-nowrap"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <Bell className="w-6 h-6 mx-auto mb-2 text-slate-400" />
            You have no notifications yet.
          </div>
        ) : (
          items.map((n) => (
            <div key={n.id} className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${n.isRead ? 'bg-white' : 'bg-[#EFF6FF]/50'}`}>
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">{n.title}</p>
                <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1 tabular-nums">{formatDate(n.createdAt)}</p>
              </div>
              {n.linkView && (
                <button
                  type="button"
                  onClick={() => onNavigate(n.linkView as PageRoute, n.linkId)}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Open
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );

  if (user.role === 'student') {
    return (
      <StudentSidebarLayout
        active="notifications"
        accountName={user.fullName}
        accountSub={user.email}
        unreadCount={items.filter((i) => !i.isRead).length}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        {inner}
      </StudentSidebarLayout>
    );
  }

  if (user.role === 'employer') {
    return (
      <DashboardShell
        roleLabel="Employer Portal"
        accountName={user.fullName}
        accountSub={user.email}
        items={[
          { id: 'employer-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'manage-postings', label: 'Postings & Applicants', icon: <Briefcase className="w-4 h-4" /> },
          { id: 'company-profile', label: 'Company Profile', icon: <UserCircle2 className="w-4 h-4" /> },
          { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: items.filter((i) => !i.isRead).length },
        ]}
        activeId="notifications"
        onSelect={(id) => onNavigate(id as PageRoute)}
        onLogout={onLogout}
      >
        {inner}
      </DashboardShell>
    );
  }

  return <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">{inner}</div>;
}
