import React, { useEffect, useMemo, useState } from 'react';
import {
  Upload,
  Sparkles,
  FileDown,
  Printer,
  CheckCircle2,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
  ShieldCheck,
  Wand2,
  Layers,
  Download,
  Moon,
  Sun,
  BookOpen,
} from 'lucide-react';
import { DEFAULT_RESUME_DATA, DEFAULT_STYLE_SETTINGS } from './data/defaultResume';
import { TEMPLATES_CATALOG, getTemplateById } from './data/templatesCatalog';
import { ParsedCvResult, ResumeData, ResumeStyleSettings, TemplateId } from './types/resume';
import { ResumePreview } from './components/templates/ResumePreview';
import { ResumeEditor } from './components/ResumeEditor';
import { ImportCvModal } from './components/ImportCvModal';
import { TemplatesGallery } from './components/TemplatesGallery';
import { CoverLetterBuilder } from './components/CoverLetterBuilder';
import { evaluateAtsScore } from './utils/atsScorer';
import { exportResumeToDocx } from './utils/docxExport';

const STORAGE_DATA_KEY = 'resume_builder_data_v5';
const STORAGE_STYLE_KEY = 'resume_builder_style_v2';

type ActivePage = 'home' | 'builder' | 'templates' | 'cover-letter' | 'blog';

