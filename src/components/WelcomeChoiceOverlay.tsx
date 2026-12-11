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
  Sun,
} from 'lucide-react';
import {
  CREATOR_PROFILE_STATUSES,
  FashionCategory,
} from '../types/fashion';
import {
  ART_DOMAIN_FAMILIES,
  BUSINESS_DOMAIN_FAMILIES,
  TOTAL_ART_SPECIALTIES,
  TOTAL_BUSINESS_SPECIALTIES,
} from '../data/domainsDirectory';
import { AppLang, AppTheme, UI_COPY } from '../i18n/translations';
import worldArtBusinessGlobeImg from '../assets/images/world_art_business_globe_1796900383483.jpg';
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
    profileStatus: string;
    connectGoogle: boolean;
  }) => Promise<void>;
}


function WorldGlobeIllustration() {
  return (
    <div className="relative flex items-center justify-center w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 select-none pointer-events-none">
      {/* Dynamic Art & Business Orbital Light Trails (Zero Box Frame) */}
      <div
        aria-hidden="true"
        className="animate-orbit-cw absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(251,191,36,0.75)_45deg,transparent_120deg,rgba(244,63,94,0.65)_210deg,transparent_290deg)] [mask-image:radial-gradient(circle,transparent_58%,black_62%,black_65%,transparent_72%)] mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="animate-orbit-ccw absolute inset-1.5 rounded-full bg-[conic-gradient(from_140deg,transparent_0deg,rgba(56,189,248,0.72)_55deg,transparent_150deg,rgba(251,191,36,0.6)_245deg,transparent_330deg)] [mask-image:radial-gradient(circle,transparent_56%,black_60%,black_63%,transparent_70%)] mix-blend-screen"
      />
      <img
        src={worldArtBusinessGlobeImg}
        alt="Globe mondial Art & Business FASHART BUSINESS"
        referrerPolicy="no-referrer"
        className="animate-globe-alive relative z-10 w-full h-full object-contain mix-blend-screen [mask-image:radial-gradient(circle,black_52%,transparent_84%)] select-none"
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
  const [profileStatus, setProfileStatus] = useState<string>(CREATOR_PROFILE_STATUSES[0].id);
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
    }, 720);
  };

  const handleConfirmWorkspace = async (connectGoogle: boolean) => {
    if (isTraveling || submitting) return;
    setSubmitting(true);
    setIsTraveling(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 720));
      await onChooseWorkspace({
        category: selectedCategory,
        specialty: selectedSpecialty,
        studioName: studioName.trim(),
        profileStatus: profileStatus.trim() || 'Créateur Indépendant',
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
      className={`fixed inset-0 h-[100dvh] z-50 overflow-hidden flex flex-col justify-between transition-colors ${
        step === 'choice'
          ? 'bg-black text-white'
          : isLight
            ? 'bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#fff1f6] text-slate-900'
            : 'bg-gradient-to-br from-[#020617] via-[#07153a] to-[#1d0b2b] text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-choice-title"
    >
      {/* Subtle, Ethereal & Magical Sparkle Transition Into Page 2 */}
      {isTraveling && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden mix-blend-screen"
        >
          {/* Soft Atmospheric Champagne & Rose Shimmer */}
          <div className="animate-spark-flash-veil absolute inset-0 bg-[radial-gradient(circle_at_50%_56%,rgba(255,250,235,0.65)_0%,rgba(251,191,36,0.32)_36%,rgba(244,63,94,0.14)_68%,transparent_100%)]" />

          {/* Whisper-Thin Silk Horizontal Glint */}
          <div className="animate-spark-needle-x absolute top-[56%] left-1/2 w-[92vw] sm:w-[70vw] h-[2px] bg-gradient-to-r from-transparent via-amber-100 to-transparent shadow-[0_0_24px_rgba(255,248,215,0.85)] blur-[0.5px]" />

          {/* Delicate Soft-Glow 4-Point Star Shimmer */}
          <div className="animate-spark-star-main absolute top-[56%] left-1/2 w-[42vmax] h-[42vmax] bg-gradient-to-br from-white/75 via-amber-200/45 to-transparent blur-md" />
          <div className="animate-spark-star-sub absolute top-[56%] left-1/2 w-[34vmax] h-[34vmax] bg-gradient-to-tr from-rose-200/45 via-white/60 to-transparent blur-md" />

          {/* Fine Golden & Diamond Stardust Sparks Drifting Gently Outward */}
          {[8, 28, 52, 76, 98, 122, 146, 170, 194, 218, 242, 266, 290, 314, 338].map((deg, idx) => (
            <div
              key={deg}
              style={{ ['--ang' as string]: `${deg}deg`, animationDelay: `${(idx % 4) * 40}ms` }}
              className="animate-spark-streak absolute top-[56%] left-1/2 w-8 sm:w-14 h-[1.5px] bg-gradient-to-r from-transparent via-amber-200 to-white shadow-[0_0_8px_rgba(255,248,220,0.9)]"
            />
          ))}
        </div>
      )}

      {/* Blended Multi-Color Outer Perimeter Frame Only Around Screen Edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[3px] z-40 bg-gradient-to-r from-blue-500 via-rose-500 via-amber-400 to-cyan-400"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[3px] z-40 bg-gradient-to-r from-cyan-400 via-amber-400 via-rose-500 to-blue-500"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-[3px] z-40 bg-gradient-to-b from-blue-500 via-rose-500 via-amber-400 to-cyan-400"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 w-[3px] z-40 bg-gradient-to-b from-cyan-400 via-amber-400 via-rose-500 to-blue-500"
      />

      <div
        className={`relative flex-1 min-h-0 flex flex-col justify-between overflow-hidden ${
          isTraveling ? 'animate-whitesand-suction pointer-events-none' : ''
        }`}
      >
        {/* Top Bar: Language + Theme on Left, Official Passale Ribbon P Logo on Right */}
        <header className="relative z-30 flex items-center justify-between px-3 sm:px-8 pt-2.5 pb-1 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="inline-flex items-center rounded-xl border border-blue-400/35 bg-[#081538]/85 p-0.5 text-[11px] sm:text-xs font-semibold text-sky-100 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => onLangChange('fr')}
                className={`px-2 sm:px-2.5 py-1 rounded-lg transition-colors ${
                  lang === 'fr'
                    ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white font-bold'
                    : 'hover:opacity-80'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2 sm:px-2.5 py-1 rounded-lg transition-colors ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white font-bold'
                    : 'hover:opacity-80'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onThemeChange(isLight ? 'dark' : 'light')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors backdrop-blur-sm ${
                isLight
                  ? 'bg-white/95 border-blue-200 text-slate-900 hover:bg-blue-50'
                  : 'bg-[#081538]/85 border-blue-400/35 text-sky-100 hover:bg-blue-900/60'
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
            className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-xl border border-amber-300/50 bg-[#06122E] text-white hover:border-rose-400 text-xs font-semibold transition-all shadow-[0_0_20px_rgba(251,191,36,0.2)]"
          >
            <span className="tracking-wider bg-gradient-to-r from-amber-200 via-white to-rose-200 bg-clip-text text-transparent font-bold">
              Passale
            </span>
            <img
              src="/assets/aistudio/image_67da315e.png"
              alt="Logo Passale"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#faf8f5] p-0.5 object-contain border border-amber-300/65 shadow-sm"
            />
          </button>
        </header>

        {/* Unified Full-Screen Welcome Experience (Zero Inner Frame Between Hosts and Page) */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-between px-1 sm:px-6 pb-2 sm:pb-3 pt-0">
          {step === 'choice' ? (
            <div className="w-full h-full flex flex-col items-center justify-between text-center">
              {/* Restored Official FASHART BUSINESS Logo + Calligraphic Script Font */}
              <div className="relative z-20 flex items-center gap-2.5 sm:gap-3 shrink-0 px-2 pt-0.5">
                <div className="p-0.5 sm:p-1 rounded-xl border border-rose-400/60 bg-white shadow-[0_0_20px_rgba(244,63,94,0.28)] shrink-0">
                  <img
                    src="/assets/fashart_business_logo.jpg"
                    alt="Logo FASHART BUSINESS"
                    className="w-9 h-9 sm:w-12 sm:h-12 object-contain rounded-lg"
                  />
                </div>
                <div className="text-left">
                  <h1
                    id="welcome-choice-title"
                    className="font-fashart font-normal text-[28px] sm:text-[40px] md:text-[46px] leading-[1.05] text-white drop-shadow-[0_2px_16px_rgba(251,191,36,0.35)]"
                  >
                    <span className="text-sky-300">F</span>
                    <span className="text-white">ashart </span>
                    <span className="text-rose-400">B</span>
                    <span className="bg-gradient-to-r from-amber-200 via-amber-100 to-rose-300 bg-clip-text text-transparent">
                      usiness
                    </span>
                  </h1>
                  <p className="text-[11px] sm:text-sm font-medium mt-0.5 text-rose-300">
                    {t.brandSubtitle}
                  </p>
                </div>
              </div>

              {/* Seamless Unified Hosts & Dynamic World Stage — Centered Perfectly Vertically & Horizontally */}
              <div className="relative w-full flex-1 min-h-[210px] flex items-center justify-center overflow-visible">
                {/* ONE Single Giant Radiant Fire / Light Dead-Center Between Their Open Hands */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[56%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] sm:w-[760px] sm:h-[760px] md:w-[940px] md:h-[940px] z-[5]"
                >
                  <img
                    src={cosmicMysteryLightImg}
                    alt=""
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-contain mix-blend-screen [mask-image:radial-gradient(circle,black_46%,transparent_88%)] select-none transition-transform duration-700 ${
                      isTraveling ? 'scale-150 opacity-100 brightness-150' : 'animate-magic-star-halo opacity-90'
                    }`}
                  />
                </div>

                {/* Vertical Golden Revelation Shaft Connecting Top Dynamic Globe to Center Fire */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none animate-cosmic-beam absolute top-8 bottom-0 left-1/2 w-56 sm:w-96 z-[6] bg-[linear-gradient(180deg,_rgba(254,243,199,0.32)_0%,_rgba(251,191,36,0.18)_48%,_rgba(255,255,255,0.08)_84%,_transparent_100%)] blur-2xl"
                />

                {/* Top Center: Dynamic Frameless Art & Business World Globe */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
                  <WorldGlobeIllustration />
                </div>

                {/* Centered Hosts Cutout Vertically & Horizontally With Soft Bottom Blend Into Black */}
                <div className="absolute inset-x-0 top-12 sm:top-20 bottom-0 z-[15] flex items-center justify-center pointer-events-none px-0.5 sm:px-4">
                  <img
                    src="/assets/hosts_welcome_cutout.png"
                    alt="Hôtes de bienvenue Fashart Business"
                    referrerPolicy="no-referrer"
                    className="w-full max-w-4xl max-h-full object-contain object-center [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)] drop-shadow-[0_0_24px_rgba(251,191,36,0.2)] select-none"
                  />
                </div>

                {/* Centered "Bienvenue" Floating Cleanly in Open Middle Above Hands */}
                <div className="absolute inset-x-0 top-12 sm:top-20 bottom-0 z-[25] flex flex-col items-center justify-center px-2 pointer-events-none">
                  <div className="relative px-6 py-2 text-center -translate-y-4 sm:-translate-y-6">
                    {/* Frameless Soft Royal-Purple & Obsidian Atmospheric Contrast Cloud Behind Text */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-6 -inset-y-2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(8,3,24,0.88)_0%,rgba(26,5,54,0.68)_52%,transparent_80%)] blur-md"
                    />
                    <p className="relative text-[10px] sm:text-xs font-bold tracking-[0.26em] uppercase text-[#fde68a] [text-shadow:0_2px_10px_rgba(0,0,0,0.98)]">
                      Fashart Business · Passale
                    </p>
                    <h2
                      className="relative font-fashart font-normal text-[46px] sm:text-[72px] md:text-[84px] leading-[1.02] mt-0.5 text-[#fff6df] [text-shadow:0_3px_14px_rgba(0,0,0,1),0_0_22px_rgba(147,51,234,0.92),0_0_40px_rgba(244,63,94,0.85)]"
                    >
                      {lang === 'en' ? 'Welcome' : 'Bienvenue'}
                    </h2>
                    <div
                      aria-hidden="true"
                      className="relative mx-auto mt-1 h-[2px] w-28 sm:w-40 rounded-full bg-gradient-to-r from-transparent via-amber-300 via-rose-400 to-transparent shadow-[0_0_12px_rgba(251,191,36,0.95)]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={triggerMagicStart}
                    disabled={isTraveling}
                    aria-label={t.startButton}
                    className="pointer-events-auto absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-24 sm:w-64 sm:h-44 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80"
                  />
                </div>
              </div>

              {/* Compact Side-by-Side Choices on Android & Desktop Leaving Full Room for Both Hosts */}
              <div className="relative z-30 w-full px-1.5 sm:px-0 grid grid-cols-2 gap-2 sm:gap-3 shrink-0 pt-1.5 sm:pt-2">
                <button
                  type="button"
                  onClick={triggerMagicStart}
                  disabled={isTraveling}
                  className="group relative p-2.5 sm:p-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-rose-400 text-[#05102E] shadow-[0_10px_28px_rgba(244,63,94,0.28)] hover:brightness-105 transition-all flex items-center justify-between gap-2 sm:gap-3 text-left"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-bold text-sm sm:text-xl leading-tight">
                      <span className="truncate">{t.startButton}</span>
                    </div>
                    <p className="text-[10px] sm:text-xs text-[#05102E]/85 font-medium mt-0.5 line-clamp-1 sm:line-clamp-none">
                      {lang === 'en'
                        ? 'Global video & photo feed'
                        : 'Flux mondial vidéos & photos'}
                    </p>
                  </div>
                  <span className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#05102E] text-amber-300 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('workspace-setup')}
                  className="group p-2.5 sm:p-5 rounded-xl sm:rounded-2xl border border-blue-400/50 bg-[#071436]/90 hover:bg-[#0B1C4A] hover:border-rose-400 text-white transition-all flex items-center justify-between gap-2 sm:gap-3 text-left shadow-lg backdrop-blur-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-bold text-sm sm:text-xl leading-tight">
                      <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 shrink-0" />
                      <span className="truncate">{t.creatorCardTitle}</span>
                    </div>
                    <p className="text-[10px] sm:text-xs mt-0.5 text-sky-200/85 line-clamp-1 sm:line-clamp-none">
                      {lang === 'en'
                        ? 'Art or Business studio'
                        : 'Domaine Art ou Business'}
                    </p>
                  </div>
                  <span className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-600 to-rose-500 text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform shadow-sm">
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                </button>
              </div>
            </div>
          ) : (
          /* Workspace Setup View (Opened when creator chooses to create an account/studio after entering) */
          <div className="flex-1 min-h-0 flex items-center justify-center py-2 w-full">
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
                    alt="Logo FASHART BUSINESS"
                    className="w-7 h-7 rounded-lg bg-white p-0.5 object-contain border border-amber-300/60"
                  />
                  <span className="font-fashart text-xl text-amber-500 dark:text-amber-300">
                    Fashart Business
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

              <div className="space-y-2">
                <p className={`text-xs font-medium ${isLight ? 'text-slate-700' : 'text-sky-200'}`}>
                  {lang === 'en'
                    ? 'Your creator profile status (Student, Independent, Brand...)'
                    : 'Statut de votre profil (Étudiant(e), Indépendant, Entreprise...)'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CREATOR_PROFILE_STATUSES.map((st) => {
                    const active = profileStatus === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setProfileStatus(st.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                          active
                            ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent shadow-sm'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-rose-300'
                              : 'bg-[#040D28] border-blue-400/25 text-sky-200 hover:border-rose-400'
                        }`}
                      >
                        {lang === 'en' ? st.labelEn : st.labelFr}
                      </button>
                    );
                  })}
                </div>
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
                    <ArrowRight className="w-4 h-4 text-[#f5d061]" />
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
