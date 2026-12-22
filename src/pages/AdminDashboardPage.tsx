import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  ClipboardList,
  Download,
  FolderKanban,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { apiRequest, downloadProtectedFile, formatDate } from '../lib/api.ts';
import { DashboardShell } from '../components/DashboardShell.tsx';
import { ApplicationStatusText, ApprovalStatusText } from '../components/StatusText.tsx';
import type { AdminOverview, ApprovalStatus } from '../types.ts';

export function AdminDashboardPage({ onLogout }: { onLogout: () => void }) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'overview' | 'companies' | 'postings' | 'users' | 'categories' | 'applications'>('overview');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [postingQuery, setPostingQuery] = useState('');
  const [postingTypeFilter, setPostingTypeFilter] = useState<'all' | 'job' | 'internship'>('all');
  const [postingStatusFilter, setPostingStatusFilter] = useState<'all' | ApprovalStatus>('all');
  const [postingPage, setPostingPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    apiRequest<AdminOverview>('/api/admin/overview')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load admin overview.'));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleCompanyVerify = async (id: string, isVerified: boolean) => {
    await apiRequest(`/api/admin/companies/${id}/verify`, { method: 'PATCH', body: { isVerified } });
    load();
  };

  const setPostingApproval = async (type: 'job' | 'internship', id: string, status: ApprovalStatus) => {
    await apiRequest(`/api/admin/postings/${type}/${id}/approval`, { method: 'PATCH', body: { status } });
    load();
  };

  const toggleUserActive = async (id: string, isActive: boolean) => {
    await apiRequest(`/api/admin/users/${id}`, { method: 'PATCH', body: { isActive } });
    load();
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/admin/categories', { method: 'POST', body: { name: catName, description: catDesc } });
      setCatName('');
      setCatDesc('');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add category.');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
    load();
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'companies', label: 'Companies', icon: <Building2 className="w-4 h-4" />, badge: data?.stats.pendingCompanies },
    { id: 'postings', label: 'Jobs & Internships', icon: <Briefcase className="w-4 h-4" />, badge: data ? data.stats.pendingJobs + data.stats.pendingInternships : undefined },
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'applications', label: 'Applications', icon: <ClipboardList className="w-4 h-4" /> },
  ];

  return (
    <DashboardShell
      roleLabel="Administrator"
      accountName="Portal Admin"
      accountSub="Governance & Verification"
      items={sidebarItems}
      activeId={tab}
      onSelect={(id) => setTab(id as typeof tab)}
      onLogout={onLogout}
      footerAction={
        <button
          type="button"
          onClick={() => downloadProtectedFile('/api/admin/reports/csv', 'careerconnect_applications_report.csv').catch((err) => setError(err.message))}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV Report
        </button>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">Administrator Console</h1>
          <p className="text-sm text-slate-600 mt-1">
            Verify companies, approve vacancies, manage users, categories, and export recruitment reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadProtectedFile('/api/admin/reports/csv', 'careerconnect_applications_report.csv').catch((err) => setError(err.message))}
          className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] cursor-pointer whitespace-nowrap w-fit"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV Report
        </button>
      </div>

      {error && <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      {!data ? (
        <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Registered Students</p>
                  <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{data.stats.students}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Registered Employers</p>
                  <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{data.stats.employers}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Pending Verifications</p>
                  <p className="font-display text-3xl font-bold text-amber-700 mt-1 tabular-nums">
                    {data.stats.pendingCompanies + data.stats.pendingJobs + data.stats.pendingInternships}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Total Applications</p>
                  <p className="font-display text-3xl font-bold text-[#008BDC] mt-1 tabular-nums">{data.stats.applications}</p>
                </div>
              </div>

              {data.contactMessages.length > 0 && (
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A] mb-3">Contact Inquiries ({data.contactMessages.length})</h2>
                  <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {data.contactMessages.slice(0, 5).map((m) => (
                      <div key={m.id} className="p-4">
                        <p className="text-sm font-semibold text-[#0B1F3A]">{m.subject} — {m.name}</p>
                        <p className="text-xs text-slate-500">{m.email} · {formatDate(m.createdAt)}</p>
                        <p className="text-sm text-slate-700 mt-1">{m.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'companies' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Company</th>
                    <th className="py-3 px-4 font-semibold">Industry</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.companies.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0B1F3A]">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.location} · {c.contactEmail}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">{c.industry}</td>
                      <td className="py-3 px-4">
                        {c.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-amber-700">Pending</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => toggleCompanyVerify(c.id, !c.isVerified)}
                          className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
                        >
                          {c.isVerified ? 'Revoke' : 'Verify Company'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'postings' && (() => {
            const qLower = postingQuery.trim().toLowerCase();
            const combined = [
              ...data.jobs.map((j) => ({ kind: 'job' as const, id: j.id, title: j.title, companyName: j.companyName, approvalStatus: j.approvalStatus })),
              ...data.internships.map((i) => ({ kind: 'internship' as const, id: i.id, title: i.title, companyName: i.companyName, approvalStatus: i.approvalStatus })),
            ]
              .filter((p) => {
                if (postingTypeFilter !== 'all' && p.kind !== postingTypeFilter) return false;
                if (postingStatusFilter !== 'all' && p.approvalStatus !== postingStatusFilter) return false;
                if (qLower && !`${p.title} ${p.companyName} ${p.id}`.toLowerCase().includes(qLower)) return false;
                return true;
              })
              .sort((a, b) => {
                const rank = (s: ApprovalStatus) => (s === 'pending' ? 0 : s === 'approved' ? 1 : 2);
                return rank(a.approvalStatus) - rank(b.approvalStatus);
              });
            const pageSize = 25;
            const totalPages = Math.max(1, Math.ceil(combined.length / pageSize));
            const safePage = Math.min(postingPage, totalPages);
            const slice = combined.slice((safePage - 1) * pageSize, safePage * pageSize);

            return (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                  <input
                    type="text"
                    value={postingQuery}
                    onChange={(e) => { setPostingQuery(e.target.value); setPostingPage(1); }}
                    placeholder="Search title, company, or ID..."
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC] flex-1"
                  />
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={postingTypeFilter}
                      onChange={(e) => { setPostingTypeFilter(e.target.value as 'all' | 'job' | 'internship'); setPostingPage(1); }}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="all">All Types ({data.jobs.length + data.internships.length})</option>
                      <option value="job">Jobs ({data.jobs.length})</option>
                      <option value="internship">Internships ({data.internships.length})</option>
                    </select>
                    <select
                      value={postingStatusFilter}
                      onChange={(e) => { setPostingStatusFilter(e.target.value as 'all' | ApprovalStatus); setPostingPage(1); }}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Posting</th>
                        <th className="py-3 px-4 font-semibold">Type</th>
                        <th className="py-3 px-4 font-semibold">Approval</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {slice.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#0B1F3A]">{p.title}</p>
                            <p className="text-xs text-slate-500">{p.companyName}</p>
                          </td>
                          <td className="py-3 px-4 text-xs capitalize text-slate-600">{p.kind}</td>
                          <td className="py-3 px-4"><ApprovalStatusText status={p.approvalStatus} /></td>
                          <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                            <button type="button" onClick={() => setPostingApproval(p.kind, p.id, 'approved')} className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">
                              Approve
                            </button>
                            <button type="button" onClick={() => setPostingApproval(p.kind, p.id, 'rejected')} className="text-xs font-semibold text-red-600 hover:underline cursor-pointer">
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span>
                    Showing {combined.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–{Math.min(combined.length, safePage * pageSize)} of {combined.length.toLocaleString()}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPostingPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <span>Page {safePage} / {totalPages}</span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPostingPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {tab === 'users' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-semibold">User</th>
                    <th className="py-3 px-4 font-semibold">Role</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.users.length === 0 ? (
                    <tr><td colSpan={4} className="py-8 text-center text-slate-500">No student or employer accounts registered yet.</td></tr>
                  ) : (
                    data.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0B1F3A]">{u.fullName}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="py-3 px-4 text-xs capitalize text-slate-600">{u.role}</td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          {u.isActive ? <span className="text-emerald-700">Active</span> : <span className="text-red-700">Inactive</span>}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button type="button" onClick={() => toggleUserActive(u.id, !u.isActive)} className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer">
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'categories' && (
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {data.categories.map((c) => (
                  <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#0B1F3A]">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.description}</p>
                    </div>
                    <button type="button" onClick={() => handleDeleteCategory(c.id)} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label="Delete category">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddCategory} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Add Category</h2>
                <input type="text" required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category name (e.g. Cybersecurity)" className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
                <input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short description" className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
                <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#008BDC] rounded-lg cursor-pointer">
                  <Plus className="w-4 h-4" /> Add Category
                </button>
              </form>
            </div>
          )}

          {tab === 'applications' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Candidate</th>
                    <th className="py-3 px-4 font-semibold">Posting</th>
                    <th className="py-3 px-4 font-semibold">Type</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.applications.length === 0 ? (
                    <tr><td colSpan={5} className="py-8 text-center text-slate-500">No applications submitted yet.</td></tr>
                  ) : (
                    data.applications.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0B1F3A]">{a.studentName}</p>
                          <p className="text-xs text-slate-500">{a.studentEmail}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-slate-900">{a.postingTitle}</p>
                          <p className="text-xs text-slate-500">{a.companyName}</p>
                        </td>
                        <td className="py-3 px-4 text-xs capitalize text-slate-600">{a.type}</td>
                        <td className="py-3 px-4"><ApplicationStatusText status={a.status} /></td>
                        <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{formatDate(a.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
