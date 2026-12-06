import React, { useRef, useState } from 'react';
import {
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  Palette,
  Target,
  Plus,
  Trash2,
  Sparkles,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { ResumeData, ResumeStyleSettings, FontPair, ResumeDensity } from '../types/resume';
import { ACCENT_COLORS } from '../data/defaultResume';
import { TEMPLATES_CATALOG } from '../data/templatesCatalog';
import { enhanceBulletPoint } from '../utils/atsScorer';
import { AtsPanel } from './AtsPanel';

interface ResumeEditorProps {
  data: ResumeData;
  settings: ResumeStyleSettings;
  onChangeData: (updater: (prev: ResumeData) => ResumeData) => void;
  onChangeSettings: (updater: (prev: ResumeStyleSettings) => ResumeStyleSettings) => void;
}

type EditorTab =
  | 'design'
  | 'personal'
  | 'experience'
  | 'education'
  | 'skills'
  | 'extras'
  | 'ats';

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  data,
  settings,
  onChangeData,
  onChangeSettings,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('personal');
  const photoInputRef = useRef<HTMLInputElement>(null);

  const tabs: Array<{ id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'design', label: 'Templates', icon: Palette },
    { id: 'personal', label: 'Profile', icon: User },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'skills', label: 'Skills', icon: Wrench },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'extras', label: 'Projects+', icon: FolderGit2 },
    { id: 'ats', label: 'ATS Score', icon: Target },
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeData((prev) => ({
          ...prev,
          personal: { ...prev.personal, photoUrl: reader.result as string, showPhoto: true },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const inputCls =
    'w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 transition focus:border-blue-500 focus:outline-none';
  const labelCls = 'mb-1 block text-[11px] font-semibold text-slate-400';

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90">
      {/* Tab Bar */}
      <div className="flex gap-1 overflow-x-auto border-b border-slate-800 bg-slate-950/60 p-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
        {activeTab === 'design' && (
          <div className="space-y-5">
            <div>
              <h3 className="mb-2.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
                Recruiter-Tested Templates ({TEMPLATES_CATALOG.length})
              </h3>
              <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {TEMPLATES_CATALOG.map((tpl) => {
                  const selected = settings.template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        onChangeSettings((prev) => ({
                          ...prev,
                          template: tpl.id,
                          accentColor: tpl.defaultAccent,
                        }))
                      }
                      className={`rounded-xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-blue-500 bg-blue-500/15 ring-1 ring-blue-500/40'
                          : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-white">{tpl.name}</span>
                        <span className="shrink-0 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[9.5px] font-semibold text-cyan-300">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[10.5px] text-slate-400">{tpl.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
                Accent Palette
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {ACCENT_COLORS.map((color) => {
                  const selected = settings.accentColor === color.value;
                  return (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() =>
                        onChangeSettings((prev) => ({ ...prev, accentColor: color.value }))
                      }
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-white bg-slate-800 text-white'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: color.value }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Typography Style</label>
                <select
                  value={settings.fontPair}
                  onChange={(e) =>
                    onChangeSettings((prev) => ({
                      ...prev,
                      fontPair: e.target.value as FontPair,
                    }))
                  }
                  className={inputCls}
                >
                  <option value="sans">Inter Clean (Modern ATS)</option>
                  <option value="editorial">Plus Jakarta (Tech Editorial)</option>
                  <option value="serif">Merriweather (Executive Serif)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Page Density</label>
                <select
                  value={settings.density}
                  onChange={(e) =>
                    onChangeSettings((prev) => ({
                      ...prev,
                      density: e.target.value as ResumeDensity,
                    }))
                  }
                  className={inputCls}
                >
                  <option value="compact">Compact (Fits More)</option>
                  <option value="balanced">Balanced (Recommended)</option>
                  <option value="spacious">Spacious (Executive)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'personal' && (
          <div className="space-y-4">
            {/* Photo Card */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center gap-3.5">
                <img
                  src={data.personal.photoUrl || '/profile.jpg'}
                  alt="Profile"
                  className="h-14 w-14 rounded-xl border border-slate-700 object-cover object-top"
                />
                <div>
                  <p className="text-xs font-bold text-white">Profile Headshot</p>
                  <p className="text-[11px] text-slate-400">
                    Used in Warm Photo, Modern Split & Executive templates
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <Upload className="h-3 w-3" /> Change
                </button>
                {data.personal.photoUrl !== '/profile.jpg' && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, photoUrl: '/profile.jpg' },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-slate-700"
                    title="Reset to folder profile.jpg"
                  >
                    <RotateCcw className="h-3 w-3" /> Default
                  </button>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={data.personal.showPhoto}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, showPhoto: e.target.checked },
                      }))
                    }
                    className="accent-blue-500"
                  />
                  Show Photo
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Full Name</label>
                <input
                  value={data.personal.fullName}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, fullName: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Target Job Title</label>
                <input
                  value={data.personal.jobTitle}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, jobTitle: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input
                  value={data.personal.email}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, email: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Phone Number</label>
                <input
                  value={data.personal.phone}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, phone: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Location</label>
                <input
                  value={data.personal.location}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, location: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>LinkedIn URL</label>
                <input
                  value={data.personal.linkedin}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, linkedin: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>GitHub URL</label>
                <input
                  value={data.personal.github}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, github: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Portfolio Website</label>
                <input
                  value={data.personal.website}
                  onChange={(e) =>
                    onChangeData((p) => ({
                      ...p,
                      personal: { ...p.personal, website: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Professional Summary</label>
              <textarea
                rows={4}
                value={data.summary}
                onChange={(e) => onChangeData((p) => ({ ...p, summary: e.target.value }))}
                className={inputCls}
                placeholder="Write a 2–4 sentence impact-focused summary..."
              />
            </div>
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                Work Experience ({data.experience.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeData((p) => ({
                    ...p,
                    experience: [
                      {
                        id: `exp-${Date.now()}`,
                        role: 'Software Engineer',
                        company: 'Company Name',
                        location: 'Remote',
                        startDate: 'Jan 2024',
                        endDate: 'Present',
                        current: true,
                        bullets: [
                          'Engineered scalable product modules that increased throughput by 30%.',
                        ],
                      },
                      ...p.experience,
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" /> Add Role
              </button>
            </div>

            {data.experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400">Role #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((p) => ({
                        ...p,
                        experience: p.experience.filter((item) => item.id !== exp.id),
                      }))
                    }
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Job Title</label>
                    <input
                      value={exp.role}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          experience: p.experience.map((x) =>
                            x.id === exp.id ? { ...x, role: e.target.value } : x
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Company</label>
                    <input
                      value={exp.company}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          experience: p.experience.map((x) =>
                            x.id === exp.id ? { ...x, company: e.target.value } : x
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Start Date</label>
                    <input
                      value={exp.startDate}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          experience: p.experience.map((x) =>
                            x.id === exp.id ? { ...x, startDate: e.target.value } : x
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>End Date</label>
                    <input
                      value={exp.endDate}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          experience: p.experience.map((x) =>
                            x.id === exp.id ? { ...x, endDate: e.target.value } : x
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className={labelCls}>Impact Bullets</label>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((p) => ({
                          ...p,
                          experience: p.experience.map((x) =>
                            x.id === exp.id
                              ? { ...x, bullets: [...x.bullets, ''] }
                              : x
                          ),
                        }))
                      }
                      className="text-[11px] font-semibold text-blue-400 hover:text-blue-300"
                    >
                      + Add Bullet
                    </button>
                  </div>

                  {exp.bullets.map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-1.5">
                      <textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) =>
                          onChangeData((p) => ({
                            ...p,
                            experience: p.experience.map((x) =>
                              x.id === exp.id
                                ? {
                                    ...x,
                                    bullets: x.bullets.map((b, i) =>
                                      i === bIdx ? e.target.value : b
                                    ),
                                  }
                                : x
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          title="Enhance bullet with AI action verbs & impact"
                          onClick={() =>
                            onChangeData((p) => ({
                              ...p,
                              experience: p.experience.map((x) =>
                                x.id === exp.id
                                  ? {
                                      ...x,
                                      bullets: x.bullets.map((b, i) =>
                                        i === bIdx ? enhanceBulletPoint(b) : b
                                      ),
                                    }
                                  : x
                              ),
                            }))
                          }
                          className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-300 hover:bg-cyan-500/25"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeData((p) => ({
                              ...p,
                              experience: p.experience.map((x) =>
                                x.id === exp.id
                                  ? {
                                      ...x,
                                      bullets: x.bullets.filter((_, i) => i !== bIdx),
                                    }
                                  : x
                              ),
                            }))
                          }
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                Skill Categories
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeData((p) => ({
                    ...p,
                    skills: [
                      ...p.skills,
                      { id: `sk-${Date.now()}`, category: 'New Category', items: ['Skill 1'] },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" /> Add Group
              </button>
            </div>

            {data.skills.map((group) => (
              <div
                key={group.id}
                className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={group.category}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        skills: p.skills.map((g) =>
                          g.id === group.id ? { ...g, category: e.target.value } : g
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="Category (e.g. Frontend)"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((p) => ({
                        ...p,
                        skills: p.skills.filter((g) => g.id !== group.id),
                      }))
                    }
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div>
                  <label className={labelCls}>Skills (comma-separated)</label>
                  <input
                    value={group.items.join(', ')}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        skills: p.skills.map((g) =>
                          g.id === group.id
                            ? {
                                ...g,
                                items: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : g
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="React, TypeScript, Node.js..."
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'education' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                Education
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeData((p) => ({
                    ...p,
                    education: [
                      ...p.education,
                      {
                        id: `edu-${Date.now()}`,
                        degree: 'B.S. in Computer Science',
                        school: 'University Name',
                        location: '',
                        startDate: '2020',
                        endDate: '2024',
                        gpa: '',
                        highlights: '',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" /> Add Education
              </button>
            </div>

            {data.education.map((edu) => (
              <div
                key={edu.id}
                className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((p) => ({
                        ...p,
                        education: p.education.filter((e) => e.id !== edu.id),
                      }))
                    }
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Degree</label>
                    <input
                      value={edu.degree}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          education: p.education.map((x) =>
                            x.id === edu.id ? { ...x, degree: e.target.value } : x
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>University / Institute</label>
                    <input
                      value={edu.school}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          education: p.education.map((x) =>
                            x.id === edu.id ? { ...x, school: e.target.value } : x
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Start – End</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={edu.startDate}
                        onChange={(e) =>
                          onChangeData((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, startDate: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder="2018"
                        className={inputCls}
                      />
                      <input
                        value={edu.endDate}
                        onChange={(e) =>
                          onChangeData((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, endDate: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder="2022"
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>GPA / Grade</label>
                    <input
                      value={edu.gpa}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          education: p.education.map((x) =>
                            x.id === edu.id ? { ...x, gpa: e.target.value } : x
                          ),
                        }))
                      }
                      placeholder="3.8 / 4.0"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Honors / Highlights</label>
                  <input
                    value={edu.highlights}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        education: p.education.map((x) =>
                          x.id === edu.id ? { ...x, highlights: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'extras' && (
          <div className="space-y-5">
            {/* Projects */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  Projects
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onChangeData((p) => ({
                      ...p,
                      projects: [
                        ...p.projects,
                        {
                          id: `proj-${Date.now()}`,
                          name: 'New Project',
                          role: 'Developer',
                          link: '',
                          description: 'Built an end-to-end solution with measurable results.',
                          techStack: [],
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  <Plus className="h-3 w-3" /> Add Project
                </button>
              </div>
              {data.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      value={proj.name}
                      onChange={(e) =>
                        onChangeData((p) => ({
                          ...p,
                          projects: p.projects.map((x) =>
                            x.id === proj.id ? { ...x, name: e.target.value } : x
                          ),
                        }))
                      }
                      placeholder="Project Name"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((p) => ({
                          ...p,
                          projects: p.projects.filter((x) => x.id !== proj.id),
                        }))
                      }
                      className="p-1.5 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    value={proj.link}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        projects: p.projects.map((x) =>
                          x.id === proj.id ? { ...x, link: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="Project link (e.g. github.com/rizwan-ullah/project)"
                  />
                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        projects: p.projects.map((x) =>
                          x.id === proj.id ? { ...x, description: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="Brief impact description..."
                  />
                </div>
              ))}
            </div>

            {/* Certifications */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
                  <Award className="h-3.5 w-3.5 text-cyan-400" /> Certifications
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onChangeData((p) => ({
                      ...p,
                      certifications: [
                        ...p.certifications,
                        { id: `cert-${Date.now()}`, name: 'Certification Name', issuer: '', date: '2025' },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {data.certifications.map((cert) => (
                <div key={cert.id} className="flex items-center gap-2">
                  <input
                    value={cert.name}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        certifications: p.certifications.map((x) =>
                          x.id === cert.id ? { ...x, name: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="Certificate title"
                  />
                  <input
                    value={cert.date}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        certifications: p.certifications.map((x) =>
                          x.id === cert.id ? { ...x, date: e.target.value } : x
                        ),
                      }))
                    }
                    className={`${inputCls} w-24`}
                    placeholder="Year"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((p) => ({
                        ...p,
                        certifications: p.certifications.filter((x) => x.id !== cert.id),
                      }))
                    }
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Languages */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  Languages
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onChangeData((p) => ({
                      ...p,
                      languages: [
                        ...p.languages,
                        { id: `lang-${Date.now()}`, name: 'English', level: 'Fluent' },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {data.languages.map((lang) => (
                <div key={lang.id} className="flex items-center gap-2">
                  <input
                    value={lang.name}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        languages: p.languages.map((x) =>
                          x.id === lang.id ? { ...x, name: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="Language"
                  />
                  <input
                    value={lang.level}
                    onChange={(e) =>
                      onChangeData((p) => ({
                        ...p,
                        languages: p.languages.map((x) =>
                          x.id === lang.id ? { ...x, level: e.target.value } : x
                        ),
                      }))
                    }
                    className={inputCls}
                    placeholder="Level"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((p) => ({
                        ...p,
                        languages: p.languages.filter((x) => x.id !== lang.id),
                      }))
                    }
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ats' && <AtsPanel data={data} />}
      </div>
    </div>
  );
};
