export type UserRole = 'student' | 'employer' | 'admin';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export type WorkMode = 'Onsite' | 'Hybrid' | 'Remote';

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  year: string;
  grade: string;
}

export interface StudentProfile {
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

export interface EmployerProfile {
  userId: string;
  companyId: string;
  designation: string;
  phone: string;
  updatedAt: string;
}

export interface Company {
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

export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface JobPosting {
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
  // Enriched fields returned by API
  companyName?: string;
  companyVerified?: boolean;
  companyLocation?: string;
  companyIndustry?: string;
  categoryName?: string;
  applicantCount?: number;
  matchScore?: number;
  matchedSkills?: string[];
}

export interface InternshipPosting {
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
  // Enriched fields returned by API
  companyName?: string;
  companyVerified?: boolean;
  companyLocation?: string;
  companyIndustry?: string;
  categoryName?: string;
  applicantCount?: number;
  matchScore?: number;
  matchedSkills?: string[];
}

export interface ResumeFolder {
  id: string;
  studentUserId: string;
  name: string;
  createdAt: string;
}

export interface ResumeRecord {
  id: string;
  studentUserId: string;
  originalName: string;
  storedFileName: string;
  sizeBytes: number;
  folderId: string | null;
  uploadedAt: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  note: string;
  timestamp: string;
}

export interface ApplicationRecord {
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
  // Enriched fields
  postingTitle?: string;
  companyName?: string;
  location?: string;
  workMode?: WorkMode;
  compensationLabel?: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  studentHeadline?: string;
  studentSkills?: string[];
  studentEducation?: EducationEntry[];
  resumeName?: string | null;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  linkView: string;
  linkId?: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PortalPublicStats {
  activeJobs: number;
  activeInternships: number;
  verifiedCompanies: number;
  categoriesCount: number;
  studentsCount: number;
  applicationsCount: number;
  categoryCounts?: Record<string, { jobs: number; internships: number }>;
}

export interface AdminOverview {
  stats: {
    students: number;
    employers: number;
    companies: number;
    pendingCompanies: number;
    jobs: number;
    pendingJobs: number;
    internships: number;
    pendingInternships: number;
    applications: number;
    shortlisted: number;
    selected: number;
    categories: number;
  };
  users: PublicUser[];
  companies: Company[];
  jobs: JobPosting[];
  internships: InternshipPosting[];
  categories: Category[];
  applications: ApplicationRecord[];
  contactMessages: ContactMessage[];
}

export type PageRoute =
  | 'home'
  | 'about'
  | 'contact'
  | 'register-student'
  | 'register-employer'
  | 'login'
  | 'student-dashboard'
  | 'employer-dashboard'
  | 'admin-dashboard'
  | 'student-profile'
  | 'company-profile'
  | 'jobs'
  | 'internships'
  | 'job-details'
  | 'internship-details'
  | 'apply-job'
  | 'apply-internship'
  | 'my-applications'
  | 'application-tracking'
  | 'manage-postings'
  | 'notifications'
  | 'trainings'
  | 'universal-ai'
  | 'online-degrees'
  | 'resume-maker'
  | 'competitions'
  | 'career-hub'
  | 'project-guide';
