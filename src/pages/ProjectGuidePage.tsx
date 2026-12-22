import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

const CAREERCONNECT_SQL = `-- CareerConnect Online Job & Internship Portal
-- Normalized MySQL Database Script: careerconnect_db
-- Compatible with MySQL 8.0+ / MySQL Workbench

CREATE DATABASE IF NOT EXISTS careerconnect_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE careerconnect_db;

-- 1. Users (base account table for Student, Employer, Administrator)
CREATE TABLE Users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'employer', 'admin') NOT NULL DEFAULT 'student',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
);

-- 2. Categories
CREATE TABLE Categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Company
CREATE TABLE Company (
  company_id INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(150) NOT NULL UNIQUE,
  industry VARCHAR(100) NOT NULL,
  website VARCHAR(255),
  location VARCHAR(120) NOT NULL,
  company_size VARCHAR(60),
  contact_email VARCHAR(150) NOT NULL,
  description TEXT,
  founded_year SMALLINT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Student_Profile
CREATE TABLE Student_Profile (
  student_profile_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  phone VARCHAR(25),
  location VARCHAR(120),
  headline VARCHAR(160),
  bio TEXT,
  qualification VARCHAR(150),
  institution VARCHAR(180),
  graduation_year SMALLINT,
  skills TEXT COMMENT 'Comma-separated technical & professional skills',
  portfolio_url VARCHAR(255),
  linkedin_url VARCHAR(255),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);

-- 5. Employer_Profile
CREATE TABLE Employer_Profile (
  employer_profile_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company_id INT NOT NULL,
  designation VARCHAR(120) DEFAULT 'HR Recruiter',
  phone VARCHAR(25),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employer_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_employer_company FOREIGN KEY (company_id) REFERENCES Company(company_id) ON DELETE CASCADE
);

-- 6. Resume (PDF resumes uploaded by students)
CREATE TABLE Resume (
  resume_id INT AUTO_INCREMENT PRIMARY KEY,
  student_profile_id INT NOT NULL,
  original_filename VARCHAR(180) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_size_bytes INT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_resume_student FOREIGN KEY (student_profile_id) REFERENCES Student_Profile(student_profile_id) ON DELETE CASCADE
);

-- 7. Job_Postings
CREATE TABLE Job_Postings (
  job_id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  employer_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  location VARCHAR(120) NOT NULL,
  work_mode ENUM('Onsite', 'Hybrid', 'Remote') NOT NULL DEFAULT 'Hybrid',
  experience_level VARCHAR(60) DEFAULT 'Fresher (0-1 yr)',
  qualification VARCHAR(150) NOT NULL,
  salary_min DECIMAL(12,2) NOT NULL DEFAULT 0,
  salary_max DECIMAL(12,2) NOT NULL DEFAULT 0,
  skills_required TEXT NOT NULL,
  description TEXT NOT NULL,
  responsibilities TEXT,
  openings INT NOT NULL DEFAULT 1,
  deadline DATE NOT NULL,
  approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_job_company FOREIGN KEY (company_id) REFERENCES Company(company_id) ON DELETE CASCADE,
  CONSTRAINT fk_job_employer FOREIGN KEY (employer_id) REFERENCES Employer_Profile(employer_profile_id) ON DELETE CASCADE,
  CONSTRAINT fk_job_category FOREIGN KEY (category_id) REFERENCES Categories(category_id) ON DELETE RESTRICT,
  INDEX idx_jobs_search (approval_status, is_open, location, category_id)
);

-- 8. Internship_Postings
CREATE TABLE Internship_Postings (
  internship_id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  employer_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  location VARCHAR(120) NOT NULL,
  work_mode ENUM('Onsite', 'Hybrid', 'Remote') NOT NULL DEFAULT 'Remote',
  duration_months TINYINT NOT NULL DEFAULT 3,
  qualification VARCHAR(150) NOT NULL,
  stipend_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
  skills_required TEXT NOT NULL,
  description TEXT NOT NULL,
  perks TEXT,
  openings INT NOT NULL DEFAULT 1,
  deadline DATE NOT NULL,
  approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_int_company FOREIGN KEY (company_id) REFERENCES Company(company_id) ON DELETE CASCADE,
  CONSTRAINT fk_int_employer FOREIGN KEY (employer_id) REFERENCES Employer_Profile(employer_profile_id) ON DELETE CASCADE,
  CONSTRAINT fk_int_category FOREIGN KEY (category_id) REFERENCES Categories(category_id) ON DELETE RESTRICT
);

-- 9. Job_Applications
CREATE TABLE Job_Applications (
  application_id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  student_profile_id INT NOT NULL,
  resume_id INT,
  cover_letter TEXT NOT NULL,
  availability VARCHAR(80) DEFAULT 'Immediate',
  status ENUM('Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected') NOT NULL DEFAULT 'Submitted',
  recruiter_note VARCHAR(255),
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_job_student UNIQUE (job_id, student_profile_id),
  CONSTRAINT fk_japp_job FOREIGN KEY (job_id) REFERENCES Job_Postings(job_id) ON DELETE CASCADE,
  CONSTRAINT fk_japp_student FOREIGN KEY (student_profile_id) REFERENCES Student_Profile(student_profile_id) ON DELETE CASCADE,
  CONSTRAINT fk_japp_resume FOREIGN KEY (resume_id) REFERENCES Resume(resume_id) ON DELETE SET NULL
);

-- 10. Internship_Applications
CREATE TABLE Internship_Applications (
  application_id INT AUTO_INCREMENT PRIMARY KEY,
  internship_id INT NOT NULL,
  student_profile_id INT NOT NULL,
  resume_id INT,
  cover_letter TEXT NOT NULL,
  availability VARCHAR(80) DEFAULT 'Immediate',
  status ENUM('Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected') NOT NULL DEFAULT 'Submitted',
  recruiter_note VARCHAR(255),
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_int_student UNIQUE (internship_id, student_profile_id),
  CONSTRAINT fk_iapp_int FOREIGN KEY (internship_id) REFERENCES Internship_Postings(internship_id) ON DELETE CASCADE,
  CONSTRAINT fk_iapp_student FOREIGN KEY (student_profile_id) REFERENCES Student_Profile(student_profile_id) ON DELETE CASCADE,
  CONSTRAINT fk_iapp_resume FOREIGN KEY (resume_id) REFERENCES Resume(resume_id) ON DELETE SET NULL
);

-- 11. Notifications
CREATE TABLE Notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  INDEX idx_notif_user_read (user_id, is_read)
);

-- Sample Categories
INSERT INTO Categories (name, description) VALUES
  ('Software Engineering', 'Full-stack, backend, frontend, and systems roles'),
  ('Data & Analytics', 'SQL, BI reporting, Python analytics, and ML'),
  ('UI/UX Design', 'Product interfaces, prototyping, and visual design'),
  ('Cloud & DevOps', 'Infrastructure, Linux, Docker, and CI/CD'),
  ('QA & Testing', 'Manual testing, Selenium, and API quality assurance');`;

