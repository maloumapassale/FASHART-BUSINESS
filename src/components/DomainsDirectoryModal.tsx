import { useMemo, useState } from 'react';
import { Globe, Palette, Search, Sparkles, X } from 'lucide-react';
import { FashionCategory } from '../types/fashion';
import {
  ART_DOMAIN_FAMILIES,
  BUSINESS_DOMAIN_FAMILIES,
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
  const [tab, setTab] = useState<'art' | 'business'>('art');
  const [query, setQuery] = useState('');

  const families = tab === 'art' ? ART_DOMAIN_FAMILIES : BUSINESS_DOMAIN_FAMILIES;
  const isLight = theme === 'light';
  const t = UI_COPY[lang];

  const filteredFamilies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return families;
    return families
      .map((fam) => {
        const famMatch =
          fam.titleFr.toLowerCase().includes(q) || fam.titleEn.toLowerCase().includes(q);
        const matchingSpecs = famMatch
          ? fam.specialties
          : fam.specialties.filter((s) => s.toLowerCase().includes(q));
        return { ...fam, specialties: matchingSpecs };
      })
      .filter((fam) => fam.specialties.length > 0);
  }, [families, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020716]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-5xl max-h-[88dvh] rounded-3xl border overflow-hidden flex flex-col shadow-2xl ${
          isLight
            ? 'bg-white border-blue-200 text-slate-900'
            : 'bg-[#071436] border-blue-400/35 text-white'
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
                <span>FASHART BUSINESS · {lang === 'en' ? 'World Directory' : 'Répertoire Mondial'}</span>
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl leading-tight">
                {lang === 'en'
                  ? `${TOTAL_ART_SPECIALTIES} Arts & ${TOTAL_BUSINESS_SPECIALTIES} Global Business`
                  : `${TOTAL_ART_SPECIALTIES} Arts & ${TOTAL_BUSINESS_SPECIALTIES} Business dans le monde`}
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
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 opacity-60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? 'Search any discipline...' : 'Chercher une spécialité...'}
                className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs border focus:outline-none focus:border-rose-400 ${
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

        <div className="px-5 pt-3 pb-2 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab('art')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
              tab === 'art'
                ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent shadow-sm'
                : isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                  : 'bg-[#040D28] border-blue-400/25 text-sky-200'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>
              {t.artUniverseLabel} (14 · {TOTAL_ART_SPECIALTIES})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('business')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
              tab === 'business'
                ? 'bg-gradient-to-r from-blue-600 to-amber-500 text-white border-transparent shadow-sm'
                : isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                  : 'bg-[#040D28] border-blue-400/25 text-sky-200'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>
              {t.businessUniverseLabel} (14 · {TOTAL_BUSINESS_SPECIALTIES})
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-5">
          {filteredFamilies.map((fam) => (
            <div key={fam.id} className="space-y-2">
              <div className="flex items-center justify-between border-b border-blue-400/15 pb-1.5">
                <h3 className="text-sm font-bold text-blue-600 dark:text-amber-300">
                  {lang === 'en' ? fam.titleEn : fam.titleFr}
                </h3>
                <span className="text-[11px] opacity-65">
                  {fam.specialties.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fam.specialties.map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => {
                      onSelectSpecialty(fam.coreCategory, spec, fam.universe);
                      onClose();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-all hover:border-rose-400 ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-blue-50'
                        : 'bg-[#040D28] border-blue-400/20 text-sky-100 hover:bg-blue-900/50'
                    }`}
                  >
                    {spec}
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
