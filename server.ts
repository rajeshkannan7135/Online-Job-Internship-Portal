import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { generateBulkInternships, generateBulkJobs } from './bulkListings.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const RESUMES_DIR = path.resolve(DATA_DIR, 'resumes');
const DB_PATH = path.resolve(DATA_DIR, 'careerconnect_db.json');

fs.mkdirSync(RESUMES_DIR, { recursive: true });

// ---- Types (erasable TS syntax for Node 22+ native execution & tsx) ----
type UserRole = 'student' | 'employer' | 'admin';
type ApprovalStatus = 'pending' | 'approved' | 'rejected';
type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';
type WorkMode = 'Onsite' | 'Hybrid' | 'Remote';

interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  year: string;
  grade: string;
}

interface StudentProfile {
  userId: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  education: EducationEntry[];
  portfolioUrl: string;
  linkedinUrl: string;
  activeResumeId: string | null;
  updatedAt: string;
}

interface EmployerProfile {
  userId: string;
  companyId: string;
  designation: string;
  phone: string;
  updatedAt: string;
}

interface Company {
  id: string;
  name: string;
  industry: string;
  website: string;
  location: string;
  size: string;
  contactEmail: string;
  description: string;
  foundedYear: string;
  isVerified: boolean;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

interface JobPosting {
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
  approvalStatus: ApprovalStatus;
  isOpen: boolean;
  createdAt: string;
}

interface InternshipPosting {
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
  approvalStatus: ApprovalStatus;
  isOpen: boolean;
  createdAt: string;
}

interface ResumeFolder {
  id: string;
  studentUserId: string;
  name: string;
  createdAt: string;
}

interface ResumeRecord {
  id: string;
  studentUserId: string;
  originalName: string;
  storedFileName: string;
  sizeBytes: number;
  folderId: string | null;
  uploadedAt: string;
}

interface StatusHistoryEntry {
  status: ApplicationStatus;
  note: string;
  timestamp: string;
}

interface StoredApplication {
  id: string;
  type: 'job' | 'internship';
  postingId: string;
  studentUserId: string;
  resumeId: string | null;
  coverLetter: string;
  availability: string;
  status: ApplicationStatus;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  linkView: string;
  linkId?: string;
  createdAt: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface PasswordResetToken {
  id: string;
  userId: string;
  email: string;
  tokenHash: string;
  expiresAt: number;
  used: boolean;
  createdAt: string;
}

interface CareerConnectDB {
  users: StoredUser[];
  studentProfiles: StudentProfile[];
  employerProfiles: EmployerProfile[];
  companies: Company[];
  categories: Category[];
  jobPostings: JobPosting[];
  internshipPostings: InternshipPosting[];
  jobApplications: StoredApplication[];
  internshipApplications: StoredApplication[];
  resumes: ResumeRecord[];
  resumeFolders: ResumeFolder[];
  notifications: NotificationItem[];
  contactMessages: ContactMessage[];
  passwordResetTokens?: PasswordResetToken[];
  adminConfig: {
    claimed: boolean;
    passwordHash: string | null;
    email: string;
  };
}

// ---- Security helpers ----
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function verifyEnvPasscode(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function safeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function safeFilename(raw: string): string {
  const base = path.basename(raw).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.toLowerCase().endsWith('.pdf') ? base.slice(0, 120) : `${base.slice(0, 110)}.pdf`;
}

function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeUser(u: StoredUser) {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
  };
}

// ---- In-memory session store (Bearer tokens held only in client React memory) ----
interface SessionInfo {
  userId: string;
  role: UserRole;
  expiresAt: number;
}
const sessions = new Map<string, SessionInfo>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

function createSession(userId: string, role: UserRole): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, role, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function getSessionFromReq(req: express.Request): SessionInfo | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const sess = sessions.get(token);
  if (!sess) return null;
  if (sess.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return sess;
}

// ---- Seed initial realistic catalog data (no hardcoded plaintext passwords) ----
function createInitialDB(): CareerConnectDB {
  const now = new Date().toISOString();
  const futureDate = (days: number) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const categories: Category[] = [
    { id: 'cat_software', name: 'Software Engineering', description: 'Full-stack, backend, frontend, and systems roles', createdAt: now },
    { id: 'cat_data', name: 'Data & Analytics', description: 'Data science, BI reporting, SQL, and machine learning', createdAt: now },
    { id: 'cat_design', name: 'UI/UX Design', description: 'Product design, prototyping, and visual interfaces', createdAt: now },
    { id: 'cat_cloud', name: 'Cloud & DevOps', description: 'Infrastructure, CI/CD, security, and cloud operations', createdAt: now },
    { id: 'cat_marketing', name: 'Digital Marketing', description: 'Growth, SEO, content strategy, and analytics', createdAt: now },
    { id: 'cat_qa', name: 'QA & Testing', description: 'Automated testing, manual QA, and release quality', createdAt: now },
    { id: 'cat_security', name: 'Cybersecurity', description: 'Security operations, vulnerability analysis, and compliance', createdAt: now },
    { id: 'cat_mobile', name: 'Mobile Development', description: 'Android, iOS, Flutter, and React Native engineering', createdAt: now },
  ];

  const companies: Company[] = [
    {
      id: 'comp_veridian',
      name: 'Veridian Cloud Systems',
      industry: 'Cloud Infrastructure',
      website: 'https://veridiancloud.example',
      location: 'Bengaluru',
      size: '250-500 employees',
      contactEmail: 'careers@veridiancloud.example',
      description: 'Enterprise cloud platform engineering distributed data services, observability pipelines, and developer tooling for modern teams.',
      foundedYear: '2018',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_meridian',
      name: 'Meridian FinTech Labs',
      industry: 'Financial Technology',
      website: 'https://meridianfintech.example',
      location: 'Mumbai',
      size: '100-250 employees',
      contactEmail: 'talent@meridianfintech.example',
      description: 'Building fast, compliant payment rails, merchant dashboards, and real-time fraud monitoring systems across South Asia.',
      foundedYear: '2020',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_bluepeak',
      name: 'BluePeak Digital',
      industry: 'Product Engineering',
      website: 'https://bluepeakdigital.example',
      location: 'Hyderabad',
      size: '50-100 employees',
      contactEmail: 'hiring@bluepeakdigital.example',
      description: 'Full-cycle software consultancy designing web portals, mobile apps, and internal enterprise workflows.',
      foundedYear: '2019',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_northstar',
      name: 'Northstar Analytics',
      industry: 'Data & Business Intelligence',
      website: 'https://northstaranalytics.example',
      location: 'Chennai',
      size: '100-250 employees',
      contactEmail: 'jobs@northstaranalytics.example',
      description: 'Helping retail and healthcare organizations turn raw operational databases into clear forecasting dashboards.',
      foundedYear: '2017',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_kestrel',
      name: 'Kestrel Mobility',
      industry: 'Connected Transport',
      website: 'https://kestrelmobility.example',
      location: 'Pune',
      size: '50-100 employees',
      contactEmail: 'hr@kestrelmobility.example',
      description: 'Smart campus shuttles and electric fleet scheduling software built with Python, React, and relational telemetry stores.',
      foundedYear: '2021',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_harbor',
      name: 'HarborHealth Systems',
      industry: 'HealthTech Software',
      website: 'https://harborhealth.example',
      location: 'Kochi',
      size: '100-250 employees',
      contactEmail: 'people@harborhealth.example',
      description: 'Digital patient portals, appointment scheduling platforms, and clinical reporting software built for regional hospitals.',
      foundedYear: '2019',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_ironshield',
      name: 'IronShield Cyber',
      industry: 'Cybersecurity',
      website: 'https://ironshield.example',
      location: 'Delhi NCR',
      size: '50-150 employees',
      contactEmail: 'careers@ironshield.example',
      description: 'Application security auditing, cloud posture monitoring, and managed SOC services for fintech and SaaS teams.',
      foundedYear: '2020',
      isVerified: true,
      createdAt: now,
    },
    {
      id: 'comp_stratos',
      name: 'Stratos Retail Tech',
      industry: 'E-Commerce Platforms',
      website: 'https://stratosretail.example',
      location: 'Kolkata',
      size: '200-500 employees',
      contactEmail: 'recruiting@stratosretail.example',
      description: 'Omnichannel storefront, inventory management, and mobile checkout engineering for fast-growing consumer brands.',
      foundedYear: '2016',
      isVerified: true,
      createdAt: now,
    },
  ];

  const jobPostings: JobPosting[] = [
    {
      id: 'job_1',
      companyId: 'comp_veridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Junior Python Django Developer',
      location: 'Bengaluru',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Sc CS / B.Tech',
      salaryMin: 420000,
      salaryMax: 650000,
      salaryCurrency: 'INR',
      skillsRequired: ['Python', 'Django', 'MySQL', 'HTML', 'CSS', 'REST API'],
      description: 'Join our core web platform team to build database-backed internal portals, RESTful endpoints, and responsive user dashboards using Python Django and MySQL.',
      responsibilities: [
        'Design normalized Django models and manage schema migrations.',
        'Develop clean server views, form validation, and authentication workflows.',
        'Collaborate with frontend developers to integrate Bootstrap and JS interfaces.',
        'Write unit tests and assist in code reviews and bug fixes.',
      ],
      openings: 4,
      deadline: futureDate(28),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_2',
      companyId: 'comp_meridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Full-Stack Web Developer (Fresher)',
      location: 'Mumbai',
      workMode: 'Onsite',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / MCA / B.Tech CS',
      salaryMin: 480000,
      salaryMax: 720000,
      salaryCurrency: 'INR',
      skillsRequired: ['JavaScript', 'React', 'Python', 'SQL', 'Git', 'Bootstrap'],
      description: 'Work alongside senior engineers on merchant onboarding portals, reconciliation screens, and high-availability APIs serving thousands of small businesses.',
      responsibilities: [
        'Build responsive forms, search filters, and data tables.',
        'Connect UI screens to secure backend endpoints with proper error states.',
        'Optimize SQL queries and participate in sprint planning.',
      ],
      openings: 3,
      deadline: futureDate(22),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_3',
      companyId: 'comp_northstar',
      employerUserId: 'seed_employer',
      categoryId: 'cat_data',
      title: 'Associate Data Analyst',
      location: 'Chennai',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-2 yrs)',
      qualification: 'BCA / B.Sc Data Science / B.Com CA',
      salaryMin: 380000,
      salaryMax: 560000,
      salaryCurrency: 'INR',
      skillsRequired: ['SQL', 'MySQL', 'Excel', 'Python', 'Data Visualization'],
      description: 'Analyze operational trends, prepare executive weekly reports, and maintain normalized reporting views in MySQL for client teams.',
      responsibilities: [
        'Write complex SQL joins, aggregations, and validation scripts.',
        'Clean incoming datasets and build repeatable dashboard reports.',
        'Present clear analytical summaries to project managers.',
      ],
      openings: 2,
      deadline: futureDate(35),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_4',
      companyId: 'comp_bluepeak',
      employerUserId: 'seed_employer',
      categoryId: 'cat_design',
      title: 'Junior UI/UX Designer',
      location: 'Hyderabad',
      workMode: 'Remote',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'Any Graduate with Portfolio',
      salaryMin: 360000,
      salaryMax: 540000,
      salaryCurrency: 'INR',
      skillsRequired: ['Figma', 'HTML', 'CSS', 'Bootstrap', 'Wireframing'],
      description: 'Craft accessible web layouts, design systems, and interactive prototypes for education and recruitment web portals.',
      responsibilities: [
        'Translate business requirements into wireframes and crisp mockups.',
        'Ensure WCAG contrast and mobile-first responsive breakpoints.',
        'Collaborate closely with frontend developers during handoff.',
      ],
      openings: 2,
      deadline: futureDate(19),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_5',
      companyId: 'comp_veridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_cloud',
      title: 'Junior Cloud Support Engineer',
      location: 'Bengaluru',
      workMode: 'Onsite',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Sc IT / B.Tech',
      salaryMin: 400000,
      salaryMax: 600000,
      salaryCurrency: 'INR',
      skillsRequired: ['Linux', 'Networking', 'SQL', 'Python', 'Docker'],
      description: 'Support customer cloud deployments, monitor database health, troubleshoot access configurations, and document deployment playbooks.',
      responsibilities: [
        'Respond to deployment tickets and diagnose server logs.',
        'Automate routine backup checks using Python scripts.',
        'Assist senior SREs with MySQL upgrades and SSL renewals.',
      ],
      openings: 5,
      deadline: futureDate(30),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_6',
      companyId: 'comp_kestrel',
      employerUserId: 'seed_employer',
      categoryId: 'cat_qa',
      title: 'QA Automation Engineer Trainee',
      location: 'Pune',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Sc CS / MCA',
      salaryMin: 340000,
      salaryMax: 500000,
      salaryCurrency: 'INR',
      skillsRequired: ['Selenium', 'Python', 'Manual Testing', 'SQL', 'API Testing'],
      description: 'Verify web application workflows, execute regression suites, and automate end-to-end tests for fleet scheduling portals.',
      responsibilities: [
        'Prepare detailed test cases from functional specifications.',
        'Track defects clearly and retest resolved builds.',
        'Automate critical login, search, and booking journeys.',
      ],
      openings: 3,
      deadline: futureDate(24),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_7',
      companyId: 'comp_meridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_marketing',
      title: 'Digital Marketing Executive',
      location: 'Mumbai',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-2 yrs)',
      qualification: 'BBA / BCA / Any Graduate',
      salaryMin: 320000,
      salaryMax: 480000,
      salaryCurrency: 'INR',
      skillsRequired: ['SEO', 'Google Analytics', 'Content Writing', 'Social Media'],
      description: 'Drive organic student and business signups through technical SEO audits, campaign tracking, and crisp product communications.',
      responsibilities: [
        'Manage keyword research and landing page optimization.',
        'Report monthly conversion funnels using analytics dashboards.',
        'Coordinate product newsletters and employer spotlight posts.',
      ],
      openings: 2,
      deadline: futureDate(40),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_8',
      companyId: 'comp_bluepeak',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Database & Backend Trainee (MySQL)',
      location: 'Hyderabad',
      workMode: 'Onsite',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / MCA / B.Tech IT',
      salaryMin: 390000,
      salaryMax: 580000,
      salaryCurrency: 'INR',
      skillsRequired: ['MySQL', 'SQL', 'Database Design', 'Python', 'Django'],
      description: 'Specialize in schema normalization, stored procedures, indexing strategies, and Django ORM tuning for high-volume client portals.',
      responsibilities: [
        'Model relational schemas with clear foreign keys and constraints.',
        'Diagnose slow queries and propose indexing improvements.',
        'Maintain backup scripts and data migration checklists.',
      ],
      openings: 2,
      deadline: futureDate(26),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_9',
      companyId: 'comp_harbor',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Junior React & TypeScript Engineer',
      location: 'Kochi',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Tech CS / MCA',
      salaryMin: 400000,
      salaryMax: 620000,
      salaryCurrency: 'INR',
      skillsRequired: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'REST API'],
      description: 'Build responsive patient scheduling screens, lab report views, and accessible clinical forms used by doctors and staff daily.',
      responsibilities: [
        'Implement reusable React components with clean responsive layouts.',
        'Integrate frontend forms with authenticated REST endpoints.',
        'Resolve cross-browser layout bugs across desktop and tablet screens.',
      ],
      openings: 4,
      deadline: futureDate(29),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_10',
      companyId: 'comp_ironshield',
      employerUserId: 'seed_employer',
      categoryId: 'cat_security',
      title: 'SOC Analyst Trainee (Level 1)',
      location: 'Delhi NCR',
      workMode: 'Onsite',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Sc IT / B.Tech Cyber',
      salaryMin: 420000,
      salaryMax: 640000,
      salaryCurrency: 'INR',
      skillsRequired: ['Networking', 'Linux', 'SIEM', 'Security Basics', 'Python'],
      description: 'Monitor security alerts, triage suspicious login patterns, and document incident response checklists for client cloud deployments.',
      responsibilities: [
        'Review daily security logs and escalate confirmed anomalies.',
        'Verify firewall and access policy baselines on Linux servers.',
        'Maintain incident documentation and weekly threat summaries.',
      ],
      openings: 3,
      deadline: futureDate(31),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_11',
      companyId: 'comp_stratos',
      employerUserId: 'seed_employer',
      categoryId: 'cat_mobile',
      title: 'Junior Flutter Mobile Developer',
      location: 'Kolkata',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / MCA / B.Tech CS',
      salaryMin: 380000,
      salaryMax: 580000,
      salaryCurrency: 'INR',
      skillsRequired: ['Flutter', 'Dart', 'REST API', 'Git', 'Firebase'],
      description: 'Develop cross-platform Android and iOS shopping workflows, barcode scanners, and order tracking screens for retail partners.',
      responsibilities: [
        'Translate Figma mobile screens into responsive Flutter widgets.',
        'Connect catalog and cart screens to backend order APIs.',
        'Assist with Play Store and TestFlight beta releases.',
      ],
      openings: 3,
      deadline: futureDate(23),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_12',
      companyId: 'comp_northstar',
      employerUserId: 'seed_employer',
      categoryId: 'cat_data',
      title: 'Junior BI & Power BI Developer',
      location: 'Chennai',
      workMode: 'Remote',
      experienceLevel: 'Fresher (0-2 yrs)',
      qualification: 'BCA / B.Sc Data Science / MCA',
      salaryMin: 400000,
      salaryMax: 600000,
      salaryCurrency: 'INR',
      skillsRequired: ['Power BI', 'SQL', 'MySQL', 'Excel', 'DAX'],
      description: 'Create interactive sales, inventory, and retention dashboards backed by clean SQL views for retail and healthcare clients.',
      responsibilities: [
        'Build data models and DAX KPI measures in Power BI.',
        'Validate dashboard totals against source MySQL tables.',
        'Automate scheduled data refreshes and stakeholder reports.',
      ],
      openings: 3,
      deadline: futureDate(27),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_13',
      companyId: 'comp_kestrel',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Python Backend API Engineer (Entry Level)',
      location: 'Pune',
      workMode: 'Remote',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Sc CS / B.Tech',
      salaryMin: 460000,
      salaryMax: 680000,
      salaryCurrency: 'INR',
      skillsRequired: ['Python', 'Django', 'FastAPI', 'PostgreSQL', 'Git', 'Docker'],
      description: 'Engineer reliable dispatch, route calculation, and rider notification APIs supporting campus shuttle fleets across India.',
      responsibilities: [
        'Write typed API endpoints with request validation and logging.',
        'Optimize geospatial and schedule lookup SQL queries.',
        'Participate in automated testing and CI/CD reviews.',
      ],
      openings: 4,
      deadline: futureDate(33),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_14',
      companyId: 'comp_veridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_cloud',
      title: 'Associate DevOps & Release Engineer',
      location: 'Bengaluru',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Tech / MCA',
      salaryMin: 500000,
      salaryMax: 750000,
      salaryCurrency: 'INR',
      skillsRequired: ['Linux', 'Docker', 'GitHub Actions', 'Python', 'AWS'],
      description: 'Help automate build pipelines, staging deployments, and database backup checks for enterprise cloud microservices.',
      responsibilities: [
        'Maintain CI/CD workflow definitions and deployment checks.',
        'Monitor container uptime and memory metrics.',
        'Document release procedures and rollback steps.',
      ],
      openings: 2,
      deadline: futureDate(36),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_15',
      companyId: 'comp_harbor',
      employerUserId: 'seed_employer',
      categoryId: 'cat_qa',
      title: 'Software QA & Usability Tester',
      location: 'Kochi',
      workMode: 'Onsite',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Sc CS / Any Graduate',
      salaryMin: 330000,
      salaryMax: 490000,
      salaryCurrency: 'INR',
      skillsRequired: ['Manual Testing', 'API Testing', 'Postman', 'SQL', 'Bug Tracking'],
      description: 'Ensure accuracy and reliability across hospital appointment portals, billing screens, and notification workflows before every release.',
      responsibilities: [
        'Execute functional, regression, and mobile responsiveness checks.',
        'Verify API payloads using Postman and check database states.',
        'File crisp reproducible defect reports for developers.',
      ],
      openings: 3,
      deadline: futureDate(21),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_16',
      companyId: 'comp_stratos',
      employerUserId: 'seed_employer',
      categoryId: 'cat_marketing',
      title: 'Growth & Performance Marketing Analyst',
      location: 'Kolkata',
      workMode: 'Remote',
      experienceLevel: 'Fresher (0-2 yrs)',
      qualification: 'BBA / BCA / B.Com',
      salaryMin: 350000,
      salaryMax: 520000,
      salaryCurrency: 'INR',
      skillsRequired: ['Google Analytics', 'SEO', 'Excel', 'SQL', 'Content Strategy'],
      description: 'Measure campaign conversion funnels, analyze storefront drop-offs, and collaborate with design teams to improve signup rates.',
      responsibilities: [
        'Track weekly traffic and checkout funnel metrics.',
        'Support SEO audits and landing page experiments.',
        'Prepare concise campaign ROI reports for leadership.',
      ],
      openings: 2,
      deadline: futureDate(38),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_17',
      companyId: 'comp_ironshield',
      employerUserId: 'seed_employer',
      categoryId: 'cat_security',
      title: 'Junior Application Security Analyst',
      location: 'Delhi NCR',
      workMode: 'Hybrid',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Tech CS / MCA',
      salaryMin: 480000,
      salaryMax: 740000,
      salaryCurrency: 'INR',
      skillsRequired: ['OWASP', 'Python', 'Web Security', 'Networking', 'Linux'],
      description: 'Assist senior engineers in reviewing web application authentication flows, API permissions, and dependency vulnerability reports.',
      responsibilities: [
        'Perform structured OWASP Top 10 checks on staging web apps.',
        'Retest patched vulnerabilities and verify security headers.',
        'Collaborate with developers on secure coding checklists.',
      ],
      openings: 2,
      deadline: futureDate(29),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'job_18',
      companyId: 'comp_bluepeak',
      employerUserId: 'seed_employer',
      categoryId: 'cat_mobile',
      title: 'Android Developer Trainee (Kotlin)',
      location: 'Hyderabad',
      workMode: 'Onsite',
      experienceLevel: 'Fresher (0-1 yr)',
      qualification: 'BCA / B.Tech IT / MCA',
      salaryMin: 410000,
      salaryMax: 610000,
      salaryCurrency: 'INR',
      skillsRequired: ['Kotlin', 'Android', 'REST API', 'SQLite', 'Git'],
      description: 'Build clean native Android apps for logistics tracking, attendance management, and customer service portals.',
      responsibilities: [
        'Implement responsive UI screens following Material guidelines.',
        'Persist offline data securely with local caching.',
        'Write unit tests and debug crash logs.',
      ],
      openings: 3,
      deadline: futureDate(25),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
  ];

