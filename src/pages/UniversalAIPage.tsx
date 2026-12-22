import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FolderOpen,
  Gift,
  GraduationCap,
  Layers,
  Megaphone,
  MessageSquare,
  Minus,
  PenTool,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { ImageWithFallback } from '../components/ImageWithFallback.tsx';
import { ProjectGuidePage } from './ProjectGuidePage.tsx';
import type { PageRoute } from '../types.ts';

interface UniversalAIPageProps {
  onNavigate: (page: PageRoute, id?: string) => void;
  onQuickSearch: (
    type: 'jobs' | 'internships',
    query: string,
    location: string,
    categoryId?: string,
    workMode?: string
  ) => void;
}

const FOUNDATIONAL_MODULES: { id: number; title: string; topics: string[] }[] = [
  {
    id: 1,
    title: 'Generative AI, the Future of Work, and Human Creativity',
    topics: [
      'AI and the Future of Work',
      'Gen AI and Creative Problem Solving',
      'Gen AI and Human-AI Balance in Decision Making',
      'Diffusion Models for Text-to-Image Generation',
    ],
  },
  {
    id: 2,
    title: 'Multimodal AI',
    topics: [
      'Combining Text, Image, Audio & Video Representations',
      'Vision-Language Models & Real-World Applications',
      'Cross-Modal Retrieval & Prompting Strategies',
      'Evaluating Multimodal Outputs Safely',
    ],
  },
  {
    id: 3,
    title: 'Explainability and Fairness',
    topics: [
      'Why Interpretability Matters in Hiring & Finance',
      'Detecting Dataset Bias & Skewed Predictions',
      'Feature Attribution & Human-Readable Explanations',
      'Fairness Metrics for Responsible Systems',
    ],
  },
  {
    id: 4,
    title: 'Explanation, Reasoning, and AI Ethics',
    topics: [
      'Chain-of-Thought & Structured Reasoning',
      'Data Privacy, Consent & Security Safeguards',
      'Hallucination Risks & Verification Workflows',
      'Governance Checklists for Student & Team Projects',
    ],
  },
  {
    id: 5,
    title: 'Foundations of Neural Networks',
    topics: [
      'Perceptrons, Activations & Layered Architectures',
      'Loss Functions & Gradient Descent Intuition',
      'Overfitting, Regularization & Validation Splits',
      'Choosing the Right Baseline Model',
    ],
  },
  {
    id: 6,
    title: 'Hands-On Deep Learning',
    topics: [
      'Training Workflows & Batch Optimization',
      'Transfer Learning with Pretrained Backbones',
      'Monitoring Training Curves & Debugging',
      'Packaging Models for Lightweight Apps',
    ],
  },
  {
    id: 7,
    title: 'Deep Learning and Computer Vision',
    topics: [
      'Image Classification & Feature Maps',
      'Object Detection & Segmentation Overview',
      'Document Scanning & OCR Use Cases',
      'Evaluating Visual Accuracy on Test Sets',
    ],
  },
  {
    id: 8,
    title: 'Data-Driven Prescriptive AI',
    topics: [
      'Moving from Prediction to Actionable Decisions',
      'Forecasting Demand & Resource Allocation',
      'A/B Testing & Measuring Real Impact',
      'Building Decision Dashboards with SQL',
    ],
  },
  {
    id: 9,
    title: 'Model-Driven Prescriptive AI, Part 1',
    topics: [
      'Linear Optimization & Constraint Formulation',
      'Scheduling & Routing Problems',
      'Sensitivity Analysis for Operational Plans',
    ],
  },
  {
    id: 10,
    title: 'Model-Driven Prescriptive AI, Part 2',
    topics: [
      'Discrete Optimization & Trade-Off Analysis',
      'Integrating Forecasts into Optimization Loops',
      'Interpreting Recommended Actions for Teams',
    ],
  },
  {
    id: 11,
    title: 'Large Language Models & Prompt Design',
    topics: [
      'Tokens, Context Windows & Sampling Parameters',
      'Zero-Shot, Few-Shot & Structured JSON Outputs',
      'Grounding Responses in Real App Data',
      'Evaluating Prompt Quality Reliably',
    ],
  },
  {
    id: 12,
    title: 'Retrieval-Augmented Generation (RAG)',
    topics: [
      'Document Chunking & Indexing Essentials',
      'Semantic Search & Keyword Hybrid Retrieval',
      'Citations, Grounding & Reduced Hallucinations',
      'Designing Knowledge Assistants Safely',
    ],
  },
  {
    id: 13,
    title: 'AI Workflows & Automation Agents',
    topics: [
      'Tool Calling & Structured API Actions',
      'Human-in-the-Loop Approvals & Guardrails',
      'Error Handling & Fallback Design',
      'Automating Repetitive Study & Office Tasks',
    ],
  },
  {
    id: 14,
    title: 'AI for Software Engineering Productivity',
    topics: [
      'Code Explanation, Refactoring & Test Generation',
      'Debugging Stack Traces & SQL Queries',
      'Reviewing AI-Generated Code for Security',
      'Maintaining Clean Git Commit Habits',
    ],
  },
  {
    id: 15,
    title: 'Data Pipelines & Deployment Readiness',
    topics: [
      'Cleaning & Validating Incoming Datasets',
      'REST API Integration Patterns',
      'Latency, Cost & Rate-Limit Planning',
      'Logging, Monitoring & Quality Feedback',
    ],
  },
  {
    id: 16,
    title: 'Capstone: AI-Ready Career Portfolio',
    topics: [
      'Scoping a Practical Problem & Measurable Outcome',
      'Documenting Architecture, Data & Evaluation',
      'Presenting Projects Clearly in Fresher Interviews',
      'Organizing Role-Specific Resumes in Folders',
    ],
  },
];

