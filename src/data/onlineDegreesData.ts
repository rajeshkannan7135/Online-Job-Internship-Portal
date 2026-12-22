export type DegreeType =
  | 'Online MBA'
  | 'Online BCA'
  | 'Online MCA'
  | 'Online BBA'
  | 'Online MA'
  | 'Online MSc'
  | 'Online MCom';

export const DEGREE_TYPES: DegreeType[] = [
  'Online MBA',
  'Online BCA',
  'Online MCA',
  'Online BBA',
  'Online MA',
  'Online MSc',
  'Online MCom',
];

export interface OnlineDegreeProgram {
  id: string;
  degreeType: DegreeType;
  title: string;
  pathwayLabel: string;
  monogram: string;
  monogramColor: string;
  description: string;
  duration: string;
  semesters: number;
  eligibility: string;
  knowledgePartners?: { code: string; name: string }[];
  formatNotes: string[];
  coreSubjects: string[];
  careerRoles: string[];
  categoryId: string;
  searchKeyword: string;
}

export const ONLINE_DEGREE_PROGRAMS: OnlineDegreeProgram[] = [
  // Online MCA (4 tailored programs matching reference 2x2 grid)
  {
    id: 'deg_mca_computing',
    degreeType: 'Online MCA',
    title: 'Online Master of Computer Applications (MCA)',
    pathwayLabel: 'Emerging Computing & Full-Stack Track',
    monogram: 'EC',
    monogramColor: 'from-[#7C2D12] to-[#991B1B]',
    description:
      'Build advanced computing, distributed architecture, and software engineering skills through a postgraduate curriculum focused on modern web platforms.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'BCA, B.Sc (CS/IT), B.Tech, or graduation with Mathematics',
    formatNotes: ['UGC-entitled format', 'AICTE-aligned syllabus', 'Semester-based online', 'Live capstone project'],
    coreSubjects: [
      'Advanced Data Structures & Algorithms',
      'Full-Stack Web Engineering & APIs',
      'Relational & NoSQL Database Systems',
      'Cloud Architecture & Microservices',
      'Software Quality & Capstone Dissertation',
    ],
    careerRoles: ['Full-Stack Developer', 'Software Engineer', 'Backend Developer', 'Technical Lead Trainee'],
    categoryId: 'cat_software',
    searchKeyword: 'MCA',
  },
  {
    id: 'deg_mca_agentic',
    degreeType: 'Online MCA',
    title: 'Online Master of Computer Applications (MCA)',
    pathwayLabel: 'Applied AI & Cloud Engineering Track',
    monogram: 'AI',
    monogramColor: 'from-[#B91C1C] to-[#7F1D1D]',
    description:
      'Build next-generation software engineering capabilities combining machine learning pipelines, cloud services, and intelligent automation workflows.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Bachelor’s degree in computing or equivalent quantitative background',
    knowledgePartners: [
      { code: 'AWS', name: 'Cloud Lab Concepts' },
      { code: 'AI', name: 'Applied ML Workflows' },
    ],
    formatNotes: ['UGC-entitled format', 'Project-first assessment', 'Industry-ready electives'],
    coreSubjects: [
      'Python for Machine Learning & Analytics',
      'Generative AI & Prompt Engineering',
      'Containerization, Docker & CI/CD',
      'Distributed Systems & Cloud Security',
      'Applied AI Capstone Project',
    ],
    careerRoles: ['AI Software Trainee', 'MLOps Intern', 'Cloud Support Engineer', 'Python Developer'],
    categoryId: 'cat_cloud',
    searchKeyword: 'Python',
  },
  {
    id: 'deg_mca_analytics',
    degreeType: 'Online MCA',
    title: 'Online Master of Computer Applications (MCA)',
    pathwayLabel: 'Databases, Security & Analytics Track',
    monogram: 'DS',
    monogramColor: 'from-[#9A3412] to-[#C2410C]',
    description:
      'Advance in programming, database engineering, data analytics, cybersecurity, cloud networks, and enterprise software reliability.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Any recognized Bachelor’s degree with computer/math foundation',
    formatNotes: ['UGC-recognised structure', 'Guided lab exercises', 'Continuous evaluation'],
    coreSubjects: [
      'Database Tuning & SQL Analytics',
      'Cybersecurity & OWASP Defenses',
      'Computer Networks & Protocol Design',
      'Business Intelligence & Data Mining',
      'Security Audit & Analytics Project',
    ],
    careerRoles: ['Data Engineer Trainee', 'Cybersecurity Analyst', 'Database Administrator', 'QA Engineer'],
    categoryId: 'cat_security',
    searchKeyword: 'SQL',
  },
  {
    id: 'deg_mca_enterprise',
    degreeType: 'Online MCA',
    title: 'Online Master of Computer Applications (MCA)',
    pathwayLabel: 'Enterprise Systems & IT Track',
    monogram: 'IT',
    monogramColor: 'from-[#0F766E] to-[#115E59]',
    description:
      'Strengthen core computer science, object-oriented programming, system design, and IT management skills for long-term software careers.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Graduation in any stream with Mathematics / CS bridge course',
    formatNotes: ['UGC-entitled format', 'Flexible exam windows', 'Portfolio dissertation'],
    coreSubjects: [
      'Object-Oriented Programming (Java / Python)',
      'Operating Systems & Virtualization',
      'Enterprise Software Architecture',
      'IT Project Management & Agile QA',
      'Major Systems Implementation Viva',
    ],
    careerRoles: ['Software Trainee', 'QA Automation Engineer', 'Systems Analyst', 'IT Consultant'],
    categoryId: 'cat_software',
    searchKeyword: 'Developer',
  },

  // Online BCA (2 programs)
  {
    id: 'deg_bca_fullstack',
    degreeType: 'Online BCA',
    title: 'Online Bachelor of Computer Applications (BCA)',
    pathwayLabel: 'Software Development & Databases Track',
    monogram: 'BC',
    monogramColor: 'from-[#0369A1] to-[#1D4ED8]',
    description:
      'Master programming fundamentals, web development, relational databases, and practical project building right after 12th grade.',
    duration: '3 Years',
    semesters: 6,
    eligibility: '10+2 (any stream) from a recognized board',
    knowledgePartners: [
      { code: 'WEB', name: 'HTML / CSS / React' },
      { code: 'DB', name: 'MySQL & Django Labs' },
    ],
    formatNotes: ['UGC-entitled format', 'Semester-based online', 'Final-year capstone'],
    coreSubjects: [
      'C, Python & Object-Oriented Programming',
      'Data Structures & DBMS with MySQL',
      'Web Development (HTML, CSS, JavaScript, Django)',
      'Computer Networks & Operating Systems',
      'Final-Year Software Project & Viva',
    ],
    careerRoles: ['Junior Web Developer', 'Python Intern', 'Database Assistant', 'Support Engineer'],
    categoryId: 'cat_software',
    searchKeyword: 'BCA',
  },
  {
    id: 'deg_bca_ai',
    degreeType: 'Online BCA',
    title: 'Online Bachelor of Computer Applications (BCA)',
    pathwayLabel: 'Data Analytics & Applied AI Track',
    monogram: 'DA',
    monogramColor: 'from-[#0D9488] to-[#0E7490]',
    description:
      'Combine core undergraduate computer science with SQL analytics, Python notebooks, and responsible AI foundations for modern tech roles.',
    duration: '3 Years',
    semesters: 6,
    eligibility: '10+2 from a recognized board (Math/CS optional)',
    formatNotes: ['UGC-entitled format', 'Beginner friendly', 'Guided assignments'],
    coreSubjects: [
      'Discrete Mathematics & Statistics',
      'SQL Querying & Data Warehousing Basics',
      'Python Data Analysis & Visualization',
      'Introduction to Machine Learning & AI Ethics',
      'Applied Analytics Capstone Project',
    ],
    careerRoles: ['Data Analyst Intern', 'MIS Executive', 'BI Trainee', 'Junior QA Tester'],
    categoryId: 'cat_data',
    searchKeyword: 'Analytics',
  },

  // Online MBA (2 programs)
  {
    id: 'deg_mba_analytics',
    degreeType: 'Online MBA',
    title: 'Online Master of Business Administration (MBA)',
    pathwayLabel: 'Business Analytics & Strategy Track',
    monogram: 'MB',
    monogramColor: 'from-[#1E3A8A] to-[#00337C]',
    description:
      'Develop leadership, quantitative decision-making, finance, and AI-enabled business analytics skills while continuing to work or intern.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Bachelor’s degree in any discipline from a recognized university',
    knowledgePartners: [
      { code: 'BI', name: 'Case-Based Analytics' },
      { code: 'STR', name: 'Executive Strategy' },
    ],
    formatNotes: ['UGC-entitled format', 'Weekend live sessions', 'Applied business project'],
    coreSubjects: [
      'Financial Accounting & Corporate Finance',
      'Marketing Strategy & Consumer Insights',
      'Business Analytics & Data-Driven Decisions',
      'Operations & Supply Chain Management',
      'Strategic Capstone Dissertation',
    ],
    careerRoles: ['Business Analyst', 'Operations Associate', 'Product Coordinator', 'Strategy Trainee'],
    categoryId: 'cat_data',
    searchKeyword: 'Business',
  },
  {
    id: 'deg_mba_marketing',
    degreeType: 'Online MBA',
    title: 'Online Master of Business Administration (MBA)',
    pathwayLabel: 'Digital Marketing & Growth Track',
    monogram: 'DM',
    monogramColor: 'from-[#BE123C] to-[#9F1239]',
    description:
      'Combine core management fluency with modern SEO, brand strategy, performance marketing, and customer retention analytics.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Graduation in any stream with minimum qualifying marks',
    formatNotes: ['UGC-entitled format', 'Case-study learning', 'Industry mentorship'],
    coreSubjects: [
      'Brand Management & Positioning',
      'Digital Acquisition, SEO & Paid Media',
      'Customer Analytics & Funnel Metrics',
      'Sales Management & CRM Strategy',
      'Go-to-Market Growth Playbook',
    ],
    careerRoles: ['Digital Marketing Associate', 'Brand Executive', 'Growth Intern', 'CRM Analyst'],
    categoryId: 'cat_marketing',
    searchKeyword: 'Marketing',
  },

  // Online BBA (2 programs)
  {
    id: 'deg_bba_digital',
    degreeType: 'Online BBA',
    title: 'Online Bachelor of Business Administration (BBA)',
    pathwayLabel: 'Digital Business & Marketing Track',
    monogram: 'BB',
    monogramColor: 'from-[#D97706] to-[#B45309]',
    description:
      'Build strong undergraduate foundations in management, marketing, finance, spreadsheets, and workplace communication.',
    duration: '3 Years',
    semesters: 6,
    eligibility: '10+2 (any stream) from a recognized board',
    formatNotes: ['UGC-entitled format', 'Self-paced lectures', 'Semester assessments'],
    coreSubjects: [
      'Principles of Management & Economics',
      'Marketing Foundations & Digital Media',
      'Spreadsheet Modeling & Business Stats',
      'Business Communication & Presentations',
      'Field Study & Internship Report',
    ],
    careerRoles: ['Marketing Intern', 'HR Coordinator', 'Sales Trainee', 'Operations Assistant'],
    categoryId: 'cat_marketing',
    searchKeyword: 'Marketing',
  },
  {
    id: 'deg_bba_ops',
    degreeType: 'Online BBA',
    title: 'Online Bachelor of Business Administration (BBA)',
    pathwayLabel: 'Operations & People Management Track',
    monogram: 'HR',
    monogramColor: 'from-[#0F766E] to-[#047857]',
    description:
      'Prepare for business operations, talent acquisition, and project coordination roles with structured management coursework.',
    duration: '3 Years',
    semesters: 6,
    eligibility: '10+2 from a recognized board',
    formatNotes: ['UGC-entitled format', 'Practical assignments', 'Career readiness labs'],
    coreSubjects: [
      'Organizational Behavior & HR Basics',
      'Operations & Quality Management',
      'Financial Literacy & Budgeting',
      'Business Law & Ethics',
      'Operations Case Project',
    ],
    careerRoles: ['HR Intern', 'Operations Executive', 'Project Coordinator', 'Client Success Trainee'],
    categoryId: 'cat_data',
    searchKeyword: 'Operations',
  },

  // Online MA (2 programs)
  {
    id: 'deg_ma_comms',
    degreeType: 'Online MA',
    title: 'Online Master of Arts (MA)',
    pathwayLabel: 'Media, Content & Communication Track',
    monogram: 'MA',
    monogramColor: 'from-[#6D28D9] to-[#5B21B6]',
    description:
      'Deepen research, storytelling, digital communication, and UX writing skills suited for media, content, and product teams.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Bachelor’s degree in any discipline',
    formatNotes: ['UGC-entitled format', 'Research seminars', 'Portfolio thesis'],
    coreSubjects: [
      'Digital Storytelling & Editorial Craft',
      'Media Ethics & Public Communication',
      'Qualitative Research Methods',
      'Brand Voice & Content Strategy',
      'Master’s Research Dissertation',
    ],
    careerRoles: ['Content Strategist', 'UX Writer', 'Editorial Associate', 'PR Coordinator'],
    categoryId: 'cat_marketing',
    searchKeyword: 'Content',
  },
  {
    id: 'deg_ma_econ',
    degreeType: 'Online MA',
    title: 'Online Master of Arts (MA)',
    pathwayLabel: 'Economics & Public Policy Track',
    monogram: 'EP',
    monogramColor: 'from-[#0369A1] to-[#1E3A8A]',
    description:
      'Apply economic reasoning, statistical analysis, and policy evaluation to real-world markets and strategic research roles.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Graduation in any stream',
    formatNotes: ['UGC-entitled format', 'Quantitative modules', 'Applied dissertation'],
    coreSubjects: [
      'Microeconomics & Market Design',
      'Macroeconomic Policy & Global Trade',
      'Applied Econometrics & Data Analysis',
      'Development & Sustainability Policy',
      'Policy Research Project',
    ],
    careerRoles: ['Research Analyst', 'Policy Associate', 'Market Analyst', 'Economic Consultant Trainee'],
    categoryId: 'cat_data',
    searchKeyword: 'Analyst',
  },

  // Online MSc (2 programs)
  {
    id: 'deg_msc_ds',
    degreeType: 'Online MSc',
    title: 'Online Master of Science (MSc)',
    pathwayLabel: 'Data Science & Applied Statistics Track',
    monogram: 'MS',
    monogramColor: 'from-[#0891B2] to-[#0E7490]',
    description:
      'Build rigorous foundations in probability, statistical modeling, Python, SQL, and machine learning for technical analytics careers.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Bachelor’s degree with Mathematics, Statistics, or CS background',
    knowledgePartners: [
      { code: 'PY', name: 'Python & SciPy Labs' },
      { code: 'ML', name: 'Statistical Modeling' },
    ],
    formatNotes: ['UGC-entitled format', 'Lab-driven modules', 'Thesis capstone'],
    coreSubjects: [
      'Probability, Inference & Experimental Design',
      'SQL, Big Data & Pipeline Foundations',
      'Supervised & Unsupervised Machine Learning',
      'Deep Learning & Natural Language Basics',
      'Industry Data Science Dissertation',
    ],
    careerRoles: ['Data Scientist Trainee', 'Statistical Analyst', 'BI Developer', 'ML Research Intern'],
    categoryId: 'cat_data',
    searchKeyword: 'Data',
  },
  {
    id: 'deg_msc_cs',
    degreeType: 'Online MSc',
    title: 'Online Master of Science (MSc)',
    pathwayLabel: 'Computer Science & Intelligent Systems Track',
    monogram: 'CS',
    monogramColor: 'from-[#3730A3] to-[#312E81]',
    description:
      'Explore algorithms, distributed computing, cloud engineering, and AI systems through a research-oriented postgraduate track.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'B.Sc (CS/IT/Math), BCA, or B.Tech',
    formatNotes: ['UGC-entitled format', 'Coding assignments', 'Research viva'],
    coreSubjects: [
      'Algorithmic Complexity & Optimization',
      'Distributed & Cloud Computing',
      'Computer Vision & Multimodal AI',
      'Information Security & Cryptography',
      'MSc Research Thesis',
    ],
    careerRoles: ['Software Developer', 'AI Research Intern', 'Cloud Engineer', 'Systems Engineer'],
    categoryId: 'cat_software',
    searchKeyword: 'Python',
  },

  // Online MCom (2 programs)
  {
    id: 'deg_mcom_fintech',
    degreeType: 'Online MCom',
    title: 'Online Master of Commerce (MCom)',
    pathwayLabel: 'Accounting, FinTech & Analytics Track',
    monogram: 'MC',
    monogramColor: 'from-[#047857] to-[#065F46]',
    description:
      'Pair postgraduate commerce and corporate accounting mastery with spreadsheet modeling, SQL reporting, and FinTech awareness.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'B.Com, BBA, or equivalent graduation',
    formatNotes: ['UGC-entitled format', 'Case-based finance', 'Project report'],
    coreSubjects: [
      'Corporate Accounting & Financial Reporting',
      'Financial Markets & Digital Banking',
      'Spreadsheet Modeling & Business Analytics',
      'Taxation, Audit & Compliance Frameworks',
      'Applied Finance Project Report',
    ],
    careerRoles: ['Finance Analyst Trainee', 'Accounts Associate', 'Audit Intern', 'FinTech Operations'],
    categoryId: 'cat_data',
    searchKeyword: 'Analytics',
  },
  {
    id: 'deg_mcom_corp',
    degreeType: 'Online MCom',
    title: 'Online Master of Commerce (MCom)',
    pathwayLabel: 'Banking, Tax & Corporate Governance Track',
    monogram: 'CF',
    monogramColor: 'from-[#B45309] to-[#92400E]',
    description:
      'Strengthen expertise in corporate law, risk management, direct/indirect taxation, and strategic financial governance.',
    duration: '2 Years',
    semesters: 4,
    eligibility: 'Bachelor’s degree in Commerce or Management',
    formatNotes: ['UGC-entitled format', 'Flexible exam schedules', 'Faculty mentorship'],
    coreSubjects: [
      'Direct & Indirect Taxation Systems',
      'Risk Management & Internal Audit',
      'International Trade & Forex Basics',
      'Corporate Governance & Ethics',
      'Governance & Compliance Case Study',
    ],
    careerRoles: ['Tax Associate', 'Risk Analyst Intern', 'Banking Operations', 'Compliance Trainee'],
    categoryId: 'cat_security',
    searchKeyword: 'Risk',
  },
];