  const internshipPostings: InternshipPosting[] = [
    {
      id: 'int_1',
      companyId: 'comp_veridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Python Django Web Development Intern',
      location: 'Bengaluru',
      workMode: 'Remote',
      durationMonths: 6,
      qualification: 'Final-Year BCA / B.Sc CS / MCA',
      stipendMonthly: 18000,
      currency: 'INR',
      skillsRequired: ['Python', 'Django', 'HTML', 'CSS', 'MySQL'],
      description: 'Hands-on 6-month engineering internship building real modules for customer portals with dedicated mentor code reviews and PPO opportunity.',
      perks: ['Completion Certificate', 'Weekly Mentorship', 'Flexible Hours', 'Pre-Placement Offer (PPO)'],
      openings: 5,
      deadline: futureDate(20),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_2',
      companyId: 'comp_northstar',
      employerUserId: 'seed_employer',
      categoryId: 'cat_data',
      title: 'SQL & Business Analytics Intern',
      location: 'Chennai',
      workMode: 'Hybrid',
      durationMonths: 4,
      qualification: 'BCA / B.Sc CS / Statistics',
      stipendMonthly: 15000,
      currency: 'INR',
      skillsRequired: ['SQL', 'MySQL', 'Excel', 'Python', 'Power BI'],
      description: 'Assist analysts in transforming raw transactional tables into clean KPI dashboards and weekly forecasting models.',
      perks: ['Certificate', 'Letter of Recommendation', 'Stipend', 'Hybrid Schedule'],
      openings: 4,
      deadline: futureDate(18),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_3',
      companyId: 'comp_bluepeak',
      employerUserId: 'seed_employer',
      categoryId: 'cat_design',
      title: 'Product UI/UX Design Intern',
      location: 'Hyderabad',
      workMode: 'Remote',
      durationMonths: 3,
      qualification: 'Pursuing BCA / B.Des / Any Degree',
      stipendMonthly: 12000,
      currency: 'INR',
      skillsRequired: ['Figma', 'Bootstrap', 'CSS', 'Prototyping'],
      description: 'Design modern web forms, student dashboards, and responsive card layouts alongside senior designers.',
      perks: ['Portfolio Mentorship', 'Certificate', 'Remote Work'],
      openings: 3,
      deadline: futureDate(25),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_4',
      companyId: 'comp_meridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Frontend React & JavaScript Intern',
      location: 'Mumbai',
      workMode: 'Remote',
      durationMonths: 6,
      qualification: 'BCA / B.Tech / MCA Students',
      stipendMonthly: 20000,
      currency: 'INR',
      skillsRequired: ['JavaScript', 'React', 'HTML', 'CSS', 'REST API'],
      description: 'Build interactive dashboard screens, multi-filter search tables, and accessible forms in a fast-moving product team.',
      perks: ['Competitive Stipend', 'PPO Opportunity', 'Laptop Allowance', 'Certificate'],
      openings: 3,
      deadline: futureDate(21),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_5',
      companyId: 'comp_kestrel',
      employerUserId: 'seed_employer',
      categoryId: 'cat_qa',
      title: 'Software Testing & QA Intern',
      location: 'Pune',
      workMode: 'Hybrid',
      durationMonths: 3,
      qualification: 'Final-Year BCA / B.Sc IT',
      stipendMonthly: 11000,
      currency: 'INR',
      skillsRequired: ['Manual Testing', 'SQL', 'API Testing', 'Bug Tracking'],
      description: 'Gain practical experience testing live web portals across mobile, tablet, and desktop viewports.',
      perks: ['Certificate', 'QA Toolkit Training', 'Stipend'],
      openings: 2,
      deadline: futureDate(32),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_6',
      companyId: 'comp_veridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_cloud',
      title: 'Cloud & Linux Operations Intern',
      location: 'Bengaluru',
      workMode: 'Onsite',
      durationMonths: 6,
      qualification: 'BCA / B.Sc CS / B.Tech',
      stipendMonthly: 16000,
      currency: 'INR',
      skillsRequired: ['Linux', 'Git', 'Docker', 'Python', 'Networking'],
      description: 'Learn production deployment pipelines, container management, and automated monitoring from experienced infrastructure engineers.',
      perks: ['Certification Voucher', 'Mentorship', 'PPO Track'],
      openings: 2,
      deadline: futureDate(27),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_7',
      companyId: 'comp_harbor',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Full-Stack Web Engineering Intern',
      location: 'Kochi',
      workMode: 'Hybrid',
      durationMonths: 6,
      qualification: 'Final-Year BCA / MCA / B.Tech',
      stipendMonthly: 15000,
      currency: 'INR',
      skillsRequired: ['Python', 'Django', 'React', 'MySQL', 'Bootstrap'],
      description: 'Work on live healthcare portal modules including appointment booking, patient records, and PDF report exports.',
      perks: ['PPO Opportunity', 'Certificate', 'Mentor Reviews', 'Stipend'],
      openings: 4,
      deadline: futureDate(24),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_8',
      companyId: 'comp_ironshield',
      employerUserId: 'seed_employer',
      categoryId: 'cat_security',
      title: 'Cybersecurity & VAPT Intern',
      location: 'Delhi NCR',
      workMode: 'Remote',
      durationMonths: 4,
      qualification: 'BCA / B.Sc CS / B.Tech Cyber',
      stipendMonthly: 14000,
      currency: 'INR',
      skillsRequired: ['Networking', 'Linux', 'OWASP', 'Python', 'Web Security'],
      description: 'Shadow security analysts performing web portal vulnerability assessments, log reviews, and compliance audits.',
      perks: ['Certificate', 'Hands-on Labs', 'Letter of Recommendation'],
      openings: 3,
      deadline: futureDate(22),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_9',
      companyId: 'comp_stratos',
      employerUserId: 'seed_employer',
      categoryId: 'cat_mobile',
      title: 'Flutter Mobile App Intern',
      location: 'Kolkata',
      workMode: 'Remote',
      durationMonths: 3,
      qualification: 'BCA / MCA / B.Tech Students',
      stipendMonthly: 13000,
      currency: 'INR',
      skillsRequired: ['Flutter', 'Dart', 'Git', 'REST API'],
      description: 'Build retail storefront screens, wishlist features, and push notification handlers alongside mobile leads.',
      perks: ['Certificate', 'Remote Work', 'Portfolio Projects'],
      openings: 3,
      deadline: futureDate(26),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_10',
      companyId: 'comp_meridian',
      employerUserId: 'seed_employer',
      categoryId: 'cat_data',
      title: 'Data Engineering & ETL Intern',
      location: 'Mumbai',
      workMode: 'Hybrid',
      durationMonths: 6,
      qualification: 'BCA / B.Sc Data Science / B.Tech',
      stipendMonthly: 20000,
      currency: 'INR',
      skillsRequired: ['Python', 'SQL', 'MySQL', 'Pandas', 'Excel'],
      description: 'Design reliable data cleaning scripts and reporting pipelines supporting merchant settlement dashboards.',
      perks: ['Competitive Stipend', 'PPO Track', 'Mentorship'],
      openings: 2,
      deadline: futureDate(29),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_11',
      companyId: 'comp_kestrel',
      employerUserId: 'seed_employer',
      categoryId: 'cat_software',
      title: 'Backend Node.js & SQL Intern',
      location: 'Pune',
      workMode: 'Remote',
      durationMonths: 4,
      qualification: 'Final-Year BCA / B.Sc CS / MCA',
      stipendMonthly: 16000,
      currency: 'INR',
      skillsRequired: ['JavaScript', 'Node.js', 'SQL', 'REST API', 'Git'],
      description: 'Contribute to shuttle route scheduling APIs, rider pass validation services, and automated integration tests.',
      perks: ['Flexible Hours', 'Certificate', 'Stipend'],
      openings: 3,
      deadline: futureDate(23),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_12',
      companyId: 'comp_stratos',
      employerUserId: 'seed_employer',
      categoryId: 'cat_marketing',
      title: 'SEO & Digital Growth Intern',
      location: 'Kolkata',
      workMode: 'Remote',
      durationMonths: 3,
      qualification: 'BBA / BCA / Any Degree',
      stipendMonthly: 10000,
      currency: 'INR',
      skillsRequired: ['SEO', 'Google Analytics', 'Content Writing', 'Social Media'],
      description: 'Support keyword audits, landing page copywriting, and campaign reporting for retail partner launches.',
      perks: ['Certificate', 'Remote Flexibility', 'Stipend'],
      openings: 4,
      deadline: futureDate(35),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_13',
      companyId: 'comp_bluepeak',
      employerUserId: 'seed_employer',
      categoryId: 'cat_mobile',
      title: 'Android App Development Intern (Kotlin)',
      location: 'Hyderabad',
      workMode: 'Hybrid',
      durationMonths: 4,
      qualification: 'Final-Year BCA / B.Tech IT',
      stipendMonthly: 14000,
      currency: 'INR',
      skillsRequired: ['Kotlin', 'Android', 'XML', 'REST API', 'Git'],
      description: 'Build reusable Android components and assist in testing employee attendance and ticket tracking apps.',
      perks: ['Mentorship', 'Certificate', 'Hybrid Schedule'],
      openings: 2,
      deadline: futureDate(28),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
    {
      id: 'int_14',
      companyId: 'comp_northstar',
      employerUserId: 'seed_employer',
      categoryId: 'cat_design',
      title: 'Dashboard UI & Data Visualization Intern',
      location: 'Chennai',
      workMode: 'Remote',
      durationMonths: 3,
      qualification: 'BCA / B.Des / Any Degree',
      stipendMonthly: 12000,
      currency: 'INR',
      skillsRequired: ['Figma', 'HTML', 'CSS', 'Data Visualization'],
      description: 'Design clean chart layouts, filterable table views, and responsive executive dashboards in Figma and CSS.',
      perks: ['Design Mentorship', 'Certificate', 'Remote Work'],
      openings: 2,
      deadline: futureDate(30),
      approvalStatus: 'approved',
      isOpen: true,
      createdAt: now,
    },
  ];

  const expandedJobs: JobPosting[] = [...jobPostings, ...generateBulkJobs(19, 1500)];
  const expandedInternships: InternshipPosting[] = [
    ...internshipPostings,
    ...generateBulkInternships(15, 1500),
  ];

  return {
    users: [],
    studentProfiles: [],
    employerProfiles: [],
    companies,
    categories,
    jobPostings: expandedJobs,
    internshipPostings: expandedInternships,
    jobApplications: [],
    internshipApplications: [],
    resumes: [],
    resumeFolders: [],
    notifications: [],
    contactMessages: [],
    passwordResetTokens: [],
    adminConfig: {
      claimed: false,
      passwordHash: null,
      email: 'admin@careerconnect.local',
    },
  };
}

let db: CareerConnectDB;
if (fs.existsSync(DB_PATH)) {
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')) as CareerConnectDB;
    if (!db.adminConfig) {
      db.adminConfig = { claimed: false, passwordHash: null, email: 'admin@careerconnect.local' };
    }
    // Idempotently merge any newly added seed catalog entries without touching user records
    const seed = createInitialDB();
    let changed = false;
    if (!Array.isArray(db.resumeFolders)) {
      db.resumeFolders = [];
      changed = true;
    }
    if (!Array.isArray(db.passwordResetTokens)) {
      db.passwordResetTokens = [];
      changed = true;
    }
    for (const r of db.resumes) {
      if (r.folderId === undefined) {
        r.folderId = null;
        changed = true;
      }
    }
    const existingCatIds = new Set(db.categories.map((x) => x.id));
    for (const c of seed.categories) {
      if (!existingCatIds.has(c.id)) {
        db.categories.push(c);
        existingCatIds.add(c.id);
        changed = true;
      }
    }
    const existingCompanyIds = new Set(db.companies.map((x) => x.id));
    for (const co of seed.companies) {
      if (!existingCompanyIds.has(co.id)) {
        db.companies.push(co);
        existingCompanyIds.add(co.id);
        changed = true;
      }
    }
    const existingJobIds = new Set(db.jobPostings.map((x) => x.id));
    for (const j of seed.jobPostings) {
      if (!existingJobIds.has(j.id)) {
        db.jobPostings.push(j);
        existingJobIds.add(j.id);
        changed = true;
      }
    }
    const existingIntIds = new Set(db.internshipPostings.map((x) => x.id));
    for (const i of seed.internshipPostings) {
      if (!existingIntIds.has(i.id)) {
        db.internshipPostings.push(i);
        existingIntIds.add(i.id);
        changed = true;
      }
    }
    if (changed) saveDB();
  } catch {
    db = createInitialDB();
  }
} else {
  db = createInitialDB();
  saveDB();
}