const DOMAIN_MODULES = [
  'AI and Finance',
  'AI and Entrepreneurship',
  'Ethical AI for Decisions in Today\'s World',
  'AI and Healthcare Workflows',
  'AI and Precision Operations',
  'AI for Marketing & Customer Analytics',
  'AI in Urban Mobility & Logistics',
  'AI for Product & UX Research',
  'AI in Education & Personalized Learning',
  'AI for Cybersecurity & Threat Triage',
];

const CAREER_PATHS = [
  {
    title: 'Technology',
    desc: 'Build stronger foundations in AI, machine learning, web APIs, and emerging technologies.',
    icon: <Cpu className="w-5 h-5" />,
    categoryId: 'cat_software',
  },
  {
    title: 'Business & management',
    desc: 'Understand how AI influences decisions, operations, reporting, and strategy.',
    icon: <Briefcase className="w-5 h-5" />,
    categoryId: 'cat_data',
  },
  {
    title: 'Marketing',
    desc: 'Explore AI applications in content planning, analytics, SEO, and customer workflows.',
    icon: <Megaphone className="w-5 h-5" />,
    categoryId: 'cat_marketing',
  },
  {
    title: 'Design & creative',
    desc: 'Understand generative AI and how modern tools support prototyping and creative workflows.',
    icon: <PenTool className="w-5 h-5" />,
    categoryId: 'cat_design',
  },
  {
    title: 'Cloud & DevOps',
    desc: 'Connect automation, pipelines, monitoring, and scalable deployment practices.',
    icon: <Layers className="w-5 h-5" />,
    categoryId: 'cat_cloud',
  },
  {
    title: 'Cybersecurity & QA',
    desc: 'Apply structured verification, risk checks, and anomaly detection to software releases.',
    icon: <ShieldCheck className="w-5 h-5" />,
    categoryId: 'cat_security',
  },
];

const CURRICULUM_LEADS = [
  {
    image: '/src/assets/images/faculty_applied_ai_1797788647070.jpg',
    name: 'Applied AI Track',
    role: 'Generative AI, LLMs, Prompting & Multimodal Systems',
  },
  {
    image: '/src/assets/images/faculty_data_analytics_1797788647921.jpg',
    name: 'Data & Analytics Track',
    role: 'SQL, Forecasting, Prescriptive AI & Dashboards',
  },
  {
    image: '/src/assets/images/faculty_software_sys_1797788646996.jpg',
    name: 'Software Systems Track',
    role: 'Python, Django, MySQL, APIs & Deployment',
  },
  {
    image: '/src/assets/images/faculty_responsible_ai_1797788648400.jpg',
    name: 'Responsible AI Track',
    role: 'Explainability, Fairness, Privacy & Security Basics',
  },
  {
    image: '/src/assets/images/faculty_product_design_1797788647603.jpg',
    name: 'Product & Design Track',
    role: 'Wireframing, Creative AI Workflows & Usability',
  },
  {
    image: '/src/assets/images/faculty_cloud_mlops_1797788649637.jpg',
    name: 'Cloud & MLOps Track',
    role: 'Containers, Pipelines, Testing & Monitoring',
  },
];

