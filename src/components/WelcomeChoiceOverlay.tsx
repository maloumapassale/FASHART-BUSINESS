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
import goldenCosmicGlobeImg from '../assets/images/golden_cosmic_globe_1796892716685.jpg';
import cosmicMysteryLightImg from '../assets/images/cosmic_mystery_light_1796892716352.jpg';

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


function WorldGlobeIllustration() {
  return (
    <div className="relative flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 select-none pointer-events-none">
      <div
        aria-hidden="true"
        className="absolute inset-1 rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.38)_0%,_rgba(245,158,11,0.12)_55%,_transparent_80%)] blur-lg"
      />
      <img
        src={goldenCosmicGlobeImg}
        alt="Globe mondial FASHART BUSINESS"
        referrerPolicy="no-referrer"
        className="relative z-10 w-full h-full object-contain mix-blend-screen [mask-image:radial-gradient(circle,black_62%,transparent_98%)] drop-shadow-[0_0_24px_rgba(251,191,36,0.45)]"
      />
    </div>
  );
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

  const isChoice = step === 'choice';
  const useLightChrome = isLight && !isChoice;

  const triggerMagicStart = () => {
    if (isTraveling || submitting) return;
    setIsTraveling(true);
    window.setTimeout(() => {
      onChooseVisitor();
    }, 740);
  };

  const handleConfirmWorkspace = async (connectGoogle: boolean) => {
    if (isTraveling || submitting) return;
    setSubmitting(true);
    setIsTraveling(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 740));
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
        useLightChrome
          ? 'bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#fff1f6] text-slate-900'
          : 'bg-black text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-choice-title"
    >
      {/* Sovereign Obsidian & Brushed-Gold Power Gate Transition */}
      {isTraveling && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden flex"
        >
          <div className="animate-gate-close-left w-1/2 h-full bg-gradient-to-r from-black via-[#060609] to-[#0b0a0e] border-r border-amber-400/65 shadow-[12px_0_45px_rgba(0,0,0,0.95)]" />
          <div className="animate-gate-close-right w-1/2 h-full bg-gradient-to-l from-black via-[#060609] to-[#0b0a0e] border-l border-amber-400/65 shadow-[-12px_0_45px_rgba(0,0,0,0.95)]" />
          <div className="animate-power-horizon absolute top-1/2 left-1/2 w-[90vw] h-[2px] bg-gradient-to-r from-transparent via-amber-300 to-transparent shadow-[0_0_24px_rgba(251,191,36,0.95)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-2 bg-black/90 border border-amber-400/40">
            <span className="font-editorial tracking-[0.28em] text-sm sm:text-base text-amber-200 uppercase whitespace-nowrap">
              Fashart Business
            </span>
          </div>
        </div>
      )}

      <div
        className={`flex-1 min-h-0 flex flex-col justify-between overflow-y-auto ${
          isTraveling ? 'animate-power-push pointer-events-none' : ''
        }`}
      >
        {/* Top Bar: Language + Theme on Left, Passale Quick Entry on Right */}
        <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center rounded-xl border p-0.5 text-xs font-semibold ${
                useLightChrome
                  ? 'bg-white/95 border-blue-200 text-slate-700 shadow-sm'
                  : 'bg-[#0a0a0f]/95 border-amber-400/25 text-amber-100'
              }`}
            >
              <button
                type="button"
                onClick={() => onLangChange('fr')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  lang === 'fr'
                    ? 'bg-amber-400 text-black font-bold'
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
                    ? 'bg-amber-400 text-black font-bold'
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
                useLightChrome
                  ? 'bg-white/95 border-blue-200 text-slate-800 hover:bg-blue-50 shadow-sm'
                  : 'bg-[#0a0a0f]/95 border-amber-400/25 text-amber-100 hover:border-amber-300/60'
              }`}
              aria-label={isLight ? t.darkMode : t.lightMode}
            >
              {isLight ? (
                <Moon className="w-3.5 h-3.5 text-amber-300" />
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
              useLightChrome
                ? 'bg-white/95 border-blue-300 text-blue-900 hover:border-rose-400 shadow-sm'
                : 'bg-[#0a0a0f]/95 border-amber-400/40 text-amber-100 hover:border-amber-300'
            }`}
          >
            <span className="tracking-wide">Passale</span>
            <span className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-300 to-amber-500 text-black font-bold flex items-center justify-center text-[11px] shadow-sm">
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
                <div className="p-1 rounded-xl border border-amber-400/65 bg-black shadow-md">
                  <img
                    src="/assets/fashart_business_logo.jpg"
                    alt="Logo FASHART BUSINESS"
                    className="w-10 h-10 sm:w-12 sm:h-12 object-contain rounded-lg"
                  />
                </div>
                <div className="text-left">
                  <h1
                    id="welcome-choice-title"
                    className="font-editorial text-2xl sm:text-4xl tracking-tight leading-none text-white"
                  >
                    <span className="text-amber-300 font-semibold italic">F</span>
                    <span>ashart </span>
                    <span className="text-amber-300 font-semibold italic">B</span>
                    <span>usiness</span>
                  </h1>
                  <p className="text-xs sm:text-sm font-medium mt-0.5 text-amber-300/90">
                    {t.brandSubtitle}
                  </p>
                </div>
              </div>

              {/* Pure Pitch-Black Stage with Luxury Golden Globe, Massive Mystery Light & Transparent Hosts */}
              <div className="relative w-full flex-1 min-h-[260px] rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-300/40 shadow-[0_24px_80px_rgba(0,0,0,0.95)] bg-black">
                {/* Pure Pitch-Black Background (#000000) with Subtle Star Dust */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      'radial-gradient(1.5px 1.5px at 24px 36px, #fef3c7, transparent), radial-gradient(1px 1px at 96px 84px, #fde68a, transparent), radial-gradient(1px 1px at 176px 52px, #ffffff, transparent)',
                    backgroundSize: '280px 160px',
                  }}
                />

                {/* Massive Volumetric Mystery Light Radiating Behind & Through the Center */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] sm:w-[680px] sm:h-[680px] md:w-[820px] md:h-[820px] z-[5]"
                >
                  <img
                    src={cosmicMysteryLightImg}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain mix-blend-screen [mask-image:radial-gradient(circle,black_45%,transparent_88%)] opacity-95 select-none"
                  />
                </div>

                {/* Vertical Golden Revelation Shaft Connecting Top Globe to the Center Portal */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none animate-cosmic-beam absolute top-8 bottom-0 left-1/2 w-64 sm:w-96 z-[6] bg-[linear-gradient(180deg,_rgba(254,243,199,0.34)_0%,_rgba(251,191,36,0.22)_46%,_rgba(255,255,255,0.08)_82%,_transparent_100%)] blur-2xl"
                />

                {/* Top Center: Luxury Golden World Globe ("le monde en haut") */}
                <div className="relative z-20 flex flex-col items-center pt-1.5 sm:pt-3 pointer-events-none">
                  <WorldGlobeIllustration />
                </div>

                {/* Transparent Cutout Hosts Framing Left & Right over Pure Pitch-Black (#000000) */}
                <div className="absolute inset-x-0 bottom-0 top-6 sm:top-8 z-[15] flex items-end justify-center pointer-events-none">
                  <img
                    src="/assets/hosts_welcome_cutout.png"
                    alt="Hôtes de bienvenue FASHART BUSINESS"
                    referrerPolicy="no-referrer"
                    className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_0_28px_rgba(251,191,36,0.22)] select-none"
                  />
                </div>

                {/* Foreground Mystery Light Beacon Between Their Open Hands + Charismatic "Bienvenue" */}
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-between py-2 sm:py-4 px-4 pointer-events-none">
                  {/* Top spacer for globe height */}
                  <div className="h-20 sm:h-28 shrink-0" />

                  {/* Charismatic "Bienvenue" Perfectly Framed Between Their Heads */}
                  <div className="relative max-w-md px-5 py-2 rounded-2xl bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.68)_0%,_rgba(0,0,0,0.22)_70%,_transparent_100%)] text-center">
                    <p className="text-[10px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-amber-200 drop-shadow-[0_2px_12px_rgba(251,191,36,0.9)]">
                      Fashart Business · Passale
                    </p>
                    <h2
                      className="font-editorial italic font-semibold text-4xl sm:text-6xl md:text-7xl leading-none mt-0.5 bg-gradient-to-b from-white via-amber-100 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_4px_26px_rgba(251,191,36,0.95)]"
                    >
                      {lang === 'en' ? 'Welcome' : 'Bienvenue'}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-amber-50/95 mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
                      {lang === 'en'
                        ? 'Discover what shines inside our global universe'
                        : 'Découvrez ce qui brille au cœur de notre univers mondial'}
                    </p>
                  </div>

                  {/* Massive Interactive Mystery Light Sphere Right Between Their Hands */}
                  <button
                    type="button"
                    onClick={triggerMagicStart}
                    disabled={isTraveling}
                    aria-label={t.startButton}
                    className="pointer-events-auto group relative mb-1 sm:mb-2 w-36 h-36 sm:w-52 sm:h-52 md:w-60 md:h-60 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <img
                      src={cosmicMysteryLightImg}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="animate-magic-star-halo w-full h-full object-contain mix-blend-screen [mask-image:radial-gradient(circle,black_42%,transparent_86%)] scale-110 group-hover:scale-125 transition-transform duration-300 select-none"
                    />
                    <span className="absolute w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.98)_0%,_rgba(254,240,138,0.85)_40%,_rgba(245,158,11,0.2)_78%,_transparent_100%)] blur-sm group-hover:scale-125 transition-transform duration-300" />
                  </button>
                </div>
              </div>

              {/* Two Authoritative Direct Choices Spanning Full Width */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
                <button
                  type="button"
                  onClick={triggerMagicStart}
                  disabled={isTraveling}
                  className="group relative p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-black shadow-[0_12px_34px_rgba(251,191,36,0.32)] hover:brightness-105 transition-all flex items-center justify-between gap-3 text-left"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-lg sm:text-xl">
                      <span>{t.startButton}</span>
                    </div>
                    <p className="text-xs text-black/80 font-medium mt-0.5">
                      {lang === 'en'
                        ? 'Open the video & photo feed immediately'
                        : 'Entrer directement dans le flux vidéos & photos'}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-black text-amber-300 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('workspace-setup')}
                  className="group p-4 sm:p-5 rounded-2xl border border-amber-300/40 bg-[#09090d] hover:bg-[#12121a] hover:border-amber-300/80 text-white transition-all flex items-center justify-between gap-3 text-left shadow-lg"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-lg sm:text-xl">
                      <Briefcase className="w-4 h-4 text-amber-300" />
                      <span>{t.creatorCardTitle}</span>
                    </div>
                    <p className="text-xs text-neutral-300 mt-0.5">
                      {lang === 'en'
                        ? 'Choose your Art or Business studio'
                        : 'Choisir mon domaine Art ou Business'}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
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