function saveDB(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db), 'utf-8');
}

function addNotification(userId: string, title: string, message: string, linkView: string, linkId?: string) {
  if (!userId || userId === 'seed_employer') return;
  db.notifications.unshift({
    id: safeId('notif'),
    userId,
    title,
    message,
    isRead: false,
    linkView,
    linkId,
    createdAt: new Date().toISOString(),
  });
}

function computeSkillMatch(studentSkills: string[], requiredSkills: string[]) {
  if (!requiredSkills.length) return { matchScore: 0, matchedSkills: [] as string[] };
  const normStudent = new Set(studentSkills.map((s) => s.trim().toLowerCase()));
  const matched = requiredSkills.filter((r) => normStudent.has(r.trim().toLowerCase()));
  const score = Math.round((matched.length / requiredSkills.length) * 100);
  return { matchScore: score, matchedSkills: matched };
}

function enrichJob(j: JobPosting, studentSkills?: string[]) {
  const company = db.companies.find((c) => c.id === j.companyId);
  const category = db.categories.find((c) => c.id === j.categoryId);
  const applicantCount = db.jobApplications.filter((a) => a.postingId === j.id).length;
  const match = studentSkills ? computeSkillMatch(studentSkills, j.skillsRequired) : undefined;
  return {
    ...j,
    companyName: company?.name ?? 'Partner Company',
    companyVerified: company?.isVerified ?? false,
    companyLocation: company?.location ?? j.location,
    companyIndustry: company?.industry ?? 'Technology',
    categoryName: category?.name ?? 'General',
    applicantCount,
    ...(match ?? {}),
  };
}

