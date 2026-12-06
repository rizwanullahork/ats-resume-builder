import { AtsCheckItem, AtsReport, ResumeData } from '../types/resume';

const STRONG_ACTION_VERBS = [
  'architected',
  'built',
  'engineered',
  'led',
  'designed',
  'launched',
  'optimized',
  'reduced',
  'increased',
  'scaled',
  'automated',
  'delivered',
  'developed',
  'implemented',
  'spearheaded',
  'managed',
  'improved',
  'created',
  'migrated',
  'streamlined',
  'mentored',
  'accelerated',
];

export function evaluateAtsScore(data: ResumeData, targetJobDesc = ''): AtsReport {
  const checks: AtsCheckItem[] = [];

  // 1. Contact Completeness (15 pts)
  const hasName = data.personal.fullName.trim().length > 2;
  const hasEmail = /\S+@\S+\.\S+/.test(data.personal.email);
  const hasPhone = data.personal.phone.trim().length >= 7;
  const hasLocation = data.personal.location.trim().length >= 2;
  const contactCount = [hasName, hasEmail, hasPhone, hasLocation].filter(Boolean).length;
  const contactPts = Math.round((contactCount / 4) * 15);
  checks.push({
    id: 'contact',
    label: 'Complete Contact Header',
    passed: contactCount === 4,
    points: contactPts,
    maxPoints: 15,
    tip:
      contactCount === 4
        ? 'Name, email, phone, and location are properly formatted.'
        : 'Include full name, professional email, phone number, and city/country.',
  });

  // 2. Professional Links (10 pts)
  const hasLinks = Boolean(
    data.personal.linkedin.trim() || data.personal.github.trim() || data.personal.website.trim()
  );
  checks.push({
    id: 'links',
    label: 'Portfolio / LinkedIn / GitHub',
    passed: hasLinks,
    points: hasLinks ? 10 : 0,
    maxPoints: 10,
    tip: hasLinks
      ? 'Recruiters can verify your work via external profile links.'
      : 'Add at least a LinkedIn or GitHub URL for higher recruiter trust.',
  });

  // 3. Executive Summary Quality (15 pts)
  const summaryWords = data.summary.trim().split(/\s+/).filter(Boolean).length;
  const summaryPassed = summaryWords >= 22 && summaryWords <= 90;
  const summaryPts = summaryPassed ? 15 : summaryWords >= 10 ? 9 : 0;
  checks.push({
    id: 'summary',
    label: 'Targeted Summary (22–90 words)',
    passed: summaryPassed,
    points: summaryPts,
    maxPoints: 15,
    tip: summaryPassed
      ? `Crisp ${summaryWords}-word summary ready for 6-second recruiter scans.`
      : `Current summary has ${summaryWords} words. Aim for 25–75 words highlighting role, years & impact.`,
  });

  // 4. Quantified Impact & Metrics (20 pts)
  const allBullets = data.experience.flatMap((e) => e.bullets);
  const metricBullets = allBullets.filter((b) => /\d+%|\$\d+|\d+\+|\d+x|\d+\s*(ms|s|users|k|m)/i.test(b));
  const metricRatio = allBullets.length > 0 ? metricBullets.length / allBullets.length : 0;
  const metricPts =
    metricBullets.length >= 3 ? 20 : metricBullets.length === 2 ? 14 : metricBullets.length === 1 ? 8 : 0;
  checks.push({
    id: 'metrics',
    label: 'Quantified Achievements (Numbers & %)',
    passed: metricBullets.length >= 3,
    points: metricPts,
    maxPoints: 20,
    tip:
      metricBullets.length >= 3
        ? `${metricBullets.length} of ${allBullets.length} bullets include measurable numbers or percentages.`
        : 'Add measurable impact (e.g., "Reduced load time by 35%", "Served 10K+ users") to at least 3 bullets.',
  });

  // 5. Action Verb Strength (15 pts)
  const strongVerbBullets = allBullets.filter((b) => {
    const firstWord = b.trim().toLowerCase().split(/\s+/)[0]?.replace(/[^a-z]/g, '');
    return STRONG_ACTION_VERBS.includes(firstWord);
  });
  const verbPts =
    allBullets.length > 0
      ? Math.min(15, Math.round((strongVerbBullets.length / Math.max(allBullets.length, 1)) * 15))
      : 0;
  checks.push({
    id: 'verbs',
    label: 'Strong Action Verbs',
    passed: verbPts >= 12,
    points: verbPts,
    maxPoints: 15,
    tip:
      verbPts >= 12
        ? 'Bullets open with high-impact action verbs.'
        : 'Start bullets with strong past-tense verbs like Architected, Engineered, Reduced, or Led.',
  });

  // 6. Skills Density (15 pts)
  const totalSkills = data.skills.reduce((acc, g) => acc + g.items.length, 0);
  const skillsPassed = totalSkills >= 8;
  const skillsPts = totalSkills >= 8 ? 15 : totalSkills >= 4 ? 9 : 0;
  checks.push({
    id: 'skills',
    label: 'ATS Keyword & Skill Coverage (8+)',
    passed: skillsPassed,
    points: skillsPts,
    maxPoints: 15,
    tip: skillsPassed
      ? `${totalSkills} structured skills indexed across ${data.skills.length} categories.`
      : `Only ${totalSkills} skills listed. Add at least 8 role-relevant tools, frameworks, and methodologies.`,
  });

  // 7. Education & Structure (10 pts)
  const hasEdu = data.education.length > 0 && data.experience.length > 0;
  checks.push({
    id: 'structure',
    label: 'Experience & Education Sections',
    passed: hasEdu,
    points: hasEdu ? 10 : data.experience.length > 0 || data.education.length > 0 ? 5 : 0,
    maxPoints: 10,
    tip: hasEdu
      ? 'Both Work Experience and Education sections are populated.'
      : 'Include both Experience and Education sections for standard ATS parsing.',
  });

  // Optional Job Description Keyword Matching
  let keywordMatches: string[] = [];
  let missingKeywords: string[] = [];

  if (targetJobDesc.trim().length > 15) {
    const resumeCorpus = JSON.stringify(data).toLowerCase();
    const stopWords = new Set([
      'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about', 'team', 'work', 'years',
      'experience', 'ability', 'skills', 'strong', 'role', 'using', 'good', 'looking', 'must',
      'should', 'into', 'more', 'other', 'their', 'they', 'when', 'where', 'what', 'which',
    ]);

    const tokens = Array.from(
      new Set(
        targetJobDesc
          .toLowerCase()
          .match(/[a-z][a-z0-9+#.]{2,}/g)
          ?.filter((w) => !stopWords.has(w)) ?? []
      )
    ).slice(0, 24);

    keywordMatches = tokens.filter((t) => resumeCorpus.includes(t));
    missingKeywords = tokens.filter((t) => !resumeCorpus.includes(t)).slice(0, 10);
  }

  const totalScore = Math.min(
    100,
    checks.reduce((sum, item) => sum + item.points, 0)
  );

  const grade: AtsReport['grade'] =
    totalScore >= 85
      ? 'Excellent'
      : totalScore >= 70
      ? 'Strong'
      : totalScore >= 50
      ? 'Needs Polish'
      : 'Weak';

  return {
    score: totalScore,
    grade,
    checks,
    keywordMatches,
    missingKeywords,
  };
}

export function enhanceBulletPoint(rawBullet: string): string {
  const trimmed = rawBullet.trim();
  if (!trimmed) {
    return 'Architected scalable features that improved user engagement by 28% and reduced latency by 35%.';
  }

  let improved = trimmed;

  // Replace weak openers with stronger action verbs
  const weakOpeners: Array<[RegExp, string]> = [
    [/^(worked on|helped with|responsible for|assisted in|did)\s+/i, 'Engineered and delivered '],
    [/^(made|created)\s+/i, 'Architected and launched '],
    [/^(fixed|solved)\s+/i, 'Resolved and optimized '],
    [/^(used)\s+/i, 'Leveraged '],
    [/^(managed|handled)\s+/i, 'Spearheaded '],
  ];

  for (const [pattern, replacement] of weakOpeners) {
    if (pattern.test(improved)) {
      improved = improved.replace(pattern, replacement);
      break;
    }
  }

  // Capitalize first letter
  improved = improved.charAt(0).toUpperCase() + improved.slice(1);

  // Add impact prompt if there is no metric yet
  if (!/\d+%|\$\d+|\d+\+|\d+x/i.test(improved)) {
    improved = improved.replace(/\.$/, '') + ', improving workflow efficiency by 25%.';
  } else if (!/[.!?]$/.test(improved)) {
    improved += '.';
  }

  return improved;
}
