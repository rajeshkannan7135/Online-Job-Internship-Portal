import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cloud,
  Code2,
  Compass,
  Database,
  Megaphone,
  Palette,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  CAREER_TRACKS,
  TRACK_GROUPS,
  type CareerTrackItem,
  type TrackGroup,
} from '../data/careerTracksData.ts';
import { SkillTrackDetailView } from '../components/SkillTrackDetailView.tsx';
import { apiRequest } from '../lib/api.ts';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import type { InternshipPosting, JobPosting, PageRoute } from '../types.ts';

interface CareerTracksPageProps {
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
}

function getTrackIcon(categoryId: string, className = 'w-5 h-5') {
  switch (categoryId) {
    case 'cat_software':
      return <Code2 className={className} />;
    case 'cat_data':
      return <Database className={className} />;
    case 'cat_design':
      return <Palette className={className} />;
    case 'cat_cloud':
      return <Cloud className={className} />;
    case 'cat_marketing':
      return <Megaphone className={className} />;
    case 'cat_security':
      return <ShieldCheck className={className} />;
    case 'cat_qa':
      return <CheckCircle2 className={className} />;
    case 'cat_mobile':
      return <Smartphone className={className} />;
    default:
      return <BarChart3 className={className} />;
  }
}

export function CareerTracksPage({ onNavigate, onQuickSearch }: CareerTracksPageProps) {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [internships, setInternships] = useState<InternshipPosting[]>([]);
  const [openDropdown, setOpenDropdown] = useState<'skills' | 'placement' | null>(null);
  const [activeGroup, setActiveGroup] = useState<TrackGroup>('Most Popular');
  const [filterText, setFilterText] = useState('');
  const [selectedTrack, setSelectedTrack] = useState<CareerTrackItem | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ jobs: JobPosting[] }>('/api/jobs'),
      apiRequest<{ internships: InternshipPosting[] }>('/api/internships'),
    ])
      .then(([j, i]) => {
        if (!active) return;
        setJobs(j.jobs);
        setInternships(i.internships);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const groupTracks = useMemo(() => {
    if (activeGroup === 'Most Popular') return CAREER_TRACKS;
    return CAREER_TRACKS.filter((t) => t.group === activeGroup);
  }, [activeGroup]);

  const placementTracks = useMemo(
    () => CAREER_TRACKS.filter((t) => t.isPlacementTrack),
    []
  );

  const visibleGridTracks = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return CAREER_TRACKS;
    return CAREER_TRACKS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.group.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.skills.some((s) => s.toLowerCase().includes(q))
    );
  }, [filterText]);

  const countOpenings = (categoryId: string) => ({
    jobs: jobs.filter((j) => j.categoryId === categoryId).length,
    internships: internships.filter((i) => i.categoryId === categoryId).length,
  });

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openTrackPage = (track: CareerTrackItem) => {
    setOpenDropdown(null);
    setSelectedTrack(track);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeTrackPage = () => {
    setSelectedTrack(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Contextual Sub-Header Bar with Mega-Menus */}
      <div
        className="sticky top-16 z-30 bg-white border-b border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-5 h-full min-w-0">
            <button
              type="button"
              onClick={closeTrackPage}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-slate-500 hover:text-[#008BDC] pr-3 border-r border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#008BDC]" />
              Career Tracks
            </button>

            {/* Skill Tracks Mega-Menu Trigger */}
            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => setOpenDropdown('skills')}
            >
              <button
                type="button"
                onClick={() => setOpenDropdown((prev) => (prev === 'skills' ? null : 'skills'))}
                className={`h-full px-2 sm:px-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  openDropdown === 'skills' || selectedTrack
                    ? 'border-[#008BDC] text-[#008BDC] font-semibold'
                    : 'border-transparent text-slate-800 hover:text-[#008BDC]'
                }`}
              >
                Certification Courses
                {openDropdown === 'skills' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {openDropdown === 'skills' && (
                <div className="hidden md:grid fixed top-[7.5rem] inset-x-0 justify-center px-4 z-40 pointer-events-none">
                  <div className="w-full max-w-[920px] bg-white rounded-b-xl border border-t-0 border-slate-200 shadow-2xl grid grid-cols-12 overflow-hidden pointer-events-auto">
                    <div className="col-span-4 py-2 border-r border-slate-100 bg-white">
                      {TRACK_GROUPS.map((grp) => {
                        const isActive = activeGroup === grp;
                        return (
                          <button
                            key={grp}
                            type="button"
                            onMouseEnter={() => setActiveGroup(grp)}
                            onClick={() => setActiveGroup(grp)}
                            className={`w-full flex items-center justify-between px-5 py-2.5 text-sm font-medium border-l-4 transition-colors cursor-pointer text-left ${
                              isActive
                                ? 'border-[#008BDC] bg-[#EAF7FF] text-[#008BDC] font-semibold'
                                : 'border-transparent text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>{grp}</span>
                            {isActive && <ChevronRight className="w-4 h-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="col-span-8 p-5 grid grid-cols-2 gap-x-6 gap-y-1 content-start max-h-[380px] overflow-y-auto">
                      {groupTracks.map((trk) => (
                        <button
                          key={`dd-${trk.id}`}
                          type="button"
                          onClick={() => openTrackPage(trk)}
                          className={`flex items-center justify-between gap-2 py-2 px-2 rounded-md text-left text-sm transition-colors cursor-pointer ${
                            selectedTrack?.id === trk.id
                              ? 'bg-[#EAF3FF] text-[#008BDC] font-semibold'
                              : 'text-slate-700 hover:bg-[#EAF3FF] hover:text-[#008BDC]'
                          }`}
                        >
                          <span className="truncate">{trk.title}</span>
                          {trk.isNew && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-[#FF8A00] text-white shrink-0 leading-none">
                              New
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Placement Tracks Vertical Dropdown Trigger */}
            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => setOpenDropdown('placement')}
            >
              <button
                type="button"
                onClick={() => setOpenDropdown((prev) => (prev === 'placement' ? null : 'placement'))}
                className={`h-full px-2 sm:px-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  openDropdown === 'placement'
                    ? 'border-[#008BDC] text-[#008BDC] font-semibold'
                    : 'border-transparent text-slate-800 hover:text-[#008BDC]'
                }`}
              >
                Placement Assistance Courses
                {openDropdown === 'placement' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {openDropdown === 'placement' && (
                <div className="hidden md:block absolute top-14 left-0 w-[330px] bg-white rounded-b-xl border border-t-0 border-slate-200 shadow-2xl divide-y divide-slate-100 overflow-hidden z-40">
                  {placementTracks.map((trk) => (
                    <button
                      key={`pl-${trk.id}`}
                      type="button"
                      onClick={() => openTrackPage(trk)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-slate-800 hover:bg-[#EAF3FF] hover:text-[#008BDC] transition-colors cursor-pointer"
                    >
                      <span className="text-[#008BDC] shrink-0">
                        {getTrackIcon(trk.categoryId, 'w-4 h-4')}
                      </span>
                      <span className="truncate font-medium">{trk.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('universal-ai')}
              className="hidden sm:inline-flex h-full px-3 items-center text-[13.5px] font-medium text-slate-700 hover:text-[#008BDC] whitespace-nowrap shrink-0 cursor-pointer"
            >
              MIT Universal AI
            </button>
          </div>

          <div className="relative w-40 sm:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => {
                setFilterText(e.target.value);
                if (selectedTrack) setSelectedTrack(null);
              }}
              placeholder="Filter tracks, skills..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-full focus:outline-none focus:bg-white focus:border-[#008BDC]"
            />
          </div>
        </div>
      </div>

      {/* Dimmed Backdrop when sub-header dropdown is open */}
      {openDropdown && (
        <div
          className="fixed inset-x-0 top-[7.5rem] bottom-0 bg-slate-900/35 z-20 hidden md:block"
          onClick={() => setOpenDropdown(null)}
          aria-hidden="true"
        />
      )}

      {selectedTrack ? (
        <SkillTrackDetailView
          track={selectedTrack}
          liveJobCount={countOpenings(selectedTrack.categoryId).jobs}
          liveInternshipCount={countOpenings(selectedTrack.categoryId).internships}
          onBack={closeTrackPage}
          onSelectTrack={openTrackPage}
          onNavigate={onNavigate}
          onQuickSearch={onQuickSearch}
        />
      ) : (
        <>
          {/* Hero Section */}
          <section className="bg-gradient-to-b from-[#EFF8FF] via-[#F6FBFF] to-white pt-14 pb-12 sm:pt-16 sm:pb-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                <h1 className="font-display text-[clamp(2rem,4.2vw,3.15rem)] font-extrabold tracking-tight text-[#111827] leading-[1.15]">
                  Give the{' '}
                  <span className="relative inline-block">
                    Best Start
                    <svg
                      className="w-full h-3.5 absolute -bottom-1.5 left-0 text-[#0099F7]"
                      viewBox="0 0 220 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 10.5C58 2.5 148 1.5 217 9.5"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>{' '}
                  to your Career
                </h1>
                <p className="text-lg sm:text-xl font-semibold text-[#1F2937] mt-7">
                  Choose your learning goal...
                </p>
              </div>

              {/* Two Vibrant Side-by-Side Goal Cards */}
              <div className="grid lg:grid-cols-2 gap-6 sm:gap-8">
                <div className="rounded-2xl border border-[#DCEBFE] bg-gradient-to-br from-white via-[#F0F7FF] to-[#D6E8FF] shadow-[0_8px_30px_rgba(0,139,220,0.08)] overflow-hidden grid sm:grid-cols-12 items-stretch min-h-[290px]">
                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold text-[#111827]">
                        Build skills
                      </h2>
                      <p className="text-sm text-slate-600 mt-1 mb-5">
                        Open a full tailored course roadmap matched to live jobs &amp; internships
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Programming', grp: 'Programming' as TrackGroup },
                          { label: 'Data & Analytics', grp: 'Data & Analytics' as TrackGroup },
                          { label: 'Cloud & DevOps', grp: 'Cloud & DevOps' as TrackGroup },
                          { label: 'UI/UX Design', grp: 'Design' as TrackGroup },
                        ].map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => {
                              setActiveGroup(chip.grp);
                              scrollToSection('all-tracks');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#008BDC] bg-white border border-[#93C5FD] rounded-md hover:bg-[#008BDC] hover:text-white transition-colors cursor-pointer"
                          >
                            {chip.label}
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                      <p className="text-xs font-medium text-slate-600 mt-4 tabular-nums">
                        {CAREER_TRACKS.length} full course-tailored roadmaps
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToSection('all-tracks')}
                      className="mt-6 w-fit px-5 py-2.5 text-sm font-bold text-white bg-[#008BDC] rounded-md hover:bg-[#0073B8] transition-colors cursor-pointer"
                    >
                      Choose a track
                    </button>
                  </div>
                  <div className="sm:col-span-5 h-52 sm:h-auto relative">
                    <ImageWithFallback
                      src="/src/assets/images/student_workspace_1797754247722.jpg"
                      alt="Student studying technical skills on a laptop"
                      className="w-full h-full object-cover"
                      fallbackTitle="Certification Courses"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-[#FDE68A] bg-gradient-to-br from-white via-[#FFFBF0] to-[#FDEBB0] shadow-[0_8px_30px_rgba(217,144,24,0.10)] overflow-hidden grid sm:grid-cols-12 items-stretch min-h-[290px]">
                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold text-[#111827]">
                        Get hired
                      </h2>
                      <p className="text-sm text-slate-600 mt-1 mb-5">
                        Jump straight into placement-focused openings by career domain
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Full-Stack Dev', cat: 'cat_software' },
                          { label: 'Data & SQL', cat: 'cat_data' },
                          { label: 'Digital Marketing', cat: 'cat_marketing' },
                          { label: 'UI/UX Design', cat: 'cat_design' },
                          { label: 'Cybersecurity', cat: 'cat_security' },
                          { label: 'QA Testing', cat: 'cat_qa' },
                        ].map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => onQuickSearch('jobs', '', '', chip.cat, '')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#B4690E] bg-white border border-[#E5B85B] rounded-md hover:bg-[#D99018] hover:text-white transition-colors cursor-pointer"
                          >
                            {chip.label}
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToSection('placement-tracks')}
                      className="mt-6 w-fit px-5 py-2.5 text-sm font-bold text-white bg-[#D99018] rounded-md hover:bg-[#BD7A10] transition-colors cursor-pointer"
                    >
                      Explore hiring tracks
                    </button>
                  </div>
                  <div className="sm:col-span-5 h-52 sm:h-auto relative">
                    <ImageWithFallback
                      src="/src/assets/images/employer_interview_1797754248215.jpg"
                      alt="Candidate interviewing with a hiring manager"
                      className="w-full h-full object-cover"
                      fallbackTitle="Placement Assistance Courses"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* All Skill Tracks Grid */}
          <section id="all-tracks" className="bg-[#EDF5FF] py-14 border-t border-[#DCEBFE] scroll-mt-28">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827]">
                    Certification Courses
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Click any track to explore its tailored curriculum, AI tools, capstone project, and FAQs.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 pb-1 cc-no-scrollbar">
                  {TRACK_GROUPS.slice(0, 5).map((grp) => (
                    <button
                      key={`tab-${grp}`}
                      type="button"
                      onClick={() => setActiveGroup(grp)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        activeGroup === grp
                          ? 'bg-[#008BDC] border-[#008BDC] text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:border-[#008BDC] hover:text-[#008BDC]'
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleGridTracks
                  .filter(
                    (t) =>
                      activeGroup === 'Most Popular' ||
                      filterText.trim() ||
                      t.group === activeGroup
                  )
                  .map((trk) => {
                    const counts = countOpenings(trk.categoryId);
                    return (
                      <div
                        key={trk.id}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div>
                          <div
                            className={`h-20 px-5 bg-gradient-to-r ${trk.accentBg} flex items-center justify-between text-white`}
                          >
                            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                              {getTrackIcon(trk.categoryId, 'w-5 h-5')}
                            </div>
                            <span className="text-xs font-semibold tabular-nums">
                              {trk.durationWeeks} weeks · {trk.syllabus.length} modules
                            </span>
                          </div>
                          <div className="p-5">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-display text-base font-bold text-[#111827]">
                                {trk.title}
                              </h3>
                              {trk.isNew && (
                                <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-[#FF8A00] text-white leading-none shrink-0">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">{trk.summary}</p>
                            <p className="text-xs text-slate-500 mt-3 tabular-nums">
                              {counts.jobs} jobs · {counts.internships} internships live
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openTrackPage(trk)}
                            className="flex-1 px-3 py-2 text-xs font-bold text-white bg-[#008BDC] rounded-md hover:bg-[#0073B8] transition-colors cursor-pointer"
                          >
                            Explore Course
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickSearch('jobs', '', '', trk.categoryId, '')}
                            className="px-3 py-2 text-xs font-semibold text-[#008BDC] border border-[#BFDBFE] bg-[#F0F7FF] rounded-md hover:bg-[#DCEBFE] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Live Jobs
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>

          {/* Placement Tracks Highlight List */}
          <section id="placement-tracks" className="bg-white py-14 scroll-mt-28">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="mb-8">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827]">
                  Placement Assistance Courses
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Target high-demand fresher domains and jump directly to full course details or live vacancies.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {placementTracks.map((trk) => {
                  const counts = countOpenings(trk.categoryId);
                  return (
                    <div
                      key={`pathway-${trk.id}`}
                      className="p-5 rounded-xl border border-slate-200 bg-[#FFFDF8] flex items-start gap-4 hover:border-[#E5B85B] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#FEF3C7] text-[#B4690E] flex items-center justify-center shrink-0">
                        {getTrackIcon(trk.categoryId, 'w-5 h-5')}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-sm font-bold text-[#111827]">
                          {trk.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 tabular-nums">
                          {counts.jobs} jobs · {counts.internships} internships
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => openTrackPage(trk)}
                            className="text-[#008BDC] hover:underline cursor-pointer"
                          >
                            Course details ›
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickSearch('jobs', '', '', trk.categoryId, '')}
                            className="text-[#B4690E] hover:underline cursor-pointer"
                          >
                            Browse jobs ›
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
