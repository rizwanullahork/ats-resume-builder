export type TemplateId =
  | 'modern-professional'
  | 'classic-professional'
  | 'minimalist'
  | 'creative'
  | 'tech-ai'
  | 'corporate'
  | 'elegant'
  | 'modern-bold'
  | 'ats-friendly'
  | 'professional-two-col'
  | 'classic-clean'
  | 'colorful-creative'
  | 'tech-professional'
  | 'clean-green'
  | 'minimalist-warm'
  | 'soft-rose'
  | 'compact-resume'
  | 'academic'
  | 'fresh-graduate'
  | 'power-impact'
  | 'non-technical'
  | 'navy-gold'
  | 'charcoal-corner'
  | 'sage-organic'
  | 'espresso-serif';

export type TemplateCategory =
  | 'All'
  | 'Tech'
  | 'Creative'
  | 'Corporate'
  | 'Executive'
  | 'Minimal'
  | 'Academic'
  | 'Medical'
  | 'Finance';

export type TemplateLayoutFamily =
  | 'banner-top'
  | 'classic-linear'
  | 'left-sidebar'
  | 'right-sidebar'
  | 'centered-editorial'
  | 'organic-header'
  | 'compact-grid';

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  category: Exclude<TemplateCategory, 'All'>;
  tags: TemplateCategory[];
  layout: TemplateLayoutFamily;
  hasPhoto: boolean;
  atsFriendly: boolean;
  badge: 'Free' | 'Popular' | 'ATS Pro';
  defaultAccent: string;
  sidebarBg?: string;
  sidebarDark?: boolean;
  bannerBg?: string;
  bannerDark?: boolean;
  fontStyle?: 'sans' | 'serif' | 'editorial';
  description: string;
}

export type FontPair = 'sans' | 'serif' | 'editorial';
export type ResumeDensity = 'compact' | 'balanced' | 'spacious';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photoUrl: string;
  showPhoto: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
  highlights: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  link: string;
  description: string;
  techStack: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
}

export interface ResumeStyleSettings {
  template: TemplateId;
  accentColor: string;
  fontPair: FontPair;
  density: ResumeDensity;
}

export interface AtsCheckItem {
  id: string;
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  tip: string;
}

export interface AtsReport {
  score: number;
  grade: 'Excellent' | 'Strong' | 'Needs Polish' | 'Weak';
  checks: AtsCheckItem[];
  keywordMatches: string[];
  missingKeywords: string[];
}

export interface ParsedCvResult {
  data: ResumeData;
  rawText: string;
  fileName: string;
  confidence: number;
  detectedSections: string[];
  warnings: string[];
}
