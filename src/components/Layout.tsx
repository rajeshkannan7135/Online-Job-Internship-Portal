import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  FolderOpen,
  Menu,
  Search,
  X,
} from 'lucide-react';
import type { PageRoute, PublicUser } from '../types.ts';

interface LayoutProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
  user: PublicUser | null;
  onLogout: () => void;
  children: React.ReactNode;
}

const DIRECTORY_CITIES = [
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Mumbai',
  'Delhi NCR',
  'Kolkata',
  'Kochi',
];

const DIRECTORY_CATEGORIES: { id: string; label: string }[] = [
  { id: 'cat_software', label: 'Software Engineering' },
  { id: 'cat_data', label: 'Data & Analytics' },
  { id: 'cat_design', label: 'UI/UX Design' },
  { id: 'cat_cloud', label: 'Cloud & DevOps' },
  { id: 'cat_marketing', label: 'Digital Marketing' },
  { id: 'cat_qa', label: 'QA & Testing' },
  { id: 'cat_security', label: 'Cybersecurity' },
  { id: 'cat_mobile', label: 'Mobile Development' },
];

const POPULAR_SKILLS = [
  'Python',
  'Django',
  'React',
  'SQL',
  'JavaScript',
  'Java',
  'AWS',
  'Figma',
];

type MegaMenuKey = 'jobs' | 'internships' | 'explore' | null;
type MenuGroupKey = 'locations' | 'categories' | 'workmode' | 'skills' | 'quick';

const MENU_GROUPS: { key: MenuGroupKey; label: string }[] = [
  { key: 'locations', label: 'Top Locations' },
  { key: 'categories', label: 'Top Categories' },
  { key: 'workmode', label: 'Work Mode' },
  { key: 'skills', label: 'Popular Skills' },
  { key: 'quick', label: 'Explore More' },
];