function enrichInternship(i: InternshipPosting, studentSkills?: string[]) {
  const company = db.companies.find((c) => c.id === i.companyId);
  const category = db.categories.find((c) => c.id === i.categoryId);
  const applicantCount = db.internshipApplications.filter((a) => a.postingId === i.id).length;
  const match = studentSkills ? computeSkillMatch(studentSkills, i.skillsRequired) : undefined;
  return {
    ...i,
    companyName: company?.name ?? 'Partner Company',
    companyVerified: company?.isVerified ?? false,
    companyLocation: company?.location ?? i.location,
    companyIndustry: company?.industry ?? 'Technology',
    categoryName: category?.name ?? 'General',
    applicantCount,
    ...(match ?? {}),
  };
}

function enrichApplication(a: StoredApplication) {
  const student = db.users.find((u) => u.id === a.studentUserId);
  const studentProfile = db.studentProfiles.find((p) => p.userId === a.studentUserId);
  const resume = a.resumeId ? db.resumes.find((r) => r.id === a.resumeId) : null;
  if (a.type === 'job') {
    const posting = db.jobPostings.find((p) => p.id === a.postingId);
    const company = posting ? db.companies.find((c) => c.id === posting.companyId) : null;
    return {
      ...a,
      postingTitle: posting?.title ?? 'Removed Job',
      companyName: company?.name ?? 'Partner Company',
      location: posting?.location ?? '',
      workMode: posting?.workMode ?? 'Onsite',
      compensationLabel: posting
        ? `₹${(posting.salaryMin / 100000).toFixed(1)}–${(posting.salaryMax / 100000).toFixed(1)} LPA`
        : '',
      studentName: student?.fullName ?? 'Candidate',
      studentEmail: student?.email ?? '',
      studentPhone: studentProfile?.phone ?? '',
      studentHeadline: studentProfile?.headline ?? '',
      studentSkills: studentProfile?.skills ?? [],
      studentEducation: studentProfile?.education ?? [],
      resumeName: resume?.originalName ?? null,
    };
  }
  const posting = db.internshipPostings.find((p) => p.id === a.postingId);
  const company = posting ? db.companies.find((c) => c.id === posting.companyId) : null;
  return {
    ...a,
    postingTitle: posting?.title ?? 'Removed Internship',
    companyName: company?.name ?? 'Partner Company',
    location: posting?.location ?? '',
    workMode: posting?.workMode ?? 'Remote',
    compensationLabel: posting ? `₹${posting.stipendMonthly.toLocaleString('en-IN')}/mo` : '',
    studentName: student?.fullName ?? 'Candidate',
    studentEmail: student?.email ?? '',
    studentPhone: studentProfile?.phone ?? '',
    studentHeadline: studentProfile?.headline ?? '',
    studentSkills: studentProfile?.skills ?? [],
    studentEducation: studentProfile?.education ?? [],
    resumeName: resume?.originalName ?? null,
  };
}

function getStudentSkillsForReq(req: express.Request): string[] | undefined {
  const sess = getSessionFromReq(req);
  if (!sess || sess.role !== 'student') return undefined;
  return db.studentProfiles.find((p) => p.userId === sess.userId)?.skills;
}

// ---- Express App ----
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

// Security headers (iframe-safe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Middleware helpers
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const sess = getSessionFromReq(req);
  if (!sess) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  if (sess.role !== 'admin') {
    const user = db.users.find((u) => u.id === sess.userId);
    if (!user || !user.isActive) {
      res.status(403).json({ error: 'Your account is inactive or unavailable.' });
      return;
    }
  }
  (req as express.Request & { session: SessionInfo }).session = sess;
  next();
}

function requireRole(...roles: UserRole[]) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const sess = (req as express.Request & { session?: SessionInfo }).session;
    if (!sess || !roles.includes(sess.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}

// ---- Public Stats & Catalog ----
app.get('/api/public/stats', (_req, res) => {
  const categoryCounts: Record<string, { jobs: number; internships: number }> = {};
  for (const cat of db.categories) {
    categoryCounts[cat.id] = { jobs: 0, internships: 0 };
  }
  let activeJobs = 0;
  for (const j of db.jobPostings) {
    if (j.approvalStatus === 'approved' && j.isOpen) {
      activeJobs++;
      if (!categoryCounts[j.categoryId]) categoryCounts[j.categoryId] = { jobs: 0, internships: 0 };
      categoryCounts[j.categoryId].jobs++;
    }
  }
  let activeInternships = 0;
  for (const i of db.internshipPostings) {
    if (i.approvalStatus === 'approved' && i.isOpen) {
      activeInternships++;
      if (!categoryCounts[i.categoryId]) categoryCounts[i.categoryId] = { jobs: 0, internships: 0 };
      categoryCounts[i.categoryId].internships++;
    }
  }
  const verifiedCompanies = db.companies.filter((c) => c.isVerified).length;
  const studentsCount = db.users.filter((u) => u.role === 'student').length;
  const applicationsCount = db.jobApplications.length + db.internshipApplications.length;
  res.json({
    activeJobs,
    activeInternships,
    verifiedCompanies,
    categoriesCount: db.categories.length,
    studentsCount,
    applicationsCount,
    categoryCounts,
  });
});

app.get('/api/categories', (_req, res) => {
  res.json({ categories: db.categories });
});

app.get('/api/companies', (_req, res) => {
  res.json({ companies: db.companies.filter((c) => c.isVerified) });
});

// ---- Admin Auth Status & First-Run Claim ----
app.get('/api/auth/admin/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  res.json({
    envConfigured,
    needsSetup: !envConfigured && !db.adminConfig.claimed,
    claimed: db.adminConfig.claimed,
  });
});