const DJANGO_MODELS_PY = `# File: jobs_portal/models.py
from django.contrib.auth.models import AbstractUser
from django.core.validators import FileExtensionValidator
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Student / Job Seeker'),
        ('employer', 'Employer / Recruiter'),
        ('admin', 'Administrator'),
    ]
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'Users'

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Categories'

    def __str__(self):
        return self.name

class Company(models.Model):
    company_name = models.CharField(max_length=150, unique=True)
    industry = models.CharField(max_length=100)
    website = models.URLField(blank=True)
    location = models.CharField(max_length=120)
    company_size = models.CharField(max_length=60, blank=True)
    contact_email = models.EmailField()
    description = models.TextField(blank=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Company'

    def __str__(self):
        return self.company_name

class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    phone = models.CharField(max_length=25, blank=True)
    location = models.CharField(max_length=120, blank=True)
    headline = models.CharField(max_length=160, blank=True)
    bio = models.TextField(blank=True)
    qualification = models.CharField(max_length=150, blank=True)
    institution = models.CharField(max_length=180, blank=True)
    graduation_year = models.PositiveSmallIntegerField(null=True, blank=True)
    skills = models.TextField(blank=True)
    portfolio_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)

    class Meta:
        db_table = 'Student_Profile'

class EmployerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='employer_profile')
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='recruiters')
    designation = models.CharField(max_length=120, default='HR Recruiter')
    phone = models.CharField(max_length=25, blank=True)

    class Meta:
        db_table = 'Employer_Profile'

class Resume(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='resumes')
    file = models.FileField(
        upload_to='resumes/',
        validators=[FileExtensionValidator(allowed_extensions=['pdf'])]
    )
    original_filename = models.CharField(max_length=180)
    is_primary = models.BooleanField(default=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Resume'

class JobPosting(models.Model):
    WORK_MODES = [('Onsite', 'Onsite'), ('Hybrid', 'Hybrid'), ('Remote', 'Remote')]
    APPROVAL = [('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')]
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='jobs')
    employer = models.ForeignKey(EmployerProfile, on_delete=models.CASCADE, related_name='jobs')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='jobs')
    title = models.CharField(max_length=160)
    location = models.CharField(max_length=120)
    work_mode = models.CharField(max_length=20, choices=WORK_MODES, default='Hybrid')
    qualification = models.CharField(max_length=150)
    salary_min = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    skills_required = models.TextField()
    description = models.TextField()
    openings = models.PositiveIntegerField(default=1)
    deadline = models.DateField()
    approval_status = models.CharField(max_length=20, choices=APPROVAL, default='pending')
    is_open = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Job_Postings'

class InternshipPosting(models.Model):
    WORK_MODES = [('Onsite', 'Onsite'), ('Hybrid', 'Hybrid'), ('Remote', 'Remote')]
    APPROVAL = [('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')]
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='internships')
    employer = models.ForeignKey(EmployerProfile, on_delete=models.CASCADE, related_name='internships')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='internships')
    title = models.CharField(max_length=160)
    location = models.CharField(max_length=120)
    work_mode = models.CharField(max_length=20, choices=WORK_MODES, default='Remote')
    duration_months = models.PositiveSmallIntegerField(default=3)
    stipend_monthly = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    skills_required = models.TextField()
    description = models.TextField()
    openings = models.PositiveIntegerField(default=1)
    deadline = models.DateField()
    approval_status = models.CharField(max_length=20, choices=APPROVAL, default='pending')
    is_open = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Internship_Postings'

class JobApplication(models.Model):
    STATUS_CHOICES = [
        ('Submitted', 'Submitted'), ('Under Review', 'Under Review'),
        ('Shortlisted', 'Shortlisted'), ('Interview', 'Interview'),
        ('Selected', 'Selected'), ('Rejected', 'Rejected'),
    ]
    job = models.ForeignKey(JobPosting, on_delete=models.CASCADE, related_name='applications')
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='job_applications')
    resume = models.ForeignKey(Resume, on_delete=models.SET_NULL, null=True, blank=True)
    cover_letter = models.TextField()
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Submitted')
    recruiter_note = models.CharField(max_length=255, blank=True)
    applied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Job_Applications'
        unique_together = ('job', 'student')

class InternshipApplication(models.Model):
    STATUS_CHOICES = JobApplication.STATUS_CHOICES
    internship = models.ForeignKey(InternshipPosting, on_delete=models.CASCADE, related_name='applications')
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='internship_applications')
    resume = models.ForeignKey(Resume, on_delete=models.SET_NULL, null=True, blank=True)
    cover_letter = models.TextField()
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Submitted')
    recruiter_note = models.CharField(max_length=255, blank=True)
    applied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Internship_Applications'
        unique_together = ('internship', 'student')

class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=150)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'Notifications'`;

