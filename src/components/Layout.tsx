import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute, PublicUser } from '../types.ts';

interface LayoutProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, id?: string) => void;
  user: PublicUser | null;
  onLogout: () => void;
  children: React.ReactNode;
}

export function Layout({ currentPage, onNavigate, user, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; route: PageRoute }[] = [
    { label: 'Jobs', route: 'jobs' },
    { label: 'Internships', route: 'internships' },
    { label: 'About', route: 'about' },
    { label: 'Project Guide', route: 'project-guide' },
    { label: 'Contact', route: 'contact' },
  ];

  const dashboardRoute: PageRoute =
    user?.role === 'admin'
      ? 'admin-dashboard'
      : user?.role === 'employer'
      ? 'employer-dashboard'
      : 'student-dashboard';

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            CareerConnect
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const active =
                currentPage === item.route ||
                (item.route === 'jobs' && (currentPage === 'job-details' || currentPage === 'apply-job')) ||
                (item.route === 'internships' &&
                  (currentPage === 'internship-details' || currentPage === 'apply-internship'));
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] text-[#0B1F3A] font-semibold'
                      : 'border-transparent hover:text-[#0B1F3A] hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => handleNav(dashboardRoute)}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132C4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  currentPage === item.route
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            {!user && (
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleNav('register-student')}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Student Registration
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register-employer')}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Employer Registration
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 pt-16">{children}</main>

      {/* Quiet, structured dark navy footer */}
      <footer
        className={`bg-[#0B1F3A] text-slate-300 ${
          [
            'jobs',
            'internships',
            'student-dashboard',
            'student-profile',
            'my-applications',
            'employer-dashboard',
            'company-profile',
            'manage-postings',
            'admin-dashboard',
            'notifications',
          ].includes(currentPage)
            ? 'mt-0'
            : 'mt-20'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-display text-lg font-bold text-white mb-2">CareerConnect</p>
            <p className="text-sm text-slate-300/90 leading-relaxed">
              Online Job &amp; Internship Portal built for students, freshers, companies, and academic placement cells.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white mb-3">Opportunities</p>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('jobs')} className="hover:text-white transition-colors cursor-pointer">
                  Job Search
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('internships')} className="hover:text-white transition-colors cursor-pointer">
                  Internship Search
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white mb-3">Accounts</p>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('register-student')} className="hover:text-white transition-colors cursor-pointer">
                  Student Registration
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('register-employer')} className="hover:text-white transition-colors cursor-pointer">
                  Employer Registration
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('login')} className="hover:text-white transition-colors cursor-pointer">
                  Login &amp; Admin Access
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white mb-3">BCA Project Resources</p>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('project-guide')} className="hover:text-white transition-colors cursor-pointer">
                  Django &amp; MySQL Guide
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('project-guide')} className="hover:text-white transition-colors cursor-pointer">
                  SQL Schema &amp; Models
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('project-guide')} className="hover:text-white transition-colors cursor-pointer">
                  DFD, ER &amp; UML Diagrams
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} CareerConnect Portal. All rights reserved.</p>
            <p>Online Job &amp; Internship Recruitment Platform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