app.post('/api/auth/admin/claim', (req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  if (envConfigured || db.adminConfig.claimed) {
    res.status(409).json({ error: 'Administrator credentials are already configured.' });
    return;
  }
  const password = String(req.body?.password ?? '');
  const email = String(req.body?.email ?? 'admin@careerconnect.local').trim().toLowerCase();
  if (password.length < 8) {
    res.status(400).json({ error: 'Choose an admin password of at least 8 characters.' });
    return;
  }
  db.adminConfig.passwordHash = hashPassword(password);
  db.adminConfig.email = email || 'admin@careerconnect.local';
  db.adminConfig.claimed = true;
  saveDB();

  const token = createSession('admin_root', 'admin');
  res.status(201).json({
    token,
    user: {
      id: 'admin_root',
      fullName: 'Portal Administrator',
      email: db.adminConfig.email,
      role: 'admin',
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  });
});

// ---- Registration & Login ----
app.post('/api/auth/register', (req, res) => {
  const role = req.body?.role === 'employer' ? 'employer' : 'student';
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const phone = String(req.body?.phone ?? '').trim();

  if (fullName.length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }
  if (db.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const now = new Date().toISOString();
  const userId = safeId('usr');
  const user: StoredUser = {
    id: userId,
    fullName,
    email,
    passwordHash: hashPassword(password),
    role,
    isActive: true,
    createdAt: now,
  };
  db.users.push(user);

  if (role === 'student') {
    const location = String(req.body?.location ?? 'Bengaluru').trim();
    const degree = String(req.body?.degree ?? 'BCA').trim();
    const institution = String(req.body?.institution ?? '').trim();
    const rawSkills = Array.isArray(req.body?.skills)
      ? req.body.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
      : String(req.body?.skills ?? '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    db.studentProfiles.push({
      userId,
      phone,
      location,
      headline: String(req.body?.headline ?? `${degree} Candidate`).trim(),
      bio: '',
      skills: rawSkills.slice(0, 20),
      education: institution
        ? [{ id: safeId('edu'), degree, institution, year: String(req.body?.year ?? '2026'), grade: '' }]
        : [],
      portfolioUrl: '',
      linkedinUrl: '',
      activeResumeId: null,
      updatedAt: now,
    });
    addNotification(
      userId,
      'Welcome to CareerConnect',
      'Complete your profile and upload your PDF resume to start applying for jobs and internships.',
      'student-profile'
    );
  } else {
    const companyName = String(req.body?.companyName ?? '').trim();
    const industry = String(req.body?.industry ?? 'Software & IT').trim();
    const location = String(req.body?.location ?? 'Bengaluru').trim();
    const website = String(req.body?.website ?? '').trim();
    const designation = String(req.body?.designation ?? 'HR Recruiter').trim();
    if (companyName.length < 2) {
      db.users.pop();
      res.status(400).json({ error: 'Company name is required for employer registration.' });
      return;
    }
    if (!isSafeHttpUrl(website)) {
      db.users.pop();
      res.status(400).json({ error: 'Company website must start with https:// or http://' });
      return;
    }
    const companyId = safeId('comp');
    db.companies.push({
      id: companyId,
      name: companyName,
      industry,
      website,
      location,
      size: String(req.body?.size ?? '10-50 employees'),
      contactEmail: email,
      description: String(req.body?.description ?? `${companyName} is hiring fresh graduates and interns on CareerConnect.`),
      foundedYear: String(req.body?.foundedYear ?? new Date().getFullYear()),
      isVerified: false,
      createdAt: now,
    });
    db.employerProfiles.push({
      userId,
      companyId,
      designation,
      phone,
      updatedAt: now,
    });
    addNotification(
      userId,
      'Company Registration Received',
      `${companyName} has been registered. You can draft job and internship postings immediately while an admin verifies your company.`,
      'company-profile'
    );
  }

  saveDB();
  const token = createSession(userId, role);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const mode = req.body?.mode;

  // Admin login path
  if (mode === 'admin') {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!verifyEnvPasscode(password, envPasscode)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }
      const token = createSession('admin_root', 'admin');
      res.json({
        token,
        user: {
          id: 'admin_root',
          fullName: 'Portal Administrator',
          email: db.adminConfig.email,
          role: 'admin',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }
    if (!db.adminConfig.claimed || !db.adminConfig.passwordHash) {
      res.status(403).json({ error: 'Admin account not yet set up. Please claim the admin password first.' });
      return;
    }
    if (!verifyPassword(password, db.adminConfig.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator password.' });
      return;
    }
    const token = createSession('admin_root', 'admin');
    res.json({
      token,
      user: {
        id: 'admin_root',
        fullName: 'Portal Administrator',
        email: db.adminConfig.email,
        role: 'admin',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    });
    return;
  }

  // Student / Employer login path
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  if (!user.isActive) {
    res.status(403).json({ error: 'This account has been deactivated by the administrator.' });
    return;
  }

  const token = createSession(user.id, user.role);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    sessions.delete(auth.slice(7).trim());
  }
  res.json({ ok: true });
});

// Rate limit forgot-password requests per email to curb abuse
const forgotPasswordAttempts = new Map<string, number>();

app.post('/api/auth/forgot-password', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Please enter a valid registered email address.' });
    return;
  }

  const now = Date.now();
  const lastAttempt = forgotPasswordAttempts.get(email) ?? 0;
  if (now - lastAttempt < 15_000) {
    res.json({
      message:
        'If an active account matches that email, a password reset request has been logged for administrator review.',
    });
    return;
  }
  forgotPasswordAttempts.set(email, now);

  const user = db.users.find((u) => u.email === email && u.isActive);
  if (user) {
    if (!Array.isArray(db.passwordResetTokens)) {
      db.passwordResetTokens = [];
    }
    // Invalidate any prior unused tokens for this user
    for (const t of db.passwordResetTokens) {
      if (t.userId === user.id && !t.used) {
        t.used = true;
      }
    }

    // Generate cryptographically random code stored strictly as a SHA-256 hash on the server
    const rawCode = crypto.randomBytes(6).toString('hex').toUpperCase();
    const tokenHash = crypto.createHash('sha256').update(rawCode).digest('hex');

    db.passwordResetTokens.push({
      id: safeId('rst'),
      userId: user.id,
      email: user.email,
      tokenHash,
      expiresAt: now + 30 * 60 * 1000,
      used: false,
      createdAt: new Date(now).toISOString(),
    });

    db.contactMessages.unshift({
      id: safeId('msg'),
      name: user.fullName,
      email: user.email,
      subject: 'Password Reset Request',
      message: `Password recovery requested for ${user.role} account (${user.email}).`,
      createdAt: new Date(now).toISOString(),
    });

    addNotification(
      'admin_root',
      'Password reset requested',
      `${user.fullName} (${user.email}) requested account password recovery.`,
      'admin-dashboard'
    );

    saveDB();
  }

  // Always respond identically so callers cannot enumerate registered emails
  res.json({
    message:
      'If an active account matches that email, a password reset request has been logged for administrator review.',
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const resetCode = String(req.body?.resetCode ?? '').trim().toUpperCase();
  const newPassword = String(req.body?.newPassword ?? '');

  if (!email || !resetCode || newPassword.length < 6) {
    res.status(400).json({
      error: 'Please enter your email, reset code, and a new password (minimum 6 characters).',
    });
    return;
  }

  if (!Array.isArray(db.passwordResetTokens)) {
    db.passwordResetTokens = [];
  }

  const candidateHash = Buffer.from(
    crypto.createHash('sha256').update(resetCode).digest('hex'),
    'hex'
  );
  const now = Date.now();

  const match = db.passwordResetTokens.find((t) => {
    if (t.used || t.email !== email || t.expiresAt < now) return false;
    const storedBuf = Buffer.from(t.tokenHash, 'hex');
    if (storedBuf.length !== candidateHash.length) return false;
    return crypto.timingSafeEqual(storedBuf, candidateHash);
  });

  if (!match) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }

  const user = db.users.find((u) => u.id === match.userId && u.isActive);
  if (!user) {
    res.status(404).json({ error: 'Active account not found.' });
    return;
  }

  user.passwordHash = hashPassword(newPassword);
  match.used = true;

  // Revoke any active sessions belonging to this user after password change
  for (const [tok, info] of sessions.entries()) {
    if (info.userId === user.id) {
      sessions.delete(tok);
    }
  }

  saveDB();
  res.json({ message: 'Your password has been updated. You can now sign in with your new password.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  if (sess.role === 'admin') {
    res.json({
      user: {
        id: 'admin_root',
        fullName: 'Portal Administrator',
        email: db.adminConfig.email,
        role: 'admin',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      unreadNotifications: db.notifications.filter((n) => n.userId === 'admin_root' && !n.isRead).length,
    });
    return;
  }
  const user = db.users.find((u) => u.id === sess.userId);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({
    user: sanitizeUser(user),
    unreadNotifications: db.notifications.filter((n) => n.userId === user.id && !n.isRead).length,
  });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  if (sess.role === 'admin') {
    res.status(400).json({ error: 'Administrator password is managed through the ADMIN_PASSCODE secret.' });
    return;
  }
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');
  if (!currentPassword || newPassword.length < 6) {
    res.status(400).json({ error: 'Please enter your current password and a new password (minimum 6 characters).' });
    return;
  }
  const user = db.users.find((u) => u.id === sess.userId && u.isActive);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  user.passwordHash = hashPassword(newPassword);

  const authHeader = String(req.headers.authorization ?? '');
  const currentToken = authHeader.replace(/^Bearer\s+/i, '').trim();
  for (const [tok, info] of sessions.entries()) {
    if (info.userId === user.id && tok !== currentToken) {
      sessions.delete(tok);
    }
  }
  saveDB();
  res.json({ message: 'Password updated successfully.' });
});

app.post('/api/auth/change-email', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  if (sess.role === 'admin') {
    res.status(400).json({ error: 'Administrator email is managed in server configuration.' });
    return;
  }
  const newEmail = String(req.body?.newEmail ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!password) {
    res.status(400).json({ error: 'Please enter your current password to confirm.' });
    return;
  }
  const user = db.users.find((u) => u.id === sess.userId && u.isActive);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (!verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (newEmail === user.email) {
    res.status(400).json({ error: 'That is already your current email address.' });
    return;
  }
  if (db.users.some((u) => u.id !== user.id && u.email === newEmail)) {
    res.status(409).json({ error: 'An account with this email address already exists.' });
    return;
  }
  user.email = newEmail;
  saveDB();
  res.json({ message: 'Email address updated successfully.', user: sanitizeUser(user) });
});

app.delete('/api/auth/account', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  if (sess.role === 'admin') {
    res.status(400).json({ error: 'The administrator account cannot be deleted from here.' });
    return;
  }
  const password = String(req.body?.password ?? '');
  if (!password) {
    res.status(400).json({ error: 'Please enter your password to confirm account deletion.' });
    return;
  }
  const idx = db.users.findIndex((u) => u.id === sess.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const user = db.users[idx];
  if (!verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Incorrect password. Account was not deleted.' });
    return;
  }
  db.users.splice(idx, 1);
  db.notifications = db.notifications.filter((n) => n.userId !== user.id);
  for (const [tok, info] of sessions.entries()) {
    if (info.userId === user.id) {
      sessions.delete(tok);
    }
  }
  saveDB();
  res.json({ message: 'Your account has been permanently deleted.' });
});

// ---- Contact Us ----
app.post('/api/contact', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const subject = String(req.body?.subject ?? '').trim();
  const message = String(req.body?.message ?? '').trim();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    res.status(400).json({ error: 'Please provide a valid name, email, and message (at least 10 characters).' });
    return;
  }
  const entry: ContactMessage = {
    id: safeId('msg'),
    name,
    email,
    subject: subject || 'General Inquiry',
    message,
    createdAt: new Date().toISOString(),
  };
  db.contactMessages.unshift(entry);
  saveDB();
  res.status(201).json({ message: 'Thank you for reaching out. Our placement support team has received your inquiry.', entry });
});

// ---- Jobs & Internships Search ----
app.get('/api/jobs', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const location = String(req.query.location ?? '').trim().toLowerCase();
  const categoryId = String(req.query.categoryId ?? '').trim();
  const workMode = String(req.query.workMode ?? '').trim();
  const skill = String(req.query.skill ?? '').trim().toLowerCase();
  const minSalary = Number(req.query.minSalary ?? 0);
  const rawIds = String(req.query.ids ?? '').trim();
  const idFilter = rawIds ? new Set(rawIds.split(',').map((s) => s.trim()).filter(Boolean)) : null;
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const requestedLimit = Number(req.query.limit ?? 24);
  const limit = Math.min(200, Math.max(1, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 24));
  const studentSkills = getStudentSkillsForReq(req);

  const companyMap = new Map(db.companies.map((c) => [c.id, c]));
  const categoryMap = new Map(db.categories.map((c) => [c.id, c]));
  const appCounts = new Map<string, number>();
  for (const a of db.jobApplications) {
    appCounts.set(a.postingId, (appCounts.get(a.postingId) ?? 0) + 1);
  }

  const filtered = db.jobPostings
    .filter((j) => j.approvalStatus === 'approved' && j.isOpen)
    .filter((j) => {
      if (idFilter && !idFilter.has(j.id)) return false;
      if (categoryId && j.categoryId !== categoryId) return false;
      if (workMode && j.workMode !== workMode) return false;
      if (location && !j.location.toLowerCase().includes(location)) return false;
      if (minSalary > 0 && j.salaryMax < minSalary) return false;
      if (skill && !j.skillsRequired.some((s) => s.toLowerCase().includes(skill))) return false;
      if (q) {
        const companyName = companyMap.get(j.companyId)?.name ?? '';
        const haystack = [j.title, j.description, j.qualification, companyName, j.location, ...j.skillsRequired]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .map((j) => {
      const company = companyMap.get(j.companyId);
      const category = categoryMap.get(j.categoryId);
      const match = studentSkills ? computeSkillMatch(studentSkills, j.skillsRequired) : undefined;
      return {
        ...j,
        companyName: company?.name ?? 'Partner Company',
        companyVerified: company?.isVerified ?? false,
        companyLocation: company?.location ?? j.location,
        companyIndustry: company?.industry ?? 'Technology',
        categoryName: category?.name ?? 'General',
        applicantCount: appCounts.get(j.id) ?? 0,
        ...(match ?? {}),
      };
    })
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0) || b.createdAt.localeCompare(a.createdAt));

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const list = filtered.slice(start, start + limit);

  res.json({ jobs: list, total, page: safePage, limit, totalPages });
});

app.get('/api/jobs/:id', (req, res) => {
  const job = db.jobPostings.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: 'Job posting not found.' });
    return;
  }
  const studentSkills = getStudentSkillsForReq(req);
  const sess = getSessionFromReq(req);
  const company = db.companies.find((c) => c.id === job.companyId) ?? null;
  const alreadyApplied =
    sess && sess.role === 'student'
      ? db.jobApplications.some((a) => a.postingId === job.id && a.studentUserId === sess.userId)
      : false;
  res.json({ job: enrichJob(job, studentSkills), company, alreadyApplied });
});

app.get('/api/internships', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const location = String(req.query.location ?? '').trim().toLowerCase();
  const categoryId = String(req.query.categoryId ?? '').trim();
  const workMode = String(req.query.workMode ?? '').trim();
  const skill = String(req.query.skill ?? '').trim().toLowerCase();
  const minStipend = Number(req.query.minStipend ?? 0);
  const maxDuration = Number(req.query.maxDuration ?? 0);
  const rawIds = String(req.query.ids ?? '').trim();
  const idFilter = rawIds ? new Set(rawIds.split(',').map((s) => s.trim()).filter(Boolean)) : null;
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const requestedLimit = Number(req.query.limit ?? 24);
  const limit = Math.min(200, Math.max(1, Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 24));
  const studentSkills = getStudentSkillsForReq(req);

  const companyMap = new Map(db.companies.map((c) => [c.id, c]));
  const categoryMap = new Map(db.categories.map((c) => [c.id, c]));
  const appCounts = new Map<string, number>();
  for (const a of db.internshipApplications) {
    appCounts.set(a.postingId, (appCounts.get(a.postingId) ?? 0) + 1);
  }

  const filtered = db.internshipPostings
    .filter((i) => i.approvalStatus === 'approved' && i.isOpen)
    .filter((i) => {
      if (idFilter && !idFilter.has(i.id)) return false;
      if (categoryId && i.categoryId !== categoryId) return false;
      if (workMode && i.workMode !== workMode) return false;
      if (location && !i.location.toLowerCase().includes(location)) return false;
      if (minStipend > 0 && i.stipendMonthly < minStipend) return false;
      if (maxDuration > 0 && i.durationMonths > maxDuration) return false;
      if (skill && !i.skillsRequired.some((s) => s.toLowerCase().includes(skill))) return false;
      if (q) {
        const companyName = companyMap.get(i.companyId)?.name ?? '';
        const haystack = [i.title, i.description, i.qualification, companyName, i.location, ...i.skillsRequired]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .map((i) => {
      const company = companyMap.get(i.companyId);
      const category = categoryMap.get(i.categoryId);
      const match = studentSkills ? computeSkillMatch(studentSkills, i.skillsRequired) : undefined;
      return {
        ...i,
        companyName: company?.name ?? 'Partner Company',
        companyVerified: company?.isVerified ?? false,
        companyLocation: company?.location ?? i.location,
        companyIndustry: company?.industry ?? 'Technology',
        categoryName: category?.name ?? 'General',
        applicantCount: appCounts.get(i.id) ?? 0,
        ...(match ?? {}),
      };
    })
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0) || b.createdAt.localeCompare(a.createdAt));

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const list = filtered.slice(start, start + limit);

  res.json({ internships: list, total, page: safePage, limit, totalPages });
});