const ROADMAP_STEPS: { num: string; title: string; detail: string; command?: string }[] = [
  {
    num: 'Step 1',
    title: 'Project Architecture (MVT Pattern)',
    detail:
      'CareerConnect follows Django’s Model-View-Template (MVT) architecture: MySQL stores normalized tables, Django Models map Python classes to tables, Views handle authentication/RBAC/business logic, and Bootstrap 5 Templates render responsive pages.',
  },
  {
    num: 'Step 2–3',
    title: 'Install Python (3.11 or 3.12)',
    detail:
      'Download Python from python.org. On Windows, tick "Add python.exe to PATH" during installation. Verify installation in terminal.',
    command: 'python --version && pip --version',
  },
  {
    num: 'Step 4',
    title: 'Install Visual Studio Code',
    detail:
      'Download VS Code from code.visualstudio.com and install extensions: Python (Microsoft), Django (Baptiste Darthenay), and MySQL Shell.',
  },
  {
    num: 'Step 5',
    title: 'Install MySQL Server & Workbench',
    detail:
      'Install MySQL Community Server 8.0+ and MySQL Workbench. Set a strong root password and verify the MySQL80 Windows/Linux service is running on port 3306.',
  },
  {
    num: 'Step 6–7',
    title: 'Create Folder & Virtual Environment',
    detail: 'Isolate project packages inside a dedicated virtual environment named venv.',
    command: 'mkdir careerconnect && cd careerconnect\npython -m venv venv\n# Windows:\nvenv\\Scripts\\activate\n# macOS/Linux:\nsource venv/bin/activate',
  },
  {
    num: 'Step 8',
    title: 'Install Django & MySQL Driver',
    detail: 'Install Django, PyMySQL (or mysqlclient), Pillow, and python-dotenv.',
    command: 'pip install django pymysql pillow python-dotenv\npip freeze > requirements.txt',
  },
  {
    num: 'Step 9–10',
    title: 'Create Django Project, Apps & Connect MySQL',
    detail: 'Initialize the core project and portal apps, then configure DATABASES inside careerconnect/settings.py using environment variables for DB_PASSWORD.',
    command: 'django-admin startproject careerconnect .\npython manage.py startapp accounts\npython manage.py startapp jobs_portal\npython manage.py startapp dashboard',
  },
  {
    num: 'Step 11–13',
    title: 'Database Script, Models & Migrations',
    detail: 'Run the SQL script in MySQL Workbench to inspect careerconnect_db, paste models.py into jobs_portal/models.py, and apply Django migrations.',
    command: 'python manage.py makemigrations\npython manage.py migrate\npython manage.py createsuperuser',
  },
  {
    num: 'Step 14–16',
    title: 'Frontend Templates & Views',
    detail: 'Create templates/base.html with Bootstrap 5 CDN and responsive blue/white/navy CSS, then build views and URL routes for Home, About, Contact, Job Search, Internship Search, and Details.',
  },
  {
    num: 'Step 17–20',
    title: 'Authentication, Job Modules, Tracking & Admin',
    detail: 'Use @login_required plus role decorators for Student, Employer, and Admin views. Validate PDF resume uploads using FileExtensionValidator(["pdf"]) and store recruiter status updates in Notifications.',
  },
  {
    num: 'Step 21–24',
    title: 'Testing, Security Hardening, Running & Documentation',
    detail: 'Verify CSRF tokens, keep DEBUG=False in production, test every CRUD flow across roles, and export DFD/ER/UML diagrams and screenshots for your BCA project report.',
    command: 'python manage.py runserver',
  },
];

