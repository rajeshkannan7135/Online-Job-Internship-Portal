type WorkMode = 'Onsite' | 'Hybrid' | 'Remote';

export interface BulkJobPosting {
  id: string;
  companyId: string;
  employerUserId: string;
  categoryId: string;
  title: string;
  location: string;
  workMode: WorkMode;
  experienceLevel: string;
  qualification: string;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  skillsRequired: string[];
  description: string;
  responsibilities: string[];
  openings: number;
  deadline: string;
  approvalStatus: 'approved';
  isOpen: boolean;
  createdAt: string;
}

export interface BulkInternshipPosting {
  id: string;
  companyId: string;
  employerUserId: string;
  categoryId: string;
  title: string;
  location: string;
  workMode: WorkMode;
  durationMonths: number;
  qualification: string;
  stipendMonthly: number;
  currency: string;
  skillsRequired: string[];
  description: string;
  perks: string[];
  openings: number;
  deadline: string;
  approvalStatus: 'approved';
  isOpen: boolean;
  createdAt: string;
}

interface DomainBlueprint {
  categoryId: string;
  jobRoles: string[];
  internRoles: string[];
  skills: string[][];
  qualifications: string[];
  jobDescription: (role: string, focus: string, location: string) => string;
  responsibilities: string[];
  internDescription: (role: string, focus: string, months: number) => string;
  perks: string[][];
  focusAreas: string[];
  salaryBands: [number, number][];
  stipends: number[];
}

const COMPANIES = [
  'comp_veridian',
  'comp_meridian',
  'comp_bluepeak',
  'comp_northstar',
  'comp_kestrel',
  'comp_harbor',
  'comp_ironshield',
  'comp_stratos',
];

const CITIES = [
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Mumbai',
  'Delhi NCR',
  'Gurgaon',
  'Kolkata',
  'Noida',
  'Kochi',
  'Ahmedabad',
  'Jaipur',
  'Coimbatore',
  'Chandigarh',
  'Indore',
];

const WORK_MODES: WorkMode[] = ['Hybrid', 'Remote', 'Onsite'];

const EXPERIENCE_LEVELS = [
  'Fresher (0-1 yr)',
  '0-2 yrs',
  '1-2 yrs',
  '1-3 yrs',
  '2-4 yrs',
];

const JOB_PREFIXES = [
  'Junior',
  'Associate',
  '',
  'Graduate',
  'Entry-Level',
  'Trainee',
];

