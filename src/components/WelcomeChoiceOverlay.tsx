import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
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
import { IlluminatedFiligreeFrame } from './FloralFrame';
import passaleCrestLogo from '../assets/images/passale_charismatic_logo_1796888604440.jpg';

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
      {/* Illuminated Ornamental Filigree Frame */}
      <IlluminatedFiligreeFrame />

      {/* Ambient Luminous Aurora Behind Showcase */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-aurora-one absolute -top-24 left-1/4 w-[36rem] h-[36rem] rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.2)_0%,_rgba(59,130,246,0.16)_45%,_transparent_70%)] blur-3xl" />
        <div className="animate-aurora-two absolute -bottom-24 right-1/4 w-[36rem] h-[36rem] rounded-full bg-[radial-gradient(circle,_rgba(244,63,94,0.18)_0%,_rgba(251,191,36,0.12)_45%,_transparent_70%)] blur-3xl" />
      </div>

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
        className={`relative z-10 flex-1 min-h-0 flex flex-col justify-between overflow-y-auto px-5 sm:px-9 py-5 ${
          isTraveling ? 'animate-magic-travel pointer-events-none' : ''
        }`}
      >
        {/* Minimal Corner Controls (Lang + Theme Only) */}
        <header className="flex items-center justify-between shrink-0 pb-2">
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center rounded-xl border p-0.5 text-xs font-semibold ${
                isLight
                  ? 'bg-white/95 border-amber-300/70 text-slate-700 shadow-sm'
                  : 'bg-[#071436]/90 border-amber-300/40 text-sky-100'
              }`}
            >
              <button
                type="button"
                onClick={() => onLangChange('fr')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  lang === 'fr'
                    ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-bold'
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
                    ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-bold'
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
                  ? 'bg-white/95 border-amber-300/70 text-slate-800 hover:bg-blue-50 shadow-sm'
                  : 'bg-[#071436]/90 border-amber-300/40 text-sky-100 hover:bg-blue-900/50'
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

          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]">
            FASHART BUSINESS
          </span>
        </header>

        {step === 'choice' ? (
          /* Pure, Clean Illuminated Page 1: Charismatic Passale Crest + Filigree Hero + Radiant Start CTA Only */
          <div className="flex-1 min-h-0 flex flex-col items-center justify-between gap-4 py-1">
            {/* Charismatic Passale Emblem Header */}
            <div className="flex items-center gap-3.5 shrink-0">
              <div className="relative p-1 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-500 to-rose-500 shadow-[0_0_28px_rgba(251,191,36,0.55)]">
                <img
                  src={passaleCrestLogo}
                  alt="Logo Passale"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-xl"
                />
              </div>
              <div className="text-left">
                <h1
                  id="welcome-choice-title"
                  className="font-editorial text-3xl sm:text-5xl tracking-tight leading-none font-bold bg-gradient-to-r from-amber-200 via-yellow-400 to-rose-300 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(251,191,36,0.3)]"
                >
                  Passale
                </h1>
                <p
                  className={`text-xs sm:text-sm font-medium mt-0.5 tracking-wide ${
                    isLight ? 'text-blue-800' : 'text-amber-200/90'
                  }`}
                >
                  FASHART BUSINESS · {t.brandSubtitle}
                </p>
              </div>
            </div>

            {/* Illuminated Filigree Framed Visual Showcase */}
            <div className="relative w-full flex-1 min-h-[240px] max-w-6xl rounded-3xl overflow-hidden border-2 border-amber-300/80 shadow-[0_0_45px_rgba(251,191,36,0.3),0_24px_60px_rgba(2,6,23,0.65)] bg-[#14072b]">
              <img
                src="/assets/aistudio/image_a24ca14a.png"
                alt="Bienvenue sur Passale FASHART BUSINESS"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              {/* Soft Illuminated Filigree Edge Glaze */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-amber-200/45 shadow-[inset_0_0_50px_rgba(251,191,36,0.2)] rounded-3xl"
              />
            </div>

            {/* Single Radiant Centered Start CTA (Explorer / Créer / Footer removed from Page 1) */}
            <div className="w-full max-w-md shrink-0 pb-1">
              <button
                type="button"
                onClick={triggerMagicStart}
                disabled={isTraveling}
                className="group relative w-full py-4 px-7 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-rose-400 text-[#05102E] shadow-[0_0_34px_rgba(251,191,36,0.65)] hover:shadow-[0_0_46px_rgba(251,191,36,0.95)] hover:scale-[1.015] active:scale-[0.98] transition-all flex items-center justify-center gap-4 border border-amber-100/80"
              >
                <Sparkles className="w-5 h-5 text-[#05102E] animate-sparkle shrink-0" />
                <span className="font-editorial text-2xl sm:text-3xl font-bold tracking-wide">
                  {t.startButton}
                </span>
                <span className="w-9 h-9 rounded-xl bg-[#05102E] text-amber-300 flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform shadow-md">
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
                    src={passaleCrestLogo}
                    alt="Passale"
                    className="w-7 h-7 rounded-lg object-cover border border-amber-300/70"
                  />
                  <span className="text-xs font-semibold text-amber-500 dark:text-amber-300">
                    PASSALE · FASHART BUSINESS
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
    </div>
  );
}
