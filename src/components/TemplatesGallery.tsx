import React, { useMemo, useState } from 'react';
import { Search, Heart, CheckCircle2, Wand2, Sparkles, SlidersHorizontal } from 'lucide-react';
import { TEMPLATES_CATALOG, TEMPLATE_CATEGORIES } from '../data/templatesCatalog';
import { ResumeData, ResumeStyleSettings, TemplateCategory, TemplateId } from '../types/resume';
import { ResumePreview } from './templates/ResumePreview';

interface TemplatesGalleryProps {
  data: ResumeData;
  settings: ResumeStyleSettings;
  isDark: boolean;
  onSelectTemplate: (templateId: TemplateId, defaultAccent: string) => void;
  onConvertIntoTemplate: (templateId: TemplateId, defaultAccent: string) => void;
}

type LayoutFilter = 'all' | 'with-photo' | 'no-photo' | 'single-column' | 'two-column';

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  data,
  settings,
  isDark,
  onSelectTemplate,
  onConvertIntoTemplate,
}) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<TemplateCategory | 'Favorites'>('All');
  const [layoutFilter, setLayoutFilter] = useState<LayoutFilter>('all');
  const [atsOnly, setAtsOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('rb_favorite_templates');
      return saved ? (JSON.parse(saved) as string[]) : ['modern-professional', 'tech-professional'];
    } catch {
      return ['modern-professional'];
    }
  });

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('rb_favorite_templates', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredTemplates = useMemo(() => {
    return TEMPLATES_CATALOG.filter((tpl) => {
      if (atsOnly && !tpl.atsFriendly) return false;

      if (activeCategory === 'Favorites') {
        if (!favorites.includes(tpl.id)) return false;
      } else if (activeCategory !== 'All') {
        if (!tpl.tags.includes(activeCategory) && tpl.category !== activeCategory) return false;
      }

      if (layoutFilter === 'with-photo' && !tpl.hasPhoto) return false;
      if (layoutFilter === 'no-photo' && tpl.hasPhoto) return false;
      if (
        layoutFilter === 'single-column' &&
        (tpl.layout === 'left-sidebar' || tpl.layout === 'right-sidebar')
      ) {
        return false;
      }
      if (
        layoutFilter === 'two-column' &&
        tpl.layout !== 'left-sidebar' &&
        tpl.layout !== 'right-sidebar'
      ) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          tpl.name.toLowerCase().includes(q) ||
          tpl.category.toLowerCase().includes(q) ||
          tpl.description.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [activeCategory, atsOnly, favorites, layoutFilter, search]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb & Badges */}
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
          All Templates ({TEMPLATES_CATALOG.length})
        </span>
        <span className="text-slate-400">·</span>
        <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" /> 100% ATS-Friendly
        </span>
        <span className="text-slate-400">·</span>
        <span className={isDark ? 'text-cyan-400' : 'text-blue-600'}>
          Instant Old CV Conversion
        </span>
      </div>

      {/* Header + Search */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1
            className={`font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Choose your template
          </h1>
          <p className={`mt-1.5 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Find your ideal resume or CV. Click any template to customize immediately — or convert
            your old CV into any layout.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${TEMPLATES_CATALOG.length} templates...`}
            className={`w-full rounded-xl border py-2.5 pr-4 pl-10 text-xs font-medium transition focus:border-blue-500 focus:outline-none ${
              isDark
                ? 'border-slate-800 bg-slate-900 text-slate-100 placeholder-slate-500'
                : 'border-slate-200 bg-white text-slate-900 placeholder-slate-400 shadow-2xs'
            }`}
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 ${
          isDark
            ? 'border-slate-800 bg-slate-900/70'
            : 'border-slate-200 bg-white shadow-2xs'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Layout Filter Dropdown */}
          <div className="relative flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
            <select
              value={layoutFilter}
              onChange={(e) => setLayoutFilter(e.target.value as LayoutFilter)}
              className={`rounded-xl border py-1.5 pr-3 pl-8 text-xs font-semibold focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-slate-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <option value="all">All Layouts</option>
              <option value="with-photo">With Photo</option>
              <option value="no-photo">No Photo (Classic)</option>
              <option value="single-column">Single Column</option>
              <option value="two-column">Two Column</option>
            </select>
          </div>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-800" />

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDark
                      ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {cat === 'All' ? `All (${TEMPLATES_CATALOG.length})` : cat}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveCategory('Favorites')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === 'Favorites'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : isDark
                  ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Heart className="h-3 w-3" /> Saved ({favorites.length})
            </button>
          </div>
        </div>

        {/* ATS-Friendly Toggle */}
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
          <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>ATS-Friendly</span>
          <button
            type="button"
            role="switch"
            aria-checked={atsOnly}
            onClick={() => setAtsOnly((v) => !v)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
              atsOnly ? 'bg-blue-600' : isDark ? 'bg-slate-700' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                atsOnly ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
        </label>
      </div>

      {/* 4-Column Template Grid */}
      {filteredTemplates.length === 0 ? (
        <div
          className={`mt-10 rounded-2xl border p-12 text-center ${
            isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-white'
          }`}
        >
          <p className="text-sm font-semibold">No templates match your current filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveCategory('All');
              setLayoutFilter('all');
              setAtsOnly(false);
            }}
            className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTemplates.map((tpl) => {
            const isSelected = settings.template === tpl.id;
            const isFav = favorites.includes(tpl.id);

            return (
              <div
                key={tpl.id}
                onClick={() => onSelectTemplate(tpl.id, tpl.defaultAccent)}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition duration-200 hover:-translate-y-1 ${
                  isSelected
                    ? 'border-blue-600 ring-2 ring-blue-500/30'
                    : isDark
                    ? 'border-slate-800 bg-slate-900/80 hover:border-blue-500/60 hover:shadow-xl hover:shadow-blue-950/30'
                    : 'border-slate-200 bg-white shadow-xs hover:border-blue-400 hover:shadow-xl hover:shadow-slate-200/70'
                }`}
              >
                {/* Preview Thumbnail */}
                <div
                  className={`relative h-[305px] overflow-hidden border-b p-3 ${
                    isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-100 bg-slate-100/75'
                  }`}
                >
                  <div className="mx-auto h-full w-[240px] overflow-hidden rounded-md bg-white shadow-md ring-1 ring-slate-900/5">
                    <div className="pointer-events-none origin-top-left scale-[0.302]">
                      <ResumePreview
                        data={data}
                        settings={{ ...settings, template: tpl.id }}
                        scale={1}
                        useTemplateDefaults
                        id={`gallery-card-${tpl.id}`}
                      />
                    </div>
                  </div>

                  {/* Favorite Heart */}
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(e, tpl.id)}
                    aria-label="Save template"
                    className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition ${
                      isFav
                        ? 'border-rose-200 bg-rose-50 text-rose-500'
                        : 'border-slate-200 bg-white/95 text-slate-400 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>

                  {/* Hover Action Overlay */}
                  <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTemplate(tpl.id, tpl.defaultAccent);
                      }}
                      className="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white shadow-lg hover:bg-blue-700"
                    >
                      Use Template
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onConvertIntoTemplate(tpl.id, tpl.defaultAccent);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900/95 px-2.5 py-2 text-[11px] font-bold text-white shadow-lg hover:bg-slate-800"
                      title="Upload old CV and convert into this template"
                    >
                      <Wand2 className="h-3 w-3 text-cyan-400" />
                      <span>Convert CV</span>
                    </button>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-display text-sm font-bold ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {tpl.name}
                      </h3>
                      <span
                        className={`shrink-0 text-[11px] font-medium ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {tpl.category}
                      </span>
                    </div>
                    <p
                      className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {tpl.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between pt-1">
                    {tpl.badge === 'Free' ? (
                      <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-slate-800">
                        Free
                      </span>
                    ) : tpl.badge === 'Popular' ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                        <Sparkles className="h-2.5 w-2.5" /> Popular
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        ★ ATS Pro
                      </span>
                    )}

                    <span className="text-[10.5px] font-medium text-emerald-600 dark:text-emerald-400">
                      {tpl.hasPhoto ? 'Photo Ready' : 'Parser Safe'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