const LEARNING_HIGHLIGHTS = [
  {
    title: 'Narrative-based learning',
    desc: 'Explore complex AI concepts through relatable examples and real-world case studies.',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    title: 'Guided exercises',
    desc: 'Reinforce concepts through hands-on checklists and practical project assignments.',
    icon: <Target className="w-5 h-5" />,
  },
  {
    title: 'Self-paced learning',
    desc: 'Progress through structured modules at your own pace alongside semester coursework.',
    icon: <Clock className="w-5 h-5" />,
  },
  {
    title: 'Project-ready focus',
    desc: 'Connect AI fundamentals directly to your resume folders and fresher job interviews.',
    icon: <Sparkles className="w-5 h-5" />,
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is MIT Universal AI a university degree programme?',
    a: 'This hub inside CareerConnect is a structured self-paced learning roadmap and syllabus explorer designed for students and freshers. It does not confer a university degree or formal academic credit, and completion does not guarantee a job or internship.',
  },
  {
    q: 'Who is this curriculum guide designed for?',
    a: 'It is ideal for BCA, B.Sc Computer Science, MCA, and entry-level engineering students who want structured AI literacy across technology, analytics, marketing, design, and software development.',
  },
  {
    q: 'Do I need prior coding or AI experience to start?',
    a: 'No prior AI background is required. Modules 1–4 focus on concepts, real-world judgment, explainability, and ethics before progressing into neural networks, LLMs, and applied deployment.',
  },
  {
    q: 'What is the recommended weekly time commitment?',
    a: 'Most students cover 1 to 2 modules per week by spending roughly 3–4 hours on reading, notes, and small portfolio exercises alongside regular college classes.',
  },
  {
    q: 'Can I still access the BCA Django & MySQL Project Guide?',
    a: 'Yes. Use the "BCA Django & MySQL Guide" tab in the sticky bar below the hero to open all 24 beginner setup steps, SQL scripts, Django models, and DFD diagrams anytime.',
  },
  {
    q: 'How do I connect these modules to open jobs and internships?',
    a: 'Click any career path card or domain link on this page to jump directly to matching verified full-time jobs and internships on CareerConnect, then attach tailored PDF resumes from your Resume Folders.',
  },
];

const FOOTER_LINK_ROWS: { title: string; links: { label: string; type: 'jobs' | 'internships'; q: string; cat: string }[] }[] = [
  {
    title: 'Top AI & Tech Tracks',
    links: [
      { label: 'Generative AI Roles', type: 'jobs', q: 'AI', cat: '' },
      { label: 'Python & Django Jobs', type: 'jobs', q: 'Python', cat: 'cat_software' },
      { label: 'Full-Stack Web Development', type: 'jobs', q: 'React', cat: 'cat_software' },
      { label: 'Machine Learning & Data', type: 'jobs', q: 'Data', cat: 'cat_data' },
      { label: 'Cloud & DevOps', type: 'jobs', q: 'Cloud', cat: 'cat_cloud' },
      { label: 'Cybersecurity Operations', type: 'jobs', q: 'Security', cat: 'cat_security' },
    ],
  },
  {
    title: 'Programming & Engineering',
    links: [
      { label: 'Software Engineering Jobs', type: 'jobs', q: '', cat: 'cat_software' },
      { label: 'Mobile App Development', type: 'jobs', q: '', cat: 'cat_mobile' },
      { label: 'QA & Automated Testing', type: 'jobs', q: '', cat: 'cat_qa' },
      { label: 'Backend API Internships', type: 'internships', q: 'Backend', cat: 'cat_software' },
      { label: 'Frontend Internships', type: 'internships', q: 'React', cat: 'cat_software' },
    ],
  },
  {
    title: 'Data Science, Design & Growth',
    links: [
      { label: 'Data & Analytics Jobs', type: 'jobs', q: '', cat: 'cat_data' },
      { label: 'SQL Analytics Internships', type: 'internships', q: 'SQL', cat: 'cat_data' },
      { label: 'UI/UX Design Roles', type: 'jobs', q: '', cat: 'cat_design' },
      { label: 'Digital Marketing & SEO', type: 'jobs', q: '', cat: 'cat_marketing' },
      { label: 'Design Internships', type: 'internships', q: '', cat: 'cat_design' },
    ],
  },
];