app.get('/api/internships/:id', (req, res) => {
  const internship = db.internshipPostings.find((i) => i.id === req.params.id);
  if (!internship) {
    res.status(404).json({ error: 'Internship posting not found.' });
    return;
  }
  const studentSkills = getStudentSkillsForReq(req);
  const sess = getSessionFromReq(req);
  const company = db.companies.find((c) => c.id === internship.companyId) ?? null;
  const alreadyApplied =
    sess && sess.role === 'student'
      ? db.internshipApplications.some((a) => a.postingId === internship.id && a.studentUserId === sess.userId)
      : false;
  res.json({ internship: enrichInternship(internship, studentSkills), company, alreadyApplied });
});

// ---- Student Profile & Resumes ----
app.get('/api/student/profile', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const user = db.users.find((u) => u.id === sess.userId);
  let profile = db.studentProfiles.find((p) => p.userId === sess.userId);
  if (!profile) {
    profile = {
      userId: sess.userId,
      phone: '',
      location: '',
      headline: '',
      bio: '',
      skills: [],
      education: [],
      portfolioUrl: '',
      linkedinUrl: '',
      activeResumeId: null,
      updatedAt: new Date().toISOString(),
    };
    db.studentProfiles.push(profile);
    saveDB();
  }
  const resumes = db.resumes
    .filter((r) => r.studentUserId === sess.userId)
    .map((r) => ({ ...r, folderId: r.folderId ?? null }));
  const folders = db.resumeFolders
    .filter((f) => f.studentUserId === sess.userId)
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json({ user: user ? sanitizeUser(user) : null, profile, resumes, folders });
});

app.put('/api/student/profile', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const user = db.users.find((u) => u.id === sess.userId);
  let profile = db.studentProfiles.find((p) => p.userId === sess.userId);
  if (!profile) {
    profile = {
      userId: sess.userId,
      phone: '',
      location: '',
      headline: '',
      bio: '',
      skills: [],
      education: [],
      portfolioUrl: '',
      linkedinUrl: '',
      activeResumeId: null,
      updatedAt: new Date().toISOString(),
    };
    db.studentProfiles.push(profile);
  }
  if (user && typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2) {
    user.fullName = req.body.fullName.trim();
  }
  const portfolioUrl = String(req.body?.portfolioUrl ?? profile.portfolioUrl).trim();
  const linkedinUrl = String(req.body?.linkedinUrl ?? profile.linkedinUrl).trim();
  if (!isSafeHttpUrl(portfolioUrl) || !isSafeHttpUrl(linkedinUrl)) {
    res.status(400).json({ error: 'Portfolio and LinkedIn URLs must start with https:// or http://' });
    return;
  }

  profile.phone = String(req.body?.phone ?? profile.phone).trim();
  profile.location = String(req.body?.location ?? profile.location).trim();
  profile.headline = String(req.body?.headline ?? profile.headline).trim();
  profile.bio = String(req.body?.bio ?? profile.bio).trim();
  profile.portfolioUrl = portfolioUrl;
  profile.linkedinUrl = linkedinUrl;
  if (Array.isArray(req.body?.skills)) {
    const cleaned: string[] = (req.body.skills as unknown[])
      .map((s) => String(s).trim())
      .filter((s) => s.length > 0);
    profile.skills = Array.from(new Set<string>(cleaned)).slice(0, 30);
  }
  if (Array.isArray(req.body?.education)) {
    profile.education = req.body.education.slice(0, 10).map((e: Record<string, unknown>) => ({
      id: typeof e.id === 'string' && e.id ? e.id : safeId('edu'),
      degree: String(e.degree ?? '').trim(),
      institution: String(e.institution ?? '').trim(),
      year: String(e.year ?? '').trim(),
      grade: String(e.grade ?? '').trim(),
    })).filter((e: EducationEntry) => e.degree && e.institution);
  }
  profile.updatedAt = new Date().toISOString();
  saveDB();
  res.json({ user: user ? sanitizeUser(user) : null, profile });
});

app.post('/api/student/resume', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const originalName = safeFilename(String(req.body?.fileName ?? 'resume.pdf'));
  const contentBase64 = String(req.body?.contentBase64 ?? '');
  if (!contentBase64) {
    res.status(400).json({ error: 'No PDF file data received.' });
    return;
  }
  const cleanB64 = contentBase64.includes(',') ? contentBase64.split(',')[1] : contentBase64;
  const buffer = Buffer.from(cleanB64, 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Resume PDF must be smaller than 5 MB.' });
    return;
  }
  // Verify PDF magic header (%PDF-)
  if (buffer.slice(0, 5).toString('ascii') !== '%PDF-') {
    res.status(400).json({ error: 'Only valid PDF documents are accepted.' });
    return;
  }

  const rawFolderId = req.body?.folderId;
  let folderId: string | null = null;
  if (typeof rawFolderId === 'string' && rawFolderId.trim()) {
    const folder = db.resumeFolders.find((f) => f.id === rawFolderId.trim() && f.studentUserId === sess.userId);
    if (!folder) {
      res.status(400).json({ error: 'Selected resume folder was not found.' });
      return;
    }
    folderId = folder.id;
  }

  const resumeId = safeId('res');
  const storedFileName = `${resumeId}.pdf`;
  const targetPath = path.resolve(RESUMES_DIR, storedFileName);
  if (!targetPath.startsWith(RESUMES_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }
  fs.writeFileSync(targetPath, buffer);

  const record: ResumeRecord = {
    id: resumeId,
    studentUserId: sess.userId,
    originalName,
    storedFileName,
    sizeBytes: buffer.length,
    folderId,
    uploadedAt: new Date().toISOString(),
  };
  db.resumes.unshift(record);
  const profile = db.studentProfiles.find((p) => p.userId === sess.userId);
  if (profile) {
    profile.activeResumeId = resumeId;
    profile.updatedAt = new Date().toISOString();
  }
  saveDB();
  res.status(201).json({ resume: record });
});

app.post('/api/student/resume-folders', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const name = String(req.body?.name ?? '').trim();
  if (!name || name.length > 60) {
    res.status(400).json({ error: 'Folder name must be between 1 and 60 characters.' });
    return;
  }
  const duplicate = db.resumeFolders.some(
    (f) => f.studentUserId === sess.userId && f.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    res.status(409).json({ error: 'A folder with this name already exists.' });
    return;
  }
  const folder: ResumeFolder = {
    id: safeId('fld'),
    studentUserId: sess.userId,
    name,
    createdAt: new Date().toISOString(),
  };
  db.resumeFolders.push(folder);
  saveDB();
  res.status(201).json({ folder });
});

app.put('/api/student/resume-folders/:id', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const folder = db.resumeFolders.find((f) => f.id === req.params.id && f.studentUserId === sess.userId);
  if (!folder) {
    res.status(404).json({ error: 'Folder not found.' });
    return;
  }
  const name = String(req.body?.name ?? '').trim();
  if (!name || name.length > 60) {
    res.status(400).json({ error: 'Folder name must be between 1 and 60 characters.' });
    return;
  }
  const duplicate = db.resumeFolders.some(
    (f) => f.studentUserId === sess.userId && f.id !== folder.id && f.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    res.status(409).json({ error: 'A folder with this name already exists.' });
    return;
  }
  folder.name = name;
  saveDB();
  res.json({ folder });
});

app.delete('/api/student/resume-folders/:id', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const idx = db.resumeFolders.findIndex((f) => f.id === req.params.id && f.studentUserId === sess.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Folder not found.' });
    return;
  }
  const [removed] = db.resumeFolders.splice(idx, 1);
  for (const r of db.resumes) {
    if (r.studentUserId === sess.userId && r.folderId === removed.id) {
      r.folderId = null;
    }
  }
  saveDB();
  res.json({ ok: true });
});

app.patch('/api/student/resumes/:id/folder', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const resume = db.resumes.find((r) => r.id === req.params.id && r.studentUserId === sess.userId);
  if (!resume) {
    res.status(404).json({ error: 'Resume not found.' });
    return;
  }
  const rawFolderId = req.body?.folderId;
  let folderId: string | null = null;
  if (rawFolderId !== null && rawFolderId !== undefined && rawFolderId !== '') {
    if (typeof rawFolderId !== 'string') {
      res.status(400).json({ error: 'Invalid folder selection.' });
      return;
    }
    const folder = db.resumeFolders.find((f) => f.id === rawFolderId && f.studentUserId === sess.userId);
    if (!folder) {
      res.status(400).json({ error: 'Selected folder was not found.' });
      return;
    }
    folderId = folder.id;
  }
  resume.folderId = folderId;
  saveDB();
  res.json({ resume });
});

app.delete('/api/student/resumes/:id', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const idx = db.resumes.findIndex((r) => r.id === req.params.id && r.studentUserId === sess.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Resume not found.' });
    return;
  }
  const [removed] = db.resumes.splice(idx, 1);
  const filePath = path.resolve(RESUMES_DIR, removed.storedFileName);
  if (filePath.startsWith(RESUMES_DIR + path.sep) && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  const profile = db.studentProfiles.find((p) => p.userId === sess.userId);
  if (profile && profile.activeResumeId === removed.id) {
    const nextResume = db.resumes.find((r) => r.studentUserId === sess.userId);
    profile.activeResumeId = nextResume ? nextResume.id : null;
    profile.updatedAt = new Date().toISOString();
  }
  for (const appRecord of db.jobApplications) {
    if (appRecord.resumeId === removed.id) {
      appRecord.resumeId = null;
    }
  }
  for (const appRecord of db.internshipApplications) {
    if (appRecord.resumeId === removed.id) {
      appRecord.resumeId = null;
    }
  }
  saveDB();
  res.json({ ok: true });
});

app.get('/api/resumes/:id', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const record = db.resumes.find((r) => r.id === req.params.id);
  if (!record) {
    res.status(404).json({ error: 'Resume not found.' });
    return;
  }
  let authorized = sess.role === 'admin' || (sess.role === 'student' && record.studentUserId === sess.userId);
  if (!authorized && sess.role === 'employer') {
    const employerJobIds = new Set(db.jobPostings.filter((j) => j.employerUserId === sess.userId).map((j) => j.id));
    const employerIntIds = new Set(db.internshipPostings.filter((i) => i.employerUserId === sess.userId).map((i) => i.id));
    const appliedToEmployer =
      db.jobApplications.some((a) => employerJobIds.has(a.postingId) && a.studentUserId === record.studentUserId) ||
      db.internshipApplications.some((a) => employerIntIds.has(a.postingId) && a.studentUserId === record.studentUserId);
    authorized = appliedToEmployer;
  }
  if (!authorized) {
    res.status(403).json({ error: 'You are not authorized to download this resume.' });
    return;
  }
  const filePath = path.resolve(RESUMES_DIR, record.storedFileName);
  if (!filePath.startsWith(RESUMES_DIR + path.sep) || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Resume file not found on server.' });
    return;
  }
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename(record.originalName)}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(filePath).pipe(res);
});

app.get('/api/student/dashboard', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const profile = db.studentProfiles.find((p) => p.userId === sess.userId);
  const studentSkills = profile?.skills ?? [];
  const allApps = [
    ...db.jobApplications.filter((a) => a.studentUserId === sess.userId),
    ...db.internshipApplications.filter((a) => a.studentUserId === sess.userId),
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(enrichApplication);

  const recommendedJobs = db.jobPostings
    .filter((j) => j.approvalStatus === 'approved' && j.isOpen)
    .map((j) => enrichJob(j, studentSkills))
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
    .slice(0, 4);

  const recommendedInternships = db.internshipPostings
    .filter((i) => i.approvalStatus === 'approved' && i.isOpen)
    .map((i) => enrichInternship(i, studentSkills))
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
    .slice(0, 4);

  const resumes = db.resumes.filter((r) => r.studentUserId === sess.userId);
  const notifications = db.notifications.filter((n) => n.userId === sess.userId).slice(0, 6);

  let completionScore = 20;
  if (profile?.phone) completionScore += 15;
  if (profile?.headline) completionScore += 15;
  if (profile && profile.skills.length >= 2) completionScore += 20;
  if (profile && profile.education.length >= 1) completionScore += 15;
  if (resumes.length >= 1) completionScore += 15;

  res.json({
    stats: {
      totalApplied: allApps.length,
      shortlisted: allApps.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview').length,
      selected: allApps.filter((a) => a.status === 'Selected').length,
      unreadNotifications: db.notifications.filter((n) => n.userId === sess.userId && !n.isRead).length,
      profileCompletion: completionScore,
    },
    applications: allApps,
    recommendedJobs,
    recommendedInternships,
    notifications,
    resumes,
  });
});

