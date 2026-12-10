import { useMemo, useState } from 'react';
import { Film, Globe, Palette, Search, Sparkles, Star, X } from 'lucide-react';
import { FashionCategory } from '../types/fashion';
import {
  ART_DOMAIN_FAMILIES,
  BUSINESS_DOMAIN_FAMILIES,
  getSpecialtyShowcaseMeta,
  TOTAL_ART_SPECIALTIES,
  TOTAL_BUSINESS_SPECIALTIES,
} from '../data/domainsDirectory';
import { AppLang, AppTheme, UI_COPY } from '../i18n/translations';

interface DomainsDirectoryModalProps {
  isOpen: boolean;
  lang: AppLang;
  theme: AppTheme;
  onClose: () => void;
  onSelectSpecialty: (coreCategory: FashionCategory, specialty: string, universe: 'art' | 'business') => void;
}

export function DomainsDirectoryModal({
  isOpen,
  lang,
  theme,
  onClose,
  onSelectSpecialty,
}: DomainsDirectoryModalProps) {
  const [tab, setTab] = useState<'all' | 'art' | 'business'>('all');
  const [query, setQuery] = useState('');

  const families = useMemo(() => {
    if (tab === 'art') return ART_DOMAIN_FAMILIES;
    if (tab === 'business') return BUSINESS_DOMAIN_FAMILIES;
    return [...ART_DOMAIN_FAMILIES, ...BUSINESS_DOMAIN_FAMILIES];
  }, [tab]);

  const isLight = theme === 'light';
  const t = UI_COPY[lang];
  const totalCount = TOTAL_ART_SPECIALTIES + TOTAL_BUSINESS_SPECIALTIES;

  const filteredFamilies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return families
      .map((fam) => {
        const mappedSpecs = fam.specialties.map((spec, idx) => ({
          spec,
          idx,
          meta: getSpecialtyShowcaseMeta(spec, fam, idx),
        }));
        if (!q) return { ...fam, items: mappedSpecs };

        const famMatch =
          fam.titleFr.toLowerCase().includes(q) || fam.titleEn.toLowerCase().includes(q);
        const matchingSpecs = famMatch
          ? mappedSpecs
          : mappedSpecs.filter(
              (item) =>
                item.spec.toLowerCase().includes(q) ||
                item.meta.starExample.toLowerCase().includes(q) ||
                item.meta.starCity.toLowerCase().includes(q),
            );
        return { ...fam, items: matchingSpecs };
      })
      .filter((fam) => fam.items.length > 0);
  }, [families, query]);

  const displayedTotal = useMemo(
    () => filteredFamilies.reduce((sum, f) => sum + f.items.length, 0),
    [filteredFamilies],
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020716]/88 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-6xl max-h-[90dvh] rounded-3xl border overflow-hidden flex flex-col shadow-2xl ${
          isLight
            ? 'bg-white border-blue-200 text-slate-900'
            : 'bg-[#071436] border-amber-300/35 text-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`px-5 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 ${
            isLight ? 'border-blue-100 bg-blue-50/70' : 'border-blue-400/20 bg-[#050E2A]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-rose-500 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  PASSALE · {lang === 'en' ? `World Atlas (${totalCount} Fields & Global Stars)` : `Atlas Mondial (${totalCount} Domaines & Stars)`}
                </span>
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl leading-tight">
                {lang === 'en'
                  ? `${TOTAL_ART_SPECIALTIES} Arts & ${TOTAL_BUSINESS_SPECIALTIES} Global Business`
                  : `${TOTAL_ART_SPECIALTIES} Arts & ${TOTAL_BUSINESS_SPECIALTIES} Business Mondiaux`}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-2 rounded-xl hover:bg-blue-500/15"
              aria-label={t.cancel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 opacity-60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Search field, star (Gims, Céline, Dadju...)'
                    : 'Chercher domaine ou star (Gims, Céline...)'
                }
                className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs border focus:outline-none focus:border-amber-400 ${
                  isLight
                    ? 'bg-white border-blue-200 text-slate-900 placeholder:text-slate-400'
                    : 'bg-[#040D28] border-blue-400/30 text-white placeholder:text-sky-200/40'
                }`}
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="hidden sm:flex p-2 rounded-xl hover:bg-blue-500/15"
              aria-label={t.cancel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 pt-3 pb-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="grid grid-cols-3 gap-2 flex-1 max-w-2xl">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                tab === 'all'
                  ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 border-transparent shadow-sm'
                  : isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                    : 'bg-[#040D28] border-blue-400/25 text-sky-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {t.allDomains} ({totalCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('art')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                tab === 'art'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent shadow-sm'
                  : isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                    : 'bg-[#040D28] border-blue-400/25 text-sky-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>
                {t.artDomains} ({TOTAL_ART_SPECIALTIES})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('business')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                tab === 'business'
                  ? 'bg-gradient-to-r from-blue-600 to-amber-500 text-white border-transparent shadow-sm'
                  : isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                    : 'bg-[#040D28] border-blue-400/25 text-sky-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>
                {t.businessDomains} ({TOTAL_BUSINESS_SPECIALTIES})
              </span>
            </button>
          </div>
          <span className="text-xs font-mono-tabular opacity-75">
            {displayedTotal} / {totalCount} {lang === 'en' ? 'shown' : 'affichés'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-6">
          {filteredFamilies.map((fam) => (
            <div key={fam.id} className="space-y-3">
              <div className="flex items-center justify-between border-b border-blue-400/15 pb-1.5">
                <h3 className="text-sm sm:text-base font-bold text-blue-600 dark:text-amber-300 flex items-center gap-2">
                  <span>{lang === 'en' ? fam.titleEn : fam.titleFr}</span>
                </h3>
                <span className="text-[11px] opacity-65 font-mono-tabular">
                  {fam.items.length}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {fam.items.map(({ spec, meta }) => (
                  <button
                    key={`${fam.id}_${spec}`}
                    type="button"
                    onClick={() => {
                      onSelectSpecialty(fam.coreCategory, spec, fam.universe);
                      onClose();
                    }}
                    className={`group text-left rounded-2xl overflow-hidden border transition-all hover:border-amber-400 hover:-translate-y-0.5 flex flex-col shadow-md ${
                      isLight
                        ? 'bg-white border-blue-200 text-slate-900'
                        : 'bg-[#040D28] border-blue-400/25 text-white'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
                      <img
                        src={meta.imageUrl}
                        alt={`${spec} — ${meta.starExample}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 to-transparent" />
                      {meta.videoUrl && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/75 border border-amber-300/40 text-[9px] font-semibold text-amber-200 flex items-center gap-1">
                          <Film className="w-2.5 h-2.5" />
                          <span>Vidéo</span>
                        </span>
                      )}
                      <span className="absolute bottom-1.5 left-2 right-2 text-[10px] font-medium text-amber-200 truncate">
                        {meta.starCity}
                      </span>
                    </div>

                    <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                      <p className="text-xs font-bold leading-snug line-clamp-2 group-hover:text-amber-400 transition-colors">
                        {spec}
                      </p>
                      <p className="text-[10px] text-sky-600 dark:text-sky-300 flex items-center gap-1 truncate">
                        <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400 shrink-0" />
                        <span className="truncate">{meta.starExample}</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