const BLUEPRINTS: DomainBlueprint[] = [
  {
    categoryId: 'cat_software',
    jobRoles: [
      'Full Stack Web Developer',
      'Python Django Developer',
      'Frontend React Developer',
      'Backend Node.js Engineer',
      'Java Spring Boot Developer',
      'Software Development Engineer',
      'API Integration Engineer',
      'TypeScript Web Engineer',
      'SQL & Backend Developer',
      'Platform Software Associate',
    ],
    internRoles: [
      'Web Development Intern',
      'Python Django Intern',
      'React Frontend Intern',
      'Node.js Backend Intern',
      'Java Development Intern',
      'Full Stack Engineering Intern',
      'Software Engineering Intern',
      'API Development Intern',
      'MERN Stack Intern',
      'Database & Backend Intern',
    ],
    skills: [
      ['Python', 'Django', 'MySQL', 'REST API', 'Git'],
      ['React', 'TypeScript', 'Tailwind CSS', 'JavaScript', 'HTML'],
      ['Node.js', 'Express', 'PostgreSQL', 'REST API', 'Docker'],
      ['Java', 'Spring Boot', 'MySQL', 'Microservices', 'Git'],
      ['JavaScript', 'React', 'Node.js', 'MongoDB', 'CSS'],
      ['Python', 'FastAPI', 'SQL', 'Redis', 'Unit Testing'],
    ],
    qualifications: [
      'BCA / B.Sc CS / B.Tech',
      'B.Tech / B.E / MCA',
      'BCA / MCA / B.Sc IT',
      'B.Tech CSE / IT or Equivalent',
    ],
    focusAreas: [
      'customer-facing SaaS dashboards',
      'scalable REST API microservices',
      'internal workflow automation portals',
      'high-throughput billing & onboarding modules',
      'responsive multi-device web applications',
      'role-based enterprise web platforms',
    ],
    jobDescription: (role, focus, location) =>
      `Join our ${location} engineering team as a ${role} contributing to ${focus}. You will build maintainable code, collaborate in agile sprints, and participate in code reviews and production releases.`,
    responsibilities: [
      'Develop clean, modular backend endpoints and responsive frontend screens.',
      'Write relational database queries, migrations, and unit tests for new features.',
      'Collaborate with product managers, QA engineers, and designers in sprint reviews.',
      'Investigate bugs, optimize page performance, and document technical workflows.',
    ],
    internDescription: (role, focus, months) =>
      `Hands-on ${months}-month ${role} opportunity working directly with mentors on ${focus}. Build real portfolio features, join daily standups, and earn a pre-placement evaluation.`,
    perks: [
      ['Completion Certificate', 'Weekly Mentorship', 'Flexible Hours', 'Pre-Placement Offer (PPO)'],
      ['Certificate', 'Letter of Recommendation', 'Code Review Sessions', 'Hybrid Flexibility'],
      ['Completion Certificate', '1:1 Senior Mentor', '5-Day Work Week', 'PPO Opportunity'],
    ],
    salaryBands: [
      [360000, 580000],
      [420000, 680000],
      [480000, 780000],
      [550000, 920000],
      [650000, 1100000],
      [750000, 1250000],
    ],
    stipends: [10000, 12000, 15000, 18000, 20000, 22000, 25000, 30000],
  },
  {
    categoryId: 'cat_data',
    jobRoles: [
      'Data Analyst',
      'Business Intelligence Analyst',
      'SQL Reporting Analyst',
      'Junior Data Scientist',
      'Product Analytics Associate',
      'Power BI Dashboard Developer',
      'ETL Data Engineer',
      'Applied ML Associate',
      'Operations Data Analyst',
      'Data Visualization Specialist',
    ],
    internRoles: [
      'Data Analytics Intern',
      'Business Intelligence Intern',
      'Data Science Intern',
      'SQL & Reporting Intern',
      'Power BI Visualization Intern',
      'Machine Learning Intern',
      'Product Analytics Intern',
      'Python Data Engineering Intern',
      'Research & Analytics Intern',
      'Excel & BI Operations Intern',
    ],
    skills: [
      ['SQL', 'Python', 'Power BI', 'Excel', 'Statistics'],
      ['Python', 'Pandas', 'NumPy', 'Tableau', 'SQL'],
      ['SQL', 'Excel', 'Looker Studio', 'Data Modeling', 'KPIs'],
      ['Python', 'Scikit-learn', 'SQL', 'Jupyter', 'Data Visualization'],
      ['MySQL', 'ETL', 'Python', 'Airflow', 'Data Cleaning'],
    ],
    qualifications: [
      'B.Sc / BCA / B.Tech / Any Quantitative Degree',
      'B.Tech / M.Sc Data Science / MCA',
      'BBA / B.Com / BCA / B.Sc Analytics',
      'B.Tech / B.Sc Statistics / Mathematics',
    ],
    focusAreas: [
      'executive KPI and revenue forecasting dashboards',
      'customer retention and funnel cohort analysis',
      'automated ETL reporting pipelines',
      'anomaly detection and demand modeling datasets',
      'cross-functional business intelligence scorecards',
    ],
    jobDescription: (role, focus, location) =>
      `Work with our analytics team in ${location} as a ${role} focused on ${focus}. Turn raw operational datasets into accurate metrics, clear visuals, and actionable business insights.`,
    responsibilities: [
      'Write optimized SQL queries and Python notebooks to prepare clean datasets.',
      'Build and maintain interactive Power BI, Tableau, or Looker Studio dashboards.',
      'Validate data quality, reconcile reporting discrepancies, and track KPI trends.',
      'Present structured analytical findings to product and business stakeholders.',
    ],
    internDescription: (role, focus, months) =>
      `Structured ${months}-month ${role} track supporting ${focus}. Learn production SQL, data cleaning, and storytelling with real anonymized datasets under analyst guidance.`,
    perks: [
      ['Completion Certificate', 'Mentorship Sessions', 'Flexible Hours', 'PPO Track'],
      ['Certificate', 'Portfolio Case Studies', 'Letter of Recommendation'],
      ['Completion Certificate', '5-Day Work Week', 'Dataset Sandbox Access'],
    ],
    salaryBands: [
      [380000, 620000],
      [450000, 740000],
      [520000, 860000],
      [620000, 1050000],
      [750000, 1280000],
    ],
    stipends: [10000, 12000, 15000, 18000, 20000, 25000, 28000],
  },
  {
    categoryId: 'cat_design',
    jobRoles: [
      'UI/UX Designer',
      'Product Designer',
      'Visual & Graphic Designer',
      'UX Research Associate',
      'Design Systems Designer',
      'Web Interface Designer',
      'Interaction Designer',
      'Motion & UI Designer',
      'Brand & Digital Designer',
      'Mobile App UI Designer',
    ],
    internRoles: [
      'UI/UX Design Intern',
      'Product Design Intern',
      'Graphic Design Intern',
      'Figma Prototyping Intern',
      'UX Research Intern',
      'Brand Design Intern',
      'Motion Graphics Intern',
      'Design Systems Intern',
      'Visual Communication Intern',
      'Web UI Design Intern',
    ],
    skills: [
      ['Figma', 'Wireframing', 'Prototyping', 'UI Design', 'Typography'],
      ['Figma', 'Design Systems', 'UX Research', 'Accessibility', 'HTML/CSS'],
      ['Adobe Photoshop', 'Illustrator', 'Figma', 'Branding', 'Layout'],
      ['Figma', 'User Flows', 'Usability Testing', 'Interaction Design'],
    ],
    qualifications: [
      'B.Des / BCA / Any Degree with Portfolio',
      'B.Des / M.Des / B.Sc Multimedia',
      'Any Graduate with Strong Figma Portfolio',
    ],
    focusAreas: [
      'accessible web and mobile product workflows',
      'scalable Figma component libraries and tokens',
      'conversion-focused onboarding and landing pages',
      'campaign creative suites and brand guidelines',
      'usability-tested analytics and admin interfaces',
    ],
    jobDescription: (role, focus, location) =>
      `Join our ${location} design studio as a ${role} crafting ${focus}. Partner with engineers and PMs from research sketches through pixel-accurate Figma handoffs.`,
    responsibilities: [
      'Translate product briefs into user flows, wireframes, and interactive Figma prototypes.',
      'Maintain clean design tokens, responsive grids, and accessibility contrast standards.',
      'Conduct quick usability walkthroughs and iterate based on user feedback.',
      'Support engineering handoffs with clear component states and specifications.',
    ],
    internDescription: (role, focus, months) =>
      `Creative ${months}-month ${role} internship contributing to ${focus}. Grow your design portfolio with real product reviews and critique sessions.`,
    perks: [
      ['Certificate', 'Portfolio Review', 'Flexible Hours', 'Design Mentorship'],
      ['Completion Certificate', 'Letter of Recommendation', 'Remote-Friendly'],
      ['Certificate', 'Figma Pro Workspace', 'Pre-Placement Evaluation'],
    ],
    salaryBands: [
      [350000, 560000],
      [420000, 700000],
      [500000, 840000],
      [620000, 1020000],
    ],
    stipends: [8000, 10000, 12000, 15000, 18000, 22000],
  },
  {
    categoryId: 'cat_cloud',
    jobRoles: [
      'Cloud Support Engineer',
      'DevOps Associate',
      'AWS Cloud Engineer',
      'Site Reliability Associate',
      'Kubernetes Platform Engineer',
      'Linux Systems Administrator',
      'CI/CD Automation Engineer',
      'Infrastructure Operations Engineer',
      'Azure Cloud Associate',
      'Build & Release Engineer',
    ],
    internRoles: [
      'Cloud Computing Intern',
      'DevOps Engineering Intern',
      'AWS Infrastructure Intern',
      'Linux Administration Intern',
      'Docker & CI/CD Intern',
      'Site Reliability Intern',
      'Network & Cloud Ops Intern',
      'Release Engineering Intern',
    ],
    skills: [
      ['AWS', 'Linux', 'Docker', 'Git', 'CI/CD'],
      ['Kubernetes', 'Docker', 'Terraform', 'Linux', 'Bash'],
      ['Azure', 'Networking', 'PowerShell', 'Monitoring', 'GitHub Actions'],
      ['Linux', 'Nginx', 'MySQL', 'Python', 'CloudWatch'],
    ],
    qualifications: [
      'B.Tech / BCA / B.Sc CS / MCA',
      'B.E / B.Tech IT / ECE / CSE',
      'BCA / B.Sc IT / Cloud Certification Preferred',
    ],
    focusAreas: [
      'automated CI/CD pipelines and container deployments',
      'cloud uptime monitoring and incident response',
      'infrastructure-as-code staging environments',
      'cost optimization and backup verification routines',
      'secure VPC networking and access controls',
    ],
    jobDescription: (role, focus, location) =>
      `Support reliable cloud operations in ${location} as a ${role} working on ${focus}. Gain hands-on exposure to modern deployment automation, observability, and cloud security.`,
    responsibilities: [
      'Maintain build pipelines, container images, and automated deployment scripts.',
      'Monitor server health, logs, and latency metrics to resolve operational issues quickly.',
      'Document runbooks, backup checks, and infrastructure change procedures.',
      'Assist developers with environment troubleshooting and cloud access hygiene.',
    ],
    internDescription: (role, focus, months) =>
      `Guided ${months}-month ${role} internship covering ${focus}. Practice Linux administration, Docker containers, and cloud deployment checklists with SRE mentors.`,
    perks: [
      ['Completion Certificate', 'Cloud Lab Credits', 'Weekly Mentorship', 'PPO Opportunity'],
      ['Certificate', 'Flexible Hours', 'Letter of Recommendation'],
      ['Completion Certificate', '5-Day Work Week', 'Mentor Code Reviews'],
    ],
    salaryBands: [
      [400000, 650000],
      [480000, 780000],
      [560000, 920000],
      [680000, 1180000],
      [820000, 1400000],
    ],
    stipends: [12000, 15000, 18000, 20000, 25000, 30000],
  },
  {
    categoryId: 'cat_marketing',
    jobRoles: [
      'Digital Marketing Executive',
      'SEO Specialist',
      'Performance Marketing Analyst',
      'Content Marketing Associate',
      'Social Media Strategist',
      'Growth Marketing Executive',
      'Email & CRM Marketing Associate',
      'Brand Marketing Coordinator',
      'Campaign Operations Analyst',
      'Marketing Analytics Executive',
    ],
    internRoles: [
      'Digital Marketing Intern',
      'SEO & Content Intern',
      'Social Media Marketing Intern',
      'Performance Marketing Intern',
      'Content Writing Intern',
      'Growth & Outreach Intern',
      'Email Marketing Intern',
      'Brand Communications Intern',
      'Market Research Intern',
    ],
    skills: [
      ['SEO', 'Google Analytics', 'Content Writing', 'Social Media', 'Excel'],
      ['Google Ads', 'Meta Ads', 'Analytics', 'Copywriting', 'A/B Testing'],
      ['Content Strategy', 'WordPress', 'Canva', 'SEO', 'Email Campaigns'],
      ['CRM', 'HubSpot', 'Copywriting', 'Excel', 'Reporting'],
    ],
    qualifications: [
      'BBA / B.Com / BA / BCA / Any Graduate',
      'MBA Marketing / BBA / Mass Communication',
      'Any Degree with Strong Communication Skills',
    ],
    focusAreas: [
      'organic SEO growth and editorial content calendars',
      'paid search and social acquisition campaigns',
      'lifecycle email automation and lead nurturing',
      'brand storytelling and social community engagement',
      'weekly funnel attribution and campaign reporting',
    ],
    jobDescription: (role, focus, location) =>
      `Help scale brand reach from ${location} as a ${role} driving ${focus}. Collaborate closely with creative, product, and sales teams to turn campaigns into measurable growth.`,
    responsibilities: [
      'Plan, launch, and monitor multi-channel digital marketing campaigns.',
      'Research high-intent keywords, audience segments, and competitor positioning.',
      'Track campaign ROI, click-through rates, and conversion funnels in weekly reports.',
      'Coordinate crisp copy, landing pages, and creative assets across launches.',
    ],
    internDescription: (role, focus, months) =>
      `Fast-paced ${months}-month ${role} role contributing to ${focus}. Learn real SEO tools, content analytics, and paid campaign reporting alongside growth leads.`,
    perks: [
      ['Certificate', 'Letter of Recommendation', 'Flexible Hours', 'PPO Track'],
      ['Completion Certificate', 'Performance Bonus', 'Remote-Friendly'],
      ['Certificate', 'Live Campaign Ownership', 'Weekly Mentorship'],
    ],
    salaryBands: [
      [300000, 480000],
      [360000, 580000],
      [420000, 680000],
      [500000, 820000],
    ],
    stipends: [8000, 10000, 12000, 15000, 18000, 20000],
  },
  {
    categoryId: 'cat_qa',
    jobRoles: [
      'QA Test Engineer',
      'Automation QA Engineer',
      'Manual Software Tester',
      'API Testing Engineer',
      'Quality Assurance Analyst',
      'SDET Associate',
      'Performance Test Engineer',
      'Mobile App QA Tester',
      'Release Quality Specialist',
    ],
    internRoles: [
      'Software Testing Intern',
      'QA Automation Intern',
      'Manual QA Intern',
      'API Testing Intern',
      'Playwright & Selenium Intern',
      'Mobile QA Testing Intern',
      'Quality Engineering Intern',
    ],
    skills: [
      ['Manual Testing', 'Test Cases', 'JIRA', 'SQL', 'API Testing'],
      ['Selenium', 'Java', 'TestNG', 'Git', 'REST API'],
      ['Playwright', 'TypeScript', 'Postman', 'CI/CD', 'Bug Tracking'],
      ['Postman', 'SQL', 'Regression Testing', 'Agile', 'Documentation'],
    ],
    qualifications: [
      'BCA / B.Sc CS / B.Tech / MCA',
      'B.Tech CSE / IT / Any CS Graduate',
      'BCA / B.Sc IT / Diploma in CS',
    ],
    focusAreas: [
      'end-to-end web and mobile regression suites',
      'API contract validation and Postman collections',
      'cross-browser responsive UI quality gates',
      'automated smoke tests integrated with CI pipelines',
      'defect triage and release sign-off workflows',
    ],
    jobDescription: (role, focus, location) =>
      `Protect product reliability in ${location} as a ${role} owning ${focus}. Partner with engineers to catch edge cases early and raise release quality across every sprint.`,
    responsibilities: [
      'Author clear test plans, regression checklists, and automated test scripts.',
      'Execute functional, UI, and API validations across staging builds.',
      'Log reproducible bug reports in JIRA with clear steps and evidence.',
      'Verify fixes promptly and support final pre-release sign-off.',
    ],
    internDescription: (role, focus, months) =>
      `Practical ${months}-month ${role} internship centered on ${focus}. Learn professional QA workflows, Postman API checks, and UI test automation.`,
    perks: [
      ['Completion Certificate', 'QA Mentorship', 'Flexible Hours', 'PPO Opportunity'],
      ['Certificate', '5-Day Work Week', 'Letter of Recommendation'],
      ['Completion Certificate', 'Automation Lab Access', 'Remote Options'],
    ],
    salaryBands: [
      [340000, 520000],
      [400000, 640000],
      [460000, 760000],
      [560000, 920000],
    ],
    stipends: [10000, 12000, 14000, 16000, 18000, 22000],
  },
  {
    categoryId: 'cat_security',
    jobRoles: [
      'SOC Security Analyst',
      'Cybersecurity Associate',
      'Application Security Engineer',
      'IAM Operations Analyst',
      'Vulnerability Assessment Analyst',
      'Network Security Engineer',
      'GRC Compliance Associate',
      'Cloud Security Analyst',
      'InfoSec Monitoring Specialist',
    ],
    internRoles: [
      'Cybersecurity Intern',
      'SOC Operations Intern',
      'VAPT Security Intern',
      'AppSec Review Intern',
      'InfoSec Compliance Intern',
      'Network Security Intern',
      'Cloud Security Intern',
    ],
    skills: [
      ['Networking', 'Linux', 'SIEM', 'Incident Response', 'Security Fundamentals'],
      ['OWASP Top 10', 'Burp Suite', 'Python', 'Web Security', 'HTTP'],
      ['IAM', 'Cloud Security', 'AWS', 'Audit Logs', 'Compliance'],
      ['Vulnerability Scanning', 'Firewalls', 'TCP/IP', 'Documentation'],
    ],
    qualifications: [
      'B.Tech CSE / Cybersecurity / BCA / MCA',
      'B.Sc Cyber Security / B.Tech IT / ECE',
      'BCA / B.Tech with Security Fundamentals',
    ],
    focusAreas: [
      'SIEM alert triage and incident response playbooks',
      'web application OWASP vulnerability assessments',
      'identity access reviews and audit readiness',
      'cloud posture monitoring and log hygiene',
      'endpoint security policies and threat reporting',
    ],
    jobDescription: (role, focus, location) =>
      `Strengthen platform defenses in ${location} as a ${role} specializing in ${focus}. Work with senior defenders to monitor threats, assess risk, and improve security controls.`,
    responsibilities: [
      'Monitor security logs and escalate verified anomalies using SOC playbooks.',
      'Assist with scheduled vulnerability scans and remediation verification.',
      'Review web endpoints and configurations against OWASP and IAM checklists.',
      'Maintain clear audit documentation and incident post-mortem summaries.',
    ],
    internDescription: (role, focus, months) =>
      `Structured ${months}-month ${role} internship covering ${focus}. Practice ethical assessment checklists, log triage, and secure coding reviews with mentors.`,
    perks: [
      ['Completion Certificate', 'Security Mentorship', 'PPO Evaluation'],
      ['Certificate', 'Sandbox Lab Access', 'Letter of Recommendation'],
      ['Completion Certificate', '5-Day Work Week', 'Hybrid Flexibility'],
    ],
    salaryBands: [
      [420000, 680000],
      [500000, 820000],
      [600000, 980000],
      [720000, 1250000],
    ],
    stipends: [12000, 15000, 18000, 22000, 25000, 30000],
  },
  {
    categoryId: 'cat_mobile',
    jobRoles: [
      'Flutter Mobile Developer',
      'Android Kotlin Developer',
      'React Native Developer',
      'iOS Swift Developer',
      'Cross-Platform App Developer',
      'Mobile Engineering Associate',
      'Mobile UI Developer',
      'Mobile SDK Integration Engineer',
    ],
    internRoles: [
      'Flutter App Development Intern',
      'Android Development Intern',
      'React Native Intern',
      'iOS Swift Intern',
      'Mobile Engineering Intern',
      'Cross-Platform Mobile Intern',
    ],
    skills: [
      ['Flutter', 'Dart', 'REST API', 'Firebase', 'Git'],
      ['Kotlin', 'Android SDK', 'Jetpack Compose', 'JSON', 'SQLite'],
      ['React Native', 'TypeScript', 'Redux', 'REST API', 'Mobile UI'],
      ['Swift', 'SwiftUI', 'Xcode', 'REST API', 'Git'],
    ],
    qualifications: [
      'B.Tech / BCA / MCA / B.Sc CS',
      'B.E CSE / IT or Equivalent App Portfolio',
      'BCA / MCA / Final-Year Graduate',
    ],
    focusAreas: [
      'consumer Android and iOS companion apps',
      'offline-first field operations mobile tools',
      'push notification, auth, and payment SDK flows',
      'smooth animations and accessible mobile navigation',
      'Play Store and App Store release automation',
    ],
    jobDescription: (role, focus, location) =>
      `Build fast, reliable mobile experiences from ${location} as a ${role} working on ${focus}. Collaborate with backend and design peers from feature spec to store release.`,
    responsibilities: [
      'Implement smooth mobile screens, state management, and REST API bindings.',
      'Optimize startup time, memory usage, and offline caching across devices.',
      'Write unit/widget tests and fix platform-specific layout or crash reports.',
      'Support build signing, beta testing, and app store release checklists.',
    ],
    internDescription: (role, focus, months) =>
      `Hands-on ${months}-month ${role} internship contributing to ${focus}. Ship real mobile screens, debug API integrations, and learn clean mobile architecture.`,
    perks: [
      ['Completion Certificate', 'Device Testing Kit', 'Weekly Mentorship', 'PPO Track'],
      ['Certificate', 'Flexible Hours', 'Letter of Recommendation'],
      ['Completion Certificate', 'Remote Options', 'Senior Code Reviews'],
    ],
    salaryBands: [
      [380000, 620000],
      [460000, 760000],
      [540000, 900000],
      [660000, 1120000],
    ],
    stipends: [10000, 12000, 15000, 18000, 22000, 26000],
  },
];

