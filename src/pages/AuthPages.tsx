import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import type { PageRoute, PublicUser } from '../types.ts';

interface AuthSuccessProps {
  onAuthSuccess: (token: string, user: PublicUser) => void;
  onNavigate: (page: PageRoute) => void;
}

export function LoginPage({ onAuthSuccess, onNavigate }: AuthSuccessProps) {
  const [tab, setTab] = useState<'account' | 'admin'>('account');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminStatus, setAdminStatus] = useState<{ envConfigured: boolean; needsSetup: boolean; claimed: boolean } | null>(null);
  const [adminEmail, setAdminEmail] = useState('admin@careerconnect.local');
  const [adminPassword, setAdminPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ envConfigured: boolean; needsSetup: boolean; claimed: boolean }>('/api/auth/admin/status')
      .then(setAdminStatus)
      .catch(() => {});
  }, []);

  const handleAccountLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (adminStatus?.needsSetup) {
        const res = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/admin/claim', {
          method: 'POST',
          body: { email: adminEmail, password: adminPassword },
        });
        onAuthSuccess(res.token, res.user);
      } else {
        const res = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/login', {
          method: 'POST',
          body: { mode: 'admin', password: adminPassword },
        });
        onAuthSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mb-1">
          Sign in to CareerConnect
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Access your student, employer, or administrator dashboard.
        </p>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
          <button
            type="button"
            onClick={() => {
              setTab('account');
              setError(null);
            }}
            className={`flex-1 px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'account' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student / Employer
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setError(null);
            }}
            className={`flex-1 px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'admin' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Administrator
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {tab === 'account' ? (
          <>
            <form onSubmit={handleAccountLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="Enter your password"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
              <button
                type="button"
                onClick={() => onNavigate('register-student')}
                className="text-[#1D4ED8] font-semibold hover:underline cursor-pointer"
              >
                Create Student Account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('register-employer')}
                className="text-[#0B1F3A] font-semibold hover:underline cursor-pointer"
              >
                Create Employer Account
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            {adminStatus?.needsSetup && (
              <div className="p-3.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  First-run setup: choose an administrator password (8+ characters) to claim the admin console. This form locks permanently once configured.
                </span>
              </div>
            )}
            {adminStatus?.needsSetup && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin Email</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {adminStatus?.needsSetup ? 'Create Admin Password' : 'Administrator Password / Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={adminStatus?.needsSetup ? 8 : 1}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                placeholder={adminStatus?.needsSetup ? 'At least 8 characters' : 'Enter admin password'}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading
                ? 'Verifying...'
                : adminStatus?.needsSetup
                ? 'Set Up & Open Admin Dashboard'
                : 'Sign In as Administrator'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function StudentRegisterPage({ onAuthSuccess, onNavigate }: AuthSuccessProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [degree, setDegree] = useState('BCA');
  const [institution, setInstitution] = useState('');
  const [year, setYear] = useState('2026');
  const [location, setLocation] = useState('Bengaluru');
  const [skills, setSkills] = useState('Python, Django, MySQL, HTML, CSS');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/register', {
        method: 'POST',
        body: {
          role: 'student',
          fullName,
          email,
          phone,
          password,
          degree,
          institution,
          year,
          location,
          skills,
          headline: `${degree} Graduate`,
        },
      });
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mb-1">
          Student / Job Seeker Registration
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Create your candidate account to search opportunities, upload your PDF resume, and apply online.
        </p>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Arjun Nair" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="arjun@college.edu" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Minimum 6 characters" />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Degree</label>
              <input type="text" required value={degree} onChange={(e) => setDegree(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="BCA" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">College / University</label>
              <input type="text" required value={institution} onChange={(e) => setInstitution(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Christ University" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Passing Year</label>
              <input type="text" value={year} onChange={(e) => setYear(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="2026" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Preferred Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Bengaluru" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Key Skills (comma-separated)</label>
              <input type="text" value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Python, SQL, JavaScript" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Creating account...' : 'Create Student Account'}
          </button>
        </form>

        <p className="text-sm text-slate-600 mt-5 text-center">
          Already registered?{' '}
          <button type="button" onClick={() => onNavigate('login')} className="text-[#1D4ED8] font-semibold hover:underline cursor-pointer">
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}

export function EmployerRegisterPage({ onAuthSuccess, onNavigate }: AuthSuccessProps) {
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

  const handleSubmit = async (e: React.FormEvent) => {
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

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mb-1">
          Employer / Recruiter Registration
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Register your company to publish job vacancies, offer internships, and shortlist candidates.
        </p>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Recruiter Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Priya Menon" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Designation</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Talent Acquisition Lead" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Work Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="hr@company.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="+91 98450 00000" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Name</label>
              <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Horizon Software Labs" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Industry</label>
              <input type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Software & IT Services" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Headquarters City</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Bengaluru" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Website (optional)</label>
              <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="https://company.com" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" placeholder="Minimum 6 characters" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Registering company...' : 'Register Company Account'}
          </button>
        </form>

        <p className="text-sm text-slate-600 mt-5 text-center">
          Already have an account?{' '}
          <button type="button" onClick={() => onNavigate('login')} className="text-[#1D4ED8] font-semibold hover:underline cursor-pointer">
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
