import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ParsedCvResult,
  ProjectItem,
  ResumeData,
  SkillGroup,
} from '../types/resume';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function uid(prefix: string, index: number): string {
  return `${prefix}-${Date.now()}-${index}`;
}

export async function extractTextFromFile(file: File): Promise<string> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    return await file.text();
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    return await file.text();
  }

  if (lower.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  if (lower.endsWith('.pdf')) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const items = textContent.items as Array<{
        str: string;
        transform: number[];
      }>;

      // Group text items into visual lines by Y coordinate
      const linesMap: Array<{ y: number; cells: Array<{ x: number; text: string }> }> = [];

      for (const item of items) {
        const text = item.str;
        if (!text || !text.trim()) continue;
        const x = item.transform[4];
        const y = item.transform[5];

        let targetLine = linesMap.find((l) => Math.abs(l.y - y) <= 4);
        if (!targetLine) {
          targetLine = { y, cells: [] };
          linesMap.push(targetLine);
        }
        targetLine.cells.push({ x, text });
      }

      // Sort top-to-bottom (higher y first in PDF coordinate space)
      linesMap.sort((a, b) => b.y - a.y);

      const lines = linesMap.map((line) => {
        line.cells.sort((a, b) => a.x - b.x);
        return line.cells.map((c) => c.text).join(' ').replace(/\s+/g, ' ').trim();
      });

      let pageText = lines.filter(Boolean).join('\n');

      // Also extract embedded PDF link annotations on page 1 (for hyperlinked "Portfolio" / "LinkedIn" labels)
      if (pageNum === 1) {
        try {
          const annotations = (await page.getAnnotations()) as Array<{ url?: string }>;
          const extraUrls = annotations
            .map((a) => a.url?.trim())
            .filter((u): u is string => Boolean(u && /^https?:\/\//i.test(u)))
            .filter((u) => !pageText.toLowerCase().includes(u.replace(/^https?:\/\//i, '').toLowerCase()));
          if (extraUrls.length > 0) {
            pageText += '\n' + Array.from(new Set(extraUrls)).join(' | ');
          }
        } catch {
          // ignore annotation read errors
        }
      }

      pageTexts.push(pageText);
    }

    return pageTexts.join('\n\n');
  }

  throw new Error('Unsupported file format. Please upload a PDF, DOCX, TXT, or JSON file.');
}

type SectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages';

const SECTION_PATTERNS: Array<{ key: SectionKey; regex: RegExp }> = [
  {
    key: 'summary',
    regex:
      /^(professional\s+summary|executive\s+summary|summary|profile|about\s*me|career\s+objective|objective|overview)\s*:?$/i,
  },
  {
    key: 'experience',
    regex:
      /^(work\s+experience|professional\s+experience|experience|employment\s+history|career\s+history|work\s+history)\s*:?$/i,
  },
  {
    key: 'education',
    regex: /^(education|academic\s+background|academic\s+qualifications|qualifications)\s*:?$/i,
  },
  {
    key: 'skills',
    regex:
      /^(technical\s+skills|core\s+competencies|skills|skills\s*&\s*tools|technologies|tech\s+stack|key\s+skills)\s*:?$/i,
  },
  {
    key: 'projects',
    regex: /^(projects|key\s+projects|personal\s+projects|notable\s+projects|portfolio)\s*:?$/i,
  },
  {
    key: 'certifications',
    regex: /^(certifications|certificates|licenses\s*&\s*certifications|courses|awards)\s*:?$/i,
  },
  {
    key: 'languages',
    regex: /^(languages|spoken\s+languages)\s*:?$/i,
  },
];

const DATE_RANGE_REGEX =
  /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:-|–|—|to)\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}|present|current|now|till\s+date)/i;

const DEGREE_REGEX =
  /\b(ph\.?d|doctorate|master|m\.?s\.?|m\.?sc|mba|bachelor|b\.?s\.?|b\.?sc|b\.?tech|b\.?e\.?|associate|diploma|fsc|matric|o-levels|a-levels|high\s+school)\b/i;

