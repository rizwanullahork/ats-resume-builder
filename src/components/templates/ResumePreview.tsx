import React from 'react';
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from 'lucide-react';
import { ResumeData, ResumeDensity, ResumeStyleSettings } from '../../types/resume';
import { getTemplateById } from '../../data/templatesCatalog';

interface ResumePreviewProps {
  data: ResumeData;
  settings: ResumeStyleSettings;
  scale?: number;
  id?: string;
  useTemplateDefaults?: boolean;
  isPrintMode?: boolean;
}

function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function estimateContentLines(data: ResumeData): number {
  let lines = 0;
  lines += Math.ceil(data.summary.trim().length / 85);
  for (const exp of data.experience) {
    lines += 2.2;
    for (const b of exp.bullets) {
      lines += Math.max(1, Math.ceil(b.length / 78));
    }
  }
  lines += data.education.length * 2.8;
  lines += data.skills.length * 1.4;
  for (const p of data.projects) {
    lines += 1.8 + Math.ceil(p.description.length / 80);
  }
  lines += data.certifications.length * 1.2;
  if (data.languages.length > 0) lines += 2;
  return lines;
}

function getAdaptiveLayoutMetrics(
  data: ResumeData,
  density: ResumeDensity,
  isCompactTpl: boolean,
  isPrintMode: boolean
) {
  const lines = estimateContentLines(data);

  if (isCompactTpl || density === 'compact' || lines > 46) {
    return {
      textSize: 'text-[11.2px] leading-[1.44]',
      padClass: isPrintMode ? 'px-10 py-0' : 'px-10 py-9',
      bodyPadClass: isPrintMode ? 'px-10 pt-5 pb-0' : 'px-10 py-7',
      sectionGap: 'gap-3',
      bulletGap: 'space-y-0.5',
      expGap: 'space-y-2.5',
      stretchFill: false,
      headingSize: 'text-[10.5px]',
    };
  }

  if (density === 'spacious' || lines <= 24) {
    return {
      textSize: 'text-[13.5px] leading-[1.68]',
      padClass: isPrintMode ? 'px-11 py-0' : 'px-11 py-10',
      bodyPadClass: isPrintMode ? 'px-11 pt-6 pb-0' : 'px-11 py-8',
      sectionGap: 'gap-5',
      bulletGap: 'space-y-1.5',
      expGap: 'space-y-4.5',
      stretchFill: true,
      headingSize: 'text-[11.5px]',
    };
  }

  if (lines <= 34) {
    return {
      textSize: 'text-[12.8px] leading-[1.6]',
      padClass: isPrintMode ? 'px-11 py-0' : 'px-11 py-9',
      bodyPadClass: isPrintMode ? 'px-11 pt-6 pb-0' : 'px-11 py-7',
      sectionGap: 'gap-4.5',
      bulletGap: 'space-y-1',
      expGap: 'space-y-4',
      stretchFill: true,
      headingSize: 'text-[11px]',
    };
  }

  return {
    textSize: 'text-[12px] leading-[1.52]',
    padClass: isPrintMode ? 'px-10 py-0' : 'px-10 py-9',
    bodyPadClass: isPrintMode ? 'px-10 pt-5 pb-0' : 'px-10 py-7',
    sectionGap: 'gap-3.5',
    bulletGap: 'space-y-0.5',
    expGap: 'space-y-3',
    stretchFill: false,
    headingSize: 'text-[10.5px]',
  };
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  settings,
  scale = 1,
  id = 'resume-print-sheet',
  useTemplateDefaults = false,
  isPrintMode = false,
}) => {
  const tpl = getTemplateById(settings.template);
  const accentColor = useTemplateDefaults ? tpl.defaultAccent : settings.accentColor || tpl.defaultAccent;
  const activeFont = useTemplateDefaults ? tpl.fontStyle || 'sans' : settings.fontPair;
  const { density } = settings;

  const { personal, summary, experience, education, skills, projects, certifications, languages } =
    data;

  const fontClass =
    activeFont === 'serif'
      ? 'resume-font-serif'
      : activeFont === 'editorial'
      ? 'resume-font-display'
      : 'resume-font-sans';

  const metrics = getAdaptiveLayoutMetrics(
    data,
    density,
    tpl.layout === 'compact-grid',
    isPrintMode
  );
  const {
    textSize,
    padClass,
    bodyPadClass,
    sectionGap,
    bulletGap,
    expGap,
    stretchFill,
    headingSize,
  } = metrics;

  const contactItems = [
    personal.email && {
      icon: Mail,
      text: personal.email,
      href: `mailto:${personal.email.trim()}`,
      external: false,
    },
    personal.phone && {
      icon: Phone,
      text: personal.phone,
      href: `tel:${personal.phone.replace(/[^\d+]/g, '')}`,
      external: false,
    },
    personal.location && {
      icon: MapPin,
      text: personal.location,
      href: undefined,
      external: false,
    },
    personal.linkedin && {
      icon: Linkedin,
      text: personal.linkedin,
      href: normalizeExternalUrl(personal.linkedin),
      external: true,
    },
    personal.github && {
      icon: Github,
      text: personal.github,
      href: normalizeExternalUrl(personal.github),
      external: true,
    },
    personal.website && {
      icon: Globe,
      text: personal.website,
      href: normalizeExternalUrl(personal.website),
      external: true,
    },
  ].filter(Boolean) as Array<{
    icon: React.ComponentType<{ className?: string }>;
    text: string;
    href?: string;
    external: boolean;
  }>;

  const renderContactContent = (
    item: {
      icon: React.ComponentType<{ className?: string }>;
      text: string;
      href?: string;
      external: boolean;
    },
    className = 'inline-flex items-center gap-1 break-all'
  ) => {
    const inner = (
      <>
        <item.icon className="h-3 w-3 shrink-0" />
        <span>{item.text}</span>
      </>
    );
    if (!item.href) {
      return <span className={className}>{inner}</span>;
    }
    return (
      <a
        href={item.href}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noopener noreferrer' : undefined}
        className={`${className} underline-offset-2 hover:underline`}
      >
        {inner}
      </a>
    );
  };

  const showPhoto = personal.showPhoto && Boolean(personal.photoUrl) && tpl.hasPhoto;

  const SectionTitle = ({ title }: { title: string }) => (
    <h2
      className={`mb-1.5 border-b pb-1 font-bold tracking-[0.15em] uppercase ${headingSize}`}
      style={{ color: accentColor, borderColor: `${accentColor}30` }}
    >
      {title}
    </h2>
  );

  const renderExperienceList = (compact = false) =>
    experience.length > 0 && (
      <section>
        <SectionTitle title={tpl.id === 'academic' ? 'Academic & Research Experience' : 'Work Experience'} />
        <div className={compact ? 'space-y-2.5' : expGap}>
          {experience.map((exp) => (
            <div key={exp.id} className="resume-entry">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-bold text-slate-900">{exp.role}</span>
                  {exp.company && (
                    <span className="font-semibold text-slate-700"> · {exp.company}</span>
                  )}
                  {exp.location && <span className="text-slate-500"> — {exp.location}</span>}
                </div>
                {(exp.startDate || exp.endDate) && (
                  <span className="shrink-0 text-[10.5px] font-medium text-slate-500">
                    {exp.startDate}
                    {exp.endDate ? ` – ${exp.endDate}` : ''}
                  </span>
                )}
              </div>
              <ul className={`mt-1 list-disc pl-4 text-slate-700 ${bulletGap}`}>
                {exp.bullets.map((b, i) => (
                  <li key={i} className="break-words">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    );

  const renderEducationList = () =>
    education.length > 0 && (
      <section>
        <SectionTitle title="Education" />
        <div className="space-y-2">
          {education.map((edu) => (
            <div key={edu.id} className="resume-entry">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-bold text-slate-900">{edu.degree}</span>
                  {edu.school && <span className="text-slate-700"> — {edu.school}</span>}
                </div>
                {(edu.startDate || edu.endDate) && (
                  <span className="shrink-0 text-[10.5px] text-slate-500">
                    {edu.startDate}
                    {edu.endDate ? ` – ${edu.endDate}` : ''}
                  </span>
                )}
              </div>
              {(edu.gpa || edu.highlights) && (
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {[edu.gpa ? `GPA: ${edu.gpa}` : '', edu.highlights].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    );

  const renderSkillsList = (grid = false) =>
    skills.length > 0 && (
      <section>
        <SectionTitle title="Skills & Competencies" />
        <div className={grid ? 'grid grid-cols-2 gap-x-4 gap-y-1.5' : 'space-y-1.5'}>
          {skills.map((group) => (
            <div key={group.id} className="break-words text-slate-700">
              <span className="font-semibold text-slate-900">{group.category}: </span>
              <span>{group.items.join(', ')}</span>
            </div>
          ))}
        </div>
      </section>
    );

  const renderProjectsList = () =>
    projects.length > 0 && (
      <section>
        <SectionTitle title="Key Projects" />
        <div className="space-y-2.5">
          {projects.map((p) => (
            <div key={p.id} className="resume-entry">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-slate-900">{p.name}</span>
                {p.link && (
                  <a
                    href={normalizeExternalUrl(p.link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-[10.5px] underline-offset-2 hover:underline"
                    style={{ color: accentColor }}
                  >
                    {p.link}
                  </a>
                )}
              </div>
              <p className="break-words text-slate-700">{p.description}</p>
            </div>
          ))}
        </div>
      </section>
    );

  const renderCertsAndLangs = () =>
    (certifications.length > 0 || languages.length > 0) && (
      <div className="grid grid-cols-2 gap-5">
        {certifications.length > 0 && (
          <section>
            <SectionTitle title="Certifications" />
            <ul className="space-y-1 text-slate-700">
              {certifications.map((c) => (
                <li key={c.id}>
                  <span className="font-semibold text-slate-900">{c.name}</span>
                  {c.issuer ? ` · ${c.issuer}` : ''}
                  {c.date ? ` (${c.date})` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}
        {languages.length > 0 && (
          <section>
            <SectionTitle title="Languages" />
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-700">
              {languages.map((l) => (
                <span key={l.id}>
                  <strong className="text-slate-900">{l.name}</strong> ({l.level})
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    );

  const sheetMinHeight = isPrintMode ? 'min-h-[267mm]' : 'min-h-[1123px]';
  const bodyFlexClass = `flex flex-1 flex-col ${stretchFill ? 'justify-between' : ''} ${sectionGap}`;

  /* ========== LAYOUT 1: BANNER TOP ========== */
  const renderBannerTop = () => {
    const isDarkBanner = Boolean(tpl.bannerDark);
    const bgStyle = tpl.bannerBg
      ? { background: tpl.bannerBg }
      : { backgroundColor: accentColor };

    return (
      <div className={`flex ${sheetMinHeight} flex-col ${fontClass} ${textSize} text-slate-800`}>
        <header
          style={bgStyle}
          className={`px-10 py-7 ${isDarkBanner ? 'text-white' : 'border-b border-slate-200 text-slate-900'}`}
        >
          <div className="flex items-center gap-6">
            {showPhoto && (
              <img
                src={personal.photoUrl}
                alt={personal.fullName}
                className={`h-24 w-24 shrink-0 rounded-2xl object-cover object-top shadow-md ${
                  isDarkBanner ? 'border-2 border-white/70' : 'border-2 bg-white'
                }`}
                style={!isDarkBanner ? { borderColor: accentColor } : undefined}
              />
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-[28px] font-extrabold tracking-tight">
                {personal.fullName || 'Your Name'}
              </h1>
              {personal.jobTitle && (
                <p
                  className={`mt-0.5 text-[14px] font-semibold ${
                    isDarkBanner ? 'text-white/90' : ''
                  }`}
                  style={!isDarkBanner ? { color: accentColor } : undefined}
                >
                  {personal.jobTitle}
                </p>
              )}
              <div
                className={`mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[10.8px] ${
                  isDarkBanner ? 'text-white/85' : 'text-slate-600'
                }`}
              >
                {contactItems.map((item, idx) => (
                  <React.Fragment key={idx}>{renderContactContent(item)}</React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className={`${bodyPadClass} ${bodyFlexClass}`}>
          {summary.trim() && (
            <section>
              <SectionTitle title="Professional Summary" />
              <p className="break-words text-slate-700">{summary}</p>
            </section>
          )}
          {tpl.id === 'fresh-graduate' ? (
            <>
              {renderEducationList()}
              {renderSkillsList(true)}
              {renderProjectsList()}
              {renderExperienceList()}
            </>
          ) : (
            <>
              {renderExperienceList()}
              {renderSkillsList(true)}
              {renderProjectsList()}
              {renderEducationList()}
            </>
          )}
          {renderCertsAndLangs()}
        </div>
      </div>
    );
  };

  /* ========== LAYOUT 2: CLASSIC LINEAR ========== */
  const renderClassicLinear = () => (
    <div className={`flex ${sheetMinHeight} flex-col ${padClass} ${fontClass} ${textSize} text-slate-800`}>
      <header className="mb-5 flex items-start justify-between gap-5 border-b-2 pb-4" style={{ borderColor: accentColor }}>
        <div className="min-w-0 flex-1">
          <h1 className="text-[26px] font-bold tracking-tight text-slate-950">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="mt-0.5 text-[13.5px] font-semibold" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
          <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[10.8px] text-slate-600">
            {contactItems.map((item, idx) => (
              <React.Fragment key={idx}>{renderContactContent(item)}</React.Fragment>
            ))}
          </div>
        </div>
        {showPhoto && (
          <img
            src={personal.photoUrl}
            alt={personal.fullName}
            className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover object-top"
          />
        )}
      </header>

      <div className={bodyFlexClass}>
        {summary.trim() && (
          <section>
            <SectionTitle title="Professional Summary" />
            <p className="break-words text-slate-700">{summary}</p>
          </section>
        )}
        {renderExperienceList()}
        {renderSkillsList()}
        {renderProjectsList()}
        {renderEducationList()}
        {renderCertsAndLangs()}
      </div>
    </div>
  );

  /* ========== LAYOUT 3 & 4: LEFT OR RIGHT SIDEBAR ========== */
  const renderSidebarLayout = (side: 'left' | 'right') => {
    const isDark = Boolean(tpl.sidebarDark);
    const sidebarBg = tpl.sidebarBg || (isDark ? '#0f172a' : '#f1f5f9');

    const sidebarEl = (
      <aside
        className={`flex flex-col gap-5 px-7 ${isPrintMode ? 'py-2' : 'py-8'} ${
          isDark ? 'text-slate-100' : 'border-slate-200 text-slate-800'
        } ${side === 'left' && !isDark ? 'border-r' : ''} ${side === 'right' && !isDark ? 'border-l' : ''}`}
        style={{ backgroundColor: sidebarBg }}
      >
        {showPhoto && (
          <div className="flex justify-center">
            <img
              src={personal.photoUrl}
              alt={personal.fullName}
              className="h-28 w-28 rounded-2xl border-2 object-cover object-top shadow-md"
              style={{ borderColor: isDark ? 'rgba(255,255,255,0.4)' : accentColor }}
            />
          </div>
        )}

        <div>
          <h3
            className="mb-2 text-[10px] font-bold tracking-[0.16em] uppercase"
            style={{ color: isDark ? '#93c5fd' : accentColor }}
          >
            Contact
          </h3>
          <div className={`space-y-1.5 text-[10.8px] ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            {contactItems.map((item, idx) => (
              <div key={idx} className="break-all">
                {renderContactContent(item, 'inline-flex items-start gap-2')}
              </div>
            ))}
          </div>
        </div>

        {skills.length > 0 && (
          <div>
            <h3
              className="mb-2 text-[10px] font-bold tracking-[0.16em] uppercase"
              style={{ color: isDark ? '#93c5fd' : accentColor }}
            >
              Skills
            </h3>
            <div className="space-y-2.5">
              {skills.map((group) => (
                <div key={group.id}>
                  <p className={`mb-1 text-[10.5px] font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {group.category}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {group.items.map((skill, idx) => (
                      <span
                        key={idx}
                        className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                          isDark
                            ? 'bg-white/10 text-slate-100 ring-1 ring-white/15'
                            : 'bg-white text-slate-700 ring-1 ring-slate-200'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {certifications.length > 0 && (
          <div>
            <h3
              className="mb-2 text-[10px] font-bold tracking-[0.16em] uppercase"
              style={{ color: isDark ? '#93c5fd' : accentColor }}
            >
              Certifications
            </h3>
            <div className={`space-y-1.5 text-[10.8px] ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {certifications.map((c) => (
                <div key={c.id}>
                  <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{c.name}</p>
                  <p className="opacity-75">{[c.issuer, c.date].filter(Boolean).join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {languages.length > 0 && (
          <div>
            <h3
              className="mb-2 text-[10px] font-bold tracking-[0.16em] uppercase"
              style={{ color: isDark ? '#93c5fd' : accentColor }}
            >
              Languages
            </h3>
            <div className="space-y-1 text-[10.8px]">
              {languages.map((l) => (
                <div key={l.id} className="flex justify-between">
                  <span className="font-medium">{l.name}</span>
                  <span className="opacity-75">{l.level}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    );

    const mainEl = (
      <main className={`flex min-w-0 flex-col px-8 ${isPrintMode ? 'py-0' : 'py-8'}`}>
        <header className="mb-5 border-b border-slate-200 pb-4">
          <h1 className="text-[26px] font-extrabold tracking-tight text-slate-950">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p className="mt-0.5 text-[13.5px] font-semibold" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </header>

        <div className={bodyFlexClass}>
          {summary.trim() && (
            <section>
              <SectionTitle title="Profile" />
              <p className="break-words text-slate-700">{summary}</p>
            </section>
          )}
          {renderExperienceList()}
          {renderProjectsList()}
          {renderEducationList()}
        </div>
      </main>
    );

    return (
      <div
        className={`grid ${sheetMinHeight} ${
          side === 'left' ? 'grid-cols-[242px_1fr]' : 'grid-cols-[1fr_242px]'
        } ${fontClass} ${textSize} text-slate-800`}
      >
        {side === 'left' ? (
          <>
            {sidebarEl}
            {mainEl}
          </>
        ) : (
          <>
            {mainEl}
            {sidebarEl}
          </>
        )}
      </div>
    );
  };

  /* ========== LAYOUT 5: CENTERED EDITORIAL ========== */
  const renderCenteredEditorial = () => (
    <div className={`flex ${sheetMinHeight} flex-col ${padClass} ${fontClass} ${textSize} text-slate-800`}>
      <header className="mb-5 border-b-2 pb-5 text-center" style={{ borderColor: accentColor }}>
        {showPhoto && (
          <img
            src={personal.photoUrl}
            alt={personal.fullName}
            className="mx-auto mb-3 h-20 w-20 rounded-full border-2 object-cover object-top shadow-sm"
            style={{ borderColor: accentColor }}
          />
        )}
        <h1 className="text-[27px] font-bold tracking-tight text-slate-950">
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && (
          <p className="mt-0.5 text-[13.5px] font-semibold" style={{ color: accentColor }}>
            {personal.jobTitle}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap justify-center gap-x-3.5 gap-y-1 text-[10.8px] text-slate-600">
          {contactItems.map((item, idx) => (
            <React.Fragment key={idx}>{renderContactContent(item)}</React.Fragment>
          ))}
        </div>
      </header>

      <div className={bodyFlexClass}>
        {summary.trim() && (
          <section>
            <SectionTitle title="Executive Profile" />
            <p className="break-words text-slate-700">{summary}</p>
          </section>
        )}
        {tpl.id === 'academic' ? (
          <>
            {renderEducationList()}
            {renderExperienceList()}
            {renderProjectsList()}
            {renderSkillsList()}
          </>
        ) : (
          <>
            {renderExperienceList()}
            {renderEducationList()}
            {renderSkillsList(true)}
            {renderProjectsList()}
          </>
        )}
        {renderCertsAndLangs()}
      </div>
    </div>
  );

  /* ========== LAYOUT 6: ORGANIC HEADER (SAGE ORGANIC) ========== */
  const renderOrganicHeader = () => (
    <div className={`flex ${sheetMinHeight} flex-col ${fontClass} ${textSize} text-slate-800`}>
      <header
        className="relative overflow-hidden px-10 py-7"
        style={{ backgroundColor: tpl.bannerBg || '#f4f7f2' }}
      >
        <div
          className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full opacity-20"
          style={{ backgroundColor: accentColor }}
        />
        <div
          className="pointer-events-none absolute right-24 -bottom-12 h-28 w-28 rounded-full opacity-15"
          style={{ backgroundColor: accentColor }}
        />
        <div className="relative flex items-center gap-6">
          {showPhoto && (
            <img
              src={personal.photoUrl}
              alt={personal.fullName}
              className="h-24 w-24 shrink-0 rounded-full border-[3px] bg-white object-cover object-top shadow"
              style={{ borderColor: accentColor }}
            />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-[27px] font-extrabold tracking-tight text-slate-950">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="mt-0.5 text-[14px] font-semibold" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[10.8px] text-slate-600">
              {contactItems.map((item, idx) => (
                <React.Fragment key={idx}>{renderContactContent(item)}</React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className={`${bodyPadClass} ${bodyFlexClass}`}>
        {summary.trim() && (
          <section>
            <SectionTitle title="About" />
            <p className="break-words text-slate-700">{summary}</p>
          </section>
        )}
        {renderExperienceList()}
        {renderSkillsList(true)}
        {renderEducationList()}
        {renderProjectsList()}
        {renderCertsAndLangs()}
      </div>
    </div>
  );

  /* ========== LAYOUT 7: COMPACT GRID ========== */
  const renderCompactGrid = () => (
    <div className={`flex ${sheetMinHeight} flex-col ${padClass} ${fontClass} ${textSize} text-slate-800`}>
      <header className="mb-4 flex items-center justify-between gap-4 border-b-2 pb-3" style={{ borderColor: accentColor }}>
        <div className="flex items-center gap-4">
          {showPhoto && (
            <img
              src={personal.photoUrl}
              alt={personal.fullName}
              className="h-16 w-16 shrink-0 rounded-xl border object-cover object-top"
              style={{ borderColor: accentColor }}
            />
          )}
          <div>
            <h1 className="text-[23px] font-extrabold tracking-tight text-slate-950">
              {personal.fullName || 'Your Name'}
            </h1>
            {personal.jobTitle && (
              <p className="text-[12.5px] font-semibold" style={{ color: accentColor }}>
                {personal.jobTitle}
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-0.5 text-right text-[10px] text-slate-600">
          {contactItems.slice(0, 4).map((item, idx) =>
            item.href ? (
              <a
                key={idx}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="underline-offset-2 hover:underline"
              >
                {item.text}
              </a>
            ) : (
              <span key={idx}>{item.text}</span>
            )
          )}
        </div>
      </header>

      <div className={bodyFlexClass}>
        {summary.trim() && <p className="break-words text-slate-700">{summary}</p>}
        {renderExperienceList(true)}
        <div className="grid grid-cols-2 gap-5">
          <div>{renderSkillsList()}</div>
          <div className="space-y-3">
            {renderEducationList()}
            {renderProjectsList()}
          </div>
        </div>
        {renderCertsAndLangs()}
      </div>
    </div>
  );

  if (isPrintMode) {
    return (
      <div
        id={id}
        style={{ width: '210mm', minHeight: '267mm' }}
        className="mx-auto bg-white"
      >
        {tpl.layout === 'banner-top' && renderBannerTop()}
        {tpl.layout === 'classic-linear' && renderClassicLinear()}
        {tpl.layout === 'left-sidebar' && renderSidebarLayout('left')}
        {tpl.layout === 'right-sidebar' && renderSidebarLayout('right')}
        {tpl.layout === 'centered-editorial' && renderCenteredEditorial()}
        {tpl.layout === 'organic-header' && renderOrganicHeader()}
        {tpl.layout === 'compact-grid' && renderCompactGrid()}
      </div>
    );
  }

  return (
    <div
      style={{
        width: `${794 * scale}px`,
        minHeight: `${1123 * scale}px`,
      }}
      className="mx-auto transition-all duration-200"
    >
      <div
        id={id}
        style={{
          width: '794px',
          minHeight: '1123px',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="overflow-hidden bg-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.28)]"
      >
        {tpl.layout === 'banner-top' && renderBannerTop()}
        {tpl.layout === 'classic-linear' && renderClassicLinear()}
        {tpl.layout === 'left-sidebar' && renderSidebarLayout('left')}
        {tpl.layout === 'right-sidebar' && renderSidebarLayout('right')}
        {tpl.layout === 'centered-editorial' && renderCenteredEditorial()}
        {tpl.layout === 'organic-header' && renderOrganicHeader()}
        {tpl.layout === 'compact-grid' && renderCompactGrid()}
      </div>
    </div>
  );
};
