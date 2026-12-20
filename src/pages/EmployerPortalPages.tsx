import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Download,
  GraduationCap,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  apiRequest,
  downloadProtectedFile,
  formatDate,
  formatSalaryRange,
  formatStipend,
} from '../lib/api.ts';
import { DashboardShell } from '../components/DashboardShell.tsx';
import { ApplicationStatusText, ApprovalStatusText } from '../components/StatusText.tsx';
import type {
  ApplicationRecord,
  ApplicationStatus,
  Category,
  Company,
  EmployerProfile,
  InternshipPosting,
  JobPosting,
  PageRoute,
  PublicUser,
  WorkMode,
} from '../types.ts';

function EmployerSidebarLayout({
  active,
  accountName,
  accountSub,
  onNavigate,
  onLogout,
  children,
}: {
  active: PageRoute;
  accountName: string;
  accountSub?: string;
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const items = [
    { id: 'employer-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'manage-postings', label: 'Postings & Applicants', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'company-profile', label: 'Company Profile', icon: <Building2 className="w-4 h-4" /> },
    { id: 'jobs', label: 'Live Job Board', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'internships', label: 'Internship Board', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
  ];
  return (
    <DashboardShell
      roleLabel="Employer Portal"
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

export function EmployerDashboardPage({
  user,
  onNavigate,
  onLogout,
}: {
  user: PublicUser;
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
}) {
  const [data, setData] = useState<{
    company: Company | null;
    stats: {
      activeJobs: number;
      totalJobs: number;
      activeInternships: number;
      totalInternships: number;
      totalApplicants: number;
      shortlisted: number;
      selected: number;
    };
    jobs: JobPosting[];
    internships: InternshipPosting[];
    applications: ApplicationRecord[];
  } | null>(null);

  useEffect(() => {
    apiRequest<NonNullable<typeof data>>('/api/employer/dashboard')
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <EmployerSidebarLayout
      active="employer-dashboard"
      accountName={data?.company?.name ?? user.fullName}
      accountSub={user.email}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">
          {data?.company?.name ?? user.fullName}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 mt-1">
          <span>Employer Recruitment Dashboard</span>
          {data?.company && (
            <>
              <span aria-hidden="true">·</span>
              {data.company.isVerified ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" /> Verified Company
                </span>
              ) : (
                <span className="text-amber-700 font-semibold">Pending Admin Verification</span>
              )}
            </>
          )}
        </div>
      </div>

      {!data ? (
        <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Job Vacancies</p>
              <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{data.stats.totalJobs}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Internships</p>
              <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{data.stats.totalInternships}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Applicants</p>
              <p className="font-display text-3xl font-bold text-[#1D4ED8] mt-1 tabular-nums">{data.stats.totalApplicants}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Shortlisted / Selected</p>
              <p className="font-display text-3xl font-bold text-emerald-700 mt-1 tabular-nums">
                {data.stats.shortlisted + data.stats.selected}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Ready to hire?</h2>
              <p className="text-sm text-slate-600 mt-1">
                Publish a new job vacancy or internship opportunity and review incoming student applications.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('manage-postings')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Post Vacancy
            </button>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-4">Recent Applicants</h2>
            {data.applications.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                No candidate applications received yet.
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Candidate</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.applications.slice(0, 6).map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0B1F3A]">{a.studentName}</p>
                          <p className="text-xs text-slate-500">{a.studentEmail}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{a.postingTitle}</td>
                        <td className="py-3 px-4"><ApplicationStatusText status={a.status} /></td>
                        <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{formatDate(a.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </EmployerSidebarLayout>
  );
}

export function CompanyProfilePage({
  onNavigate,
  onLogout,
}: {
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
}) {
  const [company, setCompany] = useState<Company | null>(null);
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ employerProfile: EmployerProfile | null; company: Company | null }>('/api/employer/company')
      .then((d) => {
        setCompany(d.company);
        setDesignation(d.employerProfile?.designation ?? '');
        setPhone(d.employerProfile?.phone ?? '');
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ company: Company }>('/api/employer/company', {
        method: 'PUT',
        body: { ...company, designation, phone },
      });
      setCompany(res.company);
      setMessage('Company profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save company profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <EmployerSidebarLayout
      active="company-profile"
      accountName={company?.name ?? 'Employer Account'}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A] mb-1">Company Profile</h1>
        <p className="text-sm text-slate-600">Keep your organization details accurate for administrator verification and candidates.</p>
      </div>

      {!company ? (
        <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : (
        <form onSubmit={handleSave} className="max-w-3xl bg-white border border-slate-200 rounded-xl p-7 space-y-5">
          <div className="flex items-center justify-between text-sm pb-3 border-b border-slate-100">
            <span className="font-medium text-slate-600">Verification Status</span>
            {company.isVerified ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <ShieldCheck className="w-4 h-4" /> Verified by Admin
              </span>
            ) : (
              <span className="text-amber-700 font-semibold">Awaiting Admin Verification</span>
            )}
          </div>

          {message && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {message}
            </div>
          )}
          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
              <input type="text" required value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
              <input type="text" value={company.industry} onChange={(e) => setCompany({ ...company, industry: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input type="text" value={company.location} onChange={(e) => setCompany({ ...company, location: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Company Size</label>
              <input type="text" value={company.size} onChange={(e) => setCompany({ ...company, size: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
              <input type="url" value={company.website} onChange={(e) => setCompany({ ...company, website: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
              <input type="email" value={company.contactEmail} onChange={(e) => setCompany({ ...company, contactEmail: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Your Designation</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Recruiter Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">About Company</label>
            <textarea rows={4} value={company.description} onChange={(e) => setCompany({ ...company, description: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>

          <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] disabled:opacity-60 cursor-pointer">
            {saving ? 'Saving...' : 'Save Company Profile'}
          </button>
        </form>
      )}
    </EmployerSidebarLayout>
  );
}

export function ManagePostingsPage({
  onNavigate,
  onLogout,
}: {
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState<'postings' | 'applicants' | 'create-job' | 'create-internship'>('postings');
  const [categories, setCategories] = useState<Category[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [internships, setInternships] = useState<InternshipPosting[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [jobForm, setJobForm] = useState({
    title: '',
    categoryId: 'cat_software',
    location: 'Bengaluru',
    workMode: 'Hybrid' as WorkMode,
    experienceLevel: 'Fresher (0-1 yr)',
    qualification: 'BCA / B.Sc CS / B.Tech',
    salaryMin: '400000',
    salaryMax: '600000',
    openings: '2',
    deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    skillsRequired: 'Python, Django, MySQL, JavaScript',
    description: '',
    responsibilities: '',
  });

  const [intForm, setIntForm] = useState({
    title: '',
    categoryId: 'cat_software',
    location: 'Bengaluru',
    workMode: 'Remote' as WorkMode,
    durationMonths: '6',
    qualification: 'Final-Year BCA / MCA',
    stipendMonthly: '15000',
    openings: '3',
    deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    skillsRequired: 'Python, HTML, CSS, SQL',
    perks: 'Certificate, Mentorship, PPO Opportunity',
    description: '',
  });

  const load = () => {
    Promise.all([
      apiRequest<{ categories: Category[] }>('/api/categories'),
      apiRequest<{ jobs: JobPosting[]; internships: InternshipPosting[]; applications: ApplicationRecord[] }>('/api/employer/dashboard'),
    ])
      .then(([cats, dash]) => {
        setCategories(cats.categories);
        setJobs(dash.jobs);
        setInternships(dash.internships);
        setApplications(dash.applications);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      await apiRequest('/api/employer/jobs', {
        method: 'POST',
        body: {
          ...jobForm,
          salaryMin: Number(jobForm.salaryMin),
          salaryMax: Number(jobForm.salaryMax),
          openings: Number(jobForm.openings),
        },
      });
      setFeedback('Job vacancy created successfully.');
      setJobForm({ ...jobForm, title: '', description: '', responsibilities: '' });
      setTab('postings');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create job.');
    }
  };

  const handleCreateInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      await apiRequest('/api/employer/internships', {
        method: 'POST',
        body: {
          ...intForm,
          durationMonths: Number(intForm.durationMonths),
          stipendMonthly: Number(intForm.stipendMonthly),
          openings: Number(intForm.openings),
        },
      });
      setFeedback('Internship posting created successfully.');
      setIntForm({ ...intForm, title: '', description: '' });
      setTab('postings');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create internship.');
    }
  };

  const handleDelete = async (type: 'job' | 'internship', id: string) => {
    await apiRequest(`/api/employer/${type === 'job' ? 'jobs' : 'internships'}/${id}`, { method: 'DELETE' });
    load();
  };

  const handleToggleOpen = async (type: 'job' | 'internship', id: string, current: boolean) => {
    await apiRequest(`/api/employer/${type === 'job' ? 'jobs' : 'internships'}/${id}`, {
      method: 'PUT',
      body: { isOpen: !current },
    });
    load();
  };

  const updateApplicantStatus = async (appId: string, status: ApplicationStatus) => {
    setError(null);
    try {
      await apiRequest(`/api/employer/applications/${appId}/status`, {
        method: 'PATCH',
        body: { status, note: noteMap[appId] ?? '' },
      });
      setFeedback(`Updated candidate status to ${status}.`);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  return (
    <EmployerSidebarLayout
      active="manage-postings"
      accountName="Employer Account"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A] mb-1">Manage Postings &amp; Applicants</h1>
        <p className="text-sm text-slate-600">Create, close, or delete vacancies and shortlist candidates.</p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit mb-6">
        {([
          { id: 'postings', label: 'All Postings' },
          { id: 'applicants', label: `Applicants (${applications.length})` },
          { id: 'create-job', label: 'Post Job' },
          { id: 'create-internship', label: 'Post Internship' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              tab === t.id ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="mb-5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {feedback}
        </div>
      )}
      {error && <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      {tab === 'postings' && (
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] mb-3">Job Vacancies ({jobs.length})</h2>
            {jobs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">No job postings created yet.</div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Title</th>
                      <th className="py-3 px-4 font-semibold">Salary</th>
                      <th className="py-3 px-4 font-semibold">Approval</th>
                      <th className="py-3 px-4 font-semibold">Applicants</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {jobs.map((j) => (
                      <tr key={j.id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0B1F3A]">{j.title}</p>
                          <p className="text-xs text-slate-500">{j.location} · {j.isOpen ? 'Open' : 'Closed'}</p>
                        </td>
                        <td className="py-3 px-4 text-xs tabular-nums">{formatSalaryRange(j.salaryMin, j.salaryMax)}</td>
                        <td className="py-3 px-4"><ApprovalStatusText status={j.approvalStatus} /></td>
                        <td className="py-3 px-4 tabular-nums">{j.applicantCount ?? 0}</td>
                        <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                          <button type="button" onClick={() => handleToggleOpen('job', j.id, j.isOpen)} className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
                            {j.isOpen ? 'Close' : 'Reopen'}
                          </button>
                          <button type="button" onClick={() => handleDelete('job', j.id)} className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] mb-3">Internship Postings ({internships.length})</h2>
            {internships.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">No internship postings created yet.</div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Title</th>
                      <th className="py-3 px-4 font-semibold">Stipend</th>
                      <th className="py-3 px-4 font-semibold">Approval</th>
                      <th className="py-3 px-4 font-semibold">Applicants</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {internships.map((i) => (
                      <tr key={i.id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0B1F3A]">{i.title}</p>
                          <p className="text-xs text-slate-500">{i.location} · {i.durationMonths} mo · {i.isOpen ? 'Open' : 'Closed'}</p>
                        </td>
                        <td className="py-3 px-4 text-xs tabular-nums">{formatStipend(i.stipendMonthly)}</td>
                        <td className="py-3 px-4"><ApprovalStatusText status={i.approvalStatus} /></td>
                        <td className="py-3 px-4 tabular-nums">{i.applicantCount ?? 0}</td>
                        <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                          <button type="button" onClick={() => handleToggleOpen('internship', i.id, i.isOpen)} className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
                            {i.isOpen ? 'Close' : 'Reopen'}
                          </button>
                          <button type="button" onClick={() => handleDelete('internship', i.id)} className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'applicants' && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No candidates have applied to your postings yet.
            </div>
          ) : (
            applications.map((a) => (
              <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{a.studentName}</h3>
                    <p className="text-xs text-slate-600">{a.studentEmail}{a.studentPhone ? ` · ${a.studentPhone}` : ''}</p>
                    <p className="text-sm text-slate-700 mt-1">
                      Applied for <span className="font-semibold">{a.postingTitle}</span> ({a.type}) · {a.availability}
                    </p>
                  </div>
                  <ApplicationStatusText status={a.status} />
                </div>

                {a.studentSkills && a.studentSkills.length > 0 && (
                  <p className="text-xs text-slate-600">Skills: {a.studentSkills.join(' · ')}</p>
                )}
                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3.5 border border-slate-100">
                  {a.coverLetter}
                </p>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={noteMap[a.id] ?? ''}
                      onChange={(e) => setNoteMap({ ...noteMap, [a.id]: e.target.value })}
                      placeholder="Optional note to candidate..."
                      className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg w-60"
                    />
                    {a.resumeId && (
                      <button
                        type="button"
                        onClick={() => downloadProtectedFile(`/api/resumes/${a.resumeId}`, a.resumeName ?? 'resume.pdf').catch((err) => setError(err.message))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Resume PDF
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => updateApplicantStatus(a.id, 'Under Review')} className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 rounded-lg hover:bg-amber-100 cursor-pointer">
                      Review
                    </button>
                    <button type="button" onClick={() => updateApplicantStatus(a.id, 'Shortlisted')} className="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] rounded-lg hover:bg-[#DBEAFE] cursor-pointer">
                      Shortlist
                    </button>
                    <button type="button" onClick={() => updateApplicantStatus(a.id, 'Interview')} className="px-3 py-1.5 text-xs font-semibold text-indigo-800 bg-indigo-50 rounded-lg hover:bg-indigo-100 cursor-pointer">
                      Interview
                    </button>
                    <button type="button" onClick={() => updateApplicantStatus(a.id, 'Selected')} className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 cursor-pointer">
                      Select
                    </button>
                    <button type="button" onClick={() => updateApplicantStatus(a.id, 'Rejected')} className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 rounded-lg hover:bg-red-100 cursor-pointer">
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'create-job' && (
        <form onSubmit={handleCreateJob} className="max-w-3xl bg-white border border-slate-200 rounded-xl p-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Publish Job Vacancy</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
              <input type="text" required value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" placeholder="Junior Software Developer" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select value={jobForm.categoryId} onChange={(e) => setJobForm({ ...jobForm, categoryId: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input type="text" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Work Mode</label>
              <select value={jobForm.workMode} onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value as WorkMode })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                <option value="Onsite">Onsite</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Openings</label>
              <input type="number" min={1} value={jobForm.openings} onChange={(e) => setJobForm({ ...jobForm, openings: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Min Salary (INR/yr)</label>
              <input type="number" value={jobForm.salaryMin} onChange={(e) => setJobForm({ ...jobForm, salaryMin: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max Salary (INR/yr)</label>
              <input type="number" value={jobForm.salaryMax} onChange={(e) => setJobForm({ ...jobForm, salaryMax: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Application Deadline</label>
              <input type="date" value={jobForm.deadline} onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Required Skills (comma-separated)</label>
            <input type="text" value={jobForm.skillsRequired} onChange={(e) => setJobForm({ ...jobForm, skillsRequired: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea rows={4} required minLength={20} value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Responsibilities (one per line)</label>
            <textarea rows={3} value={jobForm.responsibilities} onChange={(e) => setJobForm({ ...jobForm, responsibilities: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] cursor-pointer">
            Publish Job
          </button>
        </form>
      )}

      {tab === 'create-internship' && (
        <form onSubmit={handleCreateInternship} className="max-w-3xl bg-white border border-slate-200 rounded-xl p-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Publish Internship Opportunity</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Internship Title</label>
              <input type="text" required value={intForm.title} onChange={(e) => setIntForm({ ...intForm, title: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" placeholder="Python Web Development Intern" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select value={intForm.categoryId} onChange={(e) => setIntForm({ ...intForm, categoryId: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input type="text" value={intForm.location} onChange={(e) => setIntForm({ ...intForm, location: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Work Mode</label>
              <select value={intForm.workMode} onChange={(e) => setIntForm({ ...intForm, workMode: e.target.value as WorkMode })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration (months)</label>
              <input type="number" min={1} max={12} value={intForm.durationMonths} onChange={(e) => setIntForm({ ...intForm, durationMonths: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Stipend (INR)</label>
              <input type="number" value={intForm.stipendMonthly} onChange={(e) => setIntForm({ ...intForm, stipendMonthly: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Openings</label>
              <input type="number" min={1} value={intForm.openings} onChange={(e) => setIntForm({ ...intForm, openings: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
              <input type="date" value={intForm.deadline} onChange={(e) => setIntForm({ ...intForm, deadline: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Skills Required (comma-separated)</label>
            <input type="text" value={intForm.skillsRequired} onChange={(e) => setIntForm({ ...intForm, skillsRequired: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Perks (comma-separated)</label>
            <input type="text" value={intForm.perks} onChange={(e) => setIntForm({ ...intForm, perks: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea rows={4} required minLength={20} value={intForm.description} onChange={(e) => setIntForm({ ...intForm, description: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          </div>
          <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] cursor-pointer">
            Publish Internship
          </button>
        </form>
      )}
    </EmployerSidebarLayout>
  );
}
