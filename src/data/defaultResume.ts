import { ResumeData, ResumeStyleSettings } from '../types/resume';

export const ACCENT_COLORS = [
  { name: 'Cobalt Blue', value: '#2563eb' },
  { name: 'Cyan Tech', value: '#0891b2' },
  { name: 'Emerald Slate', value: '#0f766e' },
  { name: 'Royal Violet', value: '#7c3aed' },
  { name: 'Graphite Pro', value: '#0f172a' },
  { name: 'Crimson Exec', value: '#e11d48' },
  { name: 'Amber Gold', value: '#d97706' },
];

export const DEFAULT_STYLE_SETTINGS: ResumeStyleSettings = {
  template: 'modern-professional',
  accentColor: '#2563eb',
  fontPair: 'editorial',
  density: 'balanced',
};

export const DEFAULT_RESUME_DATA: ResumeData = {
  personal: {
    fullName: 'Rizwan Ullah',
    jobTitle: 'Senior Full-Stack Software Engineer',
    email: 'rizwan.ullah@example.com',
    phone: '+92345678910',
    location: 'Peshawar, Pakistan',
    website: 'rizwan-example.dev',
    linkedin: 'linkedin.com/in/rizwan-example',
    github: 'github.com/rizwan-example',
    photoUrl: '/profile.jpg',
    showPhoto: true,
  },
  summary:
    'Results-driven Full-Stack Engineer with 5+ years of experience architecting high-throughput TypeScript, React, and Node.js applications. Reduced checkout latency by 42%, scaled microservices to 1.2M+ monthly active users, and mentored cross-functional teams to ship accessible, ATS-grade digital products.',
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Frontend & Product Engineer',
      company: 'NovaScale Technologies',
      location: 'Remote',
      startDate: 'Mar 2023',
      endDate: 'Present',
      current: true,
      bullets: [
        'Architected a modular React 19 + TypeScript design system adopted across 6 enterprise products, cutting UI development time by 38%.',
        'Optimized Core Web Vitals (LCP from 3.4s to 1.2s) using code splitting, edge caching, and virtualized data tables, boosting conversion by 19%.',
        'Led migration from legacy REST endpoints to typed GraphQL APIs, decreasing client over-fetching by 54% and eliminating 90% of schema runtime bugs.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Full-Stack Software Developer',
      company: 'CloudPulse Systems',
      location: 'Peshawar, PK',
      startDate: 'Jul 2020',
      endDate: 'Feb 2023',
      current: false,
      bullets: [
        'Built real-time analytics dashboards in React, Tailwind CSS, and WebSockets serving 45,000+ daily active operations users.',
        'Engineered Node.js + PostgreSQL billing webhooks with idempotent retry queues, maintaining 99.98% payment reconciliation accuracy.',
        'Automated CI/CD pipelines via GitHub Actions and Docker, shrinking release cycles from 4 days to 25 minutes.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      school: 'National University of Computer & Emerging Sciences (FAST-NUCES)',
      location: 'Peshawar, PK',
      startDate: '2016',
      endDate: '2020',
      gpa: '3.74 / 4.00',
      highlights: 'Dean’s Honor List · Final Year Project: AI Document Parser & Semantic Search',
    },
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'Frontend & UI',
      items: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'HTML5/CSS3', 'Redux Toolkit'],
    },
    {
      id: 'sk-2',
      category: 'Backend & Data',
      items: ['Node.js', 'PostgreSQL', 'GraphQL', 'REST APIs', 'Prisma', 'Redis'],
    },
    {
      id: 'sk-3',
      category: 'Cloud & DevOps',
      items: ['AWS (S3, EC2)', 'Docker', 'GitHub Actions', 'Vercel', 'Playwright', 'Jest'],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Resume Builder AI Parser',
      role: 'Creator & Lead Developer',
      link: 'github.com/rizwan-example/resume-builder',
      description:
        'Client-side PDF/DOCX resume extraction engine with live ATS scoring (0–100) and instant template conversion.',
      techStack: ['React', 'TypeScript', 'pdfjs-dist', 'Tailwind CSS'],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Developer – Associate',
      issuer: 'Amazon Web Services',
      date: '2024',
    },
    {
      id: 'cert-2',
      name: 'Meta Front-End Developer Professional Certificate',
      issuer: 'Coursera / Meta',
      date: '2022',
    },
  ],
  languages: [
    { id: 'lang-1', name: 'English', level: 'Fluent (C1)' },
    { id: 'lang-2', name: 'Urdu', level: 'Native' },
  ],
};

export const SAMPLE_RAW_OLD_CV = `Muhammad Ali Khan
Email: ali.khan.dev@gmail.com | Phone: +92 321 7788990 | Karachi, Pakistan
LinkedIn: linkedin.com/in/alikhan-swe | GitHub: github.com/alikhan-dev

PROFESSIONAL SUMMARY
Passionate software engineer with 3+ years of experience building web applications using React, JavaScript, Node.js, and MongoDB. Worked on e-commerce checkout optimization, REST APIs, and responsive dashboards.

WORK EXPERIENCE
Software Engineer | TechBridge Solutions | Karachi, Pakistan | Jan 2022 - Present
- Built customer-facing React web portal serving 25,000+ monthly users and improved page speed by 35%.
- Integrated Stripe & local payment gateways with Node.js Express backend, reducing failed transactions by 22%.
- Collaborated with UI/UX designers to ship reusable Tailwind CSS component library.

Junior Web Developer | PixelWave Studio | Karachi, Pakistan | Jun 2020 - Dec 2021
- Developed 12+ responsive client websites using HTML5, CSS3, JavaScript, and React.
- Connected REST APIs and optimized database queries in MongoDB, cutting API latency by 30%.

EDUCATION
BS Software Engineering | University of Karachi | 2016 - 2020 | GPA: 3.6/4.0

SKILLS
React, TypeScript, JavaScript, Node.js, Express, MongoDB, PostgreSQL, Tailwind CSS, Git, Docker, AWS

PROJECTS
ShopFast E-Commerce Engine - Built multi-vendor storefront with cart, search filters, and admin analytics using Next.js and Stripe.

CERTIFICATIONS
Google UX Design Certificate - Coursera (2023)

LANGUAGES
English (Professional), Urdu (Native)`;