export function ProjectGuidePage() {
  const [tab, setTab] = useState<'roadmap' | 'sql' | 'models' | 'docs'>('roadmap');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const downloadSql = () => {
    const blob = new Blob([CAREERCONNECT_SQL], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'careerconnect_db.sql';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] mb-2">
          CareerConnect BCA Project Guide
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          Complete beginner-friendly Python Django + MySQL implementation roadmap, normalized SQL script for <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">careerconnect_db</code>, Django models, and final-year documentation diagrams.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit mb-8">
        {([
          { id: 'roadmap', label: 'Steps 1–24 Guide' },
          { id: 'sql', label: 'MySQL Script' },
          { id: 'models', label: 'Django models.py' },
          { id: 'docs', label: 'Diagrams & Report' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              tab === t.id ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'roadmap' && (
        <div className="space-y-4">
          {ROADMAP_STEPS.map((s) => (
            <div key={s.num} className="bg-white border border-slate-200 rounded-xl p-6">
              <p className="text-xs font-semibold text-[#008BDC] mb-1">{s.num}</p>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A] mb-2">{s.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.detail}</p>
              {s.command && (
                <div className="mt-4 relative bg-[#0B1F3A] text-slate-100 rounded-lg p-4 font-mono text-xs overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => copyText(s.num, s.command!)}
                    className="absolute right-3 top-3 text-slate-300 hover:text-white inline-flex items-center gap-1 text-xs font-sans cursor-pointer"
                  >
                    {copiedKey === s.num ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === s.num ? 'Copied' : 'Copy'}
                  </button>
                  <pre className="pr-16 whitespace-pre">{s.command}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'sql' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">careerconnect_db.sql</h2>
              <p className="text-xs text-slate-500">All 11 normalized MySQL tables with primary keys, foreign keys, unique constraints, and indexes.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText('sql', CAREERCONNECT_SQL)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B1F3A] bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
              >
                {copiedKey === 'sql' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'sql' ? 'Copied' : 'Copy SQL'}
              </button>
              <button
                type="button"
                onClick={downloadSql}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download .sql
              </button>
            </div>
          </div>
          <pre className="p-6 bg-[#0B1F3A] text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px]">
            {CAREERCONNECT_SQL}
          </pre>
        </div>
      )}

      {tab === 'models' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">jobs_portal/models.py</h2>
              <p className="text-xs text-slate-500">Complete Django ORM models mapped cleanly to the 11 MySQL tables.</p>
            </div>
            <button
              type="button"
              onClick={() => copyText('models', DJANGO_MODELS_PY)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B1F3A] bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              {copiedKey === 'models' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'models' ? 'Copied' : 'Copy Code'}
            </button>
          </div>
          <pre className="p-6 bg-[#0B1F3A] text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px]">
            {DJANGO_MODELS_PY}
          </pre>
        </div>
      )}

      {tab === 'docs' && (
        <div className="space-y-8">
          <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Project Abstract</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              CareerConnect is a web-based Online Job &amp; Internship Portal developed to bridge the communication gap between university students, fresh graduates, and hiring companies. Traditional campus placement processes depend heavily on scattered emails and manual spreadsheets. CareerConnect replaces this with a centralized platform supporting three dedicated roles: Students/Job Seekers, Employers/Recruiters, and Administrators. Students maintain profiles with academic qualifications, technical skills, and validated PDF resumes, apply online, and track live status timelines. Employers verify company profiles, publish jobs and internships, review applicants, download resumes, and shortlist or select candidates. Administrators oversee company verification, posting approval, category taxonomy, user governance, and recruitment reporting.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Existing System</h3>
              <ul className="text-sm text-slate-600 list-disc pl-5 space-y-1.5">
                <li>Vacancies distributed manually through PDFs and messaging groups.</li>
                <li>Resumes collected in unorganized email attachments.</li>
                <li>No real-time status tracking for student applicants.</li>
                <li>Difficult for administrators to verify recruiters or generate reports.</li>
              </ul>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Proposed System</h3>
              <ul className="text-sm text-slate-600 list-disc pl-5 space-y-1.5">
                <li>Centralized searchable directory for verified jobs and internships.</li>
                <li>Secure role-based dashboards with PDF resume storage.</li>
                <li>Automated status timelines and notifications for every decision.</li>
                <li>Admin verification queue and one-click CSV placement reports.</li>
              </ul>
            </div>
          </div>

          {/* System Architecture & DFD Level 0 SVG */}
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-4">DFD Level 0 — Context Diagram</h2>
            <div className="overflow-x-auto">
              <svg viewBox="0 0 820 260" className="w-full max-w-[820px] h-auto mx-auto">
                <defs>
                  <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#008BDC" />
                  </marker>
                </defs>
                {/* Entities */}
                <rect x="20" y="95" width="145" height="70" rx="8" fill="#EAF3FF" stroke="#008BDC" strokeWidth="1.5" />
                <text x="92" y="126" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1F3A">Student /</text>
                <text x="92" y="144" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1F3A">Job Seeker</text>

                <rect x="655" y="95" width="145" height="70" rx="8" fill="#EAF3FF" stroke="#008BDC" strokeWidth="1.5" />
                <text x="727" y="126" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1F3A">Employer /</text>
                <text x="727" y="144" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1F3A">Recruiter</text>

                <rect x="335" y="195" width="150" height="52" rx="8" fill="#EAF3FF" stroke="#0B1F3A" strokeWidth="1.5" />
                <text x="410" y="226" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1F3A">Administrator</text>

                {/* Central Process */}
                <circle cx="410" cy="110" r="68" fill="#0B1F3A" />
                <text x="410" y="102" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">0.0</text>
                <text x="410" y="120" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">CareerConnect</text>
                <text x="410" y="136" textAnchor="middle" fontSize="11" fill="#BFDBFE">Portal System</text>

                {/* Arrows */}
                <line x1="165" y1="115" x2="340" y2="115" stroke="#008BDC" strokeWidth="1.5" markerEnd="url(#arrow)" />
                <text x="252" y="107" textAnchor="middle" fontSize="10" fill="#334155">Profile, Resume, Apply</text>
                <line x1="340" y1="140" x2="165" y2="140" stroke="#008BDC" strokeWidth="1.5" markerEnd="url(#arrow)" />
                <text x="252" y="156" textAnchor="middle" fontSize="10" fill="#334155">Listings, Status Alerts</text>

                <line x1="655" y1="115" x2="480" y2="115" stroke="#008BDC" strokeWidth="1.5" markerEnd="url(#arrow)" />
                <text x="568" y="107" textAnchor="middle" fontSize="10" fill="#334155">Jobs, Shortlist Actions</text>
                <line x1="480" y1="140" x2="655" y2="140" stroke="#008BDC" strokeWidth="1.5" markerEnd="url(#arrow)" />
                <text x="568" y="156" textAnchor="middle" fontSize="10" fill="#334155">Applicants, Resumes</text>

                <line x1="410" y1="195" x2="410" y2="178" stroke="#008BDC" strokeWidth="1.5" markerEnd="url(#arrow)" />
                <text x="492" y="191" fontSize="10" fill="#334155">Verify, Approve, Reports</text>
              </svg>
            </div>
          </div>

          {/* Hardware & Software Requirements + Testing Table */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-3">Software Requirements</h3>
              <ul className="text-sm text-slate-600 space-y-1.5">
                <li>OS: Windows 10/11, Ubuntu 22.04+, or macOS</li>
                <li>Backend: Python 3.11+ &amp; Django 5.x</li>
                <li>Database: MySQL Server 8.0+ &amp; MySQL Workbench</li>
                <li>Frontend: HTML5, CSS3, JavaScript, Bootstrap 5</li>
                <li>IDE: Visual Studio Code</li>
              </ul>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-3">Sample Test Cases</h3>
              <div className="text-xs text-slate-700 space-y-2 tabular-nums">
                <p><span className="font-semibold text-[#0B1F3A]">TC-01:</span> Student registration rejects duplicate email → Pass</p>
                <p><span className="font-semibold text-[#0B1F3A]">TC-02:</span> Resume upload accepts valid PDF only → Pass</p>
                <p><span className="font-semibold text-[#0B1F3A]">TC-03:</span> Employer shortlist creates student notification → Pass</p>
                <p><span className="font-semibold text-[#0B1F3A]">TC-04:</span> Admin verification unlocks live posting → Pass</p>
                <p><span className="font-semibold text-[#0B1F3A]">TC-05:</span> Job filter returns matching salary &amp; skill → Pass</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Conclusion &amp; Future Enhancements</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              CareerConnect demonstrates how a structured full-stack architecture streamlines campus recruitment with clear role boundaries, verified employers, PDF resume validation, and transparent application tracking. Future enhancements include SMTP email alerts, automated resume parsing, interview calendar scheduling, and skill-gap learning recommendations.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