export function UniversalAIPage({ onNavigate, onQuickSearch }: UniversalAIPageProps) {
  const [viewMode, setViewMode] = useState<'ai' | 'bca-guide'>('ai');
  const [activeModuleId, setActiveModuleId] = useState<number>(1);
  const [showAllDomains, setShowAllDomains] = useState(false);
  const [leadPage, setLeadPage] = useState(0);
  const [pathPage, setPathPage] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [expandedFooter, setExpandedFooter] = useState(false);

  // Real contact/inquiry form backed by POST /api/contact
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const activeModule =
    FOUNDATIONAL_MODULES.find((m) => m.id === activeModuleId) ?? FOUNDATIONAL_MODULES[0];

  const leadPageCount = Math.max(1, Math.ceil(CURRICULUM_LEADS.length / 4));
  const pathPageCount = Math.max(1, Math.ceil(CAREER_PATHS.length / 4));
  const visibleLeads = CURRICULUM_LEADS.slice(leadPage * 4, leadPage * 4 + 4);
  const visiblePaths = CAREER_PATHS.slice(pathPage * 4, pathPage * 4 + 4);

  const scrollToId = (id: string) => {
    setViewMode('ai');
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitMsg(null);
    if (!agreed) {
      setSubmitError('Please confirm the acknowledgment box before continuing.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: {
          name: `${firstName.trim()} ${lastName.trim()}`.trim() || 'Student Learner',
          email: email.trim(),
          subject: 'MIT Universal AI Syllabus Inquiry',
          message: `Requested access to the MIT Universal AI roadmap on CareerConnect. Contact phone: ${phone.trim() || 'Not provided'}.`,
        },
      });
      setSubmitMsg('Your syllabus request has been saved. Explore all 16 modules below.');
      setEmail('');
      setFirstName('');
      setLastName('');
      setPhone('');
      setAgreed(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Top Mode Switcher + Section Anchor Bar */}
      <div className="sticky top-16 z-30 bg-white border-b border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 overflow-x-auto cc-no-scrollbar">
          <div className="flex items-center gap-4 sm:gap-6 h-full shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('ai')}
              className={`h-full px-1 border-b-2 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'ai'
                  ? 'border-[#008BDC] text-[#008BDC]'
                  : 'border-transparent text-slate-700 hover:text-[#008BDC]'
              }`}
            >
              MIT Universal AI
            </button>
            <button
              type="button"
              onClick={() => setViewMode('bca-guide')}
              className={`h-full px-1 border-b-2 text-[13px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'bca-guide'
                  ? 'border-[#008BDC] text-[#008BDC] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-[#008BDC]'
              }`}
            >
              BCA Django &amp; MySQL Guide
            </button>

            {viewMode === 'ai' && (
              <div className="hidden lg:flex items-center gap-5 pl-4 border-l border-slate-200 text-xs font-medium text-slate-600">
                <button type="button" onClick={() => scrollToId('ai-certificates')} className="hover:text-[#008BDC] cursor-pointer whitespace-nowrap">
                  Certificates
                </button>
                <button type="button" onClick={() => scrollToId('ai-tracks')} className="hover:text-[#008BDC] cursor-pointer whitespace-nowrap">
                  Tracks
                </button>
                <button type="button" onClick={() => scrollToId('ai-syllabus')} className="hover:text-[#008BDC] cursor-pointer whitespace-nowrap">
                  Syllabus
                </button>
                <button type="button" onClick={() => scrollToId('ai-skills')} className="hover:text-[#008BDC] cursor-pointer whitespace-nowrap">
                  Skills
                </button>
                <button type="button" onClick={() => scrollToId('ai-about')} className="hover:text-[#008BDC] cursor-pointer whitespace-nowrap">
                  About
                </button>
                <button type="button" onClick={() => scrollToId('ai-faqs')} className="hover:text-[#008BDC] cursor-pointer whitespace-nowrap">
                  FAQs
                </button>
              </div>
            )}
          </div>

          {viewMode === 'ai' && (
            <button
              type="button"
              onClick={() => scrollToId('ai-enroll-form')}
              className="px-4 py-1.5 text-xs font-bold text-white bg-[#008BDC] rounded-md hover:bg-[#0073B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request Syllabus
            </button>
          )}
        </div>
      </div>

      {viewMode === 'bca-guide' ? (
        <ProjectGuidePage />
      ) : (
        <>
          {/* Band 1: Deep Navy Hero + Right Inquiry Card */}
          <section className="bg-gradient-to-br from-[#0F1E5A] via-[#172B7A] to-[#1D3B98] text-white py-12 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display text-xl font-extrabold tracking-tight text-white">
                    MIT <span className="font-normal text-blue-200">Universal AI</span>
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-semibold border border-white/30 bg-white/10 text-blue-100 uppercase tracking-wider">
                    Structured AI Curriculum Hub
                  </span>
                </div>

                <h1 className="font-display text-[clamp(2.1rem,4vw,3.35rem)] font-extrabold leading-[1.1] tracking-tight">
                  Build AI fluency
                  <br />
                  for an <span className="text-[#FFD13B]">AI-first career</span>
                </h1>

                <p className="text-base text-blue-100/95 max-w-xl leading-relaxed">
                  Explore how AI works and how it is transforming software engineering, analytics, marketing, and design roles. Study 16 structured modules and connect directly to live fresher openings.
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  {[
                    '16 foundational modules',
                    'Self-paced roadmap',
                    '10 domain modules',
                    'No prior AI experience required',
                  ].map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 border border-white/25 text-white"
                    >
                      <Check className="w-3.5 h-3.5 text-[#FFD13B] shrink-0" />
                      {perk}
                    </span>
                  ))}
                </div>

                <div className="max-w-lg rounded-xl bg-white/10 border border-white/20 p-5 space-y-2 mt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                    CareerConnect Student Access
                  </p>
                  <p className="font-display text-2xl font-extrabold text-white">
                    Free curriculum explorer <span className="text-sm font-normal text-blue-200">included with portal</span>
                  </p>
                  <p className="text-xs text-blue-100/90 leading-relaxed">
                    Pair these 16 modules with CareerConnect&apos;s Resume Folders, skill-matched jobs, and internship tracking tools.
                  </p>
                </div>
              </div>

              {/* Right Inquiry Card */}
              <div className="lg:col-span-5" id="ai-enroll-form">
                <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-7 shadow-2xl border border-slate-100">
                  <h2 className="font-display text-lg font-bold text-[#0F172A] mb-1">
                    Get the AI Roadmap
                  </h2>
                  <p className="text-xs text-slate-500 mb-5">
                    Save your interest to receive syllabus updates or jump straight into creating a student account.
                  </p>

                  {submitMsg && (
                    <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitMsg}</span>
                    </div>
                  )}
                  {submitError && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                      {submitError}
                    </div>
                  )}

                  <form onSubmit={handleInquirySubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Email Id</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">First Name</label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="First name"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Last Name <span className="text-slate-400">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Last name"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Number</label>
                      <div className="flex gap-2">
                        <span className="px-3 py-2 text-sm text-slate-600 bg-slate-50 border border-slate-300 rounded-lg shrink-0">
                          +91
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="98XXXXXXXX"
                          className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#008BDC]"
                        />
                      </div>
                    </div>
                    <label className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className="mt-0.5 accent-[#008BDC]"
                      />
                      <span>
                        I understand this is a self-paced learning roadmap inside CareerConnect, not a degree or guaranteed job offer.
                      </span>
                    </label>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-white bg-[#008BDC] rounded-lg hover:bg-[#0073B8] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Submitting...' : 'Request Roadmap Access'}
                    </button>
                  </form>

                  <p className="text-center text-xs text-slate-500 mt-4">
                    Already on CareerConnect?{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('login')}
                      className="font-semibold text-[#008BDC] hover:underline cursor-pointer"
                    >
                      Login
                    </button>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Band 2: Sample Completion Certificate Preview */}
          <section id="ai-certificates" className="bg-[#F4F9FF] py-14 scroll-mt-28">
            <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  Track progress across 16+ AI modules
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Preview sample module and vertical track completion certificates designed to document your project readiness.
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {[
                  {
                    sealTop: 'Module',
                    sealBottom: 'Certificate',
                    recipient: 'Your Full Name',
                    completionPrefix: 'has successfully completed all requirements of the ',
                    completionHighlight: 'Universal Artificial Intelligence',
                    completionSuffix: ' module:',
                    title: 'Module 3: Foundations of Data Analytics and Machine Learning',
                    metaLines: [] as string[],
                    signer: 'Program Chair',
                    signerLines: [
                      'Universal AI Track Lead',
                      'Online Education & Applied AI Curriculum',
                      'Portfolio Readiness Program',
                      'CareerConnect Learning Portal',
                    ],
                    certId: 'SAMPLE-PREVIEW-MODULE-0003',
                    sigPath: 'M4 22 C10 8, 22 6, 20 18 C18 27, 8 24, 14 14 C20 6, 36 8, 42 15 C46 20, 38 24, 52 17 C60 13, 66 15, 72 14',
                  },
                  {
                    sealTop: 'Vertical',
                    sealBottom: 'Certificate',
                    recipient: 'Your Full Name',
                    completionPrefix: 'has successfully completed all requirements of the ',
                    completionHighlight: 'Universal Artificial Intelligence',
                    completionSuffix: ' track:',
                    title: 'AI for Software Engineering & Analytics',
                    metaLines: [
                      'Sample Format · 1.25 Continuing Education Units (CEUs)',
                      'Completion Preview · CareerConnect Template',
                    ],
                    signer: 'Curriculum Director',
                    signerLines: [
                      'Domain Track Review Board',
                      'Applied AI & Software Analytics',
                      'Portfolio Readiness Program',
                      'CareerConnect Learning Portal',
                    ],
                    certId: 'SAMPLE-PREVIEW-VERTICAL-0002',
                    sigPath: 'M6 19 C14 7, 26 9, 22 20 C19 26, 12 22, 19 14 C28 6, 44 10, 48 16 C52 22, 60 12, 70 15',
                  },
                ].map((cert) => (
                  <div
                    key={cert.title}
                    className="bg-white p-3.5 sm:p-4 shadow-md border border-slate-200/90"
                  >
                    {/* Double hairline certificate frame */}
                    <div className="border border-[#7E8289] p-[3px] bg-white h-full">
                      <div className="border border-[#C9CDD3] px-6 sm:px-8 pt-6 pb-6 relative overflow-hidden h-full flex flex-col justify-between min-h-[340px] sm:min-h-[370px]">
                        {/* Vertical pale-grey forked ribbon + scalloped crimson rosette seal */}
                        <div className="absolute top-0 right-5 sm:right-7 w-[92px] sm:w-[106px] flex flex-col items-center pointer-events-none select-none">
                          {/* Ribbon strip with V-notch bottom */}
                          <div className="relative w-12 sm:w-14 h-[155px] sm:h-[172px]">
                            <svg
                              viewBox="0 0 60 180"
                              className="w-full h-full"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                            >
                              <polygon points="0,0 60,0 60,180 30,156 0,180" fill="#D9DCE1" />
                            </svg>
                          </div>
                          {/* Scalloped crimson seal overlaid on ribbon */}
                          <div className="absolute top-10 sm:top-12 w-[92px] h-[92px] sm:w-[106px] sm:h-[106px] flex items-center justify-center">
                            <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm" aria-hidden="true">
                              <path
                                d="M60 4 C66 4 70 10 76 11 C82 12 88 8 93 12 C98 16 98 23 102 28 C106 33 113 35 114 42 C115 48 110 54 110 60 C110 66 115 72 114 78 C113 85 106 87 102 92 C98 97 98 104 93 108 C88 112 82 108 76 109 C70 110 66 116 60 116 C54 116 50 110 44 109 C38 108 32 112 27 108 C22 104 22 97 18 92 C14 87 7 85 6 78 C5 72 10 66 10 60 C10 54 5 48 6 42 C7 35 14 33 18 28 C22 23 22 16 27 12 C32 8 38 12 44 11 C50 10 54 4 60 4 Z"
                                fill="#7D0916"
                              />
                              <circle
                                cx="60"
                                cy="60"
                                r="45"
                                fill="#8E0E1D"
                                stroke="#680611"
                                strokeWidth="1"
                              />
                            </svg>
                            <span className="absolute inset-0 flex flex-col items-center justify-center text-white font-semibold text-[11px] sm:text-xs leading-tight text-center tracking-tight">
                              <span>{cert.sealTop}</span>
                              <span>{cert.sealBottom}</span>
                            </span>
                          </div>
                        </div>

                        <div>
                          {/* Top-left geometric emblem & stacked title */}
                          <div className="flex items-center gap-2.5 mb-7 sm:mb-8 pr-28">
                            <div className="flex items-end gap-[3px] h-7 shrink-0" aria-hidden="true">
                              <span className="w-[4px] h-7 bg-[#111827] block" />
                              <span className="w-[4px] h-4 bg-[#111827] self-start block" />
                              <span className="w-[4px] h-7 bg-[#111827] block" />
                              <span className="flex flex-col justify-between h-7">
                                <span className="w-[4px] h-[4px] bg-[#111827] block" />
                                <span className="w-[4px] h-[19px] bg-[#111827] block" />
                              </span>
                              <span className="w-[4px] h-5 bg-[#111827] self-end block" />
                              <span className="w-[4px] h-7 bg-[#111827] block" />
                            </div>
                            <div className="leading-[1.08]">
                              <p className="font-display text-[13px] font-bold text-[#111827]">
                                Open Learning
                              </p>
                              <p className="text-[11px] font-semibold text-slate-600">
                                Universal AI · Sample
                              </p>
                            </div>
                          </div>

                          {/* Recipient & completion details */}
                          <div className="pr-24 sm:pr-28">
                            <p className="text-xs text-slate-700 font-medium">
                              This is to certify that
                            </p>
                            <p className="font-display text-[22px] sm:text-[26px] font-bold text-[#941B2F] tracking-tight mt-1.5 leading-tight">
                              {cert.recipient}
                            </p>
                            <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                              {cert.completionPrefix}
                              <strong className="text-slate-800 font-semibold">
                                {cert.completionHighlight}
                              </strong>
                              {cert.completionSuffix}
                            </p>
                          </div>

                          <div className="mt-5 sm:mt-6 pr-6">
                            <p className="font-display text-[15px] sm:text-[16px] font-bold text-[#111827] leading-snug">
                              {cert.title}
                            </p>
                            {cert.metaLines.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {cert.metaLines.map((line) => (
                                  <p key={line} className="text-[11px] font-medium text-slate-700">
                                    {line}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Signature & certificate ID footer */}
                        <div className="mt-8 pt-1">
                          <svg
                            viewBox="0 0 80 30"
                            className="w-16 h-6 text-slate-600 mb-1"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d={cert.sigPath}
                              stroke="currentColor"
                              strokeWidth="1.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <p className="text-[13px] font-bold text-[#111827] leading-tight">
                            {cert.signer}
                          </p>
                          <div className="mt-1 space-y-[1px] text-[10px] leading-[1.35] text-slate-500">
                            {cert.signerLines.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </div>
                          <p className="mt-6 text-[10px] text-slate-500">
                            <span className="font-bold text-slate-800">Sample Certificate ID:</span>{' '}
                            <span className="font-mono tracking-tight">{cert.certId}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Band 3: Curriculum Tracks Carousel (mirrors Faculty row layout) */}
          <section id="ai-tracks" className="bg-white py-14 scroll-mt-28">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  Meet the tracks behind the program
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Structured study areas bringing together AI, data analytics, software engineering, and industry applications.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleLeads.map((lead) => (
                  <div
                    key={lead.name}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
                  >
                    <div className="h-44 rounded-xl overflow-hidden bg-gradient-to-b from-[#EAF4FF] to-white mb-4">
                      <ImageWithFallback
                        src={lead.image}
                        alt={lead.name}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={lead.name}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#111827]">{lead.name}</h3>
                      <div className="w-8 h-0.5 bg-[#008BDC] my-2" />
                      <p className="text-xs text-slate-600 leading-relaxed">{lead.role}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center mt-8">
                <div className="inline-flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm">
                  <button
                    type="button"
                    disabled={leadPage === 0}
                    onClick={() => setLeadPage((p) => Math.max(0, p - 1))}
                    className="text-slate-600 hover:text-[#008BDC] disabled:opacity-35 cursor-pointer"
                    aria-label="Previous tracks"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: leadPageCount }).map((_, idx) => (
                      <button
                        key={`ld-${idx}`}
                        type="button"
                        onClick={() => setLeadPage(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === leadPage ? 'w-6 bg-[#008BDC]' : 'w-3 bg-slate-300'
                        }`}
                        aria-label={`Tracks slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={leadPage >= leadPageCount - 1}
                    onClick={() => setLeadPage((p) => Math.min(leadPageCount - 1, p + 1))}
                    className="text-slate-600 hover:text-[#008BDC] disabled:opacity-35 cursor-pointer"
                    aria-label="Next tracks"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Band 4: Interactive 16-Module AI Foundation Syllabus Explorer */}
          <section id="ai-syllabus" className="bg-[#EDF5FF] py-14 scroll-mt-28">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 space-y-10">
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  Build your AI foundation
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  16 foundational modules build core AI understanding. Industry-specific modules show how AI is applied in practice.
                </p>
              </div>

              {/* Split Panel Explorer */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden grid lg:grid-cols-12 min-h-[420px]">
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 p-3 max-h-[380px] lg:max-h-[460px] overflow-y-auto space-y-1">
                  {FOUNDATIONAL_MODULES.map((mod) => {
                    const isActive = mod.id === activeModuleId;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setActiveModuleId(mod.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs sm:text-[13px] leading-snug border-l-2 transition-colors cursor-pointer ${
                          isActive
                            ? 'border-[#008BDC] bg-[#EAF6FF] text-[#0F172A] font-semibold'
                            : 'border-transparent text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="tabular-nums mr-1.5 text-slate-500">{mod.id}.</span>
                        {mod.title}
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#008BDC] mb-2 tabular-nums">
                      Module {activeModule.id} of {FOUNDATIONAL_MODULES.length}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111827] mb-5">
                      {activeModule.title}
                    </h3>
                    <ul className="space-y-3">
                      {activeModule.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      Apply these concepts directly on real projects and fresher interviews.
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickSearch('jobs', '', '', '', '')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#008BDC] hover:underline cursor-pointer"
                    >
                      Explore related jobs
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Domain Specific Modules 2x2 Grid */}
              <div className="pt-2">
                <h3 className="font-display text-xl font-bold text-[#111827] text-center mb-6">
                  Domain specific modules
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {(showAllDomains ? DOMAIN_MODULES : DOMAIN_MODULES.slice(0, 3)).map((dm) => (
                    <div
                      key={dm}
                      className="bg-white border border-slate-200/80 rounded-2xl px-6 py-6 text-center text-sm font-medium text-[#1F2937] shadow-sm"
                    >
                      {dm}
                    </div>
                  ))}
                  {!showAllDomains && (
                    <button
                      type="button"
                      onClick={() => setShowAllDomains(true)}
                      className="bg-white border border-[#93C5FD] rounded-2xl px-6 py-6 text-center text-sm font-semibold text-[#008BDC] hover:bg-[#EAF6FF] transition-colors cursor-pointer shadow-sm"
                    >
                      + {DOMAIN_MODULES.length - 3} Domain specific modules
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Band 5: AI Skills for Every Career Path */}
          <section id="ai-skills" className="bg-white py-14 scroll-mt-28">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  AI skills for every career path
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Build your understanding of AI whether you&apos;re pursuing technology, analytics, marketing, design, or operations.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visiblePaths.map((cp) => (
                  <button
                    key={cp.title}
                    type="button"
                    onClick={() => onQuickSearch('jobs', '', '', cp.categoryId, '')}
                    className="text-left bg-white border border-slate-200 rounded-2xl p-6 hover:border-[#008BDC]/60 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#008BDC] flex items-center justify-center mb-4">
                        {cp.icon}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#111827] mb-2">
                        {cp.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{cp.desc}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#008BDC]">
                      View matching roles <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex justify-center mt-8">
                <div className="inline-flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm">
                  <button
                    type="button"
                    disabled={pathPage === 0}
                    onClick={() => setPathPage((p) => Math.max(0, p - 1))}
                    className="text-slate-600 hover:text-[#008BDC] disabled:opacity-35 cursor-pointer"
                    aria-label="Previous career paths"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: pathPageCount }).map((_, idx) => (
                      <button
                        key={`cp-${idx}`}
                        type="button"
                        onClick={() => setPathPage(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === pathPage ? 'w-6 bg-[#008BDC]' : 'w-3 bg-slate-300'
                        }`}
                        aria-label={`Paths slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={pathPage >= pathPageCount - 1}
                    onClick={() => setPathPage((p) => Math.min(pathPageCount - 1, p + 1))}
                    className="text-slate-600 hover:text-[#008BDC] disabled:opacity-35 cursor-pointer"
                    aria-label="Next career paths"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Band 6: Learn AI Through Real-World Examples */}
          <section className="bg-[#F8FBFF] py-14 border-t border-slate-100">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  Learn AI through real-world examples
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Structured guidance helps you move steadily from foundational concepts to interview-ready portfolio projects.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {LEARNING_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#008BDC] flex items-center justify-center mb-4">
                      {item.icon}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#111827] mb-1.5">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Band 7: About Split Card */}
          <section id="ai-about" className="bg-white py-14 scroll-mt-28">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] text-center mb-8">
                About MIT Universal AI Hub
              </h2>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm grid md:grid-cols-12 items-stretch">
                <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-4">
                  <p className="font-display text-lg font-extrabold text-[#0F172A]">
                    MIT <span className="font-normal text-slate-600">Universal AI</span>
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Designed to help students and freshers navigate AI literacy alongside traditional software and analytics coursework, this hub organizes 16 core topics and 10 industry applications into one accessible roadmap.
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Switch anytime to the <strong>BCA Django &amp; MySQL Guide</strong> tab above for all 24 full-stack setup steps, SQL database scripts, Django models, and DFD/ER diagrams.
                  </p>
                </div>
                <div className="md:col-span-6 h-64 md:h-auto">
                  <ImageWithFallback
                    src="/src/assets/images/hero_career_campus_1797754247064.jpg"
                    alt="Modern university campus building and students walking outdoors"
                    className="w-full h-full object-cover"
                    fallbackTitle="AI Learning Campus"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Band 8: Deep Navy Rounded CTA Banner */}
          <section className="bg-[#101F5C] py-12">
            <div className="max-w-[1040px] mx-auto px-4 sm:px-6">
              <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#192F82] to-[#112266] px-6 py-10 sm:py-12 text-center text-white space-y-4 shadow-xl">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                  Start building your AI-first career
                </h2>
                <p className="text-sm text-blue-100 max-w-xl mx-auto">
                  Explore all 16 modules, connect your learning to verified jobs and internships, and organize role-specific PDF resumes inside CareerConnect.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('register-student')}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-[#0F1E5A] bg-white rounded-full hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    Get started
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="inline-flex items-center gap-1.5 text-xs text-blue-200 pt-1">
                  <Gift className="w-3.5 h-3.5" />
                  Includes full access to CareerConnect Resume Folders &amp; Application Tracking
                </p>
              </div>
            </div>
          </section>

          {/* Band 9: Complimentary Portal Features Box */}
          <section className="bg-[#F8FBFF] py-14">
            <div className="max-w-[1040px] mx-auto px-4 sm:px-6">
              <div className="bg-white border border-[#DCEBFE] rounded-2xl p-7 sm:p-9 shadow-sm">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111827] text-center mb-8">
                  Included <span className="text-[#008BDC]">CareerConnect</span> portal tools
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm text-slate-700">
                  {[
                    { label: 'Verified jobs & internships', icon: <Briefcase className="w-4 h-4" /> },
                    { label: 'Real-time status notifications', icon: <Bell className="w-4 h-4" /> },
                    { label: 'Folder-organized PDF resumes', icon: <FolderOpen className="w-4 h-4" /> },
                    { label: 'Skill-matched opportunities', icon: <GraduationCap className="w-4 h-4" /> },
                    { label: 'Transparent tracking timeline', icon: <CheckCircle2 className="w-4 h-4" /> },
                    { label: 'Employer contact & support', icon: <MessageSquare className="w-4 h-4" /> },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#EAF4FF] text-[#008BDC] flex items-center justify-center shrink-0">
                        {item.icon}
                      </span>
                      <span className="font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Band 10: Interactive FAQs Accordion */}
          <section id="ai-faqs" className="bg-white py-14 scroll-mt-28">
            <div className="max-w-[960px] mx-auto px-4 sm:px-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mb-8">
                FAQs
              </h2>
              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.q} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="text-sm sm:text-base font-semibold text-[#111827]">
                          {faq.q}
                        </span>
                        <span className="text-[#008BDC] shrink-0">
                          {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </span>
                      </button>
                      {isOpen && (
                        <p className="text-sm text-slate-600 leading-relaxed mt-3 pr-8">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Band 11: Dark Multi-Category Directory Footer Band (matching final screenshots) */}
          <section className="bg-[#1C1F23] text-slate-300 py-12 border-t border-white/10">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
              {(expandedFooter ? FOOTER_LINK_ROWS : FOOTER_LINK_ROWS.slice(0, 2)).map((group) => (
                <div key={group.title} className="border-b border-white/10 pb-5">
                  <p className="text-sm font-bold text-white mb-2.5">{group.title}</p>
                  <div className="flex flex-wrap items-center gap-y-2 text-xs text-slate-300">
                    {group.links.map((lnk, idx) => (
                      <React.Fragment key={lnk.label}>
                        <button
                          type="button"
                          onClick={() => onQuickSearch(lnk.type, lnk.q, '', lnk.cat, '')}
                          className="hover:text-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {lnk.label}
                        </button>
                        {idx < group.links.length - 1 && (
                          <span className="mx-2.5 text-slate-600" aria-hidden="true">|</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setExpandedFooter((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#38BDF8] underline underline-offset-4 cursor-pointer"
              >
                {expandedFooter ? 'Show Less' : 'View More Categories'}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedFooter ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