export function Layout({ currentPage, onNavigate, onQuickSearch, user, onLogout, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const [openMenu, setOpenMenu] = useState<MegaMenuKey>(null);
  const [activeGroup, setActiveGroup] = useState<MenuGroupKey>('locations');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dashboardRoute: PageRoute =
    user?.role === 'admin'
      ? 'admin-dashboard'
      : user?.role === 'employer'
      ? 'employer-dashboard'
      : 'student-dashboard';

  const handleNav = (route: PageRoute, id?: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(route, id);
  };

  const handleSearchJump = (
    type: 'jobs' | 'internships',
    q = '',
    location = '',
    categoryId = '',
    workMode = ''
  ) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onQuickSearch(type, q, location, categoryId, workMode);
  };

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const targetType =
      currentPage === 'internships' || currentPage === 'internship-details' ? 'internships' : 'jobs';
    handleSearchJump(targetType, headerQuery.trim(), '', '', '');
  };

  const toggleMenu = (key: MegaMenuKey) => {
    if (openMenu === key) {
      setOpenMenu(null);
    } else {
      setActiveGroup('locations');
      setOpenMenu(key);
    }
  };

  const flushFooterPages: PageRoute[] = [
    'home',
    'jobs',
    'internships',
    'apply-job',
    'apply-internship',
    'student-dashboard',
    'student-profile',
    'my-applications',
    'employer-dashboard',
    'company-profile',
    'manage-postings',
    'admin-dashboard',
    'notifications',
    'trainings',
    'online-degrees',
    'universal-ai',
    'resume-maker',
    'competitions',
    'career-hub',
    'register-employer',
  ];

  const renderTwoColLinks = (type: 'jobs' | 'internships') => {
    const noun = type === 'jobs' ? 'Jobs' : 'Internships';
    switch (activeGroup) {
      case 'locations':
        return (
          <>
            <button
              type="button"
              onClick={() => handleSearchJump(type, '', '', '', 'Remote')}
              className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
            >
              Work from Home
            </button>
            {DIRECTORY_CITIES.map((city) => (
              <button
                key={`${type}-loc-${city}`}
                type="button"
                onClick={() => handleSearchJump(type, '', city, '', '')}
                className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
              >
                {noun} in {city}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSearchJump(type, '', '', '', '')}
              className="block w-full text-left py-2 px-2 mt-1 text-sm font-semibold text-[#008BDC] hover:underline cursor-pointer"
            >
              View all {type}
            </button>
          </>
        );
      case 'categories':
        return (
          <>
            {DIRECTORY_CATEGORIES.map((cat) => (
              <button
                key={`${type}-cat-${cat.id}`}
                type="button"
                onClick={() => handleSearchJump(type, '', '', cat.id, '')}
                className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
              >
                {cat.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSearchJump(type, '', '', '', '')}
              className="block w-full text-left py-2 px-2 mt-1 text-sm font-semibold text-[#008BDC] hover:underline cursor-pointer"
            >
              All {type} categories
            </button>
          </>
        );
      case 'workmode':
        return (
          <>
            {['Remote', 'Hybrid', 'Onsite'].map((mode) => (
              <button
                key={`${type}-mode-${mode}`}
                type="button"
                onClick={() => handleSearchJump(type, '', '', '', mode)}
                className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
              >
                {mode} {noun}
              </button>
            ))}
          </>
        );
      case 'skills':
        return (
          <>
            {POPULAR_SKILLS.map((sk) => (
              <button
                key={`${type}-sk-${sk}`}
                type="button"
                onClick={() => handleSearchJump(type, sk, '', '', '')}
                className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
              >
                {sk} {noun}
              </button>
            ))}
          </>
        );
      case 'quick':
        return (
          <>
            <button
              type="button"
              onClick={() => handleSearchJump(type, '', '', '', '')}
              className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
            >
              Browse all {type}
            </button>
            <button
              type="button"
              onClick={() => handleNav('register-student')}
              className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
            >
              Student Registration
            </button>
            <button
              type="button"
              onClick={() => handleNav(user?.role === 'student' ? 'student-profile' : 'login')}
              className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
            >
              Resume Folders
            </button>
            <button
              type="button"
              onClick={() => handleNav('universal-ai')}
              className="block w-full text-left py-2 px-2 rounded-md text-sm text-slate-700 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
            >
              MIT Universal AI
            </button>
          </>
        );
    }
  };

  const jobsActive =
    openMenu === 'jobs' || currentPage === 'jobs' || currentPage === 'job-details' || currentPage === 'apply-job';
  const intsActive =
    openMenu === 'internships' ||
    currentPage === 'internships' ||
    currentPage === 'internship-details' ||
    currentPage === 'apply-internship';
  const exploreActive =
    openMenu === 'explore' ||
    currentPage === 'about' ||
    currentPage === 'contact' ||
    currentPage === 'universal-ai' ||
    currentPage === 'project-guide';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#0F172A]">
      {/* Fixed top navigation bar with interactive mega-menus */}
      <header
        className="fixed top-0 inset-x-0 z-50 h-16 bg-white border-b border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          {/* Left: Brand + Mega-Menu Triggers */}
          <div className="flex items-center gap-4 lg:gap-6 h-full min-w-0">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="inline-flex items-center gap-1.5 font-display text-lg font-extrabold tracking-tight text-[#008BDC] whitespace-nowrap shrink-0 cursor-pointer mr-2"
            >
              <Compass className="w-5 h-5 text-[#008BDC] shrink-0" />
              <span>
                Career<span className="text-[#00337C]">Connect</span>
              </span>
            </button>

            <nav className="hidden md:flex items-center h-full text-[13.5px] font-medium text-slate-700">
              {/* Jobs Dropdown Trigger */}
              <div
                className="relative h-full flex items-center"
                onMouseEnter={() => {
                  setActiveGroup('locations');
                  setOpenMenu('jobs');
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleMenu('jobs')}
                  aria-expanded={openMenu === 'jobs'}
                  className={`h-full px-4 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    openMenu === 'jobs'
                      ? 'bg-[#EAF7FF] text-[#008BDC] font-semibold'
                      : jobsActive
                      ? 'text-[#008BDC] font-semibold'
                      : 'hover:bg-[#EAF7FF]/60 hover:text-[#008BDC]'
                  }`}
                >
                  Jobs
                  {openMenu === 'jobs' ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {openMenu === 'jobs' && (
                  <div className="fixed md:absolute top-16 left-0 w-[520px] bg-white rounded-b-xl border border-t-0 border-slate-200 shadow-2xl grid grid-cols-12 overflow-hidden z-50">
                    <div className="col-span-5 py-3 pr-2 border-r border-slate-100 bg-white space-y-0.5">
                      {MENU_GROUPS.map((g) => {
                        const isActive = activeGroup === g.key;
                        return (
                          <button
                            key={`jobs-grp-${g.key}`}
                            type="button"
                            onMouseEnter={() => setActiveGroup(g.key)}
                            onClick={() => setActiveGroup(g.key)}
                            className={`w-full text-left px-5 py-2.5 text-sm font-medium rounded-r-full transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#EAF7FF] text-[#008BDC] font-semibold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="col-span-7 p-3 max-h-[380px] overflow-y-auto space-y-0.5">
                      {renderTwoColLinks('jobs')}
                    </div>
                  </div>
                )}
              </div>

              {/* Internships Dropdown Trigger */}
              <div
                className="relative h-full flex items-center"
                onMouseEnter={() => {
                  setActiveGroup('locations');
                  setOpenMenu('internships');
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleMenu('internships')}
                  aria-expanded={openMenu === 'internships'}
                  className={`h-full px-4 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    openMenu === 'internships'
                      ? 'bg-[#EAF7FF] text-[#008BDC] font-semibold'
                      : intsActive
                      ? 'text-[#008BDC] font-semibold'
                      : 'hover:bg-[#EAF7FF]/60 hover:text-[#008BDC]'
                  }`}
                >
                  Internships
                  {openMenu === 'internships' ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {openMenu === 'internships' && (
                  <div className="fixed md:absolute top-16 left-0 w-[520px] bg-white rounded-b-xl border border-t-0 border-slate-200 shadow-2xl grid grid-cols-12 overflow-hidden z-50">
                    <div className="col-span-5 py-3 pr-2 border-r border-slate-100 bg-white space-y-0.5">
                      {MENU_GROUPS.map((g) => {
                        const isActive = activeGroup === g.key;
                        return (
                          <button
                            key={`int-grp-${g.key}`}
                            type="button"
                            onMouseEnter={() => setActiveGroup(g.key)}
                            onClick={() => setActiveGroup(g.key)}
                            className={`w-full text-left px-5 py-2.5 text-sm font-medium rounded-r-full transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#EAF7FF] text-[#008BDC] font-semibold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="col-span-7 p-3 max-h-[380px] overflow-y-auto space-y-0.5">
                      {renderTwoColLinks('internships')}
                    </div>
                  </div>
                )}
              </div>

              {/* Direct Career Tracks / Trainings Page Link */}
              <button
                type="button"
                onClick={() => handleNav('trainings')}
                className={`h-full px-4 inline-flex items-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'trainings'
                    ? 'bg-[#EAF7FF] text-[#008BDC] font-semibold'
                    : 'hover:bg-[#EAF7FF]/60 hover:text-[#008BDC]'
                }`}
              >
                Tracks
              </button>

              {/* Wide 3-Column Resources Mega-Menu */}
              <div
                className="h-full flex items-center"
                onMouseEnter={() => setOpenMenu('explore')}
              >
                <button
                  type="button"
                  onClick={() => toggleMenu('explore')}
                  aria-expanded={openMenu === 'explore'}
                  className={`h-full px-4 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    openMenu === 'explore'
                      ? 'bg-[#EAF7FF] text-[#008BDC] font-semibold'
                      : exploreActive
                      ? 'text-[#008BDC] font-semibold'
                      : 'hover:bg-[#EAF7FF]/60 hover:text-[#008BDC]'
                  }`}
                >
                  Resources
                  <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded bg-[#FF8A00] text-white leading-none">
                    Guide
                  </span>
                  {openMenu === 'explore' ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {openMenu === 'explore' && (
                  <div className="fixed top-16 inset-x-0 flex justify-center px-4 z-50 pointer-events-none">
                    <div className="w-full max-w-[1040px] bg-white rounded-b-xl border border-t-0 border-slate-200 shadow-2xl p-5 space-y-5 pointer-events-auto">
                      {/* Top Sky-Blue Spotlight Strip */}
                      <div className="rounded-xl bg-[#EAF6FF] border border-[#BDE0FE] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-700">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#00337C]">
                            <FolderOpen className="w-4 h-4 text-[#008BDC]" />
                            PDF Resume Folders
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold border border-[#008BDC] text-[#008BDC] bg-white">
                            New Feature
                          </span>
                          <span className="hidden lg:inline text-slate-300">|</span>
                          <span className="text-xs text-slate-600">
                            Sort tailored resumes by role
                          </span>
                          <span className="hidden xl:inline text-slate-300">|</span>
                          <span className="hidden xl:inline text-xs text-slate-600">
                            Quickly attach during applications
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleNav(user?.role === 'student' ? 'student-profile' : 'register-student')}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-[#008BDC] rounded-full hover:bg-[#0073B8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Explore
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* 4 Balanced Columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold text-[#1E242B] px-2 mb-2">Jobs by Domain</p>
                          {DIRECTORY_CATEGORIES.map((cat) => (
                            <button
                              key={`res-cat-${cat.id}`}
                              type="button"
                              onClick={() => handleSearchJump('jobs', '', '', cat.id, '')}
                              className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                            >
                              {cat.label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleSearchJump('jobs', '', '', '', '')}
                            className="block w-full text-left px-2 pt-2 text-sm font-bold text-[#1E242B] hover:text-[#008BDC] cursor-pointer"
                          >
                            View all jobs
                          </button>
                        </div>

                        <div className="pt-4 sm:pt-0 sm:pl-6 space-y-1.5">
                          <p className="text-xs font-bold text-[#1E242B] px-2 mb-2">Popular Skills</p>
                          {POPULAR_SKILLS.map((sk) => (
                            <button
                              key={`res-sk-${sk}`}
                              type="button"
                              onClick={() => handleSearchJump('jobs', sk, '', '', '')}
                              className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                            >
                              {sk} Opportunities
                            </button>
                          ))}
                        </div>

                        <div className="pt-4 sm:pt-0 sm:pl-6 space-y-1.5">
                          <p className="text-xs font-bold text-[#1E242B] px-2 mb-2">Online Degrees</p>
                          {[
                            'Online MBA',
                            'Online BCA',
                            'Online MCA',
                            'Online BBA',
                            'Online MA',
                            'Online MSc',
                            'Online MCom',
                          ].map((degLabel) => (
                            <button
                              key={degLabel}
                              type="button"
                              onClick={() => handleNav('online-degrees', degLabel)}
                              className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                            >
                              {degLabel}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleNav('online-degrees', '')}
                            className="block w-full text-left px-2 pt-2 text-sm font-bold text-[#1E242B] hover:text-[#008BDC] cursor-pointer"
                          >
                            View all
                          </button>
                        </div>

                        <div className="pt-4 sm:pt-0 sm:pl-6 space-y-1.5">
                          <p className="text-xs font-bold text-[#1E242B] px-2 mb-2">Career Tools</p>
                          <button
                            type="button"
                            onClick={() => handleNav('resume-maker')}
                            className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                          >
                            Resume Maker
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNav('competitions')}
                            className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                          >
                            Competitions &amp; Hackathons
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNav('career-hub')}
                            className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                          >
                            Interview Prep &amp; Blog
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNav('career-hub')}
                            className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                          >
                            Cover Letter Templates
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNav('career-hub')}
                            className="block w-full text-left px-2 py-1.5 rounded-md text-sm text-slate-600 hover:text-[#008BDC] hover:bg-[#EAF3FF]/60 transition-colors cursor-pointer"
                          >
                            Free Job Alerts
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right: Pill Search + Auth Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <form onSubmit={handleHeaderSearch} className="hidden xl:flex items-center relative mr-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Search"
                className="w-44 pl-8 pr-3 py-1.5 text-xs text-slate-800 bg-white border border-slate-300 rounded-full focus:outline-none focus:border-[#008BDC]"
              />
            </form>

            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav(dashboardRoute)}
                  className="px-4 py-1.5 text-[13px] font-semibold text-white bg-[#008BDC] rounded-md hover:bg-[#0073B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="hidden sm:inline-flex px-3.5 py-1.5 text-[13px] font-semibold text-[#008BDC] border border-[#008BDC] rounded-md hover:bg-[#EAF3FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="px-3.5 sm:px-4 py-1.5 text-[13px] font-semibold text-[#008BDC] border border-[#008BDC] rounded-md hover:bg-[#EAF3FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register-student')}
                  className="hidden sm:inline-flex px-4 py-1.5 text-[13px] font-semibold text-white bg-[#008BDC] rounded-md hover:bg-[#0073B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register-employer')}
                  className="hidden lg:inline-flex items-center gap-0.5 pl-2.5 ml-0.5 border-l border-slate-200 text-[13px] font-semibold text-[#008BDC] hover:text-[#0068A8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  For Employers
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setMobileOpen((prev) => !prev);
              }}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg max-h-[80vh] overflow-y-auto">
            <form onSubmit={handleHeaderSearch} className="relative mb-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Search jobs, skills..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-full focus:outline-none focus:border-[#008BDC]"
              />
            </form>
            <button
              type="button"
              onClick={() => handleNav('jobs')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              Browse All Jobs
            </button>
            <button
              type="button"
              onClick={() => handleSearchJump('jobs', '', '', '', 'Remote')}
              className="block w-full text-left pl-6 pr-3 py-1.5 rounded-md text-xs text-slate-600 hover:text-[#008BDC] cursor-pointer"
            >
              Work from Home Jobs
            </button>
            <button
              type="button"
              onClick={() => handleNav('internships')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              Browse All Internships
            </button>
            <button
              type="button"
              onClick={() => handleSearchJump('internships', '', '', '', 'Remote')}
              className="block w-full text-left pl-6 pr-3 py-1.5 rounded-md text-xs text-slate-600 hover:text-[#008BDC] cursor-pointer"
            >
              Remote Internships
            </button>
            <button
              type="button"
              onClick={() => handleNav('trainings')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              Career Tracks &amp; Roadmaps
            </button>
            <button
              type="button"
              onClick={() => handleNav('online-degrees', '')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              Online Degrees
            </button>
            <button
              type="button"
              onClick={() => handleNav('resume-maker')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              Resume Maker
            </button>
            <button
              type="button"
              onClick={() => handleNav('competitions')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              Competitions &amp; Hackathons
            </button>
            <button
              type="button"
              onClick={() => handleNav('career-hub')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              CareerPrep Hub &amp; Alerts
            </button>
            <button
              type="button"
              onClick={() => handleNav('universal-ai')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] cursor-pointer"
            >
              MIT Universal AI
            </button>
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Contact Us
            </button>
            {!user && (
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleNav('register-student')}
                  className="block w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-[#008BDC] hover:bg-[#EAF3FF] cursor-pointer"
                >
                  Student Registration
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register-employer')}
                  className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  For Employers
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Dimmed Backdrop Overlay when a Desktop Mega-Menu is Open */}
      {openMenu && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 bg-slate-900/40 z-40 hidden md:block"
          onClick={() => setOpenMenu(null)}
          aria-hidden="true"
        />
      )}

      <main className="flex-1 pt-16">{children}</main>

      {/* Structured directory footer */}
      <footer className={flushFooterPages.includes(currentPage) ? 'mt-0' : 'mt-16'}>
        <div className="bg-[#EEF0F3] text-slate-700 border-t border-slate-200/80">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-6">
            <div>
              <p className="text-sm font-bold text-[#1E242B] mb-2">Internships by Places</p>
              <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
                {DIRECTORY_CITIES.map((city) => (
                  <React.Fragment key={`int-city-${city}`}>
                    <button
                      type="button"
                      onClick={() => handleSearchJump('internships', '', city, '', '')}
                      className="hover:text-[#008BDC] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Internships in {city}
                    </button>
                    <span className="mx-2 text-slate-300" aria-hidden="true">|</span>
                  </React.Fragment>
                ))}
                <button
                  type="button"
                  onClick={() => handleSearchJump('internships', '', '', '', '')}
                  className="inline-flex items-center gap-0.5 font-semibold text-[#0F172A] hover:text-[#008BDC] cursor-pointer whitespace-nowrap"
                >
                  View all internships
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-[#1E242B] mb-2">Internships by Stream</p>
              <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
                {DIRECTORY_CATEGORIES.map((cat) => (
                  <React.Fragment key={`int-cat-${cat.id}`}>
                    <button
                      type="button"
                      onClick={() => handleSearchJump('internships', '', '', cat.id, '')}
                      className="hover:text-[#008BDC] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {cat.label} Internship
                    </button>
                    <span className="mx-2 text-slate-300" aria-hidden="true">|</span>
                  </React.Fragment>
                ))}
                <button
                  type="button"
                  onClick={() => handleSearchJump('internships', '', '', '', '')}
                  className="inline-flex items-center gap-0.5 font-semibold text-[#0F172A] hover:text-[#008BDC] cursor-pointer whitespace-nowrap"
                >
                  View all streams
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-[#1E242B] mb-2">Jobs by Places</p>
              <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
                {DIRECTORY_CITIES.map((city) => (
                  <React.Fragment key={`job-city-${city}`}>
                    <button
                      type="button"
                      onClick={() => handleSearchJump('jobs', '', city, '', '')}
                      className="hover:text-[#008BDC] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Jobs in {city}
                    </button>
                    <span className="mx-2 text-slate-300" aria-hidden="true">|</span>
                  </React.Fragment>
                ))}
                <button
                  type="button"
                  onClick={() => handleSearchJump('jobs', '', '', '', '')}
                  className="inline-flex items-center gap-0.5 font-semibold text-[#0F172A] hover:text-[#008BDC] cursor-pointer whitespace-nowrap"
                >
                  View all jobs
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-[#1E242B] mb-2">Fresher Jobs by Category</p>
              <div className="flex flex-wrap items-center gap-y-1.5 text-xs text-slate-600">
                {DIRECTORY_CATEGORIES.map((cat) => (
                  <React.Fragment key={`job-cat-${cat.id}`}>
                    <button
                      type="button"
                      onClick={() => handleSearchJump('jobs', '', '', cat.id, '')}
                      className="hover:text-[#008BDC] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {cat.label} Jobs
                    </button>
                    <span className="mx-2 text-slate-300" aria-hidden="true">|</span>
                  </React.Fragment>
                ))}
                <button
                  type="button"
                  onClick={() => handleSearchJump('jobs', '', '', '', '')}
                  className="inline-flex items-center gap-0.5 font-semibold text-[#0F172A] hover:text-[#008BDC] cursor-pointer whitespace-nowrap"
                >
                  View all fresher jobs
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-300/70 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
              <div>
                <p className="font-bold text-[#1E242B] mb-2.5">CareerConnect</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#008BDC] cursor-pointer">
                      About Us
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#008BDC] cursor-pointer">
                      Contact Us
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-[#1E242B] mb-2.5">For Candidates</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <button type="button" onClick={() => onNavigate('register-student')} className="hover:text-[#008BDC] cursor-pointer">
                      Student Registration
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('login')} className="hover:text-[#008BDC] cursor-pointer">
                      Candidate Login
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('resume-maker')} className="hover:text-[#008BDC] cursor-pointer">
                      Resume Maker
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('competitions')} className="hover:text-[#008BDC] cursor-pointer">
                      Competitions &amp; Hackathons
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('career-hub')} className="hover:text-[#008BDC] cursor-pointer">
                      Interview Prep &amp; Alerts
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-[#1E242B] mb-2.5">For Employers</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <button type="button" onClick={() => onNavigate('register-employer')} className="hover:text-[#008BDC] cursor-pointer">
                      Employer Registration
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('login')} className="hover:text-[#008BDC] cursor-pointer">
                      Recruiter &amp; Admin Login
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-[#1E242B] mb-2.5">Academic Guide</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <button type="button" onClick={() => onNavigate('universal-ai')} className="hover:text-[#008BDC] cursor-pointer">
                      MIT Universal AI
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('project-guide')} className="hover:text-[#008BDC] cursor-pointer">
                      Django, SQL &amp; ER Guide
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1E242B] text-slate-300">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <p>© {new Date().getFullYear()} CareerConnect Portal. All rights reserved.</p>
            <p className="text-slate-400">Online Job &amp; Internship Recruitment Platform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