// ---- Applications (Student) ----
app.post('/api/applications', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const type = req.body?.type === 'internship' ? 'internship' : 'job';
  const postingId = String(req.body?.postingId ?? '').trim();
  const coverLetter = String(req.body?.coverLetter ?? '').trim();
  const availability = String(req.body?.availability ?? 'Immediate').trim();
  const requestedResumeId = req.body?.resumeId ? String(req.body.resumeId) : null;

  if (coverLetter.length < 20) {
    res.status(400).json({ error: 'Please write a brief cover note (at least 20 characters).' });
    return;
  }

  let resumeId: string | null = null;
  if (requestedResumeId) {
    const owned = db.resumes.find((r) => r.id === requestedResumeId && r.studentUserId === sess.userId);
    if (!owned) {
      res.status(400).json({ error: 'Selected resume does not belong to your account.' });
      return;
    }
    resumeId = owned.id;
  }

  const now = new Date().toISOString();
  if (type === 'job') {
    const posting = db.jobPostings.find((j) => j.id === postingId && j.approvalStatus === 'approved' && j.isOpen);
    if (!posting) {
      res.status(404).json({ error: 'Job posting is not available for applications.' });
      return;
    }
    if (db.jobApplications.some((a) => a.postingId === postingId && a.studentUserId === sess.userId)) {
      res.status(409).json({ error: 'You have already applied for this job.' });
      return;
    }
    const appRec: StoredApplication = {
      id: safeId('japp'),
      type: 'job',
      postingId,
      studentUserId: sess.userId,
      resumeId,
      coverLetter,
      availability,
      status: 'Submitted',
      statusHistory: [{ status: 'Submitted', note: 'Application submitted via CareerConnect.', timestamp: now }],
      createdAt: now,
      updatedAt: now,
    };
    db.jobApplications.unshift(appRec);
    addNotification(sess.userId, 'Job Application Submitted', `Your application for "${posting.title}" was submitted successfully.`, 'application-tracking', appRec.id);
    addNotification(posting.employerUserId, 'New Job Applicant', `A student applied for "${posting.title}".`, 'manage-postings');
    saveDB();
    res.status(201).json({ application: enrichApplication(appRec) });
    return;
  }

  const posting = db.internshipPostings.find((i) => i.id === postingId && i.approvalStatus === 'approved' && i.isOpen);
  if (!posting) {
    res.status(404).json({ error: 'Internship posting is not available for applications.' });
    return;
  }
  if (db.internshipApplications.some((a) => a.postingId === postingId && a.studentUserId === sess.userId)) {
    res.status(409).json({ error: 'You have already applied for this internship.' });
    return;
  }
  const appRec: StoredApplication = {
    id: safeId('iapp'),
    type: 'internship',
    postingId,
    studentUserId: sess.userId,
    resumeId,
    coverLetter,
    availability,
    status: 'Submitted',
    statusHistory: [{ status: 'Submitted', note: 'Internship application submitted via CareerConnect.', timestamp: now }],
    createdAt: now,
    updatedAt: now,
  };
  db.internshipApplications.unshift(appRec);
  addNotification(sess.userId, 'Internship Application Submitted', `Your application for "${posting.title}" was submitted successfully.`, 'application-tracking', appRec.id);
  addNotification(posting.employerUserId, 'New Internship Applicant', `A student applied for "${posting.title}".`, 'manage-postings');
  saveDB();
  res.status(201).json({ application: enrichApplication(appRec) });
});

app.get('/api/applications/mine', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const list = [
    ...db.jobApplications.filter((a) => a.studentUserId === sess.userId),
    ...db.internshipApplications.filter((a) => a.studentUserId === sess.userId),
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(enrichApplication);
  res.json({ applications: list });
});

app.get('/api/applications/:id', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const rec =
    db.jobApplications.find((a) => a.id === req.params.id) ||
    db.internshipApplications.find((a) => a.id === req.params.id);
  if (!rec) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }
  let allowed = sess.role === 'admin' || rec.studentUserId === sess.userId;
  if (!allowed && sess.role === 'employer') {
    const posting =
      rec.type === 'job'
        ? db.jobPostings.find((p) => p.id === rec.postingId)
        : db.internshipPostings.find((p) => p.id === rec.postingId);
    allowed = posting?.employerUserId === sess.userId;
  }
  if (!allowed) {
    res.status(403).json({ error: 'Not authorized to view this application.' });
    return;
  }
  res.json({ application: enrichApplication(rec) });
});

app.delete('/api/applications/:id', requireAuth, requireRole('student'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const jIdx = db.jobApplications.findIndex((a) => a.id === req.params.id && a.studentUserId === sess.userId);
  if (jIdx !== -1) {
    db.jobApplications.splice(jIdx, 1);
    saveDB();
    res.json({ ok: true });
    return;
  }
  const iIdx = db.internshipApplications.findIndex((a) => a.id === req.params.id && a.studentUserId === sess.userId);
  if (iIdx !== -1) {
    db.internshipApplications.splice(iIdx, 1);
    saveDB();
    res.json({ ok: true });
    return;
  }
  res.status(404).json({ error: 'Application not found.' });
});

// ---- Employer Company, Postings & Applicant Management ----
app.get('/api/employer/company', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const ep = db.employerProfiles.find((e) => e.userId === sess.userId);
  const company = ep ? db.companies.find((c) => c.id === ep.companyId) : null;
  res.json({ employerProfile: ep ?? null, company });
});

app.put('/api/employer/company', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const ep = db.employerProfiles.find((e) => e.userId === sess.userId);
  const company = ep ? db.companies.find((c) => c.id === ep.companyId) : null;
  if (!ep || !company) {
    res.status(404).json({ error: 'Company profile not found.' });
    return;
  }
  const website = String(req.body?.website ?? company.website).trim();
  if (!isSafeHttpUrl(website)) {
    res.status(400).json({ error: 'Website URL must start with https:// or http://' });
    return;
  }
  company.name = String(req.body?.name ?? company.name).trim() || company.name;
  company.industry = String(req.body?.industry ?? company.industry).trim();
  company.website = website;
  company.location = String(req.body?.location ?? company.location).trim();
  company.size = String(req.body?.size ?? company.size).trim();
  company.contactEmail = String(req.body?.contactEmail ?? company.contactEmail).trim();
  company.description = String(req.body?.description ?? company.description).trim();
  company.foundedYear = String(req.body?.foundedYear ?? company.foundedYear).trim();
  ep.designation = String(req.body?.designation ?? ep.designation).trim();
  ep.phone = String(req.body?.phone ?? ep.phone).trim();
  ep.updatedAt = new Date().toISOString();
  saveDB();
  res.json({ employerProfile: ep, company });
});

app.get('/api/employer/dashboard', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const ep = db.employerProfiles.find((e) => e.userId === sess.userId);
  const company = ep ? db.companies.find((c) => c.id === ep.companyId) : null;
  const jobs = db.jobPostings.filter((j) => j.employerUserId === sess.userId).map((j) => enrichJob(j));
  const internships = db.internshipPostings.filter((i) => i.employerUserId === sess.userId).map((i) => enrichInternship(i));
  const jobIds = new Set(jobs.map((j) => j.id));
  const intIds = new Set(internships.map((i) => i.id));
  const applications = [
    ...db.jobApplications.filter((a) => jobIds.has(a.postingId)),
    ...db.internshipApplications.filter((a) => intIds.has(a.postingId)),
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(enrichApplication);

  res.json({
    company,
    stats: {
      activeJobs: jobs.filter((j) => j.isOpen && j.approvalStatus === 'approved').length,
      totalJobs: jobs.length,
      activeInternships: internships.filter((i) => i.isOpen && i.approvalStatus === 'approved').length,
      totalInternships: internships.length,
      totalApplicants: applications.length,
      shortlisted: applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview').length,
      selected: applications.filter((a) => a.status === 'Selected').length,
    },
    jobs,
    internships,
    applications,
  });
});

app.post('/api/employer/jobs', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const ep = db.employerProfiles.find((e) => e.userId === sess.userId);
  const company = ep ? db.companies.find((c) => c.id === ep.companyId) : null;
  if (!ep || !company) {
    res.status(404).json({ error: 'Company profile required before posting.' });
    return;
  }
  const title = String(req.body?.title ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  if (title.length < 3 || description.length < 20) {
    res.status(400).json({ error: 'Please enter a valid job title and description (20+ chars).' });
    return;
  }
  const skillsRequired = Array.isArray(req.body?.skillsRequired)
    ? req.body.skillsRequired.map((s: unknown) => String(s).trim()).filter(Boolean)
    : String(req.body?.skillsRequired ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  const responsibilities = Array.isArray(req.body?.responsibilities)
    ? req.body.responsibilities.map((s: unknown) => String(s).trim()).filter(Boolean)
    : String(req.body?.responsibilities ?? '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

  const job: JobPosting = {
    id: safeId('job'),
    companyId: company.id,
    employerUserId: sess.userId,
    categoryId: String(req.body?.categoryId || db.categories[0]?.id || 'cat_software'),
    title,
    location: String(req.body?.location ?? company.location).trim(),
    workMode: (['Onsite', 'Hybrid', 'Remote'].includes(req.body?.workMode) ? req.body.workMode : 'Hybrid') as WorkMode,
    experienceLevel: String(req.body?.experienceLevel ?? 'Fresher (0-1 yr)').trim(),
    qualification: String(req.body?.qualification ?? 'BCA / B.Sc CS / B.Tech').trim(),
    salaryMin: Math.max(0, Number(req.body?.salaryMin ?? 360000)),
    salaryMax: Math.max(0, Number(req.body?.salaryMax ?? 600000)),
    salaryCurrency: 'INR',
    skillsRequired: skillsRequired.length ? skillsRequired : ['Communication'],
    description,
    responsibilities: responsibilities.length ? responsibilities : ['Contribute to core project deliverables.'],
    openings: Math.max(1, Number(req.body?.openings ?? 1)),
    deadline: String(req.body?.deadline || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)),
    approvalStatus: company.isVerified ? 'approved' : 'pending',
    isOpen: true,
    createdAt: new Date().toISOString(),
  };
  db.jobPostings.unshift(job);
  addNotification(
    sess.userId,
    company.isVerified ? 'Job Published Live' : 'Job Submitted for Admin Review',
    company.isVerified
      ? `"${job.title}" is now visible to students on the Job Search page.`
      : `"${job.title}" is awaiting administrator approval (pending company verification).`,
    'manage-postings'
  );
  saveDB();
  res.status(201).json({ job: enrichJob(job) });
});

app.put('/api/employer/jobs/:id', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const job = db.jobPostings.find((j) => j.id === req.params.id && j.employerUserId === sess.userId);
  if (!job) {
    res.status(404).json({ error: 'Job posting not found.' });
    return;
  }
  if (typeof req.body?.title === 'string' && req.body.title.trim()) job.title = req.body.title.trim();
  if (typeof req.body?.location === 'string' && req.body.location.trim()) job.location = req.body.location.trim();
  if (typeof req.body?.categoryId === 'string') job.categoryId = req.body.categoryId;
  if (['Onsite', 'Hybrid', 'Remote'].includes(req.body?.workMode)) job.workMode = req.body.workMode;
  if (typeof req.body?.qualification === 'string') job.qualification = req.body.qualification.trim();
  if (typeof req.body?.experienceLevel === 'string') job.experienceLevel = req.body.experienceLevel.trim();
  if (typeof req.body?.description === 'string') job.description = req.body.description.trim();
  if (typeof req.body?.deadline === 'string') job.deadline = req.body.deadline;
  if (typeof req.body?.isOpen === 'boolean') job.isOpen = req.body.isOpen;
  if (req.body?.salaryMin !== undefined) job.salaryMin = Math.max(0, Number(req.body.salaryMin));
  if (req.body?.salaryMax !== undefined) job.salaryMax = Math.max(0, Number(req.body.salaryMax));
  if (req.body?.openings !== undefined) job.openings = Math.max(1, Number(req.body.openings));
  if (Array.isArray(req.body?.skillsRequired)) {
    job.skillsRequired = req.body.skillsRequired.map((s: unknown) => String(s).trim()).filter(Boolean);
  }
  saveDB();
  res.json({ job: enrichJob(job) });
});

