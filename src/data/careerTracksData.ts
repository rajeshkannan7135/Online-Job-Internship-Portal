export type TrackGroup =
  | 'Most Popular'
  | 'Programming'
  | 'Data & Analytics'
  | 'Design'
  | 'Cloud & DevOps'
  | 'Security & QA'
  | 'Digital Growth';

export type FaqTabKey =
  | 'Track Specific'
  | 'Prerequisites'
  | 'Schedule & Format'
  | 'Career Support'
  | 'Certificate'
  | 'AI Tools';

export const FAQ_TABS: FaqTabKey[] = [
  'Track Specific',
  'Prerequisites',
  'Schedule & Format',
  'Career Support',
  'Certificate',
  'AI Tools',
];

export interface TrackSyllabusModule {
  title: string;
  topics: string[];
}

export interface TrackAiTool {
  name: string;
  badge: string;
  desc: string;
}

export interface TrackInstructor {
  name: string;
  role: string;
  bio: string;
  image: string;
}

export interface TrackOutcome {
  title: string;
  summary: string;
  tag: string;
}

export interface CareerTrackItem {
  id: string;
  title: string;
  titleAccent: string;
  shortSubtitle: string;
  group: TrackGroup;
  categoryId: string;
  searchKeyword: string;
  isPlacementTrack: boolean;
  isNew?: boolean;
  summary: string;
  durationWeeks: number;
  level: string;
  languages: string;
  lastUpdated: string;
  accentBg: string;
  heroGradient: string;
  heroImage: string;
  heroBullets: string[];
  skills: string[];
  highlights: {
    lessons: string;
    assignments: number;
    projects: number;
    aiTools: number;
  };
  whyLearn: {
    title: string;
    desc: string;
  }[];
  aiTools: TrackAiTool[];
  syllabus: TrackSyllabusModule[];
  capstone: {
    title: string;
    description: string;
    deliverables: string[];
  };
  instructors: TrackInstructor[];
  outcomes: TrackOutcome[];
  overview: {
    intro: string;
    outline: string;
  };
  faqs: Record<FaqTabKey, { q: string; a: string }[]>;
}

const PORTRAIT_APPLIED_AI = '/src/assets/images/faculty_applied_ai_1797788647070.jpg';
const PORTRAIT_DATA = '/src/assets/images/faculty_data_analytics_1797788647921.jpg';
const PORTRAIT_SYSTEMS = '/src/assets/images/faculty_software_sys_1797788646996.jpg';
const PORTRAIT_RESPONSIBLE = '/src/assets/images/faculty_responsible_ai_1797788648400.jpg';
const PORTRAIT_DESIGN = '/src/assets/images/faculty_product_design_1797788647603.jpg';
const PORTRAIT_CLOUD = '/src/assets/images/faculty_cloud_mlops_1797788649637.jpg';

const IMG_HERO_CAMPUS = '/src/assets/images/hero_career_campus_1797754247064.jpg';
const IMG_STUDENT = '/src/assets/images/student_workspace_1797754247722.jpg';
const IMG_COLLAB = '/src/assets/images/about_team_collab_1797754247193.jpg';
const IMG_INTERVIEW = '/src/assets/images/employer_interview_1797754248215.jpg';

function buildTrackFaqs(trackTitle: string, toolsList: string, prereq: string, capstoneTitle: string): Record<FaqTabKey, { q: string; a: string }[]> {
  return {
    'Track Specific': [
      {
        q: `What will I learn in ${trackTitle}?`,
        a: `You will follow a structured, project-led roadmap covering core fundamentals, hands-on workflows, AI-assisted productivity using ${toolsList}, and a complete capstone project (${capstoneTitle}).`,
      },
      {
        q: `Who is this ${trackTitle} track designed for?`,
        a: 'Final-year BCA, B.Sc, MCA, B.Tech students, and career switchers preparing for fresher jobs and paid internships listed on CareerConnect.',
      },
      {
        q: 'How does this track connect to live vacancies?',
        a: 'Every track maps directly to a live CareerConnect category so you can browse matching jobs and internships with one click and attach your tailored PDF resume folder.',
      },
    ],
    Prerequisites: [
      {
        q: 'Do I need prior industry experience?',
        a: prereq,
      },
      {
        q: 'What software or device do I need?',
        a: 'Any standard laptop with a modern browser and a free local workspace setup is sufficient. Every module lists exact setup steps cleanly.',
      },
    ],
    'Schedule & Format': [
      {
        q: 'Is the roadmap self-paced?',
        a: 'Yes. Modules are broken into weekly checklists with clear topic lists and guided exercises so you can study alongside college exams or internships.',
      },
      {
        q: 'Can I save or revisit the syllabus later?',
        a: 'You can return to any module accordion, capstone checklist, and linked live openings whenever you sign in to CareerConnect.',
      },
    ],
    'Career Support': [
      {
        q: 'How do Resume Folders help with applications?',
        a: 'You can organize role-specific PDF resumes inside dedicated folders (for example, one folder for this track) and pick the right version when applying directly to vacancies.',
      },
      {
        q: 'Where can I track my submitted applications?',
        a: 'All applications submitted through CareerConnect appear inside My Applications with live stage updates from Submitted through Shortlisted and Interview.',
      },
    ],
    Certificate: [
      {
        q: 'Are the certificates shown on this page real issued credentials?',
        a: 'The certificates displayed in the preview band are sample template layouts demonstrating how module and capstone records are formatted for portfolios.',
      },
      {
        q: 'How should I showcase my capstone project to recruiters?',
        a: 'Link your deployed project or repository summary on your tailored PDF resume stored in your CareerConnect Resume Folder and reference it in your cover note.',
      },
    ],
    'AI Tools': [
      {
        q: `Which AI workflows are covered in ${trackTitle}?`,
        a: `This track highlights practical ways to use ${toolsList} to brainstorm, accelerate boilerplate work, debug faster, and validate outputs responsibly.`,
      },
      {
        q: 'Should I rely purely on AI-generated outputs?',
        a: 'No. Every module emphasizes reviewing, testing, and understanding generated code, queries, or copy before committing them to a portfolio project.',
      },
    ],
  };
}

export const TRACK_GROUPS: TrackGroup[] = [
  'Most Popular',
  'Programming',
  'Data & Analytics',
  'Design',
  'Cloud & DevOps',
  'Security & QA',
  'Digital Growth',
];

