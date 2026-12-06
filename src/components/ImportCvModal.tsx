import React, { useRef, useState } from 'react';
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  X,
  ClipboardPaste,
  Wand2,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { extractTextFromFile, parseRawCvText } from '../utils/cvParser';
import { ParsedCvResult, TemplateId } from '../types/resume';
import { SAMPLE_RAW_OLD_CV } from '../data/defaultResume';
import { TEMPLATES_CATALOG, getTemplateById } from '../data/templatesCatalog';

interface ImportCvModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhotoUrl: string;
  selectedTemplate: TemplateId;
  onApplyParsedCv: (result: ParsedCvResult, targetTemplate: TemplateId) => void;
}

export const ImportCvModal: React.FC<ImportCvModalProps> = ({
  isOpen,
  onClose,
  currentPhotoUrl,
  selectedTemplate,
  onApplyParsedCv,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'upload' | 'paste'>('upload');
  const [rawText, setRawText] = useState('');
  const [targetTemplate, setTargetTemplate] = useState<TemplateId>(selectedTemplate);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedResult, setParsedResult] = useState<ParsedCvResult | null>(null);

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    setError(null);
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      if (!text || text.trim().length < 15) {
        throw new Error(
          'Could not extract readable text from this file. If it is a scanned image PDF, try pasting the text in the Paste tab.'
        );
      }
      const parsed = parseRawCvText(text, file.name, currentPhotoUrl || '/profile.jpg');
      setParsedResult(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse uploaded CV.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleParsePasted = () => {
    setError(null);
    if (rawText.trim().length < 20) {
      setError('Please paste your existing CV text (at least a few lines).');
      return;
    }
    const parsed = parseRawCvText(rawText, 'Pasted CV', currentPhotoUrl || '/profile.jpg');
    setParsedResult(parsed);
  };

  const handleLoadSampleAndConvert = () => {
    setError(null);
    setMode('paste');
    setRawText(SAMPLE_RAW_OLD_CV);
    const parsed = parseRawCvText(
      SAMPLE_RAW_OLD_CV,
      'Old_CV_Sample.txt',
      currentPhotoUrl || '/profile.jpg'
    );
    setParsedResult(parsed);
  };

  const handleReset = () => {
    setParsedResult(null);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Convert Old CV to Pro Template
              </h2>
              <p className="text-xs text-slate-400">
                Upload PDF, DOCX, or TXT — parsed 100% locally in your browser
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Target Template Selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold tracking-wider text-slate-400 uppercase">
              1. Choose Target Professional Template (25 Layouts)
            </label>
            <select
              value={targetTemplate}
              onChange={(e) => setTargetTemplate(e.target.value as TemplateId)}
              className="mb-2.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none"
            >
              {TEMPLATES_CATALOG.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name} ({tpl.category}) — {tpl.badge}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TEMPLATES_CATALOG.slice(0, 4).map((tpl) => {
                const active = targetTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTargetTemplate(tpl.id)}
                    className={`rounded-xl border p-2 text-left transition ${
                      active
                        ? 'border-blue-500 bg-blue-500/15 ring-1 ring-blue-500/40'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <p className="truncate text-[11px] font-bold text-white">{tpl.name}</p>
                    <p className="mt-0.5 text-[10px] text-cyan-400">{tpl.category}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {!parsedResult ? (
            <>
              {/* Mode Switch */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-slate-950 p-1 ring-1 ring-slate-800">
                  <button
                    type="button"
                    onClick={() => setMode('upload')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === 'upload'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload File (PDF / DOCX)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('paste')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === 'paste'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" /> Paste CV Text
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLoadSampleAndConvert}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Try Demo Old CV
                </button>
              </div>

              {mode === 'upload' ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
                    isDragging
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-slate-700 bg-slate-950/60 hover:border-blue-500/70 hover:bg-slate-950'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,.md,.json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {isParsing ? (
                    <>
                      <Loader2 className="h-10 w-10 animate-spin text-cyan-400" />
                      <p className="mt-3 text-sm font-semibold text-white">
                        Extracting sections & structuring your CV...
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30">
                        <FileText className="h-7 w-7" />
                      </div>
                      <p className="mt-4 text-sm font-semibold text-white">
                        Drop your old CV here, or <span className="text-cyan-400">browse files</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Supports <strong>.PDF</strong>, <strong>.DOCX</strong> (Word),{' '}
                        <strong>.TXT</strong>, and <strong>.JSON</strong> backups
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    rows={9}
                    placeholder="Paste your old resume or CV text here (Name, Email, Experience, Education, Skills)..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-xs leading-relaxed text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleParsePasted}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:brightness-110"
                  >
                    <Wand2 className="h-4 w-4" /> Parse & Convert CV
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Conversion Result Summary */
            <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Successfully Parsed: {parsedResult.fileName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Extraction confidence: {parsedResult.confidence}% · Ready to render in{' '}
                      <span className="font-semibold text-cyan-300">
                        {getTemplateById(targetTemplate).name}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-medium text-slate-400 underline hover:text-white"
                >
                  Upload another file
                </button>
              </div>

              {/* Extracted Preview Cards */}
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-950/70 p-3.5 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-slate-500">Candidate</span>
                  <p className="truncate font-semibold text-white">
                    {parsedResult.data.personal.fullName}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Experience Roles</span>
                  <p className="font-semibold text-white">
                    {parsedResult.data.experience.length} detected
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Education & Skills</span>
                  <p className="font-semibold text-white">
                    {parsedResult.data.education.length} edu ·{' '}
                    {parsedResult.data.skills.reduce((a, b) => a + b.items.length, 0)} skills
                  </p>
                </div>
              </div>

              {/* Detected Badges */}
              <div className="flex flex-wrap gap-1.5">
                {parsedResult.detectedSections.map((sec) => (
                  <span
                    key={sec}
                    className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 ring-1 ring-emerald-500/30"
                  >
                    ✓ {sec}
                  </span>
                ))}
              </div>

              {parsedResult.warnings.length > 0 && (
                <div className="space-y-1 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  {parsedResult.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  onApplyParsedCv(parsedResult, targetTemplate);
                  onClose();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110"
              >
                Convert & Open in Professional Template <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
