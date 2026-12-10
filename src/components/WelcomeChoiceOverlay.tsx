import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Globe,
  LogIn,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { FashionCategory } from '../types/fashion';
import {
  ART_DOMAIN_FAMILIES,
  BUSINESS_DOMAIN_FAMILIES,
  TOTAL_ART_SPECIALTIES,
  TOTAL_BUSINESS_SPECIALTIES,
} from '../data/domainsDirectory';
import { AppLang, AppTheme, UI_COPY } from '../i18n/translations';

interface WelcomeChoiceOverlayProps {
  isOpen: boolean;
  initialStep?: 'choice' | 'workspace-setup';
  isSignedIn: boolean;
  lang: AppLang;
  theme: AppTheme;
  onLangChange: (lang: AppLang) => void;
  onThemeChange: (theme: AppTheme) => void;
  onChooseVisitor: () => void;
  onChooseWorkspace: (config: {
    category: FashionCategory;
    specialty: string;
    studioName: string;
    connectGoogle: boolean;
  }) => Promise<void>;
}

export function WelcomeChoiceOverlay({
  isOpen,
  initialStep = 'choice',
  isSignedIn,
  lang,
  theme,
  onLangChange,
  onThemeChange,
  onChooseVisitor,
  onChooseWorkspace,
}: WelcomeChoiceOverlayProps) {
  const [step, setStep] = useState<'choice' | 'workspace-setup'>(initialStep);
  const [universeTab, setUniverseTab] = useState<'art' | 'business'>('art');
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>(ART_DOMAIN_FAMILIES[4].id);
  const [selectedCategory, setSelectedCategory] = useState<FashionCategory>('Mode & Stylisme');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('Stylisme');
  const [domainSearch, setDomainSearch] = useState('');
  const [studioName, setStudioName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isTraveling, setIsTraveling] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsTraveling(false);
    } else {
      setStep(initialStep);
    }
  }, [isOpen, initialStep]);

  const activeFamilies = universeTab === 'art' ? ART_DOMAIN_FAMILIES : BUSINESS_DOMAIN_FAMILIES;

  const visibleSpecialtyEntries = useMemo(() => {
    const q = domainSearch.trim().toLowerCase();
    if (q) {
      return activeFamilies.flatMap((fam) =>
        fam.specialties
          .filter(
            (spec) =>
              spec.toLowerCase().includes(q) ||
              fam.titleFr.toLowerCase().includes(q) ||
              fam.titleEn.toLowerCase().includes(q),
          )
          .map((spec) => ({ fam, spec })),
      );
    }
    const fam = activeFamilies.find((f) => f.id === selectedFamilyId) || activeFamilies[0];
    return fam.specialties.map((spec) => ({ fam, spec }));
  }, [activeFamilies, domainSearch, selectedFamilyId]);

  if (!isOpen) return null;

  const isLight = theme === 'light';
  const t = UI_COPY[lang];

  const triggerMagicStart = () => {
    if (isTraveling || submitting) return;
    setIsTraveling(true);
    window.setTimeout(() => {
      onChooseVisitor();
    }, 680);
  };

  const handleConfirmWorkspace = async (connectGoogle: boolean) => {
    if (isTraveling || submitting) return;
    setSubmitting(true);
    setIsTraveling(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 680));
      await onChooseWorkspace({
        category: selectedCategory,
        specialty: selectedSpecialty,
        studioName: studioName.trim(),
        connectGoogle,
      });
    } catch {
      setIsTraveling(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden flex flex-col justify-between transition-colors ${
        isLight
          ? 'bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#fff1f6] text-slate-900'
          : 'bg-gradient-to-br from-[#020617] via-[#07153a] to-[#1d0b2b] text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-choice-title"
    >
      {/* Magical Center-Zoom Travel Portal Overlay */}
      {isTraveling && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <div className="animate-magic-flash absolute top-1/2 left-1/2 w-[55vmax] h-[55vmax] rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.95)_0%,_rgba(251,191,36,0.75)_28%,_rgba(244,63,94,0.45)_55%,_rgba(37,99,235,0)_75%)] blur-xl" />
          <div className="animate-magic-ring absolute top-1/2 left-1/2 w-56 h-56 rounded-full border-4 border-amber-300/90 shadow-[0_0_50px_rgba(251,191,36,0.95),inset_0_0_30px_rgba(255,255,255,0.85)]" />
          <div className="animate-magic-ring-delay absolute top-1/2 left-1/2 w-40 h-40 rounded-full border-2 border-rose-400/90 shadow-[0_0_40px_rgba(244,63,94,0.9),0_0_25px_rgba(56,189,248,0.8)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center animate-ping">
            <Sparkles className="w-16 h-16 text-white drop-shadow-[0_0_24px_rgba(251,191,36,1)]" />
          </div>
        </div>
      )}

      <div
        className={`flex-1 min-h-0 flex flex-col justify-between overflow-y-auto ${
          isTraveling ? 'animate-magic-travel pointer-events-none' : ''
        }`}
      >
        {/* Top Bar: Language + Theme on Left, Passale Quick Entry on Right */}
        <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center rounded-xl border p-0.5 text-xs font-semibold ${
                isLight
                  ? 'bg-white/95 border-blue-200 text-slate-700 shadow-sm'
                  : 'bg-[#071436]/90 border-blue-400/30 text-sky-100'
              }`}
            >
              <button
                type="button"
                onClick={() => onLangChange('fr')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  lang === 'fr'
                    ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                    : 'hover:opacity-80'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                    : 'hover:opacity-80'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onThemeChange(isLight ? 'dark' : 'light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                isLight
                  ? 'bg-white/95 border-blue-200 text-slate-800 hover:bg-blue-50 shadow-sm'
                  : 'bg-[#071436]/90 border-blue-400/30 text-sky-100 hover:bg-blue-900/50'
              }`}
              aria-label={isLight ? t.darkMode : t.lightMode}
            >
              {isLight ? (
                <Moon className="w-3.5 h-3.5 text-blue-600" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span className="hidden sm:inline">{isLight ? t.darkMode : t.lightMode}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={triggerMagicStart}
            disabled={isTraveling}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              isLight
                ? 'bg-white/95 border-blue-300 text-blue-900 hover:border-rose-400 shadow-sm'
                : 'bg-[#071436]/90 border-blue-400/40 text-white hover:border-amber-300'
            }`}
          >
            <span className="tracking-wide">Passale</span>
            <span className="w-5 h-5 rounded-md bg-gradient-to-br from-blue-600 to-rose-500 text-white font-bold flex items-center justify-center text-[11px] shadow-sm">
              P
            </span>
          </button>
        </header>

        {/* Main Full-Screen Welcome Experience */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-6 pb-3 pt-1">
          {step === 'choice' ? (
            <div className="w-full h-full flex flex-col items-center justify-between text-center gap-3 sm:gap-4">
              {/* Brand Header */}
              <div className="flex items-center gap-3 shrink-0">
                <div
                  className={`p-1 rounded-xl border-2 shadow-md ${
                    isLight ? 'bg-white border-amber-400/80' : 'bg-white/95 border-amber-300/80'
                  }`}
                >
                  <img
                    src="/assets/fashart_business_logo.jpg"
                    alt="Logo FASHART BUSINESS"
                    className="w-10 h-10 sm:w-12 sm:h-12 object-contain rounded-lg"
                  />
                </div>
                <div className="text-left">
                  <h1
                    id="welcome-choice-title"
                    className="font-editorial text-2xl sm:text-4xl tracking-tight leading-none"
                  >
                    <span className="text-blue-600 dark:text-sky-300 font-semibold italic">F</span>
                    <span>ashart </span>
                    <span className="text-rose-500 font-semibold italic">B</span>
                    <span>usiness</span>
                  </h1>
                  <p
                    className={`text-xs sm:text-sm font-medium mt-0.5 ${
                      isLight ? 'text-blue-700' : 'text-amber-300'
                    }`}
                  >
                    {t.brandSubtitle}
                  </p>
                </div>
              </div>

              {/* Full-Screen Hero Showcase Featuring the Official FASHART BUSINESS Welcome Banner */}
              <div className="relative w-full flex-1 min-h-[220px] rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-amber-300/70 shadow-[0_20px_60px_rgba(2,6,23,0.55)] bg-[#14072b]">
                <img
                  src="/assets/aistudio/image_a24ca14a.png"
                  alt="Bienvenue sur FASHART BUSINESS"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* Two Simple Direct Choices Spanning Full Width */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
                <button
                  type="button"
                  onClick={triggerMagicStart}
                  disabled={isTraveling}
                  className="group relative p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-rose-400 text-[#05102E] shadow-[0_10px_30px_rgba(251,191,36,0.35)] hover:scale-[1.005] transition-transform flex items-center justify-between gap-3 text-left"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-lg sm:text-xl">
                      <span>{t.startButton}</span>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <p className="text-xs text-[#05102E]/85 font-medium mt-0.5">
                      {lang === 'en'
                        ? 'Open the video & photo feed immediately'
                        : 'Entrer directement dans le flux vidéos & photos'}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-[#05102E] text-amber-300 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('workspace-setup')}
                  className={`group p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 text-left shadow-lg ${
                    isLight
                      ? 'bg-white/95 hover:bg-blue-50 border-blue-300 hover:border-rose-400 text-slate-900'
                      : 'bg-[#081740]/92 hover:bg-[#0d2057] border-blue-400/50 hover:border-rose-400 text-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-lg sm:text-xl">
                      <Briefcase className="w-4 h-4 text-rose-400" />
                      <span>{t.creatorCardTitle}</span>
                    </div>
                    <p
                      className={`text-xs mt-0.5 ${
                        isLight ? 'text-slate-600' : 'text-sky-200/80'
                      }`}
                    >
                      {lang === 'en'
                        ? 'Choose your Art or Business studio'
                        : 'Choisir mon domaine Art ou Business'}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-rose-500 text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </button>
              </div>
            </div>
          ) : (
          /* Workspace Setup View (Opened when creator chooses to create an account/studio after entering) */
          <div className="flex-1 min-h-0 flex items-center justify-center py-2">
            <div
              className={`w-full max-w-4xl rounded-3xl border p-5 sm:p-7 shadow-2xl space-y-4 ${
                isLight
                  ? 'bg-white/95 border-blue-200 text-slate-900'
                  : 'bg-[#071436]/95 border-amber-300/35 text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep('choice')}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                    isLight
                      ? 'text-blue-700 hover:text-rose-600'
                      : 'text-sky-300 hover:text-rose-300'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.back}</span>
                </button>
                <div className="flex items-center gap-2">
                  <img
                    src="/assets/fashart_business_logo.jpg"
                    alt="FASHART BUSINESS"
                    className="w-7 h-7 rounded-lg bg-white p-0.5 object-contain border border-amber-300/60"
                  />
                  <span className="text-xs font-semibold text-amber-500 dark:text-amber-300">
                    FASHART BUSINESS
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl">{t.chooseDomainTitle}</h2>
                  <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-sky-200/80'}`}>
                    {lang === 'en'
                      ? `${TOTAL_ART_SPECIALTIES} Art specialties & ${TOTAL_BUSINESS_SPECIALTIES} Global Business sectors`
                      : `${TOTAL_ART_SPECIALTIES} spécialités artistiques & ${TOTAL_BUSINESS_SPECIALTIES} secteurs Business dans le monde`}
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 opacity-60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={domainSearch}
                    onChange={(e) => setDomainSearch(e.target.value)}
                    placeholder={lang === 'en' ? 'Search any field...' : 'Rechercher un domaine...'}
                    className={`w-full rounded-xl pl-8 pr-3 py-2 text-xs border focus:outline-none focus:border-rose-400 ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                        : 'bg-[#040D28] border-blue-400/30 text-white placeholder:text-sky-200/40'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUniverseTab('art');
                    setSelectedFamilyId(ART_DOMAIN_FAMILIES[0].id);
                    setSelectedCategory(ART_DOMAIN_FAMILIES[0].coreCategory);
                    setSelectedSpecialty(ART_DOMAIN_FAMILIES[0].specialties[0]);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                    universeTab === 'art'
                      ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent shadow-sm'
                      : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                        : 'bg-[#040D28] border-blue-400/25 text-sky-200 hover:border-blue-400/50'
                  }`}
                >
                  <Palette className="w-4 h-4" />
                  <span>
                    {t.artUniverseLabel} ({TOTAL_ART_SPECIALTIES})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUniverseTab('business');
                    setSelectedFamilyId(BUSINESS_DOMAIN_FAMILIES[0].id);
                    setSelectedCategory(BUSINESS_DOMAIN_FAMILIES[0].coreCategory);
                    setSelectedSpecialty(BUSINESS_DOMAIN_FAMILIES[0].specialties[0]);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                    universeTab === 'business'
                      ? 'bg-gradient-to-r from-blue-600 to-amber-500 text-white border-transparent shadow-sm'
                      : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50'
                        : 'bg-[#040D28] border-blue-400/25 text-sky-200 hover:border-blue-400/50'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>
                    {t.businessUniverseLabel} ({TOTAL_BUSINESS_SPECIALTIES})
                  </span>
                </button>
              </div>

              {!domainSearch.trim() && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {activeFamilies.map((fam) => {
                    const active = fam.id === selectedFamilyId;
                    return (
                      <button
                        key={fam.id}
                        type="button"
                        onClick={() => {
                          setSelectedFamilyId(fam.id);
                          setSelectedCategory(fam.coreCategory);
                          setSelectedSpecialty(fam.specialties[0]);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-amber-300 font-semibold'
                            : isLight
                              ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/25 text-sky-200 hover:text-white'
                        }`}
                      >
                        {lang === 'en' ? fam.titleEn : fam.titleFr} ({fam.specialties.length})
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
                {visibleSpecialtyEntries.map(({ fam, spec }) => {
                  const isSelected = selectedSpecialty === spec;
                  return (
                    <button
                      key={`${fam.id}_${spec}`}
                      type="button"
                      onClick={() => {
                        setSelectedFamilyId(fam.id);
                        setSelectedCategory(fam.coreCategory);
                        setSelectedSpecialty(spec);
                      }}
                      className={`p-2.5 rounded-xl text-left border transition-all flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600/25 to-rose-500/20 border-rose-400 font-semibold'
                          : isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400'
                            : 'bg-[#040D28] border-blue-400/20 text-sky-100 hover:border-blue-400/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs truncate">{spec}</p>
                        {domainSearch.trim() && (
                          <p className="text-[10px] opacity-65 truncate">
                            {lang === 'en' ? fam.titleEn : fam.titleFr}
                          </p>
                        )}
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className={isLight ? 'text-slate-700 font-medium' : 'text-sky-200'}>
                  {t.studioInputLabel}
                </span>
                <input
                  type="text"
                  maxLength={50}
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  placeholder={t.studioPlaceholder}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm border focus:outline-none focus:border-rose-400 ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                      : 'bg-[#040D28] border-blue-400/30 text-white placeholder:text-sky-200/40'
                  }`}
                />
              </label>

              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <span className="text-xs text-amber-500 dark:text-amber-300 font-medium truncate">
                  {lang === 'en' ? 'Selected:' : 'Sélection :'} {selectedSpecialty}
                </span>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  {!isSignedIn && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleConfirmWorkspace(true)}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 disabled:opacity-50 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-opacity"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{t.enterGoogle}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirmWorkspace(false)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
                      isSignedIn
                        ? 'bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 text-white'
                        : isLight
                          ? 'bg-slate-100 hover:bg-blue-100 border border-blue-300 text-slate-800'
                          : 'bg-[#0B1C4A] hover:bg-blue-900 border border-blue-400/35 text-sky-100'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>{t.openSpace}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>

        <footer className="relative z-10 pb-3 text-center text-[11px] opacity-60 shrink-0">
          FASHART BUSINESS · Passale
        </footer>
      </div>
    </div>
  );
}