app.delete('/api/employer/jobs/:id', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const idx = db.jobPostings.findIndex((j) => j.id === req.params.id && j.employerUserId === sess.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Job posting not found.' });
    return;
  }
  const [removed] = db.jobPostings.splice(idx, 1);
  db.jobApplications = db.jobApplications.filter((a) => a.postingId !== removed.id);
  saveDB();
  res.json({ ok: true });
});

app.post('/api/employer/internships', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const ep = db.employerProfiles.find((e) => e.userId === sess.userId);
  const company = ep ? db.companies.find((c) => c.id === ep.companyId) : null;
  if (!ep || !company) {
    res.status(404).json({ error: 'Company profile required before posting.' });
    return;
  }
  const title = String(req.body?.title ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  if (title.length < 3 || description.length < 20) {
    res.status(400).json({ error: 'Please enter a valid internship title and description (20+ chars).' });
    return;
  }
  const skillsRequired = Array.isArray(req.body?.skillsRequired)
    ? req.body.skillsRequired.map((s: unknown) => String(s).trim()).filter(Boolean)
    : String(req.body?.skillsRequired ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  const perks = Array.isArray(req.body?.perks)
    ? req.body.perks.map((s: unknown) => String(s).trim()).filter(Boolean)
    : String(req.body?.perks ?? 'Certificate, Mentorship')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const internship: InternshipPosting = {
    id: safeId('int'),
    companyId: company.id,
    employerUserId: sess.userId,
    categoryId: String(req.body?.categoryId || db.categories[0]?.id || 'cat_software'),
    title,
    location: String(req.body?.location ?? company.location).trim(),
    workMode: (['Onsite', 'Hybrid', 'Remote'].includes(req.body?.workMode) ? req.body.workMode : 'Remote') as WorkMode,
    durationMonths: Math.max(1, Number(req.body?.durationMonths ?? 3)),
    qualification: String(req.body?.qualification ?? 'BCA / B.Sc CS / MCA').trim(),
    stipendMonthly: Math.max(0, Number(req.body?.stipendMonthly ?? 12000)),
    currency: 'INR',
    skillsRequired: skillsRequired.length ? skillsRequired : ['Problem Solving'],
    description,
    perks,
    openings: Math.max(1, Number(req.body?.openings ?? 1)),
    deadline: String(req.body?.deadline || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)),
    approvalStatus: company.isVerified ? 'approved' : 'pending',
    isOpen: true,
    createdAt: new Date().toISOString(),
  };
  db.internshipPostings.unshift(internship);
  addNotification(
    sess.userId,
    company.isVerified ? 'Internship Published Live' : 'Internship Submitted for Admin Review',
    company.isVerified
      ? `"${internship.title}" is now visible to students.`
      : `"${internship.title}" is awaiting administrator approval.`,
    'manage-postings'
  );
  saveDB();
  res.status(201).json({ internship: enrichInternship(internship) });
});

app.put('/api/employer/internships/:id', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const item = db.internshipPostings.find((i) => i.id === req.params.id && i.employerUserId === sess.userId);
  if (!item) {
    res.status(404).json({ error: 'Internship posting not found.' });
    return;
  }
  if (typeof req.body?.title === 'string' && req.body.title.trim()) item.title = req.body.title.trim();
  if (typeof req.body?.location === 'string' && req.body.location.trim()) item.location = req.body.location.trim();
  if (typeof req.body?.categoryId === 'string') item.categoryId = req.body.categoryId;
  if (['Onsite', 'Hybrid', 'Remote'].includes(req.body?.workMode)) item.workMode = req.body.workMode;
  if (typeof req.body?.description === 'string') item.description = req.body.description.trim();
  if (typeof req.body?.isOpen === 'boolean') item.isOpen = req.body.isOpen;
  if (req.body?.stipendMonthly !== undefined) item.stipendMonthly = Math.max(0, Number(req.body.stipendMonthly));
  if (req.body?.durationMonths !== undefined) item.durationMonths = Math.max(1, Number(req.body.durationMonths));
  saveDB();
  res.json({ internship: enrichInternship(item) });
});

app.delete('/api/employer/internships/:id', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const idx = db.internshipPostings.findIndex((i) => i.id === req.params.id && i.employerUserId === sess.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Internship posting not found.' });
    return;
  }
  const [removed] = db.internshipPostings.splice(idx, 1);
  db.internshipApplications = db.internshipApplications.filter((a) => a.postingId !== removed.id);
  saveDB();
  res.json({ ok: true });
});

app.patch('/api/employer/applications/:id/status', requireAuth, requireRole('employer'), (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const newStatus = req.body?.status as ApplicationStatus;
  const note = String(req.body?.note ?? '').trim();
  const allowedStatuses: ApplicationStatus[] = ['Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
  if (!allowedStatuses.includes(newStatus)) {
    res.status(400).json({ error: 'Invalid application status.' });
    return;
  }
  const rec =
    db.jobApplications.find((a) => a.id === req.params.id) ||
    db.internshipApplications.find((a) => a.id === req.params.id);
  if (!rec) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }
  const posting =
    rec.type === 'job'
      ? db.jobPostings.find((p) => p.id === rec.postingId)
      : db.internshipPostings.find((p) => p.id === rec.postingId);
  if (!posting || posting.employerUserId !== sess.userId) {
    res.status(403).json({ error: 'Not authorized to update this application.' });
    return;
  }
  const now = new Date().toISOString();
  rec.status = newStatus;
  rec.updatedAt = now;
  rec.statusHistory.push({
    status: newStatus,
    note: note || `Recruiter updated status to ${newStatus}.`,
    timestamp: now,
  });
  addNotification(
    rec.studentUserId,
    `Application ${newStatus}`,
    `Your application for "${posting.title}" is now marked as ${newStatus}.${note ? ` Note: ${note}` : ''}`,
    'application-tracking',
    rec.id
  );
  saveDB();
  res.json({ application: enrichApplication(rec) });
});

// ---- Notifications ----
app.get('/api/notifications', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const list = db.notifications
    .filter((n) => n.userId === sess.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ notifications: list });
});

app.post('/api/notifications/read-all', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  for (const n of db.notifications) {
    if (n.userId === sess.userId) n.isRead = true;
  }
  saveDB();
  res.json({ ok: true });
});

app.patch('/api/notifications/:id/read', requireAuth, (req, res) => {
  const sess = (req as express.Request & { session: SessionInfo }).session;
  const item = db.notifications.find((n) => n.id === req.params.id && n.userId === sess.userId);
  if (item) {
    item.isRead = true;
    saveDB();
  }
  res.json({ ok: true });
});

// ---- Admin Management ----
app.get('/api/admin/overview', requireAuth, requireRole('admin'), (_req, res) => {
  const allApps = [...db.jobApplications, ...db.internshipApplications]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(enrichApplication);

  res.json({
    stats: {
      students: db.users.filter((u) => u.role === 'student').length,
      employers: db.users.filter((u) => u.role === 'employer').length,
      companies: db.companies.length,
      pendingCompanies: db.companies.filter((c) => !c.isVerified).length,
      jobs: db.jobPostings.length,
      pendingJobs: db.jobPostings.filter((j) => j.approvalStatus === 'pending').length,
      internships: db.internshipPostings.length,
      pendingInternships: db.internshipPostings.filter((i) => i.approvalStatus === 'pending').length,
      applications: allApps.length,
      shortlisted: allApps.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview').length,
      selected: allApps.filter((a) => a.status === 'Selected').length,
      categories: db.categories.length,
    },
    users: db.users.map(sanitizeUser),
    companies: db.companies,
    jobs: db.jobPostings.map((j) => enrichJob(j)),
    internships: db.internshipPostings.map((i) => enrichInternship(i)),
    categories: db.categories,
    applications: allApps,
    contactMessages: db.contactMessages,
  });
});

app.patch('/api/admin/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  if (typeof req.body?.isActive === 'boolean') user.isActive = req.body.isActive;
  saveDB();
  res.json({ user: sanitizeUser(user) });
});

app.patch('/api/admin/companies/:id/verify', requireAuth, requireRole('admin'), (req, res) => {
  const company = db.companies.find((c) => c.id === req.params.id);
  if (!company) {
    res.status(404).json({ error: 'Company not found.' });
    return;
  }
  company.isVerified = Boolean(req.body?.isVerified);
  const employerProfile = db.employerProfiles.find((ep) => ep.companyId === company.id);
  if (employerProfile) {
    addNotification(
      employerProfile.userId,
      company.isVerified ? 'Company Verified' : 'Company Verification Removed',
      company.isVerified
        ? `${company.name} has been verified by the administrator. Future postings publish live immediately.`
        : `Verification for ${company.name} was paused by the administrator.`,
      'company-profile'
    );
  }
  saveDB();
  res.json({ company });
});

app.patch('/api/admin/postings/:type/:id/approval', requireAuth, requireRole('admin'), (req, res) => {
  const status = req.body?.status as ApprovalStatus;
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    res.status(400).json({ error: 'Invalid approval status.' });
    return;
  }
  if (req.params.type === 'job') {
    const job = db.jobPostings.find((j) => j.id === req.params.id);
    if (!job) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }
    job.approvalStatus = status;
    addNotification(job.employerUserId, `Job Posting ${status}`, `Your job "${job.title}" was marked ${status} by the administrator.`, 'manage-postings');
    saveDB();
    res.json({ job: enrichJob(job) });
    return;
  }
  const internship = db.internshipPostings.find((i) => i.id === req.params.id);
  if (!internship) {
    res.status(404).json({ error: 'Internship not found.' });
    return;
  }
  internship.approvalStatus = status;
  addNotification(internship.employerUserId, `Internship Posting ${status}`, `Your internship "${internship.title}" was marked ${status} by the administrator.`, 'manage-postings');
  saveDB();
  res.json({ internship: enrichInternship(internship) });
});

app.post('/api/admin/categories', requireAuth, requireRole('admin'), (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  if (name.length < 2) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  if (db.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    res.status(409).json({ error: 'Category already exists.' });
    return;
  }
  const category: Category = {
    id: safeId('cat'),
    name,
    description,
    createdAt: new Date().toISOString(),
  };
  db.categories.push(category);
  saveDB();
  res.status(201).json({ category });
});

app.delete('/api/admin/categories/:id', requireAuth, requireRole('admin'), (req, res) => {
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  db.categories.splice(idx, 1);
  saveDB();
  res.json({ ok: true });
});

app.get('/api/admin/reports/csv', requireAuth, requireRole('admin'), (_req, res) => {
  const allApps = [...db.jobApplications, ...db.internshipApplications].map(enrichApplication);
  const headers = ['Application ID', 'Type', 'Posting Title', 'Company', 'Candidate Name', 'Candidate Email', 'Status', 'Applied At'];
  const rows = allApps.map((a) => [
    sanitizeCsvCell(a.id),
    sanitizeCsvCell(a.type),
    sanitizeCsvCell(a.postingTitle),
    sanitizeCsvCell(a.companyName),
    sanitizeCsvCell(a.studentName),
    sanitizeCsvCell(a.studentEmail),
    sanitizeCsvCell(a.status),
    sanitizeCsvCell(a.createdAt.slice(0, 10)),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="careerconnect_applications_report.csv"');
  res.send(csv);
});

// ---- Vite Dev Middleware / Production Static Serve ----
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerConnect server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerConnect server:', err);
  process.exit(1);
});
