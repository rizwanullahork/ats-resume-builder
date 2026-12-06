import React, { useState } from 'react';
import { FileText, Printer, Sparkles, Copy, Check } from 'lucide-react';
import { ResumeData } from '../types/resume';

interface CoverLetterBuilderProps {
  resumeData: ResumeData;
  accentColor: string;
  isDark: boolean;
}

export const CoverLetterBuilder: React.FC<CoverLetterBuilderProps> = ({
  resumeData,
  accentColor,
  isDark,
}) => {
  const [company, setCompany] = useState('NovaScale Technologies');
  const [hiringManager, setHiringManager] = useState('Hiring Manager');
  const [targetRole, setTargetRole] = useState(resumeData.personal.jobTitle || 'Software Engineer');
  const [tone, setTone] = useState<'professional' | 'modern' | 'executive'>('professional');
  const [copied, setCopied] = useState(false);

  const topSkills = resumeData.skills.flatMap((s) => s.items).slice(0, 6).join(', ');
  const latestExp = resumeData.experience[0];
  const keyBullet = latestExp?.bullets[0] || 'delivered high-impact software solutions on schedule.';

  const generateBody = () => {
    const opener =
      tone === 'modern'
        ? `I am thrilled to apply for the ${targetRole} position at ${company}. Having followed ${company}'s product growth closely, I am eager to bring my hands-on expertise in ${topSkills || 'modern engineering'} to your team.`
        : tone === 'executive'
        ? `Please accept this letter as an expression of my strong interest in the ${targetRole} leadership role at ${company}. Over my career, I have consistently aligned technical execution with measurable business outcomes.`
        : `I am writing to express my enthusiastic interest in the ${targetRole} role at ${company}. With my background in ${topSkills || 'full-stack development'} and proven delivery track record, I am confident in my ability to contribute immediately.`;

    const middle = latestExp
      ? `Most recently as ${latestExp.role} at ${latestExp.company}, I ${keyBullet.charAt(0).toLowerCase() + keyBullet.slice(1)} This experience sharpened my ability to collaborate across product, design, and engineering stakeholders while maintaining high quality standards.`
      : `Throughout my academic and project work, I have built scalable, user-centric systems and continuously improved performance and reliability.`;

    const closing = `Thank you for considering my application. I would welcome the opportunity to discuss how my skills and results align with ${company}'s upcoming goals.\n\nSincerely,\n${resumeData.personal.fullName}`;

    return `${opener}\n\n${middle}\n\n${closing}`;
  };

  const [customBody, setCustomBody] = useState<string>(generateBody);

  const handleRegenerate = () => {
    setCustomBody(generateBody());
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(customBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const inputCls = `w-full rounded-xl border px-3 py-2 text-xs focus:border-blue-500 focus:outline-none ${
    isDark
      ? 'border-slate-800 bg-slate-950 text-slate-100'
      : 'border-slate-200 bg-slate-50 text-slate-900'
  }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 print:m-0 print:max-w-none print:p-0">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            className={`font-display text-2xl font-extrabold sm:text-3xl ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Cover Letter Builder
          </h1>
          <p className={`mt-1 text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Auto-synced with your Resume Builder profile — customize and print to PDF in seconds.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_1fr]">
        {/* Left Controls */}
        <div
          className={`no-print space-y-4 rounded-2xl border p-5 ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
            <FileText className="h-4 w-4" /> Letter Details
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              Target Role
            </label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              Company Name
            </label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              Hiring Manager
            </label>
            <input
              value={hiringManager}
              onChange={(e) => setHiringManager(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as typeof tone)}
              className={inputCls}
            >
              <option value="professional">Professional Standard</option>
              <option value="modern">Modern Startup / Tech</option>
              <option value="executive">Executive Leadership</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleRegenerate}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600/10 px-4 py-2.5 text-xs font-bold text-blue-600 transition hover:bg-blue-600/20 dark:text-cyan-300"
          >
            <Sparkles className="h-4 w-4" /> Auto-Draft from My Resume
          </button>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              Edit Letter Content
            </label>
            <textarea
              rows={9}
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Right Live Sheet */}
        <div className="print-only-container flex justify-center print:block">
          <div
            id="resume-print-sheet"
            className="min-h-[920px] w-full max-w-[760px] rounded-sm bg-white p-12 text-slate-800 shadow-xl ring-1 ring-slate-900/10 print:min-h-[267mm] print:max-w-[210mm] print:rounded-none print:px-12 print:py-0 print:shadow-none print:ring-0"
          >
            <header className="border-b-2 pb-5" style={{ borderColor: accentColor }}>
              <h2 className="text-2xl font-extrabold text-slate-950">
                {resumeData.personal.fullName}
              </h2>
              <p className="text-sm font-semibold" style={{ color: accentColor }}>
                {resumeData.personal.jobTitle}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                {resumeData.personal.email && (
                  <a href={`mailto:${resumeData.personal.email}`} className="hover:underline">
                    {resumeData.personal.email}
                  </a>
                )}
                {resumeData.personal.phone && (
                  <a
                    href={`tel:${resumeData.personal.phone.replace(/[^\d+]/g, '')}`}
                    className="hover:underline"
                  >
                    • {resumeData.personal.phone}
                  </a>
                )}
                {resumeData.personal.location && <span>• {resumeData.personal.location}</span>}
              </div>
            </header>

            <div className="mt-8 space-y-6 text-[13.5px] leading-relaxed">
              <div className="text-xs text-slate-500">
                <p>{new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
                <p className="mt-2 font-semibold text-slate-800">{hiringManager}</p>
                <p>{company}</p>
              </div>

              <p className="font-semibold text-slate-900">Dear {hiringManager},</p>

              <div className="whitespace-pre-line text-slate-700">{customBody}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
