import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Target, Sparkles } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { evaluateAtsScore } from '../utils/atsScorer';

interface AtsPanelProps {
  data: ResumeData;
}

export const AtsPanel: React.FC<AtsPanelProps> = ({ data }) => {
  const [jobDesc, setJobDesc] = useState('');

  const report = useMemo(() => evaluateAtsScore(data, jobDesc), [data, jobDesc]);

  const scoreColor =
    report.score >= 85
      ? 'text-emerald-400'
      : report.score >= 70
      ? 'text-cyan-400'
      : report.score >= 50
      ? 'text-amber-400'
      : 'text-rose-400';

  const barColor =
    report.score >= 85
      ? 'from-emerald-500 to-cyan-400'
      : report.score >= 70
      ? 'from-blue-500 to-cyan-400'
      : report.score >= 50
      ? 'from-amber-500 to-orange-400'
      : 'from-rose-500 to-pink-500';

  return (
    <div className="space-y-4">
      {/* Score Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Live ATS Readiness
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className={`font-display text-3xl font-extrabold ${scoreColor}`}>
                {report.score}
              </span>
              <span className="text-xs text-slate-500">/ 100</span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                {report.grade}
              </span>
            </div>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
            <Target className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${barColor}`}
            style={{ width: `${report.score}%` }}
          />
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-2">
        {report.checks.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {item.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                )}
                <span className="font-semibold text-slate-200">{item.label}</span>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-slate-400">
                {item.points}/{item.maxPoints}
              </span>
            </div>
            <p className="mt-1 pl-6 text-[11px] text-slate-400">{item.tip}</p>
          </div>
        ))}
      </div>

      {/* Job Description Keyword Matcher */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h4 className="text-xs font-bold tracking-wider text-slate-200 uppercase">
            Job Description Keyword Match
          </h4>
        </div>
        <textarea
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          rows={3}
          placeholder="Paste a target job description to check missing ATS keywords..."
          className="w-full rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
        />
        {(report.keywordMatches.length > 0 || report.missingKeywords.length > 0) && (
          <div className="mt-3 space-y-2 text-[11px]">
            {report.keywordMatches.length > 0 && (
              <div>
                <span className="font-semibold text-emerald-400">Matched: </span>
                <span className="text-slate-300">{report.keywordMatches.join(', ')}</span>
              </div>
            )}
            {report.missingKeywords.length > 0 && (
              <div>
                <span className="font-semibold text-amber-400">Consider adding: </span>
                <span className="text-slate-400">{report.missingKeywords.join(', ')}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
