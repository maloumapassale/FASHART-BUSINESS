import { useEffect, useMemo, useRef, useState } from 'react';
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

function CosmicWarpCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['#fbbf24', '#fef3c7', '#60a5fa', '#c084fc', '#fb7185', '#ffffff'];
    const stars = Array.from({ length: 190 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 6 + Math.random() * 140,
      speed: 2.2 + Math.random() * 5.2,
      size: 0.9 + Math.random() * 2.1,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const startTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / 1100);
      const accel = 1 + progress * progress * 24;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy);

      ctx.clearRect(0, 0, w, h);

      // Deep cosmic tunnel glow vignette
      const bgGrad = ctx.createRadialGradient(cx, cy, 4 * dpr, cx, cy, maxR * 0.95);
      bgGrad.addColorStop(0, `rgba(255, 250, 224, ${0.22 + progress * 0.55})`);
      bgGrad.addColorStop(0.28, `rgba(251, 191, 36, ${0.14 + progress * 0.3})`);
      bgGrad.addColorStop(0.62, `rgba(37, 99, 235, ${0.15 + progress * 0.25})`);
      bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0.85)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Warp starlight streaks accelerating from the center portal
      for (const s of stars) {
        const prevDist = s.dist;
        s.dist += s.speed * accel * dpr;
        if (s.dist > maxR) {
          s.dist = 4 + Math.random() * 36;
          continue;
        }
        const streakLen = Math.max(4 * dpr, (s.dist - prevDist) * 1.9);
        const x1 = cx + Math.cos(s.angle) * Math.max(0, s.dist - streakLen);
        const y1 = cy + Math.sin(s.angle) * Math.max(0, s.dist - streakLen);
        const x2 = cx + Math.cos(s.angle) * s.dist;
        const y2 = cy + Math.sin(s.angle) * s.dist;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.min(1, 0.38 + (s.dist / maxR) * 0.7);
        ctx.lineWidth = s.size * dpr * (0.8 + progress * 0.8);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (elapsed < 1300) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 w-full h-full"
    />
  );
}

