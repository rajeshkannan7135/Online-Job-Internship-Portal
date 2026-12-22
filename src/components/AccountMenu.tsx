import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CheckCircle2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useSavedOpportunities } from '../lib/savedOpportunities.ts';
import { PasswordInput } from './PasswordInput.tsx';
import type { PageRoute, PublicUser } from '../types.ts';

type AccountModal = 'none' | 'safety' | 'password' | 'email' | 'delete';

interface AccountMenuProps {
  user: PublicUser;
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, id?: string) => void;
  onUserUpdate: (nextUser: PublicUser) => void;
  onLogout: () => void;
}

export function AccountMenu({
  user,
  currentPage,
  onNavigate,
  onUserUpdate,
  onLogout,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeModal, setActiveModal] = useState<AccountModal>('none');

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Email form state
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');

  // Delete form state
  const [deletePassword, setDeletePassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const { totalSaved } = useSavedOpportunities();

  useEffect(() => {
    let active = true;
    apiRequest<{ unreadNotifications?: number }>('/api/auth/me')
      .then((res) => {
        if (active && typeof res.unreadNotifications === 'number') {
          setUnreadCount(res.unreadNotifications);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user.id, currentPage]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setActiveModal('none');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const initial = (user.fullName || user.email || 'U').trim().charAt(0).toUpperCase();
  const dashboardRoute: PageRoute =
    user.role === 'admin'
      ? 'admin-dashboard'
      : user.role === 'employer'
      ? 'employer-dashboard'
      : 'student-dashboard';

  const go = (page: PageRoute) => {
    setOpen(false);
    onNavigate(page);
  };

  const openModal = (modal: AccountModal) => {
    setOpen(false);
    setModalError(null);
    setModalSuccess(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setNewEmail('');
    setEmailPassword('');
    setDeletePassword('');
    setActiveModal(modal);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setModalSuccess(null);
    if (newPassword !== confirmPassword) {
      setModalError('New password and confirmation do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setModalSuccess(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setModalSuccess(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; user: PublicUser }>('/api/auth/change-email', {
        method: 'POST',
        body: { newEmail: newEmail.trim(), password: emailPassword },
      });
      onUserUpdate(res.user);
      setModalSuccess(res.message);
      setNewEmail('');
      setEmailPassword('');
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to update email address.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setSubmitting(true);
    try {
      await apiRequest<{ message: string }>('/api/auth/account', {
        method: 'DELETE',
        body: { password: deletePassword },
      });
      setActiveModal('none');
      onLogout();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to delete account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-1 sm:gap-2" ref={menuRef}>
        {/* Notifications Bell with live unread badge */}
        <button
          type="button"
          onClick={() => go('notifications')}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          className="relative p-2 rounded-full text-slate-600 hover:bg-[#EAF7FF] hover:text-[#008BDC] transition-colors cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          <span
            className={`absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center leading-none tabular-nums ${
              unreadCount > 0 ? 'bg-rose-500 text-white' : 'bg-rose-500 text-white'
            }`}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        </button>

        {/* Circular Initial Avatar + Chevron Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="menu"
            aria-label="Open account menu"
            className={`h-12 px-2.5 inline-flex items-center gap-1.5 rounded-lg transition-colors cursor-pointer ${
              open ? 'bg-[#E6F7FF] text-[#008BDC]' : 'hover:bg-[#F0F9FF] text-slate-700'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-colors ${
                open
                  ? 'border-[#008BDC] bg-white text-[#008BDC]'
                  : 'border-[#008BDC]/80 bg-gradient-to-br from-[#EAF6FF] to-[#E6FBF6] text-[#0B3A7E]'
              }`}
            >
              {initial}
            </span>
            {open ? (
              <ChevronUp className="w-4 h-4 text-[#008BDC]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {/* Dropdown Menu */}
          {open && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+6px)] w-[272px] bg-white rounded-xl border border-slate-200 shadow-[0_14px_40px_rgba(11,58,126,0.16)] overflow-hidden z-50"
            >
              {/* Header: Name + Email */}
              <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-[#F4FAFF] to-[#F2FCF9]">
                <p className="font-display text-[15px] font-bold text-[#0B1F3A] truncate">
                  {user.fullName}
                </p>
                <p className="text-xs text-slate-600 truncate mt-0.5">{user.email}</p>
              </div>

              {/* Saved / Highlights Strip */}
              <button
                type="button"
                onClick={() => go(user.role === 'student' ? 'jobs' : dashboardRoute)}
                className="w-full px-5 py-3 border-b border-slate-100 flex items-center justify-between text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 font-semibold text-slate-800 tabular-nums">
                  <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" />
                  <span>
                    {user.role === 'student'
                      ? totalSaved
                      : user.role === 'employer'
                      ? 'Employer'
                      : 'Admin'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                  Know More
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </span>
              </button>

              {/* Main Menu Links */}
              <div className="py-1.5 text-[14px] text-slate-700 max-h-[65vh] overflow-y-auto">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go('home')}
                  className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                >
                  Home
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go(dashboardRoute)}
                  className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                >
                  Dashboard
                </button>

                {user.role === 'student' && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('my-applications')}
                      className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                    >
                      My Applications
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('jobs')}
                      className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <span>My Bookmarks</span>
                      {totalSaved > 0 && (
                        <span className="text-[11px] font-bold text-[#0070C9] tabular-nums">
                          {totalSaved}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('resume-maker')}
                      className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                    >
                      Edit Resume
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('student-profile')}
                      className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                    >
                      Edit Preferences
                    </button>
                  </>
                )}

                {user.role === 'employer' && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('manage-postings')}
                      className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                    >
                      Manage Postings
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('company-profile')}
                      className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                    >
                      Company Profile
                    </button>
                  </>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => openModal('safety')}
                  className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                >
                  Safety Tips
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go('contact')}
                  className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors cursor-pointer"
                >
                  Help Center
                </button>

                {/* Collapsible More Section */}
                <button
                  type="button"
                  onClick={() => setMoreOpen((prev) => !prev)}
                  className="w-full text-left px-5 py-2.5 hover:bg-[#EFF7FF] hover:text-[#0070C9] transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>More</span>
                  {moreOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>

                {moreOpen && (
                  <div className="bg-slate-50/70">
                    <button
                      type="button"
                      onClick={() => setManageOpen((prev) => !prev)}
                      className="w-full text-left pl-8 pr-5 py-2.5 text-[13.5px] font-medium text-slate-700 hover:bg-[#EFF7FF] hover:text-[#0070C9] flex items-center justify-between cursor-pointer"
                    >
                      <span>Manage Account</span>
                      {manageOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </button>

                    {manageOpen && (
                      <div className="pb-1">
                        {user.role === 'admin' ? (
                          <p className="pl-11 pr-5 py-2 text-xs text-slate-500">
                            Admin credentials are managed via server secrets.
                          </p>
                        ) : (
                          <>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => openModal('password')}
                              className="w-full text-left pl-11 pr-5 py-2 text-[13px] text-slate-700 hover:bg-[#EFF7FF] hover:text-[#0070C9] cursor-pointer"
                            >
                              Change Password
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => openModal('email')}
                              className="w-full text-left pl-11 pr-5 py-2 text-[13px] text-slate-700 hover:bg-[#EFF7FF] hover:text-[#0070C9] cursor-pointer"
                            >
                              Change Email Address
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => openModal('delete')}
                              className="w-full text-left pl-11 pr-5 py-2 text-[13px] text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              Delete My Account
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-5 py-2.5 text-slate-800 font-medium hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Account Modals */}
      {activeModal !== 'none' && (
        <div
          className="fixed inset-0 z-[80] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveModal('none')}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-sky-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] px-6 py-4 flex items-center justify-between text-white">
              <h2 className="font-display text-lg font-bold">
                {activeModal === 'safety' && 'Job Seeker Safety Tips'}
                {activeModal === 'password' && 'Change Password'}
                {activeModal === 'email' && 'Change Email Address'}
                {activeModal === 'delete' && 'Delete My Account'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                aria-label="Close modal"
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {modalSuccess && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{modalSuccess}</span>
                </div>
              )}
              {modalError && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {modalError}
                </div>
              )}

              {activeModal === 'safety' && (
                <div className="space-y-3 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0D9488] mt-1 shrink-0" />
                    <p>
                      <strong className="text-[#0B1F3A]">Never pay for a job or internship.</strong>{' '}
                      Verified employers on CareerConnect never charge registration, security, or training fees to apply.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0070C9] mt-1 shrink-0" />
                    <p>
                      <strong className="text-[#0B1F3A]">Keep sensitive details private.</strong>{' '}
                      Do not share OTPs, bank details, or identity cards before verifying an official offer letter.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#4F46E5] mt-1 shrink-0" />
                    <p>
                      <strong className="text-[#0B1F3A]">Report suspicious listings.</strong>{' '}
                      If a listing asks for money or external messaging, reach out via the Help Center immediately.
                    </p>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveModal('none')}
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#0070C9] rounded-lg hover:bg-[#005BA4] cursor-pointer"
                    >
                      Got it
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'password' && (
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Current Password
                    </label>
                    <PasswordInput
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="Enter current password"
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
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('none')}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] rounded-lg hover:brightness-105 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              )}

              {activeModal === 'email' && (
                <form onSubmit={handleChangeEmail} className="space-y-4">
                  <p className="text-xs text-slate-500">
                    Current email: <span className="font-semibold text-slate-800">{user.email}</span>
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      New Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="Enter new email address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Current Password
                    </label>
                    <PasswordInput
                      required
                      value={emailPassword}
                      onChange={(e) => setEmailPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      placeholder="Confirm with your password"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('none')}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#0D9488] rounded-lg hover:brightness-105 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Saving...' : 'Save Email'}
                    </button>
                  </div>
                </form>
              )}

              {activeModal === 'delete' && (
                <form onSubmit={handleDeleteAccount} className="space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Deleting your account is permanent and removes your sign-in access and notifications immediately. Enter your password to confirm.
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Confirm Password
                    </label>
                    <PasswordInput
                      required
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-rose-500"
                      placeholder="Enter your password"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('none')}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 text-sm font-bold text-white bg-rose-600 rounded-lg hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Deleting...' : 'Delete Account'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
