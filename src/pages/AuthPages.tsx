import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { PasswordInput } from '../components/PasswordInput.tsx';
import { EmployerLandingPage } from '../components/EmployerLandingPage.tsx';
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
  const [forgotMode, setForgotMode] = useState<'none' | 'request' | 'reset'>('none');
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [adminForgotOpen, setAdminForgotOpen] = useState(false);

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

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: { email: resetEmail.trim() },
      });
      setResetNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit reset request.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: { email: resetEmail.trim(), resetCode: resetCode.trim(), newPassword },
      });
      setResetNotice(res.message);
      setEmail(resetEmail.trim());
      setPassword('');
      setResetCode('');
      setNewPassword('');
      setConfirmPassword('');
      setForgotMode('none');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#EBF5FF] via-[#F4F1FF] to-[#E6FBF6] py-12 sm:py-16 px-4">
      <div className="max-w-lg mx-auto bg-white border border-sky-100 rounded-2xl overflow-hidden shadow-[0_14px_40px_rgba(11,58,126,0.12)]">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#00A8B5] px-8 py-6 text-white">
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              background:
                'radial-gradient(circle at 85% 20%, rgba(250,204,21,0.55) 0%, transparent 48%)',
            }}
          />
          <p className="relative text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15] mb-1">
            CareerConnect Portal
          </p>
          <h1 className="relative font-display text-2xl font-extrabold text-white mb-1">
            Sign in to CareerConnect
          </h1>
          <p className="relative text-xs sm:text-sm text-sky-50/90">
            Access your student, employer, or administrator dashboard.
          </p>
        </div>

        <div className="p-8">
        <div className="flex items-center gap-1 p-1 bg-sky-50 border border-sky-100 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setTab('account');
              setError(null);
            }}
            className={`flex-1 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              tab === 'account'
                ? 'bg-gradient-to-r from-[#0070C9] to-[#0D9488] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B3A7E]'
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
            className={`flex-1 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              tab === 'admin'
                ? 'bg-gradient-to-r from-[#0B3A7E] to-[#4F46E5] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B3A7E]'
            }`}
          >
            Administrator
          </button>
        </div>

        {resetNotice && (
          <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{resetNotice}</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {tab === 'account' ? (
          forgotMode !== 'none' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-[#0B1F3A]">
                  <KeyRound className="w-4 h-4 text-[#008BDC]" />
                  <h2 className="font-display text-base font-bold">Reset Your Password</h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode('none');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode('request');
                    setError(null);
                  }}
                  className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    forgotMode === 'request'
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1. Request Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode('reset');
                    setError(null);
                  }}
                  className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    forgotMode === 'reset'
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2. Enter Reset Code
                </button>
              </div>

              {forgotMode === 'request' ? (
                <form onSubmit={handleForgotRequest} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your registered Student or Employer email address. Your password recovery
                    request will be recorded securely for administrator verification.
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="name@example.com"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {loading ? 'Submitting request...' : 'Request Password Reset'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      One-Time Reset Code
                    </label>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg uppercase tracking-wider focus:outline-none focus:border-[#008BDC]"
                      placeholder="Enter reset code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      New Password
                    </label>
                    <PasswordInput
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Confirm New Password
                    </label>
                    <PasswordInput
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="Re-enter new password"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {loading ? 'Updating password...' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              <form onSubmit={handleAccountLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                    placeholder="name@example.com"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-medium text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setError(null);
                        setResetNotice(null);
                        setForgotMode('request');
                      }}
                      className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <PasswordInput
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                    placeholder="Enter your password"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('register-student')}
                  className="text-[#008BDC] font-semibold hover:underline cursor-pointer"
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
          )
        ) : (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            {adminStatus?.needsSetup && (
              <div className="p-3.5 rounded-lg bg-[#EAF3FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs leading-relaxed flex items-start gap-2">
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
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                />
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  {adminStatus?.needsSetup ? 'Create Admin Password' : 'Administrator Password / Passcode'}
                </label>
                {!adminStatus?.needsSetup && (
                  <button
                    type="button"
                    onClick={() => setAdminForgotOpen((prev) => !prev)}
                    className="text-xs font-semibold text-[#008BDC] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <PasswordInput
                required
                minLength={adminStatus?.needsSetup ? 8 : 1}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                placeholder={adminStatus?.needsSetup ? 'At least 8 characters' : 'Enter admin password'}
              />
            </div>
            {adminForgotOpen && (
              <div className="p-3 rounded-lg bg-[#F4FAFF] border border-[#CBE4F8] text-xs text-slate-700 leading-relaxed">
                Administrator recovery is managed by updating the <span className="font-semibold">ADMIN_PASSCODE</span> environment secret in Settings &rarr; Secrets and restarting the app server.
              </div>
            )}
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
    </div>
  );
}

export function StudentRegisterPage({ onAuthSuccess, onNavigate }: AuthSuccessProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [year, setYear] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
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
    <div className="w-full min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#EBF5FF] via-[#F4F1FF] to-[#E6FBF6] py-10 sm:py-14 px-4">
      <div className="max-w-2xl mx-auto bg-white border border-sky-100 rounded-2xl overflow-hidden shadow-[0_14px_40px_rgba(11,58,126,0.12)]">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] px-8 py-6 text-white">
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              background:
                'radial-gradient(circle at 86% 22%, rgba(250,204,21,0.55) 0%, transparent 45%)',
            }}
          />
          <p className="relative text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15] mb-1">
            Free Candidate Account
          </p>
          <h1 className="relative font-display text-2xl sm:text-3xl font-extrabold text-white mb-1">
            Student / Job Seeker Registration
          </h1>
          <p className="relative text-xs sm:text-sm text-sky-50/90">
            Create your candidate account to search opportunities, upload your PDF resume, and apply online.
          </p>
        </div>

        <div className="p-8">
        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Enter your Name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="name@example.com" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="xxxxxxxxxx" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <PasswordInput required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Minimum 6 characters" />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Degree</label>
              <input type="text" required value={degree} onChange={(e) => setDegree(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Enter your degree" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">College / University</label>
              <input type="text" required value={institution} onChange={(e) => setInstitution(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Enter college or university" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Passing Year</label>
              <input type="text" value={year} onChange={(e) => setYear(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Enter passing year" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Preferred Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Enter preferred city" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Key Skills (comma-separated)</label>
              <input type="text" value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]" placeholder="Enter your skills" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-bold text-white bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] rounded-lg hover:brightness-105 disabled:opacity-60 shadow-sm transition-all cursor-pointer"
          >
            {loading ? 'Creating account...' : 'Create Student Account'}
          </button>
        </form>

        <p className="text-sm text-slate-600 mt-5 text-center">
          Already registered?{' '}
          <button type="button" onClick={() => onNavigate('login')} className="text-[#008BDC] font-semibold hover:underline cursor-pointer">
            Sign In
          </button>
        </p>
        </div>
      </div>
    </div>
  );
}

export function EmployerRegisterPage({ onAuthSuccess, onNavigate }: AuthSuccessProps) {
  return <EmployerLandingPage onAuthSuccess={onAuthSuccess} onNavigate={onNavigate} />;
}