export const CAREER_TRACKS: CareerTrackItem[] = [
  {
    id: 'trk_fullstack',
    title: 'Full-Stack Web Development',
    titleAccent: 'with AI',
    shortSubtitle: 'Build responsive apps with HTML, CSS, React, Django & SQL',
    group: 'Programming',
    categoryId: 'cat_software',
    searchKeyword: 'React',
    isPlacementTrack: true,
    summary: 'Master responsive frontends, REST APIs, relational databases, and deployment workflows.',
    durationWeeks: 8,
    level: 'Beginner to Intermediate',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Sept 2026',
    accentBg: 'from-[#2563EB] to-[#1D4ED8]',
    heroGradient: 'from-[#0B8E82] via-[#13799B] to-[#1B5EA7]',
    heroImage: IMG_STUDENT,
    heroBullets: [
      'Build modern, production-ready web apps from scratch with AI accelerating every step',
      'Directly mapped to verified fresher full-stack jobs & paid web internships',
    ],
    skills: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Django', 'SQL'],
    highlights: { lessons: '120+ guided topics', assignments: 5, projects: 1, aiTools: 5 },
    whyLearn: [
      {
        title: 'Eat-Sleep-Code-Repeat',
        desc: 'Ship interactive pages every week with clean component architecture and reliable backend logic.',
      },
      {
        title: 'Build complete portfolio apps',
        desc: 'Move beyond static landing pages by connecting authentication, forms, REST APIs, and SQL databases.',
      },
      {
        title: 'High fresher demand',
        desc: 'Full-stack engineers remain a core hiring priority across product startups and IT service teams.',
      },
    ],
    aiTools: [
      { name: 'Prompt Workflows', badge: 'PW', desc: 'Break complex UI specs into structured component trees, API contracts, and test checklists.' },
      { name: 'AI Code Review', badge: 'CR', desc: 'Catch edge cases, accessibility gaps, and inefficient SQL queries before opening a pull request.' },
      { name: 'IDE Autocomplete', badge: 'IA', desc: 'Speed up repetitive JSX, TypeScript interfaces, and Django serializer boilerplate safely.' },
      { name: 'UI Layout Assist', badge: 'UL', desc: 'Generate responsive grid variations and refine spacing consistency across mobile and desktop.' },
      { name: 'Debug Copilot', badge: 'DC', desc: 'Trace runtime stack traces, CORS mismatches, and state bugs using structured root-cause prompts.' },
    ],
    syllabus: [
      {
        title: 'Introduction to AI-Powered Web Development',
        topics: [
          'How the Web Works: HTTP, DNS & Client-Server Lifecycle',
          'Setting Up Your Local Editor, Git & Browser DevTools',
          'Structuring Project Requirements & Wireframe Checklists',
          'AI-Assisted Coding Habits & Verification Principles',
        ],
      },
      {
        title: 'Semantic HTML & Accessible Forms',
        topics: [
          'Document Landmarks, Headings & Clean Markup',
          'Form Controls, Input Validation & ARIA Labels',
          'Tables, Media Embeds & SEO Meta Tags',
        ],
      },
      {
        title: 'Cascading Style Sheets & Responsive Design',
        topics: [
          'Box Model, Flexbox & CSS Grid Systems',
          'Fluid Typography, Color Contrast & Design Tokens',
          'Mobile-First Breakpoints & Reusable Utility Patterns',
          'Smooth Hover Transitions & Focus States',
        ],
      },
      {
        title: 'Modern JavaScript & TypeScript Essentials',
        topics: [
          'ES6+ Syntax, Closures, Promises & Async/Await',
          'Working with Fetch API, JSON & Error Handling',
          'Strict Types, Interfaces & Safe Data Modeling',
        ],
      },
      {
        title: 'React Component Architecture',
        topics: [
          'Reusable Components, Props & Composition',
          'State Hooks, Derived State & Controlled Forms',
          'Conditional Rendering, Modals & Search Filters',
          'Optimizing List Keys & Avoiding Unnecessary Re-renders',
        ],
      },
      {
        title: 'Backend APIs with Django & Relational SQL',
        topics: [
          'REST Endpoint Design & HTTP Status Codes',
          'Schema Normalization, Primary & Foreign Keys',
          'Authentication, Role Checks & Secure File Uploads',
        ],
      },
      {
        title: 'Deployment, Performance & Launch Checklist',
        topics: [
          'Environment Variables & Secrets Hygiene',
          'Production Build Checks & Error States',
          'Writing a Clear README & Demo Walkthrough',
        ],
      },
    ],
    capstone: {
      title: 'Student Accommodation & Portal Web App',
      description:
        'Apply HTML, CSS, React, REST APIs, and relational SQL to design and build a responsive multi-role portal with search filters, saved listings, authentication, and clean detail pages.',
      deliverables: [
        'Responsive frontend with mobile drawer & filter sidebar',
        'Relational schema covering users, listings, and bookings',
        'Authenticated CRUD workflow with input validation',
        'Portfolio case study ready for your Resume Folder',
      ],
    },
    instructors: [
      {
        name: 'Systems Curriculum Lead',
        role: 'Backend & Full-Stack Architecture',
        bio: 'Focuses on clean REST API modeling, relational SQL databases, and maintainable deployment pipelines for production web apps.',
        image: PORTRAIT_SYSTEMS,
      },
      {
        name: 'Frontend Experience Lead',
        role: 'UI Engineering & Instructional Design',
        bio: 'Guides learners through responsive layout craft, component reusability, accessibility, and clear portfolio documentation.',
        image: PORTRAIT_DESIGN,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Responsive Frontend Ready', summary: 'Build multi-page interfaces that adapt cleanly across phones, tablets, and wide desktop screens.' },
      { tag: 'Milestone 2', title: 'Connected Full-Stack API', summary: 'Wire forms, filters, authentication, and database persistence end-to-end without mock shortcuts.' },
      { tag: 'Milestone 3', title: 'Interview-Ready Portfolio', summary: 'Present your capstone architecture clearly and match it directly to live software roles.' },
    ],
    overview: {
      intro:
        'Full-stack web development bridges polished user interfaces with reliable backend systems and relational databases. This CareerConnect roadmap organizes the exact skills hiring managers check on fresher developer resumes.',
      outline:
        'Starting from semantic HTML and responsive CSS, learners progress through modern TypeScript, React state management, REST API design, SQL normalization, authentication security, and AI-assisted debugging workflows. Completing the capstone gives you a tangible full-stack project to link inside your dedicated Resume Folder.',
    },
    faqs: buildTrackFaqs(
      'Full-Stack Web Development',
      'prompt workflows, IDE autocomplete, AI code review, and debug assistants',
      'No prior professional experience is required. Basic familiarity with using a browser and text editor is enough to begin.',
      'Student Accommodation & Portal Web App'
    ),
  },
  {
    id: 'trk_python',
    title: 'Python & Django Backend',
    titleAccent: 'with AI',
    shortSubtitle: 'Build secure APIs, ORM models & dashboards with Python',
    group: 'Programming',
    categoryId: 'cat_software',
    searchKeyword: 'Python',
    isPlacementTrack: false,
    isNew: true,
    summary: 'Build secure web applications, ORM models, REST endpoints, and admin dashboards with Python.',
    durationWeeks: 6,
    level: 'Beginner Friendly',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Oct 2026',
    accentBg: 'from-[#0284C7] to-[#0369A1]',
    heroGradient: 'from-[#0369A1] via-[#075985] to-[#0F2C59]',
    heroImage: IMG_HERO_CAMPUS,
    heroBullets: [
      'Master clean Python fundamentals, Django MTV architecture, and MySQL integration',
      'Ideal preparation for BCA / MCA final-year projects and backend fresher interviews',
    ],
    skills: ['Python', 'Django', 'MySQL', 'REST APIs', 'Git'],
    highlights: { lessons: '95+ guided topics', assignments: 4, projects: 1, aiTools: 4 },
    whyLearn: [
      { title: 'Clean, readable backend logic', desc: 'Python lets you focus on problem solving, data modeling, and clean architecture instead of verbose syntax.' },
      { title: 'Batteries-included Django stack', desc: 'Ship authentication, admin panels, migrations, and form validation rapidly with proven conventions.' },
      { title: 'Versatile career paths', desc: 'Python opens doors across backend web development, data engineering, automation, and applied AI roles.' },
    ],
    aiTools: [
      { name: 'ORM Query Helper', badge: 'OQ', desc: 'Translate plain-English reporting needs into optimized Django ORM select_related queries.' },
      { name: 'Test Case Generator', badge: 'TG', desc: 'Draft unit and boundary tests for views, forms, and role-based permission decorators.' },
      { name: 'Error Traceback Guide', badge: 'ET', desc: 'Decode migration conflicts, circular imports, and CSRF token issues quickly.' },
      { name: 'Docstring Assistant', badge: 'DA', desc: 'Document API contracts, request payloads, and validation rules cleanly for reviewers.' },
    ],
    syllabus: [
      {
        title: 'Core Python & Clean Coding',
        topics: ['Data Types, Lists, Dicts & Comprehensions', 'Functions, Decorators & Error Handling', 'Virtual Environments & pip Dependency Hygiene'],
      },
      {
        title: 'Object-Oriented Python',
        topics: ['Classes, Inheritance & Dunder Methods', 'Modules, Packages & Project Layout', 'Working with Files, CSV & JSON'],
      },
      {
        title: 'Django Framework Fundamentals',
        topics: ['URLs, Views, Templates & Static Assets', 'Request Lifecycle & Middleware Basics', 'Reusable Base Templates & Flash Messages'],
      },
      {
        title: 'MySQL Models & Migrations',
        topics: ['Defining ForeignKey & ManyToMany Fields', 'Running Migrations & Querying Safely', 'Preventing N+1 Queries & SQL Injection'],
      },
      {
        title: 'Authentication & File Uploads',
        topics: ['User Registration, Login & Password Hashing', 'Role-Based Access Control (Student / Employer / Admin)', 'Safe PDF Resume Upload Validation'],
      },
      {
        title: 'REST APIs & Deployment Basics',
        topics: ['JSON Serialization & Status Codes', 'Environment Config & DEBUG=False Checklist', 'Writing Viva & Project Documentation'],
      },
    ],
    capstone: {
      title: 'Role-Based Career & Resume Portal Backend',
      description: 'Design a Django + MySQL backend supporting student profiles, PDF resume storage, employer job postings, application statuses, and admin moderation logs.',
      deliverables: [
        'Normalized MySQL schema with Django migrations',
        'Protected endpoints for 3 distinct user roles',
        'Validated PDF upload & download handler',
        'Clean API & viva architecture notes',
      ],
    },
    instructors: [
      {
        name: 'Applied Python Lead',
        role: 'Backend Engineering & Databases',
        bio: 'Specializes in secure Django architecture, relational query optimization, and practical academic project mentorship.',
        image: PORTRAIT_APPLIED_AI,
      },
      {
        name: 'Systems Curriculum Lead',
        role: 'APIs & Deployment Workflows',
        bio: 'Helps learners move cleanly from local scripts to structured, tested, production-ready web services.',
        image: PORTRAIT_SYSTEMS,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Confident Python Scripting', summary: 'Write clean modular scripts, parse JSON/CSV files, and structure packages properly.' },
      { tag: 'Milestone 2', title: 'Secure Django + MySQL App', summary: 'Implement auth, ORM queries, forms, and safe file handling with proper access checks.' },
      { tag: 'Milestone 3', title: 'Project Viva & Job Ready', summary: 'Explain your database schema and API lifecycle confidently in college vivas and interviews.' },
    ],
    overview: {
      intro: 'Python and Django remain one of the fastest, most reliable stacks for building data-driven web applications and college capstone portals.',
      outline: 'This roadmap covers core Python fluency, OOP structure, Django MTV patterns, MySQL schema modeling, role-based access control, PDF upload security, and AI-assisted testing and debugging workflows.',
    },
    faqs: buildTrackFaqs(
      'Python & Django Backend',
      'ORM query helpers, automated test generators, and traceback debugging guides',
      'No prior Django experience needed. Basic familiarity with variables and loops in any language is helpful.',
      'Role-Based Career & Resume Portal Backend'
    ),
  },
  {
    id: 'trk_data',
    title: 'Data Science & SQL Analytics',
    titleAccent: 'with AI',
    shortSubtitle: 'Turn raw datasets into business insights & dashboards',
    group: 'Data & Analytics',
    categoryId: 'cat_data',
    searchKeyword: 'SQL',
    isPlacementTrack: true,
    isNew: true,
    summary: 'Turn raw datasets into actionable business insights using SQL, Python, and dashboarding tools.',
    durationWeeks: 8,
    level: 'Beginner to Intermediate',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Nov 2026',
    accentBg: 'from-[#0D9488] to-[#0F766E]',
    heroGradient: 'from-[#0F766E] via-[#0E7490] to-[#1E3A8A]',
    heroImage: IMG_COLLAB,
    heroBullets: [
      'Master SQL joins, window functions, Pandas data cleaning & visual KPI storytelling',
      'Designed for analyst, BI intern, and fresher data science roles',
    ],
    skills: ['SQL', 'Python', 'Pandas', 'Excel', 'Power BI'],
    highlights: { lessons: '110+ guided topics', assignments: 5, projects: 1, aiTools: 5 },
    whyLearn: [
      { title: 'Every team runs on data', desc: 'Product, marketing, finance, and operations rely on analysts who can query clean numbers quickly.' },
      { title: 'SQL + Python powerhouse', desc: 'Combining database querying with exploratory notebooks handles real-world messy CSVs effortlessly.' },
      { title: 'Clear executive storytelling', desc: 'Dashboards and concise takeaways separate strong analyst candidates from raw table dumps.' },
    ],
    aiTools: [
      { name: 'SQL Query Explainer', badge: 'SQ', desc: 'Inspect complex multi-table joins, CTEs, and window functions step by step.' },
      { name: 'Data Cleaning Prompts', badge: 'DC', desc: 'Spot duplicate keys, null spikes, and formatting drift before running aggregations.' },
      { name: 'Chart Advisor', badge: 'CA', desc: 'Choose clear, readable chart types matched to trend, comparison, or distribution stories.' },
      { name: 'Hypothesis Brainstorm', badge: 'HB', desc: 'Outline structured business questions to investigate during exploratory data analysis.' },
      { name: 'Notebook Reviewer', badge: 'NR', desc: 'Audit calculations and summarize methodology clearly for stakeholder slides.' },
    ],
    syllabus: [
      { title: 'Analytics Thinking & KPIs', topics: ['Defining Metrics, Funnels & Cohorts', 'Formulating Business Questions', 'Spotting Data Quality Pitfalls'] },
      { title: 'SQL Core Querying', topics: ['SELECT, WHERE, GROUP BY & HAVING', 'INNER, LEFT & Self Joins', 'Subqueries & Case Expressions'] },
      { title: 'Advanced SQL & Window Functions', topics: ['CTEs for Readable Queries', 'ROW_NUMBER, RANK & Moving Averages', 'Retention & Month-over-Month Growth'] },
      { title: 'Python & Pandas Wrangling', topics: ['DataFrames, Indexing & Merging', 'Handling Missing Values & Outliers', 'Reproducible EDA Notebooks'] },
      { title: 'Visualization & Dashboards', topics: ['Designing Clean Executive Layouts', 'Filters, Drill-Downs & Color Hierarchy', 'Writing Actionable Narrative Captions'] },
      { title: 'Intro to Forecasting & ML Basics', topics: ['Train/Test Split Discipline', 'Regression & Classification Overview', 'Evaluating Metrics Responsibly'] },
    ],
    capstone: {
      title: 'Hiring Funnel & Placement Analytics Dashboard',
      description: 'Analyze realistic job-portal application datasets using SQL and Python to measure conversion rates, skill demand by city, stipend benchmarks, and shortlist speed.',
      deliverables: [
        'SQL query workbook with CTEs & window functions',
        'Cleaned Pandas exploratory analysis notebook',
        'Interactive KPI dashboard summary deck',
        '3 concrete hiring recommendations backed by data',
      ],
    },
    instructors: [
      {
        name: 'Data & Analytics Lead',
        role: 'SQL, Forecasting & BI Strategy',
        bio: 'Focuses on rigorous metric design, readable SQL queries, and decision-ready executive dashboards.',
        image: PORTRAIT_DATA,
      },
      {
        name: 'Responsible AI Lead',
        role: 'Data Quality & Ethics',
        bio: 'Teaches bias checks, privacy hygiene, and transparent evaluation when presenting analytical models.',
        image: PORTRAIT_RESPONSIBLE,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Confident SQL Analyst', summary: 'Answer multi-table business questions smoothly using joins, CTEs, and window functions.' },
      { tag: 'Milestone 2', title: 'Clean Python EDA', summary: 'Transform messy real-world datasets into structured, reproducible insights.' },
      { tag: 'Milestone 3', title: 'Portfolio Dashboard', summary: 'Present visual KPI stories clearly during analyst and data science interviews.' },
    ],
    overview: {
      intro: 'Data analytics turns raw operational logs into clear decisions. This track combines practical SQL mastery, Python data wrangling, and executive dashboard storytelling.',
      outline: 'Learners progress from business KPI framing through joins, window functions, Pandas cleaning, visualization craft, and introductory modeling—culminating in a hiring funnel analytics capstone tailored for interviews.',
    },
    faqs: buildTrackFaqs(
      'Data Science & SQL Analytics',
      'SQL explainers, cleaning assistants, chart advisors, and notebook reviewers',
      'No advanced math degree is needed. Basic spreadsheet comfort and curiosity about numbers are great starting points.',
      'Hiring Funnel & Placement Analytics Dashboard'
    ),
  },
  {
    id: 'trk_design',
    title: 'UI/UX Product Design',
    titleAccent: 'with AI',
    shortSubtitle: 'Craft intuitive interfaces, wireframes & Figma systems',
    group: 'Design',
    categoryId: 'cat_design',
    searchKeyword: 'Figma',
    isPlacementTrack: true,
    summary: 'Design intuitive web and mobile interfaces through user research, wireframes, and Figma prototypes.',
    durationWeeks: 6,
    level: 'Beginner Friendly',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Oct 2026',
    accentBg: 'from-[#7C3AED] to-[#6D28D9]',
    heroGradient: 'from-[#5B21B6] via-[#6D28D9] to-[#2563EB]',
    heroImage: IMG_COLLAB,
    heroBullets: [
      'Master Auto Layout, design tokens, wireframing, usability testing & interactive prototypes',
      'Build a structured case study portfolio tailored for product design internships',
    ],
    skills: ['Figma', 'Wireframing', 'Prototyping', 'Design Systems', 'UX Research'],
    highlights: { lessons: '85+ guided topics', assignments: 4, projects: 1, aiTools: 5 },
    whyLearn: [
      { title: 'High-impact product role', desc: 'Designers shape clarity, trust, and conversion across every screen users touch.' },
      { title: 'Reusable design systems', desc: 'Mastering tokens, grids, and Figma components helps you collaborate seamlessly with engineers.' },
      { title: 'Case-study driven hiring', desc: 'Strong design internships hire on clear problem solving, process, and prototype polish.' },
    ],
    aiTools: [
      { name: 'UX Copy Polish', badge: 'UC', desc: 'Sharpen button labels, empty states, and helper text for clarity and friendly tone.' },
      { name: 'Research Synthesis', badge: 'RS', desc: 'Cluster interview notes into themes, pain points, and prioritized usability hypotheses.' },
      { name: 'Flow Brainstorming', badge: 'FB', desc: 'Explore edge-case user states like failed uploads, loading skeletons, and mobile errors.' },
      { name: 'Accessibility Audit', badge: 'AA', desc: 'Check color contrast ratios, tap target sizes, and reading hierarchy systematically.' },
      { name: 'Visual Moodboards', badge: 'VM', desc: 'Generate early layout directions and typography pairings before committing to hi-fi.' },
    ],
    syllabus: [
      { title: 'UX Foundations & User Flows', topics: ['Personas, Jobs-to-be-Done & Journey Maps', 'Information Architecture & Sitemaps', 'Low-Fidelity Sketching'] },
      { title: 'Figma Essentials & Auto Layout', topics: ['Frames, Constraints & Responsive Resizing', 'Auto Layout Nesting & Component Variants', 'Color, Type & Spacing Styles'] },
      { title: 'Visual Hierarchy & Accessibility', topics: ['Typography Scales & Grid Discipline', 'WCAG Contrast & Readable Layouts', 'Designing Clear Empty & Error States'] },
      { title: 'Interactive Prototyping', topics: ['Click-Through Flows & Micro-Interactions', 'Overlays, Drawers & Tab Patterns', 'Preparing Clean Dev Handoff Specs'] },
      { title: 'Usability Testing & Iteration', topics: ['Writing Unbiased Task Scripts', 'Synthesizing Observations', 'Documenting Before/After Improvements'] },
      { title: 'Portfolio Case Study Craft', topics: ['Framing Problem, Process & Outcomes', 'Storytelling with Visual Evidence', 'Preparing for Design Critiques'] },
    ],
    capstone: {
      title: 'Mobile-First Job Application Flow Redesign',
      description: 'Research, wireframe, and prototype a streamlined candidate flow for searching openings, sorting resumes into folders, and tracking interview status cleanly.',
      deliverables: [
        'Low-fi wireframes & annotated user journey',
        'Responsive Figma design system with tokens',
        'Interactive clickable prototype (mobile + desktop)',
        'Structured UX case study narrative',
      ],
    },
    instructors: [
      {
        name: 'Product Design Lead',
        role: 'Design Systems & UX Craft',
        bio: 'Mentors emerging designers on typography, component libraries, accessibility, and clear portfolio storytelling.',
        image: PORTRAIT_DESIGN,
      },
      {
        name: 'Applied AI Lead',
        role: 'Creative AI Workflows',
        bio: 'Explores responsible ways to use generative tools during research synthesis and early concept iteration.',
        image: PORTRAIT_APPLIED_AI,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Clean Figma Fluency', summary: 'Create responsive screens using Auto Layout, tokens, and maintainable component variants.' },
      { tag: 'Milestone 2', title: 'Tested Interactive Flow', summary: 'Validate prototypes with realistic tasks and document thoughtful design iterations.' },
      { tag: 'Milestone 3', title: 'Hiring-Ready Case Study', summary: 'Showcase end-to-end UX reasoning clearly for product and startup design roles.' },
    ],
    overview: {
      intro: 'UI/UX product design blends empathy for users with crisp visual systems and practical engineering handoff skills.',
      outline: 'Through structured sprints in Figma, learners build wireframes, reusable token systems, accessible components, clickable prototypes, and a portfolio case study ready for design internships.',
    },
    faqs: buildTrackFaqs(
      'UI/UX Product Design',
      'UX copy editors, research synthesis helpers, flow brainstorming, and accessibility audits',
      'No coding or prior graphic design background required. Figma runs free right in the browser.',
      'Mobile-First Job Application Flow Redesign'
    ),
  },
  {
    id: 'trk_marketing',
    title: 'Digital Marketing & SEO',
    titleAccent: 'with AI',
    shortSubtitle: 'Plan growth campaigns, SEO audits & content funnels',
    group: 'Digital Growth',
    categoryId: 'cat_marketing',
    searchKeyword: 'SEO',
    isPlacementTrack: true,
    summary: 'Plan growth campaigns, search optimization, analytics tracking, and content funnels.',
    durationWeeks: 6,
    level: 'Beginner Friendly',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Sept 2026',
    accentBg: 'from-[#E11D48] to-[#BE123C]',
    heroGradient: 'from-[#9F1239] via-[#BE123C] to-[#00337C]',
    heroImage: IMG_INTERVIEW,
    heroBullets: [
      'Master keyword strategy, on-page SEO, content calendars & campaign analytics',
      'Build a measurable growth plan tailored for marketing internships & associate roles',
    ],
    skills: ['SEO', 'Analytics', 'Content Strategy', 'Social Media', 'Copywriting'],
    highlights: { lessons: '80+ guided topics', assignments: 4, projects: 1, aiTools: 5 },
    whyLearn: [
      { title: 'Direct revenue impact', desc: 'Companies actively hire marketers who connect search traffic and content directly to signups.' },
      { title: 'AI-accelerated content ops', desc: 'Modern growth teams use structured prompts to research topics, draft outlines, and test angles faster.' },
      { title: 'Analytics-backed portfolio', desc: 'Showing clear funnels, KPIs, and audit findings helps freshers stand out immediately.' },
    ],
    aiTools: [
      { name: 'Keyword Clustering', badge: 'KC', desc: 'Group search intent terms into structured pillar pages and blog content calendars.' },
      { name: 'Copy Variations', badge: 'CV', desc: 'Draft and A/B test headlines, meta descriptions, and landing-page value propositions.' },
      { name: 'SEO Audit Checklist', badge: 'SA', desc: 'Spot missing headings, weak internal links, and thin page descriptions systematically.' },
      { name: 'Campaign Brief Builder', badge: 'CB', desc: 'Turn product features into structured audience segments, channels, and KPI targets.' },
      { name: 'Report Summarizer', badge: 'RS', desc: 'Translate campaign spreadsheets into clear executive takeaways and next experiments.' },
    ],
    syllabus: [
      { title: 'Growth Funnels & Positioning', topics: ['Awareness, Consideration & Conversion Stages', 'Defining Ideal Audience Personas', 'Messaging & Value Propositions'] },
      { title: 'On-Page & Technical SEO', topics: ['Search Intent & Keyword Research', 'Title Tags, Headings & Internal Linking', 'Core Web Vitals & Crawl Hygiene'] },
      { title: 'Content Strategy & Copywriting', topics: ['Editorial Calendars & Topic Pillars', 'Clear Landing Page Copy Formulas', 'Repurposing Long-Form Assets'] },
      { title: 'Social Media & Performance Campaigns', topics: ['Channel Selection & Creative Formats', 'Campaign Tracking with UTM Parameters', 'Reading CTR, CPA & Conversion Rates'] },
      { title: 'Analytics & Reporting Decks', topics: ['Setting Clean Conversion Goals', 'Building Monthly Growth Scorecards', 'Prioritizing Next Experiments'] },
    ],
    capstone: {
      title: '30-Day Launch & SEO Growth Playbook',
      description: 'Create an end-to-end organic and social acquisition plan for a student career platform, including keyword clusters, landing page copy, UTM tracking sheet, and KPI dashboard.',
      deliverables: [
        'Keyword & search-intent map (30+ terms)',
        'Complete SEO audit & landing page wireframe copy',
        '4-week multi-channel content calendar',
        'KPI scorecard & experiment roadmap',
      ],
    },
    instructors: [
      {
        name: 'Growth Strategy Lead',
        role: 'SEO & Digital Acquisition',
        bio: 'Focuses on structured search intent strategy, crisp landing-page copy, and measurable acquisition funnels.',
        image: PORTRAIT_DESIGN,
      },
      {
        name: 'Analytics Curriculum Lead',
        role: 'Campaign Metrics & Reporting',
        bio: 'Helps learners connect creative campaigns directly to clean conversion tracking and honest business KPIs.',
        image: PORTRAIT_DATA,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Complete SEO Toolkit', summary: 'Run keyword research, technical audits, and on-page optimization systematically.' },
      { tag: 'Milestone 2', title: 'Structured Content Engine', summary: 'Plan multi-channel calendars backed by clear audience insights and crisp copywriting.' },
      { tag: 'Milestone 3', title: 'Measurable Growth Portfolio', summary: 'Walk into marketing interviews with a realistic 30-day playbook and KPI scorecard.' },
    ],
    overview: {
      intro: 'Digital marketing combines creative messaging, search visibility, and disciplined analytics tracking to drive sustainable growth.',
      outline: 'This track guides learners through audience positioning, on-page and technical SEO, copywriting, campaign tracking, AI-assisted content clustering, and reporting—ending with a complete 30-day growth playbook.',
    },
    faqs: buildTrackFaqs(
      'Digital Marketing & SEO',
      'keyword clustering, copy variation generators, SEO audit checklists, and brief builders',
      'No technical or coding background is needed. Clear writing and curiosity about online audiences are ideal.',
      '30-Day Launch & SEO Growth Playbook'
    ),
  },
  {
    id: 'trk_cloud',
    title: 'Cloud & DevOps Foundations',
    titleAccent: 'with AI',
    shortSubtitle: 'Master Linux, Docker containers, CI/CD & cloud basics',
    group: 'Cloud & DevOps',
    categoryId: 'cat_cloud',
    searchKeyword: 'Cloud',
    isPlacementTrack: true,
    summary: 'Learn Linux essentials, Docker containers, CI/CD pipelines, and cloud infrastructure basics.',
    durationWeeks: 7,
    level: 'Intermediate Friendly',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Oct 2026',
    accentBg: 'from-[#4F46E5] to-[#3730A3]',
    heroGradient: 'from-[#312E81] via-[#3730A3] to-[#0284C7]',
    heroImage: IMG_HERO_CAMPUS,
    heroBullets: [
      'Build reliable deployment workflows using Linux CLI, Docker, GitHub Actions & monitoring',
      'Prepare directly for Cloud Support, SRE Intern & DevOps trainee openings',
    ],
    skills: ['Linux', 'Docker', 'AWS', 'CI/CD', 'Git'],
    highlights: { lessons: '95+ guided topics', assignments: 4, projects: 1, aiTools: 4 },
    whyLearn: [
      { title: 'Bridge code and production', desc: 'Teams prize engineers who can package, deploy, monitor, and roll back services safely.' },
      { title: 'Core cloud portability', desc: 'Linux, networking, and Docker fundamentals transfer directly across AWS, GCP, and Azure.' },
      { title: 'Automation mindset', desc: 'CI/CD pipelines replace fragile manual deployments with repeatable quality gates.' },
    ],
    aiTools: [
      { name: 'Dockerfile Optimizer', badge: 'DO', desc: 'Shrink container images with multi-stage builds and safe non-root defaults.' },
      { name: 'Log Triage Assistant', badge: 'LT', desc: 'Summarize noisy container and CI build logs into actionable root-cause hints.' },
      { name: 'YAML Validator', badge: 'YV', desc: 'Catch indentation, secret-passing, and trigger errors in CI workflow configs quickly.' },
      { name: 'Runbook Drafter', badge: 'RD', desc: 'Turn deployment checklists into clear rollback and incident response runbooks.' },
    ],
    syllabus: [
      { title: 'Linux CLI & Shell Basics', topics: ['Filesystem, Permissions & Process Management', 'SSH, Ports & Networking Checks', 'Simple Bash Automation Scripts'] },
      { title: 'Git Collaboration & Branching', topics: ['Clean Commit History & Pull Requests', 'Rebasing, Conflict Resolution & Tags', 'Protecting Main Branches'] },
      { title: 'Docker Containers & Compose', topics: ['Images, Layers & Multi-Stage Builds', 'Docker Compose for Web + DB Stacks', 'Volumes, Healthchecks & Env Config'] },
      { title: 'CI/CD Pipelines', topics: ['Automated Linting, Tests & Builds', 'Artifact Caching & Secrets Management', 'Staging vs Production Promotions'] },
      { title: 'Cloud Architecture Fundamentals', topics: ['Compute, Managed Databases & Object Storage', 'HTTPS, Reverse Proxies & Load Balancing', 'Observability, Logs & Basic Alerts'] },
    ],
    capstone: {
      title: 'Containerized CI/CD Web Service Pipeline',
      description: 'Dockerize a multi-container web + SQL application, configure an automated CI pipeline running lint and build checks, and write a clean deployment and rollback runbook.',
      deliverables: [
        'Optimized multi-stage Dockerfile & Compose setup',
        'Working CI workflow YAML for checks and builds',
        'Healthcheck & structured logging configuration',
        'Deployment & incident rollback runbook',
      ],
    },
    instructors: [
      {
        name: 'Cloud & MLOps Lead',
        role: 'Containers & Platform Reliability',
        bio: 'Focuses on reproducible container builds, pragmatic CI pipelines, and observable cloud operations.',
        image: PORTRAIT_CLOUD,
      },
      {
        name: 'Systems Curriculum Lead',
        role: 'Linux & Production Engineering',
        bio: 'Teaches practical debugging, network hygiene, and clean infrastructure documentation.',
        image: PORTRAIT_SYSTEMS,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Linux & Git Confidence', summary: 'Navigate terminals, inspect running services, and manage branches cleanly.' },
      { tag: 'Milestone 2', title: 'Containerized Stacks', summary: 'Package web apps and databases reproducibly with Docker and Compose.' },
      { tag: 'Milestone 3', title: 'Automated Release Pipeline', summary: 'Ship changes confidently through repeatable CI checks and clear rollback notes.' },
    ],
    overview: {
      intro: 'Cloud and DevOps foundations empower developers and operators to ship reliable, observable software consistently.',
      outline: 'Starting from Linux and networking essentials, learners containerize multi-tier applications, automate CI/CD pipelines, review logs with AI-assisted triage, and document production-grade runbooks.',
    },
    faqs: buildTrackFaqs(
      'Cloud & DevOps Foundations',
      'Dockerfile optimizers, log triage helpers, YAML validators, and runbook drafters',
      'Basic familiarity with running a simple web app locally and using Git commands is recommended.',
      'Containerized CI/CD Web Service Pipeline'
    ),
  },
  {
    id: 'trk_security',
    title: 'Cybersecurity Operations',
    titleAccent: 'with AI',
    shortSubtitle: 'Learn OWASP fundamentals, hardening & log analysis',
    group: 'Security & QA',
    categoryId: 'cat_security',
    searchKeyword: 'Security',
    isPlacementTrack: true,
    isNew: true,
    summary: 'Protect applications and networks with OWASP fundamentals, vulnerability testing, and log analysis.',
    durationWeeks: 6,
    level: 'Beginner to Intermediate',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Nov 2026',
    accentBg: 'from-[#0F172A] to-[#1E3A8A]',
    heroGradient: 'from-[#0B1736] via-[#132C5C] to-[#0E7490]',
    heroImage: IMG_HERO_CAMPUS,
    heroBullets: [
      'Master OWASP Top 10 defenses, secure auth patterns, file upload safety & log triage',
      'Built for SOC trainee, security analyst & AppSec internship roles',
    ],
    skills: ['OWASP', 'Networking', 'Linux', 'SIEM', 'Risk Assessment'],
    highlights: { lessons: '90+ guided topics', assignments: 4, projects: 1, aiTools: 4 },
    whyLearn: [
      { title: 'Security-by-default mindset', desc: 'Every web app handling logins, payments, or PDF resumes depends on sound access checks.' },
      { title: 'Practical OWASP fluency', desc: 'Knowing how common flaws happen—and how to patch them—is prized in both security and dev interviews.' },
      { title: 'Growing SOC & AppSec hiring', desc: 'Verified tech employers constantly seek detail-oriented graduates trained in triage and hardening.' },
    ],
    aiTools: [
      { name: 'Threat Model Helper', badge: 'TM', desc: 'Enumerate trust boundaries, abuse cases, and mitigation controls for new API features.' },
      { name: 'Log Anomaly Summary', badge: 'LA', desc: 'Condense verbose auth and HTTP access logs to highlight repeated probe patterns.' },
      { name: 'Secure Code Check', badge: 'SC', desc: 'Flag unsafe string concatenation, missing auth middleware, or leaky error traces.' },
      { name: 'Risk Report Drafter', badge: 'RR', desc: 'Structure clear vulnerability findings with severity, impact, and remediation steps.' },
    ],
    syllabus: [
      { title: 'Security & Networking Essentials', topics: ['CIA Triad, Threat Modeling & Attack Surfaces', 'HTTP, TLS, Cookies & SameSite Hygiene', 'Least Privilege Principles'] },
      { title: 'OWASP Top 10 Deep Dive', topics: ['Broken Access Control & IDOR Prevention', 'SQL Injection & Parameterized Queries', 'XSS Mitigation & Safe Rendering'] },
      { title: 'Hardening Auth & File Uploads', topics: ['Password Hashing, Sessions & Rate Limiting', 'Validating PDF Extensions & Path Traversal Checks', 'Secrets Management in Env Variables'] },
      { title: 'Logging, SIEM & Incident Triage', topics: ['Reading Access & Auth Audit Logs', 'Classifying False Positives vs Real Alerts', 'Escalation & Post-Incident Notes'] },
      { title: 'Security Audit Reporting', topics: ['Writing Clear Remediation Guidance', 'Prioritizing Fixes by Risk Severity', 'Verification & Retesting Checklist'] },
    ],
    capstone: {
      title: 'Web Portal Security Audit & Hardening Report',
      description: 'Conduct a defensive review of a sample student/employer portal covering access control, file uploads, input validation, and session headers—producing a prioritized remediation checklist.',
      deliverables: [
        'Threat model diagram & trust boundaries',
        'OWASP Top 10 defensive checklist',
        'Prioritized risk register with remediation examples',
        'Executive security summary memo',
      ],
    },
    instructors: [
      {
        name: 'Responsible AI & Security Lead',
        role: 'Privacy, AppSec & Risk Governance',
        bio: 'Focuses on practical application hardening, safe file handling, and clear defensive audit documentation.',
        image: PORTRAIT_RESPONSIBLE,
      },
      {
        name: 'Cloud & Platform Lead',
        role: 'Network Security & Monitoring',
        bio: 'Guides learners through realistic log analysis, incident triage, and secure deployment defaults.',
        image: PORTRAIT_CLOUD,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'OWASP Defensive Mastery', summary: 'Spot access control, injection, XSS, and upload flaws before they hit production.' },
      { tag: 'Milestone 2', title: 'Structured Incident Triage', summary: 'Read auth logs calmly and distinguish benign noise from meaningful anomalies.' },
      { tag: 'Milestone 3', title: 'Professional Audit Report', summary: 'Communicate technical risk and concrete fixes clearly to engineering teams.' },
    ],
    overview: {
      intro: 'Cybersecurity operations protects modern web applications, cloud infrastructure, and user data from real-world threats.',
      outline: 'This roadmap teaches networking basics, OWASP Top 10 defenses, secure authentication and file uploads, SIEM log triage, and structured remediation reporting with responsible AI assistance.',
    },
    faqs: buildTrackFaqs(
      'Cybersecurity Operations',
      'threat modeling assistants, log anomaly summarizers, secure code checks, and risk report drafters',
      'Basic familiarity with web browsing, Linux folders, and how logins work is helpful. No prior hacking experience required.',
      'Web Portal Security Audit & Hardening Report'
    ),
  },
  {
    id: 'trk_qa',
    title: 'QA & Automated Testing',
    titleAccent: 'with AI',
    shortSubtitle: 'Design test cases, API checks & browser automation',
    group: 'Security & QA',
    categoryId: 'cat_qa',
    searchKeyword: 'Testing',
    isPlacementTrack: false,
    summary: 'Design test cases, automate browser checks, and verify software releases reliably.',
    durationWeeks: 5,
    level: 'Beginner Friendly',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Sept 2026',
    accentBg: 'from-[#059669] to-[#047857]',
    heroGradient: 'from-[#047857] via-[#0D9488] to-[#0F4C81]',
    heroImage: IMG_STUDENT,
    heroBullets: [
      'Master test planning, boundary cases, REST API assertions & UI automation basics',
      'Direct fit for QA analyst, SDET trainee & software testing internships',
    ],
    skills: ['Test Cases', 'Selenium', 'API Testing', 'Jira', 'Regression'],
    highlights: { lessons: '70+ guided topics', assignments: 3, projects: 1, aiTools: 4 },
    whyLearn: [
      { title: 'Guardian of release quality', desc: 'QA engineers prevent costly regressions and protect user trust before every release.' },
      { title: 'Manual to automation bridge', desc: 'Pair crisp test-case design with repeatable API and browser checks.' },
      { title: 'Strong fresher entry point', desc: 'Structured testing offers fast onboarding into real agile engineering squads.' },
    ],
    aiTools: [
      { name: 'Edge-Case Generator', badge: 'EG', desc: 'Expand user stories into negative, boundary, and empty-state test scenarios rapidly.' },
      { name: 'Bug Report Refiner', badge: 'BR', desc: 'Turn messy notes into crisp repro steps with expected vs actual behavior.' },
      { name: 'API Assertion Helper', badge: 'AA', desc: 'Draft schema and status-code checks for REST endpoints and auth guards.' },
      { name: 'Regression Planner', badge: 'RP', desc: 'Prioritize smoke checks based on which modules changed in the latest release.' },
    ],
    syllabus: [
      { title: 'Testing Fundamentals & STLC', topics: ['Test Plans, Scenarios & Traceability', 'Positive, Negative & Boundary Cases', 'Agile QA Workflows'] },
      { title: 'Bug Lifecycle & Clear Reporting', topics: ['Severity vs Priority Triage', 'Writing Reproducible Steps & Evidence', 'Verifying Fixes & Regression Runs'] },
      { title: 'REST API Verification', topics: ['Inspecting HTTP Methods & Status Codes', 'Testing 401/403 Auth Boundaries', 'Validating JSON Payloads & Errors'] },
      { title: 'Automated UI Testing Basics', topics: ['Reliable Selectors & Wait Strategies', 'Core Smoke Test Suites', 'Reading Failure Logs & Screenshots'] },
      { title: 'Release Sign-Off Checklist', topics: ['Cross-Browser & Mobile Sanity Checks', 'Summary Metrics & Quality Reports', 'Presenting Findings Clearly'] },
    ],
    capstone: {
      title: 'Full Job Portal QA Suite & Release Sign-Off',
      description: 'Author a complete manual + API test matrix for registration, PDF resume uploads, search filters, and application tracking—including bug reports and an automated smoke check plan.',
      deliverables: [
        '40+ structured test cases across core user journeys',
        'API status & permission verification checklist',
        'Sample defect log with clear repro steps',
        'Release readiness sign-off report',
      ],
    },
    instructors: [
      {
        name: 'Quality Engineering Lead',
        role: 'Test Strategy & Automation',
        bio: 'Specializes in pragmatic regression suites, API contract verification, and agile release quality.',
        image: PORTRAIT_CLOUD,
      },
      {
        name: 'Systems Curriculum Lead',
        role: 'APIs & Debugging Craft',
        bio: 'Teaches clear defect reproduction and structured root-cause communication with developers.',
        image: PORTRAIT_SYSTEMS,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Crisp Test Design', summary: 'Write clear positive, negative, and boundary test cases for any feature spec.' },
      { tag: 'Milestone 2', title: 'API & Smoke Checks', summary: 'Verify authentication, payloads, and critical UI paths reliably before sign-off.' },
      { tag: 'Milestone 3', title: 'QA Portfolio Pack', summary: 'Share an organized test matrix and sample bug log with hiring managers.' },
    ],
    overview: {
      intro: 'Quality assurance ensures applications behave accurately across happy paths, edge cases, and real-world devices.',
      outline: 'This roadmap walks through STLC fundamentals, clear defect reporting, REST API validation, introductory browser automation, and release sign-off workflows enhanced by AI edge-case discovery.',
    },
    faqs: buildTrackFaqs(
      'QA & Automated Testing',
      'edge-case generators, bug report refiners, API assertion helpers, and regression planners',
      'No prior coding required to start. Attention to detail and structured thinking are your strongest assets.',
      'Full Job Portal QA Suite & Release Sign-Off'
    ),
  },
  {
    id: 'trk_mobile',
    title: 'Mobile App Development',
    titleAccent: 'with AI',
    shortSubtitle: 'Build cross-platform mobile apps with clean state & APIs',
    group: 'Programming',
    categoryId: 'cat_mobile',
    searchKeyword: 'Flutter',
    isPlacementTrack: false,
    summary: 'Build cross-platform mobile experiences with clean navigation, forms, and live API sync.',
    durationWeeks: 7,
    level: 'Beginner to Intermediate',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Oct 2026',
    accentBg: 'from-[#0891B2] to-[#0E7490]',
    heroGradient: 'from-[#0E7490] via-[#0284C7] to-[#1D4ED8]',
    heroImage: IMG_STUDENT,
    heroBullets: [
      'Design adaptive layouts, navigation stacks, form validation & live REST API syncing',
      'Targeted for Flutter, React Native & mobile engineering fresher roles',
    ],
    skills: ['Flutter', 'React Native', 'REST APIs', 'UI State', 'Firebase'],
    highlights: { lessons: '95+ guided topics', assignments: 4, projects: 1, aiTools: 4 },
    whyLearn: [
      { title: 'Cross-platform reach', desc: 'Ship polished Android and iOS experiences from a single well-structured codebase.' },
      { title: 'Tactile mobile UX', desc: 'Master smooth transitions, safe areas, empty states, and offline-friendly UX.' },
      { title: 'Live API integration', desc: 'Connect real authentication, search lists, and notifications end-to-end.' },
    ],
    aiTools: [
      { name: 'Widget Tree Assist', badge: 'WT', desc: 'Convert mobile wireframe specs into clean, composable layout hierarchies.' },
      { name: 'State Debug Helper', badge: 'SD', desc: 'Trace stale lists, navigation params, and async loading race conditions.' },
      { name: 'Platform Checklist', badge: 'PC', desc: 'Spot keyboard overlap, safe-area padding, and dark-mode contrast issues.' },
      { name: 'Release Notes Writer', badge: 'RN', desc: 'Draft concise changelog notes and store description summaries accurately.' },
    ],
    syllabus: [
      { title: 'Mobile Layout & Adaptive Grids', topics: ['Safe Areas, Scroll Views & Responsive Sizing', 'Reusable Cards, Lists & Typography', 'Handling Keyboard & Touch Targets'] },
      { title: 'Navigation & Routing Stacks', topics: ['Tab Bars, Detail Screens & Back Handling', 'Passing Typed Route Parameters', 'Auth-Guarded Screen Flows'] },
      { title: 'State Management & Forms', topics: ['Loading, Error & Empty States', 'Inline Form Validation & Feedback Toasts', 'Local Preferences Persistence'] },
      { title: 'REST APIs & Auth Integration', topics: ['Async Data Fetching & Caching Basics', 'Handling Network Retries & Timeouts', 'Secure Token Storage Patterns'] },
      { title: 'Testing & Release Packaging', topics: ['Device Emulator Verification', 'Build Modes & Performance Checks', 'Store Listing Readiness Checklist'] },
    ],
    capstone: {
      title: 'Companion Job & Internship Tracker App',
      description: 'Build a cross-platform mobile layout featuring searchable job cards, saved bookmarks, inline filters, and an application status timeline.',
      deliverables: [
        'Multi-screen adaptive navigation flow',
        'Live API search & filter integration',
        'Saved bookmarks & status tracker screen',
        'Clean demo video / walkthrough notes',
      ],
    },
    instructors: [
      {
        name: 'Mobile Engineering Lead',
        role: 'Cross-Platform UI & State',
        bio: 'Focuses on crisp adaptive layouts, predictable state flows, and reliable API syncing for mobile apps.',
        image: PORTRAIT_APPLIED_AI,
      },
      {
        name: 'Product Design Lead',
        role: 'Mobile Interaction & Accessibility',
        bio: 'Guides touch ergonomics, readable hierarchy, and delightful empty/error feedback on small screens.',
        image: PORTRAIT_DESIGN,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Adaptive Mobile Screens', summary: 'Design clean interfaces that feel natural across small phones and tablets.' },
      { tag: 'Milestone 2', title: 'Connected API Flows', summary: 'Fetch live listings, manage loading/error states, and handle navigation smoothly.' },
      { tag: 'Milestone 3', title: 'Portfolio Mobile App', summary: 'Present a cohesive, working mobile app ready for internship and fresher reviews.' },
    ],
    overview: {
      intro: 'Mobile app development brings responsive product experiences directly into candidates’ hands on Android and iOS.',
      outline: 'This track progresses from adaptive layouts and routing stacks through state management, form validation, live REST API syncing, and release packaging—anchored by a companion job tracker app capstone.',
    },
    faqs: buildTrackFaqs(
      'Mobile App Development',
      'widget layout helpers, state debuggers, platform checklists, and release note writers',
      'Basic familiarity with programming concepts (variables, functions, lists) helps you move smoothly through the track.',
      'Companion Job & Internship Tracker App'
    ),
  },
  {
    id: 'trk_excel',
    title: 'Business Reporting & SQL',
    titleAccent: 'with AI',
    shortSubtitle: 'Master spreadsheets, pivot analysis & interview SQL',
    group: 'Data & Analytics',
    categoryId: 'cat_data',
    searchKeyword: 'Analytics',
    isPlacementTrack: false,
    summary: 'Master structured spreadsheets, pivot analysis, and SQL queries for analyst interviews.',
    durationWeeks: 4,
    level: 'Beginner Friendly',
    languages: 'English, Regional Study Notes',
    lastUpdated: 'Sept 2026',
    accentBg: 'from-[#D97706] to-[#B45309]',
    heroGradient: 'from-[#B45309] via-[#92400E] to-[#1E3A8A]',
    heroImage: IMG_INTERVIEW,
    heroBullets: [
      'Master lookups, pivot tables, clean KPI summaries & practical interview SQL queries',
      'Fast 4-week sprint tailored for operations, MIS & fresher business analyst roles',
    ],
    skills: ['Excel', 'SQL', 'Reporting', 'Dashboards', 'Charts'],
    highlights: { lessons: '60+ guided topics', assignments: 3, projects: 1, aiTools: 4 },
    whyLearn: [
      { title: 'Fastest job-ready upgrade', desc: 'Spreadsheets and SQL appear in nearly every fresher business, finance, and operations interview.' },
      { title: 'Turn raw rows into clarity', desc: 'Pivot tables, lookups, and clean charts compress thousands of entries into one executive view.' },
      { title: 'High interview confidence', desc: 'Practice the exact grouping, join, and summary formula tasks recruiters test live.' },
    ],
    aiTools: [
      { name: 'Formula Builder', badge: 'FB', desc: 'Translate business conditions into clean XLOOKUP, SUMIFS, and nested IF formulas.' },
      { name: 'Pivot Checklists', badge: 'PC', desc: 'Structure clean source tables so pivot refreshes never break on missing headers.' },
      { name: 'SQL Practice Coach', badge: 'SP', desc: 'Compare alternative SQL queries for speed, edge cases, and NULL safety.' },
      { name: 'Slide Summary Draft', badge: 'SS', desc: 'Turn weekly metric tables into concise 3-bullet executive reporting updates.' },
    ],
    syllabus: [
      { title: 'Clean Spreadsheets & Lookups', topics: ['Structured Tables & Data Validation', 'XLOOKUP, INDEX/MATCH & Text Cleaning', 'SUMIFS, COUNTIFS & Conditional Logic'] },
      { title: 'Pivot Tables & KPI Charts', topics: ['Grouping Dates & Calculating Percentages', 'Slicers & Dynamic Summary Views', 'Choosing Readable Trend Charts'] },
      { title: 'SQL Essentials for Analysts', topics: ['Filtering, Sorting & Aggregating', 'Joining Reference Tables Safely', 'Avoiding Double-Counting Pitfalls'] },
      { title: 'Monthly Reporting Decks', topics: ['Designing One-Page Scorecards', 'Variance & Trend Explanations', 'Fresher Analyst Assessment Practice'] },
    ],
    capstone: {
      title: 'Executive Monthly Placement Scorecard',
      description: 'Build a clean Excel + SQL reporting pack summarizing weekly applications, category growth, stipend medians, and top hiring cities in a recruiter-ready scorecard.',
      deliverables: [
        'Automated Excel workbook with lookups & pivot views',
        'SQL summary query sheet with inline comments',
        '1-page executive trend scorecard',
        '3 concise business takeaways deck',
      ],
    },
    instructors: [
      {
        name: 'Business Reporting Lead',
        role: 'Spreadsheets, MIS & KPI Storytelling',
        bio: 'Focuses on clean, error-proof spreadsheet models and crisp management reporting packs.',
        image: PORTRAIT_DATA,
      },
      {
        name: 'Responsible AI Lead',
        role: 'Verification & Data Integrity',
        bio: 'Teaches double-checking AI-suggested formulas and validating totals before presenting numbers.',
        image: PORTRAIT_RESPONSIBLE,
      },
    ],
    outcomes: [
      { tag: 'Milestone 1', title: 'Formula & Pivot Fluency', summary: 'Build dynamic summary sheets cleanly without brittle manual copy-paste.' },
      { tag: 'Milestone 2', title: 'Practical SQL Queries', summary: 'Pull accurate grouped reports directly from relational tables.' },
      { tag: 'Milestone 3', title: 'Executive Scorecard', summary: 'Show clear business communication ready for analyst and MIS interviews.' },
    ],
    overview: {
      intro: 'Business reporting bridges everyday spreadsheets with structured SQL querying so teams can track performance accurately.',
      outline: 'This focused 4-week sprint masters modern lookup formulas, pivot analysis, essential SQL joins and aggregations, and clean executive scorecards supported by AI formula and summary helpers.',
    },
    faqs: buildTrackFaqs(
      'Business Reporting & SQL',
      'formula builders, pivot checklists, SQL practice coaches, and summary drafters',
      'No coding experience required. Basic familiarity with entering rows in Excel or Google Sheets is enough.',
      'Executive Monthly Placement Scorecard'
    ),
  },
];