function futureDateISO(daysFromNow: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function pastTimestampISO(hoursAgo: number): string {
  const d = new Date(Date.UTC(2026, 11, 22, 12, 0, 0));
  d.setUTCHours(d.getUTCHours() - hoursAgo);
  return d.toISOString();
}

/**
 * Generates deterministic job vacancies from startIndex through targetTotal (inclusive).
 * E.g. startIndex=19, targetTotal=1500 produces 1,482 additional postings (job_19 .. job_1500).
 */
export function generateBulkJobs(startIndex = 19, targetTotal = 1500): BulkJobPosting[] {
  const result: BulkJobPosting[] = [];
  for (let i = startIndex; i <= targetTotal; i++) {
    const bp = BLUEPRINTS[(i - startIndex) % BLUEPRINTS.length];
    const companyId = COMPANIES[(i * 3 + Math.floor(i / 8)) % COMPANIES.length];
    const location = CITIES[(i * 5 + Math.floor(i / 11)) % CITIES.length];
    const workMode = WORK_MODES[(i * 2 + Math.floor(i / 5)) % WORK_MODES.length];
    const experienceLevel = EXPERIENCE_LEVELS[(i + Math.floor(i / 7)) % EXPERIENCE_LEVELS.length];
    const qualification = bp.qualifications[(i * 2) % bp.qualifications.length];
    const baseRole = bp.jobRoles[(Math.floor(i / 8) + i) % bp.jobRoles.length];
    const prefix = JOB_PREFIXES[(i * 7 + Math.floor(i / 13)) % JOB_PREFIXES.length];
    const title = prefix ? `${prefix} ${baseRole}` : baseRole;
    const skills = bp.skills[(i + Math.floor(i / 6)) % bp.skills.length];
    const focus = bp.focusAreas[(i * 3 + Math.floor(i / 9)) % bp.focusAreas.length];
    const band = bp.salaryBands[(i + Math.floor(i / 10)) % bp.salaryBands.length];
    const bump = ((i % 5) * 15000);
    const salaryMin = band[0] + bump;
    const salaryMax = band[1] + bump;
    const openings = 1 + ((i * 3) % 8);
    const deadlineDays = 14 + ((i * 7) % 75);
    const hoursAgo = 2 + (i % 720);

    result.push({
      id: `job_${i}`,
      companyId,
      employerUserId: 'seed_employer',
      categoryId: bp.categoryId,
      title,
      location,
      workMode,
      experienceLevel,
      qualification,
      salaryMin,
      salaryMax,
      salaryCurrency: 'INR',
      skillsRequired: [...skills],
      description: bp.jobDescription(title, focus, location),
      responsibilities: [...bp.responsibilities],
      openings,
      deadline: futureDateISO(deadlineDays),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: pastTimestampISO(hoursAgo),
    });
  }
  return result;
}

/**
 * Generates deterministic internship positions from startIndex through targetTotal (inclusive).
 * E.g. startIndex=15, targetTotal=1500 produces 1,486 additional postings (int_15 .. int_1500).
 */
export function generateBulkInternships(startIndex = 15, targetTotal = 1500): BulkInternshipPosting[] {
  const durations = [2, 3, 4, 6];
  const result: BulkInternshipPosting[] = [];
  for (let i = startIndex; i <= targetTotal; i++) {
    const bp = BLUEPRINTS[(i - startIndex) % BLUEPRINTS.length];
    const companyId = COMPANIES[(i * 5 + Math.floor(i / 6)) % COMPANIES.length];
    const location = CITIES[(i * 4 + Math.floor(i / 9)) % CITIES.length];
    const workMode = WORK_MODES[(i + Math.floor(i / 4)) % WORK_MODES.length];
    const durationMonths = durations[(i * 3 + Math.floor(i / 7)) % durations.length];
    const qualification = bp.qualifications[(i + 1) % bp.qualifications.length];
    const title = bp.internRoles[(Math.floor(i / 8) + i * 2) % bp.internRoles.length];
    const skills = bp.skills[(i * 2 + Math.floor(i / 5)) % bp.skills.length];
    const focus = bp.focusAreas[(i * 2 + Math.floor(i / 7)) % bp.focusAreas.length];
    const stipendMonthly = bp.stipends[(i + Math.floor(i / 8)) % bp.stipends.length];
    const perks = bp.perks[(i + Math.floor(i / 6)) % bp.perks.length];
    const openings = 1 + ((i * 2) % 6);
    const deadlineDays = 10 + ((i * 5) % 65);
    const hoursAgo = 3 + (i % 700);

    result.push({
      id: `int_${i}`,
      companyId,
      employerUserId: 'seed_employer',
      categoryId: bp.categoryId,
      title,
      location,
      workMode,
      durationMonths,
      qualification,
      stipendMonthly,
      currency: 'INR',
      skillsRequired: [...skills],
      description: bp.internDescription(title, focus, durationMonths),
      perks: [...perks],
      openings,
      deadline: futureDateISO(deadlineDays),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: pastTimestampISO(hoursAgo),
    });
  }
  return result;
}