function detectHeading(line: string): SectionKey | null {
  const cleaned = line
    .replace(/^[-=_*#\s]+|[-=_*#\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length > 48) return null;

  for (const { key, regex } of SECTION_PATTERNS) {
    if (regex.test(cleaned)) return key;
  }
  return null;
}

function cleanBullet(line: string): string {
  return line.replace(/^\s*(?:[•●▪▫◦‣⁃\-–—*]|\d+[.)])\s*/, '').trim();
}

function isBulletLine(line: string): boolean {
  return /^\s*(?:[•●▪▫◦‣⁃\-–—*]|\d+[.)])\s+/.test(line);
}

function parseExperienceSection(lines: string[]): ExperienceItem[] {
  if (lines.length === 0) return [];
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const flush = () => {
    if (current) {
      if (current.bullets.length === 0) {
        current.bullets = ['Delivered core product features and collaborated across teams.'];
      }
      items.push(current);
      current = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw) continue;

    const dateMatch = raw.match(DATE_RANGE_REGEX);
    const hasPipe = raw.includes('|');
    const bullet = isBulletLine(raw);

    // Start new role when we encounter a pipe header or a non-bullet line with a date range
    if (!bullet && (dateMatch || hasPipe)) {
      const cleanedLine = dateMatch ? raw.replace(dateMatch[0], '').trim() : raw;
      const parts = cleanedLine
        .split(/\s*\|\s*|\s+at\s+|\s+—\s+|\s+–\s+|\s+-\s+(?=[A-Z])/i)
        .map((p) => p.replace(/^[,|\-–—\s]+|[,|\-–—\s]+$/g, '').trim())
        .filter(Boolean);

      // If previous line was just a job title with no bullets yet, merge it!
      if (
        current &&
        current.bullets.length === 0 &&
        !current.company &&
        !current.startDate &&
        parts.length >= 1
      ) {
        current.company = parts[0];
        if (parts[1]) current.location = parts[1];
        if (dateMatch) {
          current.startDate = dateMatch[1];
          current.endDate = dateMatch[2];
          current.current = /present|current|now/i.test(dateMatch[2]);
        }
        continue;
      }

      flush();
      const startDate = dateMatch ? dateMatch[1] : '';
      const endDate = dateMatch ? dateMatch[2] : '';

      current = {
        id: uid('exp', items.length),
        role: parts[0] || 'Software Specialist',
        company: parts[1] || '',
        location: parts[2] || '',
        startDate,
        endDate,
        current: /present|current|now/i.test(endDate),
        bullets: [],
      };
      continue;
    }

    // If no current item exists, start one from this non-bullet line
    if (!current && !bullet) {
      current = {
        id: uid('exp', items.length),
        role: raw,
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [],
      };
      continue;
    }

    if (current) {
      // Check if it looks like a company/location line immediately after a title-only line
      if (
        current.bullets.length === 0 &&
        !current.company &&
        !bullet &&
        raw.length < 70 &&
        !/[.!?]$/.test(raw)
      ) {
        const subParts = raw.split(',').map((s) => s.trim());
        current.company = subParts[0] || raw;
        if (subParts.length > 1) {
          current.location = subParts.slice(1).join(', ');
        }
      } else {
        const cleanedBullet = cleanBullet(raw);
        if (cleanedBullet.length > 3) {
          current.bullets.push(cleanedBullet);
        }
      }
    }
  }

  flush();
  return items;
}

function parseEducationSection(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  const flush = () => {
    if (current) {
      items.push(current);
      current = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE_REGEX);
    const gpaMatch = line.match(/(?:c?gpa)\s*[:\-]?\s*([0-9]\.\d+(?:\s*\/\s*[0-9]\.\d+)?)/i);
    const isNewEntry =
      DEGREE_REGEX.test(line) || line.includes('|') || (dateMatch && !current);

    if (isNewEntry) {
      flush();
      let cleaned = line;
      if (dateMatch) cleaned = cleaned.replace(dateMatch[0], '');
      if (gpaMatch) cleaned = cleaned.replace(gpaMatch[0], '');

      const parts = cleaned
        .split(/\s*\|\s*|\s+-\s+|\s+at\s+/i)
        .map((p) => p.replace(/^[,|\-–—\s]+|[,|\-–—\s]+$/g, '').trim())
        .filter(Boolean);

      current = {
        id: uid('edu', items.length),
        degree: parts[0] || cleaned.trim(),
        school: parts[1] || '',
        location: parts[2] || '',
        startDate: dateMatch ? dateMatch[1] : '',
        endDate: dateMatch ? dateMatch[2] : '',
        gpa: gpaMatch ? gpaMatch[1] : '',
        highlights: '',
      };
    } else if (current) {
      if (!current.school && !isBulletLine(line) && line.length < 80) {
        current.school = line;
      } else {
        const text = cleanBullet(line);
        current.highlights = current.highlights ? `${current.highlights} · ${text}` : text;
      }
    } else {
      current = {
        id: uid('edu', items.length),
        degree: cleanBullet(line),
        school: '',
        location: '',
        startDate: dateMatch ? dateMatch[1] : '',
        endDate: dateMatch ? dateMatch[2] : '',
        gpa: gpaMatch ? gpaMatch[1] : '',
        highlights: '',
      };
    }
  }

  flush();
  return items;
}