function WorldGlobeIllustration() {
  return (
    <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 select-none pointer-events-none">
      {/* Radiant golden halo behind globe */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(254,243,199,0.9)_0%,_rgba(251,191,36,0.45)_42%,_rgba(59,130,246,0.18)_70%,_transparent_100%)] blur-md" />
      {/* Orbiting celestial gold ring */}
      <svg
        viewBox="0 0 160 160"
        className="animate-spin-disc absolute inset-0 w-full h-full"
        style={{ animationDuration: '24s' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbitGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <ellipse
          cx="80"
          cy="80"
          rx="72"
          ry="24"
          transform="rotate(-22 80 80)"
          fill="none"
          stroke="url(#orbitGold)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <circle cx="144" cy="54" r="3" fill="#fef3c7" />
        <circle cx="16" cy="106" r="2.2" fill="#93c5fd" />
      </svg>

      {/* Main Earth Sphere */}
      <svg viewBox="0 0 120 120" className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_0_22px_rgba(251,191,36,0.65)]" aria-hidden="true">
        <defs>
          <radialGradient id="earthSphereGrad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="22%" stopColor="#60a5fa" />
            <stop offset="68%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#090d26" />
          </radialGradient>
          <linearGradient id="continentGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.88" />
          </linearGradient>
          <clipPath id="earthClip">
            <circle cx="60" cy="60" r="44" />
          </clipPath>
        </defs>

        <circle cx="60" cy="60" r="44" fill="url(#earthSphereGrad)" stroke="#fcd34d" strokeWidth="1.4" />

        <g clipPath="url(#earthClip)">
          {/* Latitude & Longitude Grid */}
          <ellipse cx="60" cy="60" rx="44" ry="15" fill="none" stroke="rgba(253,230,138,0.28)" strokeWidth="0.9" />
          <ellipse cx="60" cy="40" rx="38" ry="10" fill="none" stroke="rgba(253,230,138,0.22)" strokeWidth="0.8" />
          <ellipse cx="60" cy="80" rx="38" ry="10" fill="none" stroke="rgba(253,230,138,0.22)" strokeWidth="0.8" />
          <ellipse cx="60" cy="60" rx="18" ry="44" fill="none" stroke="rgba(253,230,138,0.28)" strokeWidth="0.9" />
          <line x1="60" y1="16" x2="60" y2="104" stroke="rgba(253,230,138,0.24)" strokeWidth="0.8" />

          {/* Golden Continents Silhouettes (Africa, Europe, Americas, Asia) */}
          <path
            d="M27,36 C32,33 38,37 36,44 C33,49 41,55 43,62 C44,69 38,79 34,82 C31,75 30,66 26,60 C23,53 23,41 27,36 Z"
            fill="url(#continentGold)"
          />
          <path
            d="M49,28 C58,24 72,26 79,34 C82,38 76,44 68,45 C61,46 53,43 49,38 Z"
            fill="url(#continentGold)"
          />
          <path
            d="M52,47 C61,45 71,48 74,56 C76,65 69,78 63,86 C57,84 54,75 51,67 C48,59 48,50 52,47 Z"
            fill="url(#continentGold)"
          />
          <path
            d="M78,38 C87,35 97,41 98,51 C96,59 89,64 82,61 C77,58 75,45 78,38 Z"
            fill="url(#continentGold)"
          />

          {/* Soft Atmospheric Rim */}
          <circle cx="48" cy="46" r="36" fill="rgba(255,255,255,0.08)" />
        </g>
      </svg>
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

  const triggerMagicStart = () => {
    if (isTraveling || submitting) return;
    setIsTraveling(true);
    window.setTimeout(() => {
      onChooseVisitor();
    }, 1050);
  };

  const handleConfirmWorkspace = async (connectGoogle: boolean) => {
    if (isTraveling || submitting) return;
    setSubmitting(true);
    setIsTraveling(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 1050));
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
      {/* Cosmic Universe Warp Tunnel Overlay */}
      <CosmicWarpCanvas active={isTraveling} />
      {isTraveling && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <div className="animate-magic-flash absolute top-1/2 left-1/2 w-[62vmax] h-[62vmax] rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.98)_0%,_rgba(251,191,36,0.82)_24%,_rgba(96,165,250,0.48)_48%,_rgba(168,85,247,0.28)_68%,_rgba(2,6,23,0)_82%)] blur-xl" />
          <div className="animate-magic-ring absolute top-1/2 left-1/2 w-60 h-60 rounded-full border-4 border-amber-200/95 shadow-[0_0_70px_rgba(251,191,36,0.95),inset_0_0_35px_rgba(255,255,255,0.9)]" />
          <div className="animate-magic-ring-delay absolute top-1/2 left-1/2 w-44 h-44 rounded-full border-2 border-sky-300/95 shadow-[0_0_50px_rgba(96,165,250,0.95),0_0_35px_rgba(244,63,94,0.75)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-2">
            <Sparkles className="w-16 h-16 text-white drop-shadow-[0_0_28px_rgba(251,191,36,1)] animate-ping" />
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

              {/* Cosmic Welcome Stage with Top Globe, Central Magnetic Light, Charismatic "Bienvenue" & Transparent Hosts */}
              <div className="relative w-full flex-1 min-h-[250px] rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-amber-300/65 shadow-[0_20px_70px_rgba(2,6,23,0.72)] bg-[#030718]">
                {/* Cosmic Starfield & Deep Nebula Backdrop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.22),_transparent_56%),radial-gradient(ellipse_at_center,_rgba(251,191,36,0.22),_rgba(88,28,135,0.22)_46%,_#030718_88%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none animate-aurora-one absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-600/25 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none animate-aurora-two absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-purple-600/25 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    backgroundImage:
                      'radial-gradient(1.5px 1.5px at 20px 30px, #fef3c7, transparent), radial-gradient(1px 1px at 90px 80px, #93c5fd, transparent), radial-gradient(1.5px 1.5px at 160px 50px, #ffffff, transparent), radial-gradient(1px 1px at 230px 120px, #fde68a, transparent)',
                    backgroundSize: '260px 150px',
                  }}
                />

                {/* Luminous Downward Light Shaft Drawing Gaze Into the Center */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none animate-cosmic-beam absolute top-6 bottom-0 left-1/2 w-56 sm:w-80 bg-[linear-gradient(180deg,_rgba(254,243,199,0.52)_0%,_rgba(251,191,36,0.26)_42%,_rgba(96,165,250,0.16)_78%,_transparent_100%)] blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 sm:w-64 sm:h-64 rounded-full bg-[radial-gradient(circle,_rgba(255,251,235,0.72)_0%,_rgba(251,191,36,0.34)_38%,_rgba(59,130,246,0.12)_68%,_transparent_100%)] blur-xl"
                />

                {/* Top Center: Luminous World Globe ("le monde en haut") */}
                <div className="relative z-20 flex flex-col items-center pt-2 sm:pt-3 pointer-events-none">
                  <WorldGlobeIllustration />
                </div>

                {/* Transparent-Background Two Hosts Framing Left & Right */}
                <div className="absolute inset-x-0 bottom-0 top-6 sm:top-8 z-10 flex items-end justify-center pointer-events-none">
                  <img
                    src="/assets/aistudio/yep_screen_78f8a815.png"
                    alt="Hôtes de bienvenue FASHART BUSINESS"
                    referrerPolicy="no-referrer"
                    className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_0_26px_rgba(251,191,36,0.26)] select-none"
                  />
                </div>

                {/* Center Charismatic "Bienvenue" & Magnetic Luminous Focal Point */}
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pointer-events-none pt-10 sm:pt-14">
                  <div className="relative max-w-md px-5 py-3.5 rounded-2xl bg-[radial-gradient(ellipse_at_center,_rgba(4,9,30,0.72)_0%,_rgba(4,9,30,0.28)_68%,_transparent_100%)] text-center">
                    <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-amber-200 drop-shadow-[0_2px_10px_rgba(251,191,36,0.8)]">
                      Fashart Business · Passale
                    </p>
                    <h2
                      className="font-editorial italic font-semibold text-4xl sm:text-6xl md:text-7xl leading-none mt-1 bg-gradient-to-b from-white via-amber-100 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(251,191,36,0.85)]"
                    >
                      {lang === 'en' ? 'Welcome' : 'Bienvenue'}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-sky-100/95 mt-1.5 drop-shadow-[0_2px_8px_rgba(2,6,23,0.95)]">
                      {lang === 'en'
                        ? 'Enter the global universe of Art, Fashion & Business'
                        : 'Entrez dans l’univers mondial de l’Art, la Mode & le Business'}
                    </p>
                  </div>

                  {/* Magnetic Radiant Core Between Their Hands Inviting the Click */}
                  <button
                    type="button"
                    onClick={triggerMagicStart}
                    disabled={isTraveling}
                    aria-label={t.startButton}
                    className="pointer-events-auto group relative mt-2 sm:mt-3 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <span className="animate-magic-star-halo absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.95)_0%,_rgba(251,191,36,0.75)_45%,_rgba(59,130,246,0.2)_78%,_transparent_100%)] blur-[2px]" />
                    <span className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-white via-amber-200 to-amber-400 border border-white/90 shadow-[0_0_26px_rgba(251,191,36,1)] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Sparkles className="w-4 h-4 text-[#05102E]" />
                    </span>
                  </button>
                </div>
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