export function App() {
  const [page, setPage] = useState<ActivePage>('templates');
  const [isDark, setIsDark] = useState(false);

  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DATA_KEY);
      if (saved) return JSON.parse(saved) as ResumeData;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_RESUME_DATA;
  });

  const [styleSettings, setStyleSettings] = useState<ResumeStyleSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STYLE_KEY);
      if (saved) return JSON.parse(saved) as ResumeStyleSettings;
    } catch {
      // ignore
    }
    return DEFAULT_STYLE_SETTINGS;
  });

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [zoom, setZoom] = useState(0.75);
  const [conversionBanner, setConversionBanner] = useState<ParsedCvResult | null>(null);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(resumeData));
    } catch {
      // ignore
    }
  }, [resumeData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STYLE_KEY, JSON.stringify(styleSettings));
    } catch {
      // ignore
    }
  }, [styleSettings]);

  const atsReport = useMemo(() => evaluateAtsScore(resumeData), [resumeData]);
  const currentTpl = useMemo(() => getTemplateById(styleSettings.template), [styleSettings.template]);

  const handleApplyParsedCv = (result: ParsedCvResult, targetTemplate: TemplateId) => {
    const tpl = getTemplateById(targetTemplate);
    setResumeData(result.data);
    setStyleSettings((prev) => ({
      ...prev,
      template: targetTemplate,
      accentColor: tpl.defaultAccent,
    }));
    setConversionBanner(result);
    setPage('builder');
  };

  const handleSelectTemplate = (templateId: TemplateId, defaultAccent: string) => {
    setStyleSettings((prev) => ({
      ...prev,
      template: templateId,
      accentColor: defaultAccent,
    }));
    setPage('builder');
  };

  const handleConvertIntoTemplate = (templateId: TemplateId, defaultAccent: string) => {
    setStyleSettings((prev) => ({
      ...prev,
      template: templateId,
      accentColor: defaultAccent,
    }));
    setIsImportOpen(true);
  };

  const handleResetDemo = () => {
    setResumeData(DEFAULT_RESUME_DATA);
    setStyleSettings(DEFAULT_STYLE_SETTINGS);
    setConversionBanner(null);
  };

  const handleExportPdf = () => {
    window.print();
  };

  const handleExportDocx = async () => {
    setIsExportingDocx(true);
    try {
      await exportResumeToDocx(resumeData, styleSettings.accentColor);
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(resumeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resumeData.personal.fullName || 'resume').replace(/\s+/g, '_')}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ id: ActivePage; label: string; count?: number }> = [
    { id: 'home', label: 'Home' },
    { id: 'builder', label: 'CV Builder' },
    { id: 'templates', label: 'Templates', count: TEMPLATES_CATALOG.length },
    { id: 'cover-letter', label: 'Cover Letter' },
    { id: 'blog', label: 'Career Guides' },
  ];

  const shellBg = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';

  return (
    <div className={`min-h-screen transition-colors duration-200 print:bg-white print:text-slate-900 ${shellBg}`}>
      {/* ================= TOP NAVBAR (hidden when printing) ================= */}
      <header
        className={`no-print sticky top-0 z-40 border-b backdrop-blur-xl ${
          isDark
            ? 'border-slate-800/80 bg-slate-950/90'
            : 'border-slate-200/90 bg-white/95'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Logo + Brand */}
          <button
            type="button"
            onClick={() => setPage('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <img src="/logo.svg" alt="Resume Builder Logo" className="h-8 w-8" />
            <div className="flex items-center gap-2">
              <span
                className={`font-display text-lg font-extrabold tracking-tight ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Resume Builder
              </span>
              <span className="hidden rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 sm:inline-block dark:bg-cyan-500/15 dark:text-cyan-300">
                ATS + AI
              </span>
            </div>
          </button>

          {/* Center Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? isDark
                        ? 'bg-slate-800 text-white'
                        : 'bg-blue-50 text-blue-700'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-900 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? 'bg-blue-600 text-white'
                          : isDark
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle color theme"
              className={`rounded-xl border p-2 transition ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-amber-300 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isDark
                  ? 'border-slate-700 bg-slate-900 text-cyan-300 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
              }`}
            >
              <Upload className="h-3.5 w-3.5 text-blue-600" />
              <span className="hidden sm:inline">Convert Old CV</span>
            </button>

            <button
              type="button"
              onClick={() => setPage('builder')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              <span>Build Your CV</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex gap-1 overflow-x-auto border-t border-slate-200/60 px-4 py-2 md:hidden dark:border-slate-800">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                page === item.id
                  ? 'bg-blue-600 text-white'
                  : isDark
                  ? 'text-slate-300'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* ================= PAGE: BUILDER WORKSPACE ================= */}
      {page === 'builder' && (
        <div className="no-print bg-slate-950 text-slate-100">
          {/* Builder Sub-Toolbar */}
          <div className="no-print border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950 px-3 py-1 text-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-slate-400">ATS Score:</span>
                  <span className="font-bold text-emerald-400">{atsReport.score}/100</span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Template:</span>
                  <select
                    value={styleSettings.template}
                    onChange={(e) => {
                      const tpl = getTemplateById(e.target.value);
                      setStyleSettings((prev) => ({
                        ...prev,
                        template: tpl.id,
                        accentColor: tpl.defaultAccent,
                      }));
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none"
                  >
                    {TEMPLATES_CATALOG.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.category})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setPage('templates')}
                    className="text-[11px] font-semibold text-cyan-400 hover:underline"
                  >
                    Browse all 25
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Convert Old CV</span>
                </button>

                <div className="hidden items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-1.5 py-1 md:flex">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.08).toFixed(2))))}
                    className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-[11px] text-slate-300">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.05, Number((z + 0.08).toFixed(2))))}
                    className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">Reset</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportJson}
                  className="hidden items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 sm:inline-flex"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportDocx}
                  disabled={isExportingDocx}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
                >
                  <FileDown className="h-3.5 w-3.5 text-blue-400" />
                  <span>{isExportingDocx ? 'Exporting...' : 'Word (.docx)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>

          {conversionBanner && (
            <div className="no-print border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5">
              <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="font-semibold text-emerald-200">
                    Converted "{conversionBanner.fileName}" into {currentTpl.name}!
                  </span>
                  <span className="text-emerald-300/80">
                    Detected: {conversionBanner.detectedSections.join(' · ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setConversionBanner(null)}
                  className="text-emerald-300 underline hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 p-4 lg:h-[calc(100vh-112px)] lg:grid-cols-[460px_1fr] xl:grid-cols-[520px_1fr]">
            <div className="no-print h-full overflow-hidden">
              <ResumeEditor
                data={resumeData}
                settings={styleSettings}
                onChangeData={setResumeData}
                onChangeSettings={setStyleSettings}
              />
            </div>

            <div className="flex h-full flex-col overflow-auto rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 sm:p-6">
              <ResumePreview
                data={resumeData}
                settings={styleSettings}
                scale={zoom}
                id="resume-screen-preview"
              />
            </div>
          </main>
        </div>
      )}

      {/* ================= PAGE: TEMPLATES GALLERY ================= */}
      {page === 'templates' && (
        <div className="no-print">
          <TemplatesGallery
            data={resumeData}
            settings={styleSettings}
            isDark={isDark}
            onSelectTemplate={handleSelectTemplate}
            onConvertIntoTemplate={handleConvertIntoTemplate}
          />
        </div>
      )}

      {/* ================= PAGE: COVER LETTER ================= */}
      {page === 'cover-letter' && (
        <CoverLetterBuilder
          resumeData={resumeData}
          accentColor={styleSettings.accentColor}
          isDark={isDark}
        />
      )}

      {/* ================= PAGE: CAREER GUIDES / BLOG ================= */}
      {page === 'blog' && (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
              <BookOpen className="h-3.5 w-3.5" /> Resume Builder Career Guides
            </span>
            <h1
              className={`font-display mt-3 text-3xl font-extrabold ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              How to Beat ATS Filters & Upgrade Your Old CV
            </h1>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: '1. Convert Messy Old PDFs Cleanly',
                body: 'Upload any old PDF or Word CV into Resume Builder. Our line-reconstruction engine extracts experience, education, and skills without re-typing.',
              },
              {
                title: '2. Quantify Every Bullet Point',
                body: 'Recruiters spend 6 seconds scanning a CV. Use our AI Bullet Enhancer inside the Experience tab to pair action verbs with measurable % and $ impact.',
              },
              {
                title: '3. Match Job Description Keywords',
                body: 'Open the ATS Score tab inside the builder and paste your target job description to instantly spot missing technical keywords.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className={`rounded-2xl border p-6 ${
                  isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                <h3 className="font-display text-base font-bold">{card.title}</h3>
                <p className={`mt-2 text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= PAGE: HOME LANDING ================= */}
      {page === 'home' && (
        <div className="no-print">
          <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16">
            <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>25 Recruiter-Tested Templates · Live 0–100 ATS Score</span>
                </div>

                <h1
                  className={`font-display text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Build a Job-Winning CV or{' '}
                  <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                    Convert Your Old CV
                  </span>{' '}
                  in Seconds.
                </h1>

                <p
                  className={`max-w-xl text-base leading-relaxed ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Upload your outdated PDF or Word resume and transform it into any of 25 modern,
                  ATS-friendly templates — complete with your profile photo, live ATS scoring, and
                  instant PDF & Word export.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsImportOpen(true)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span>Upload & Convert Old CV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage('templates')}
                    className={`inline-flex items-center gap-2 rounded-2xl border px-6 py-3.5 text-sm font-semibold transition ${
                      isDark
                        ? 'border-slate-700 bg-slate-900 text-white hover:bg-slate-800'
                        : 'border-slate-200 bg-white text-slate-900 shadow-xs hover:border-blue-300'
                    }`}
                  >
                    <span>Browse 25 Templates</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
                  <div>
                    <p className="font-display text-2xl font-extrabold text-blue-600">25 Pro</p>
                    <p className="text-xs text-slate-500">ATS & Photo Layouts</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-extrabold text-cyan-600">0–100</p>
                    <p className="text-xs text-slate-500">Live ATS Scoring</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-extrabold text-emerald-600">Free</p>
                    <p className="text-xs text-slate-500">PDF & Word Export</p>
                  </div>
                </div>
              </div>

              {/* Hero Live Mini Preview */}
              <div
                className={`rounded-3xl border p-4 shadow-xl ${
                  isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <img src="/logo.svg" alt="Resume Builder" className="h-5 w-5" />
                    <span className="text-xs font-semibold">
                      Live Preview · {currentTpl.name}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> ATS {atsReport.score}/100
                  </span>
                </div>

                <div className="max-h-[470px] overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800">
                  <div className="pointer-events-none origin-top-left scale-[0.58] sm:scale-[0.64]">
                    <ResumePreview
                      data={resumeData}
                      settings={styleSettings}
                      scale={1}
                      id="home-hero-preview"
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={resumeData.personal.photoUrl || '/profile.jpg'}
                      alt="Profile"
                      className="h-9 w-9 rounded-full border border-blue-500/40 object-cover object-top"
                    />
                    <div className="text-xs">
                      <p className="font-bold">{resumeData.personal.fullName}</p>
                      <p className="text-slate-500">Folder portrait & logo ready</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPage('builder')}
                    className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Open Editor →
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div
                className={`rounded-2xl border p-6 ${
                  isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-base font-bold">Old CV Auto-Conversion</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Upload PDF, Word (.docx), or TXT resumes and convert them straight into any of our
                  25 templates without re-typing.
                </p>
              </div>
              <div
                className={`rounded-2xl border p-6 ${
                  isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-base font-bold">Live ATS Score & Matcher</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Real-time 0–100 ATS score checks action verbs, metrics, and matches keywords from
                  any job description.
                </p>
              </div>
              <div
                className={`rounded-2xl border p-6 ${
                  isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-600/10 text-cyan-600">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-base font-bold">PDF, Word & Cover Letter</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Download watermark-free A4 PDFs, editable Microsoft Word (.docx) files, and
                  matching Cover Letters.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================= DARK NAVY FOOTER (matching screenshot) ================= */}
      {page !== 'builder' && (
        <footer className="no-print mt-10 bg-slate-950 text-slate-300">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <img src="/logo.svg" alt="Resume Builder" className="h-8 w-8" />
                <span className="font-display text-lg font-extrabold text-white">
                  Resume Builder
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Build your future, one resume at a time. 25 ATS-ready templates + instant old CV
                conversion.
              </p>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-white uppercase">Product</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button onClick={() => setPage('builder')} className="hover:text-white">
                    CV Builder
                  </button>
                </li>
                <li>
                  <button onClick={() => setPage('templates')} className="hover:text-white">
                    25 Templates
                  </button>
                </li>
                <li>
                  <button onClick={() => setIsImportOpen(true)} className="hover:text-white">
                    Convert Old CV
                  </button>
                </li>
                <li>
                  <button onClick={() => setPage('cover-letter')} className="hover:text-white">
                    Cover Letter Builder
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-white uppercase">
                Popular CVs
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button
                    onClick={() => handleSelectTemplate('tech-ai', '#0f172a')}
                    className="hover:text-white"
                  >
                    Tech / AI CV
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectTemplate('fresh-graduate', '#10b981')}
                    className="hover:text-white"
                  >
                    Fresh Graduate CV
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectTemplate('ats-friendly', '#0f172a')}
                    className="hover:text-white"
                  >
                    ATS-Friendly CV
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectTemplate('navy-gold', '#d97706')}
                    className="hover:text-white"
                  >
                    Navy & Gold Executive CV
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-white uppercase">
                Resources
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button onClick={() => setPage('blog')} className="hover:text-white">
                    Career & ATS Guides
                  </button>
                </li>
                <li>100% Client-Side Privacy</li>
                <li>Zero-Watermark PDF & Word</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800/80 px-4 py-5 text-center text-[11px] text-slate-500">
            © {new Date().getFullYear()} Resume Builder ·{' '}
            <a
              href="mailto:rizwanullahork1@gmail.com"
              className="text-slate-400 transition hover:text-white"
            >
              rizwanullahork1@gmail.com
            </a>
          </div>
        </footer>
      )}

      <ImportCvModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        currentPhotoUrl={resumeData.personal.photoUrl || '/profile.jpg'}
        selectedTemplate={styleSettings.template}
        onApplyParsedCv={handleApplyParsedCv}
      />

      {/* Dedicated Full-Scale A4 Print Sheet (unaffected by screen zoom +/- or dark borders) */}
      {page !== 'cover-letter' && (
        <div className="hidden bg-white print:block">
          <ResumePreview
            data={resumeData}
            settings={styleSettings}
            scale={1}
            isPrintMode
            id="resume-print-sheet"
          />
        </div>
      )}
    </div>
  );
}

export default App;