function parseSkillsSection(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const flatTokens: string[] = [];

  for (const rawLine of lines) {
    const line = cleanBullet(rawLine);
    if (!line) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx > 1 && colonIdx < 32) {
      const category = line.slice(0, colonIdx).trim();
      const rest = line.slice(colonIdx + 1).trim();
      const items = rest
        .split(/[,|•·/]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length < 40);
      if (items.length > 0) {
        groups.push({
          id: uid('sk', groups.length),
          category,
          items,
        });
        continue;
      }
    }

    const tokens = line
      .split(/[,|•·]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length < 42);
    flatTokens.push(...tokens);
  }

  if (flatTokens.length > 0) {
    const unique = Array.from(new Set(flatTokens));
    if (unique.length > 8 && groups.length === 0) {
      const mid = Math.ceil(unique.length / 2);
      groups.push(
        { id: uid('sk', 0), category: 'Core Technologies', items: unique.slice(0, mid) },
        { id: uid('sk', 1), category: 'Tools & Platforms', items: unique.slice(mid) }
      );
    } else {
      groups.push({
        id: uid('sk', groups.length),
        category: groups.length > 0 ? 'Additional Skills' : 'Technical & Core Skills',
        items: unique,
      });
    }
  }

  return groups;
}

function parseProjectsSection(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = [];
  for (const rawLine of lines) {
    const line = cleanBullet(rawLine);
    if (!line) continue;

    // Attach URL/Link lines to the current project
    const linkLineMatch = line.match(/^(?:link|url|demo|repo|github|website)\s*:\s*(.+)$/i);
    if (linkLineMatch && items.length > 0) {
      items[items.length - 1].link = linkLineMatch[1].trim();
      continue;
    }
    if (/^https?:\/\/\S+$/i.test(line) && items.length > 0) {
      items[items.length - 1].link = line.trim();
      continue;
    }

    // Attach Tools/Tech Stack lines to the current project
    const techLineMatch = line.match(/^(?:tools|tech(?:\s+stack)?|technologies|stack)\s*:\s*(.+)$/i);
    if (techLineMatch && items.length > 0) {
      const techs = techLineMatch[1]
        .split(/[,|]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      items[items.length - 1].techStack.push(...techs);
      continue;
    }

    const sepMatch = line.match(/^([^—–\-:|]{3,55})\s*(?:—|–|-|\|)\s*(.+)$/);
    if (sepMatch) {
      items.push({
        id: uid('proj', items.length),
        name: sepMatch[1].trim(),
        role: 'Project',
        link: '',
        description: sepMatch[2].trim(),
        techStack: [],
      });
      continue;
    }

    // Merge wrapped description lines or bullet continuations into the previous project
    const prev = items[items.length - 1];
    const looksLikeContinuation =
      Boolean(prev) &&
      (isBulletLine(rawLine) ||
        /^[a-z]/.test(line) ||
        line.length > 55 ||
        (prev.description.length > 0 && !/[.!?]$/.test(prev.description)));

    if (looksLikeContinuation && prev) {
      prev.description = prev.description ? `${prev.description} ${line}` : line;
    } else {
      items.push({
        id: uid('proj', items.length),
        name: line.slice(0, 60),
        role: 'Project',
        link: '',
        description: '',
        techStack: [],
      });
    }
  }
  return items;
}

function parseCertificationsSection(lines: string[]): CertificationItem[] {
  return lines
    .map((l) => cleanBullet(l))
    .filter(Boolean)
    .map((line, i) => {
      const dateMatch = line.match(/\b(19|20)\d{2}\b/);
      const cleaned = dateMatch ? line.replace(dateMatch[0], '').replace(/[()]/g, '').trim() : line;
      const parts = cleaned.split(/\s*(?:-|–|\||by|from)\s*/i).filter(Boolean);
      return {
        id: uid('cert', i),
        name: parts[0] || cleaned,
        issuer: parts[1] || '',
        date: dateMatch ? dateMatch[0] : '',
      };
    });
}

function parseLanguagesSection(lines: string[]): LanguageItem[] {
  const tokens = lines
    .map((l) => cleanBullet(l))
    .join(', ')
    .split(/[,|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return tokens.map((token, i) => {
    const match = token.match(/^([^(:\-]+)\s*(?:\(([^)]+)\)|[:\-]\s*(.+))?$/);
    return {
      id: uid('lang', i),
      name: match ? match[1].trim() : token,
      level: match ? (match[2] || match[3] || 'Proficient').trim() : 'Proficient',
    };
  });
}

export function parseRawCvText(
  rawText: string,
  fileName = 'Uploaded CV',
  preservePhotoUrl = '/profile.jpg'
): ParsedCvResult {
  // Handle JSON export re-import directly
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<ResumeData>;
      if (parsed.personal && Array.isArray(parsed.experience)) {
        return {
          data: {
            personal: {
              ...parsed.personal,
              photoUrl: parsed.personal.photoUrl || preservePhotoUrl,
            },
            summary: parsed.summary || '',
            experience: parsed.experience || [],
            education: parsed.education || [],
            skills: parsed.skills || [],
            projects: parsed.projects || [],
            certifications: parsed.certifications || [],
            languages: parsed.languages || [],
          },
          rawText,
          fileName,
          confidence: 100,
          detectedSections: ['JSON Backup Restored'],
          warnings: [],
        };
      }
    } catch {
      // Fall through to plain text parsing
    }
  }

  const normalizedLines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  // Extract contact entities anywhere in the document (prioritize top 12 lines)
  const topBlock = normalizedLines.slice(0, 18).join(' ');
  const fullBlock = normalizedLines.join(' ');

  const emailMatch =
    topBlock.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/) ||
    fullBlock.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

  const phoneMatch =
    topBlock.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,5}/) ||
    fullBlock.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,5}/);

  const linkedinMatch = fullBlock.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_.-]+/i
  );
  const githubMatch = fullBlock.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_.-]+/i
  );

  // Strip emails, LinkedIn, and GitHub profile URLs before detecting a portfolio/personal website
  // so domains inside emails (like @gmail.com -> "mail.com") are never mistaken for a website.
  const sanitizedTopLinks = topBlock
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ')
    .replace(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s|,;)]+/gi, ' ')
    .replace(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_.-]+(?:\/[^\s|,;)]*)?/gi, ' ');

  const labeledPortfolioMatch = sanitizedTopLinks.match(
    /(?:portfolio|website|web|site|blog)\s*:\s*((?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s|,;)]*)?)/i
  );

  const genericWebsiteMatch = sanitizedTopLinks.match(
    /\b(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.(?:dev|io|app|me|ai|co|tech|design|site|online|xyz|com|org|net|pk|uk|in|ca|au|de)(?:\/[^\s|,;)]*)?\b/i
  );

  const rawWebsite = labeledPortfolioMatch?.[1] || genericWebsiteMatch?.[0] || '';
  const websiteMatch =
    rawWebsite && !/^(node\.js|next\.js|react\.js|vue\.js|express\.js|asp\.net)$/i.test(rawWebsite)
      ? rawWebsite.replace(/^https?:\/\//i, '').replace(/\/+$/, '')
      : '';

  // Group lines into sections
  const headerLines: string[] = [];
  const sections: Record<SectionKey, string[]> = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  };

  let activeSection: SectionKey | null = null;
  for (const line of normalizedLines) {
    const heading = detectHeading(line);
    if (heading) {
      activeSection = heading;
      continue;
    }
    if (!activeSection) {
      headerLines.push(line);
    } else {
      sections[activeSection].push(line);
    }
  }

  // Extract Name, Job Title & Location from header lines
  const cleanHeaderLines = headerLines.filter(
    (l) => !/^(curriculum\s+vitae|resume|cv)$/i.test(l)
  );

  let fullName = 'Your Full Name';
  let jobTitle = '';
  let location = '';

  const nonContactHeaderLines: string[] = [];
  for (const line of cleanHeaderLines) {
    const hasContact =
      /@/.test(line) ||
      /linkedin\.com|github\.com/i.test(line) ||
      /^(email|phone|tel|mobile|address)\s*:/i.test(line) ||
      (phoneMatch && line.includes(phoneMatch[0]) && line.includes('|'));

    if (!hasContact && line.length < 75) {
      nonContactHeaderLines.push(line);
    }

    // Try extracting location from pipe-separated contact header
    if (line.includes('|')) {
      const segs = line.split('|').map((s) => s.trim());
      for (const seg of segs) {
        if (
          !/@/.test(seg) &&
          !/linkedin|github|http/i.test(seg) &&
          !/^\+?\d[\d\s\-()]{6,}$/.test(seg) &&
          !/^(email|phone|tel|mobile)\s*:/i.test(seg) &&
          seg.length > 2 &&
          seg.length < 40
        ) {
          if (!location) location = seg;
        }
      }
    }
  }

  if (nonContactHeaderLines.length > 0) {
    fullName = nonContactHeaderLines[0]
      .replace(/^(name\s*:\s*)/i, '')
      .replace(/[|•].*$/, '')
      .trim();
  }

  if (nonContactHeaderLines.length > 1) {
    const candidate = nonContactHeaderLines[1];
    if (candidate.length < 65 && !/[.!?]$/.test(candidate)) {
      jobTitle = candidate;
    }
  }

  // Fallback summary from leftover header paragraphs if no explicit summary section existed
  let summary = sections.summary.join(' ').trim();
  if (!summary && nonContactHeaderLines.length > 2) {
    const paragraphLines = cleanHeaderLines.slice(2).filter((l) => l.length > 45 && !/@/.test(l));
    if (paragraphLines.length > 0) {
      summary = paragraphLines.join(' ');
    }
  }

  const experience = parseExperienceSection(sections.experience);
  const education = parseEducationSection(sections.education);
  const skills = parseSkillsSection(sections.skills);
  const projects = parseProjectsSection(sections.projects);
  const certifications = parseCertificationsSection(sections.certifications);
  const languages = parseLanguagesSection(sections.languages);

  if (!jobTitle && experience.length > 0) {
    jobTitle = experience[0].role;
  }

  const detectedSections: string[] = [];
  if (fullName !== 'Your Full Name') detectedSections.push('Identity');
  if (emailMatch || phoneMatch) detectedSections.push('Contact Info');
  if (summary) detectedSections.push('Summary');
  if (experience.length > 0) detectedSections.push(`Experience (${experience.length})`);
  if (education.length > 0) detectedSections.push(`Education (${education.length})`);
  if (skills.length > 0) detectedSections.push('Skills');
  if (projects.length > 0) detectedSections.push(`Projects (${projects.length})`);
  if (certifications.length > 0) detectedSections.push(`Certifications (${certifications.length})`);
  if (languages.length > 0) detectedSections.push('Languages');

  const warnings: string[] = [];
  if (!emailMatch) warnings.push('Email address was not detected — please verify in Personal Info.');
  if (experience.length === 0)
    warnings.push('No structured work experience section found — you can add roles in the editor.');
  if (skills.length === 0)
    warnings.push('No skills heading matched — add key skills to boost your ATS score.');

  const confidence = Math.min(
    98,
    Math.max(
      35,
      25 +
        (emailMatch ? 12 : 0) +
        (summary ? 12 : 0) +
        (experience.length > 0 ? 22 : 0) +
        (education.length > 0 ? 15 : 0) +
        (skills.length > 0 ? 12 : 0)
    )
  );

  const data: ResumeData = {
    personal: {
      fullName,
      jobTitle: jobTitle || 'Professional Candidate',
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0].trim() : '',
      location: location || '',
      website: websiteMatch,
      linkedin: linkedinMatch ? linkedinMatch[0].replace(/^https?:\/\//i, '') : '',
      github: githubMatch ? githubMatch[0].replace(/^https?:\/\//i, '') : '',
      photoUrl: preservePhotoUrl,
      showPhoto: true,
    },
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
  };

  return {
    data,
    rawText,
    fileName,
    confidence,
    detectedSections,
    warnings,
  };
}
