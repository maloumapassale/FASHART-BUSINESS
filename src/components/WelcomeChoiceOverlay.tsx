import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Globe,
  LogIn,
  Moon,
  Palette,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  ART_CATEGORIES,
  BUSINESS_CATEGORIES,
  FashionCategory,
  getCategoryUniverse,
} from '../types/fashion';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';

interface WelcomeChoiceOverlayProps {
  isOpen: boolean;
  isSignedIn: boolean;
  lang: AppLang;
  theme: AppTheme;
  onLangChange: (lang: AppLang) => void;
  onThemeChange: (theme: AppTheme) => void;
  onChooseVisitor: () => void;
  onChooseWorkspace: (config: {
    category: FashionCategory;
    studioName: string;
    connectGoogle: boolean;
  }) => Promise<void>;
}

function FoliageBranch({ side, isLight }: { side: 'left' | 'right'; isLight: boolean }) {
  const strokeColor = isLight ? '#1d4ed8' : '#60a5fa';
  const accentColor = isLight ? '#e11d48' : '#fb7185';
  return (
    <svg
      viewBox="0 0 96 220"
      aria-hidden="true"
      className={`w-14 sm:w-20 h-44 sm:h-52 pointer-events-none select-none opacity-80 ${
        side === 'right' ? '-scale-x-100' : ''
      }`}
    >
      <path
        d="M84 205 C58 158 52 96 28 24"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Upper leaves */}
      <path
        d="M42 62 C18 46 8 28 14 14 C32 22 44 40 42 62 Z"
        fill={strokeColor}
        fillOpacity="0.16"
        stroke={strokeColor}
        strokeWidth="1.6"
      />
      <path
        d="M48 82 C72 68 86 52 84 34 C66 40 50 58 48 82 Z"
        fill={accentColor}
        fillOpacity="0.15"
        stroke={accentColor}
        strokeWidth="1.5"
      />
      {/* Mid leaves */}
      <path
        d="M52 108 C24 94 10 74 12 56 C34 66 48 84 52 108 Z"
        fill={strokeColor}
        fillOpacity="0.18"
        stroke={strokeColor}
        strokeWidth="1.6"
      />
      <path
        d="M58 130 C82 118 92 100 90 84 C70 90 58 108 58 130 Z"
        fill={strokeColor}
        fillOpacity="0.14"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      {/* Lower leaves */}
      <path
        d="M64 156 C36 144 18 128 18 108 C42 116 56 134 64 156 Z"
        fill={accentColor}
        fillOpacity="0.16"
        stroke={accentColor}
        strokeWidth="1.5"
      />
      <circle cx="24" cy="36" r="2.5" fill="#fbbf24" />
      <circle cx="72" cy="54" r="2" fill="#fbbf24" />
    </svg>
  );
}

function CharismaticBoyIllustration({ isLight }: { isLight: boolean }) {
  return (
    <svg
      viewBox="0 0 150 165"
      aria-hidden="true"
      className="w-24 h-28 sm:w-32 sm:h-36 drop-shadow-[0_10px_22px_rgba(37,99,235,0.32)] select-none"
    >
      <defs>
        <linearGradient id="boyJacket" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      {/* Subtle golden glow circle */}
      <circle
        cx="68"
        cy="100"
        r="52"
        fill={isLight ? '#dbeafe' : '#1e3a8a'}
        fillOpacity={isLight ? '0.65' : '0.32'}
      />
      {/* Waving Raised Arm */}
      <path
        d="M100 96 C116 84 124 66 122 44"
        fill="none"
        stroke="url(#boyJacket)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      {/* Waving Hand */}
      <circle cx="122" cy="39" r="9" fill="#5c3422" />
      <path
        d="M117 34 L115 26 M121 33 L121 24 M126 34 L128 26 M129 37 L133 32"
        stroke="#5c3422"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Sparkles around waving hand */}
      <path d="M135 20 L137 25 L142 27 L137 29 L135 34 L133 29 L128 27 L133 25 Z" fill="#fbbf24" />
      {/* Relaxed Left Arm */}
      <path
        d="M36 98 C24 114 22 132 25 148"
        fill="none"
        stroke="url(#boyJacket)"
        strokeWidth="15"
        strokeLinecap="round"
      />
      {/* Torso / Stylish Open Jacket + Crisp Shirt + Gold Chain */}
      <path d="M35 94 C38 82 50 78 68 78 C86 78 98 82 101 94 L104 162 L32 162 Z" fill="url(#boyJacket)" />
      <path d="M56 79 L68 135 L80 79 Z" fill="#f8fafc" />
      <path d="M58 84 Q68 100 78 84" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
      {/* Jacket Lapels in Rose Accent */}
      <path d="M52 80 L61 116 L46 105 Z" fill="#f43f5e" fillOpacity="0.85" />
      <path d="M84 80 L75 116 L90 105 Z" fill="#f43f5e" fillOpacity="0.85" />
      {/* Neck */}
      <rect x="61" y="64" width="14" height="17" rx="6" fill="#5c3422" />
      {/* Head & Fade Hair */}
      <ellipse cx="68" cy="46" rx="22" ry="24" fill="#6b3d28" />
      <path
        d="M46 42 C46 21 56 15 68 15 C80 15 90 21 90 42 C87 30 78 27 68 27 C58 27 49 30 46 42 Z"
        fill="#111827"
      />
      {/* Confident Eyes, Brows & Bright Smile */}
      <path d="M55 41 Q60 38 64 41" fill="none" stroke="#111827" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M72 41 Q76 38 81 41" fill="none" stroke="#111827" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="59.5" cy="46" r="2.4" fill="#111827" />
      <circle cx="76.5" cy="46" r="2.4" fill="#111827" />
      <circle cx="60.3" cy="45.2" r="0.8" fill="#ffffff" />
      <circle cx="77.3" cy="45.2" r="0.8" fill="#ffffff" />
      <path d="M58 55 Q68 63 78 55 Z" fill="#ffffff" />
      {/* Stylish Gold Watch */}
      <rect x="116" y="51" width="11" height="5" rx="2" fill="#fbbf24" />
    </svg>
  );
}

function CharismaticGirlIllustration({ isLight }: { isLight: boolean }) {
  return (
    <svg
      viewBox="0 0 150 165"
      aria-hidden="true"
      className="w-24 h-28 sm:w-32 sm:h-36 drop-shadow-[0_10px_22px_rgba(236,72,153,0.3)] select-none"
    >
      <defs>
        <linearGradient id="girlDress" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="55%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>
      {/* Aura backdrop */}
      <circle
        cx="80"
        cy="100"
        r="52"
        fill={isLight ? '#fce7f3' : '#831843'}
        fillOpacity={isLight ? '0.7' : '0.28'}
      />
      {/* Flowing High Ponytail & Braids */}
      <path
        d="M94 24 C118 20 128 42 120 66 C113 50 104 42 93 40 Z"
        fill="#111827"
      />
      <circle cx="93" cy="25" r="7" fill="#fbbf24" />
      {/* Left Hand on Hip Pose */}
      <path
        d="M52 94 L34 114 L52 128"
        fill="none"
        stroke="#5c3422"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right Elegant Arm */}
      <path
        d="M104 94 C118 112 118 134 110 150"
        fill="none"
        stroke="#5c3422"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Sculpted Fashion Silhouette Dress */}
      <path
        d="M54 84 C62 80 94 80 102 84 L94 112 L109 162 L47 162 L62 112 Z"
        fill="url(#girlDress)"
      />
      {/* Golden Belt Accent */}
      <rect x="61" y="109" width="34" height="5.5" rx="2.5" fill="#fbbf24" />
      {/* Neck & Collarbone */}
      <rect x="72" y="65" width="12" height="17" rx="5" fill="#5c3422" />
      {/* Gold Choker */}
      <path d="M71 75 Q78 78 85 75" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
      {/* Head & Hairline */}
      <ellipse cx="78" cy="46" rx="20" ry="23" fill="#6b3d28" />
      <path
        d="M58 44 C58 22 68 17 78 17 C88 17 98 22 98 44 C94 31 85 28 78 28 C71 28 62 31 58 44 Z"
        fill="#111827"
      />
      {/* Gold Hoop Earrings */}
      <circle cx="57" cy="53" r="6" fill="none" stroke="#fbbf24" strokeWidth="2.3" />
      <circle cx="99" cy="53" r="6" fill="none" stroke="#fbbf24" strokeWidth="2.3" />
      {/* Expressive Lashes & Radiant Smile */}
      <path d="M66 42 Q70 39 74 42" fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
      <path d="M82 42 Q86 39 90 42" fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
      <circle cx="70" cy="46" r="2.3" fill="#111827" />
      <circle cx="86" cy="46" r="2.3" fill="#111827" />
      <circle cx="70.8" cy="45.2" r="0.8" fill="#ffffff" />
      <circle cx="86.8" cy="45.2" r="0.8" fill="#ffffff" />
      <path d="M70 55 Q78 62 86 55 Z" fill="#ffffff" />
      {/* Sparkle Accent */}
      <path d="M24 44 L26 49 L31 51 L26 53 L24 58 L22 53 L17 51 L22 49 Z" fill="#fbbf24" />
    </svg>
  );
}

export function WelcomeChoiceOverlay({
  isOpen,
  isSignedIn,
  lang,
  theme,
  onLangChange,
  onThemeChange,
  onChooseVisitor,
  onChooseWorkspace,
}: WelcomeChoiceOverlayProps) {
  const [step, setStep] = useState<'choice' | 'workspace-setup'>('choice');
  const [universeTab, setUniverseTab] = useState<'art' | 'business'>('art');
  const [selectedCategory, setSelectedCategory] = useState<FashionCategory>('Mode & Stylisme');
  const [studioName, setStudioName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const isLight = theme === 'light';
  const t = UI_COPY[lang];
  const visibleDomains = universeTab === 'art' ? ART_CATEGORIES : BUSINESS_CATEGORIES;

  const handleConfirmWorkspace = async (connectGoogle: boolean) => {
    setSubmitting(true);
    try {
      await onChooseWorkspace({
        category: selectedCategory,
        studioName: studioName.trim(),
        connectGoogle,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto flex flex-col justify-between transition-colors ${
        isLight
          ? 'bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#fff1f6] text-slate-900'
          : 'bg-gradient-to-br from-[#020617] via-[#07153a] to-[#1d0b2b] text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-choice-title"
    >
      {/* Top Bar: FR/EN + Light/Dark on Left, "Passale [P]" Badge on Right (matching sketch 1) */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 shrink-0">
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center rounded-xl border p-0.5 text-xs font-semibold ${
              isLight
                ? 'bg-white/90 border-blue-200 text-slate-700 shadow-sm'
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
                ? 'bg-white/90 border-blue-200 text-slate-800 hover:bg-blue-50 shadow-sm'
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

        {/* Top-Right "Passale [P]" Badge matching sketch */}
        <button
          type="button"
          onClick={onChooseVisitor}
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
      </div>

      {/* Center Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-4">
        {step === 'choice' ? (
          <div className="w-full max-w-xl flex flex-col items-center text-center space-y-5">
            {/* Editorial "Fashart Business" Brand Title + Logo */}
            <div className="flex flex-col items-center space-y-2.5">
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-full bg-gradient-to-tr from-blue-500/30 via-amber-400/25 to-rose-500/30 blur-xl"
                />
                <div
                  className={`relative p-1.5 rounded-2xl border-2 shadow-lg ${
                    isLight
                      ? 'bg-white border-amber-400/80 shadow-blue-200/60'
                      : 'bg-white/95 border-amber-300/80 shadow-[0_0_28px_rgba(251,191,36,0.3)]'
                  }`}
                >
                  <img
                    src="/assets/aistudio/sert_98dabe28.png"
                    alt="Logo FASHART BUSINESS"
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-xl"
                  />
                </div>
              </div>

              <div>
                <h1
                  id="welcome-choice-title"
                  className="font-editorial text-4xl sm:text-5xl tracking-tight leading-none"
                >
                  <span className="text-blue-600 dark:text-sky-300 font-semibold italic">F</span>
                  <span className={isLight ? 'text-slate-900' : 'text-white'}>ashart </span>
                  <span className="text-rose-500 font-semibold italic">B</span>
                  <span className={isLight ? 'text-slate-900' : 'text-white'}>usiness</span>
                </h1>
                <p
                  className={`text-xs sm:text-sm font-medium mt-1.5 ${
                    isLight ? 'text-blue-700' : 'text-amber-300'
                  }`}
                >
                  {t.brandSubtitle}
                </p>
              </div>
            </div>

            {/* Two Stacked Center Boxes Flanked by Foliage Leaves (matching sketch 1) */}
            <div className="w-full flex items-center justify-center gap-1 sm:gap-3">
              <FoliageBranch side="left" isLight={isLight} />

              <div className="w-full max-w-[300px] sm:max-w-[330px] flex flex-col gap-3.5">
                {/* Box 1 (Top): Créateur / Creator */}
                <button
                  type="button"
                  onClick={() => setStep('workspace-setup')}
                  className={`group w-full p-5 rounded-3xl border-2 text-center transition-all flex flex-col items-center gap-2.5 shadow-xl ${
                    isLight
                      ? 'bg-white/95 hover:bg-blue-50/70 border-blue-400/50 hover:border-rose-400 text-slate-900 shadow-blue-900/10'
                      : 'bg-[#081740]/92 hover:bg-[#0d2057] border-blue-400/45 hover:border-rose-400 text-white shadow-blue-950/60'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-rose-500 text-white flex items-center justify-center shadow-sm">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                    {t.creatorCardTitle}
                  </h2>
                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-sky-200/80'
                    }`}
                  >
                    {t.creatorCardSubtitle}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-white text-xs font-semibold">
                    <span>{t.creatorCardCta}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </button>

                {/* Box 2 (Bottom): Start → surrounded by golden sparkles (matching sketch 1) */}
                <button
                  type="button"
                  onClick={onChooseVisitor}
                  className={`group relative w-full p-5 rounded-3xl border-2 text-center transition-all flex flex-col items-center gap-2.5 shadow-xl overflow-hidden ${
                    isLight
                      ? 'bg-white/95 hover:bg-rose-50/60 border-rose-300/70 hover:border-blue-500 text-slate-900 shadow-rose-900/10'
                      : 'bg-[#0c1438]/92 hover:bg-[#141a4a] border-rose-400/45 hover:border-amber-300 text-white shadow-blue-950/60'
                  }`}
                >
                  {/* Decorative Stars around Start button */}
                  <Sparkles className="w-4 h-4 text-amber-400 absolute top-3 left-5 animate-sparkle" />
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 absolute top-4 right-6 animate-sparkle" />
                  <Sparkles className="w-3 h-3 text-rose-400 absolute bottom-3 left-7 animate-sparkle" />
                  <Sparkles className="w-4 h-4 text-amber-400 absolute bottom-3 right-5 animate-sparkle" />

                  <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-rose-400 text-[#05102E] font-bold text-base shadow-[0_0_24px_rgba(251,191,36,0.45)] group-hover:scale-[1.03] transition-transform">
                    <span>{t.startButton}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p
                    className={`text-xs leading-relaxed max-w-[240px] ${
                      isLight ? 'text-slate-600' : 'text-sky-200/80'
                    }`}
                  >
                    {t.startCardSubtitle}
                  </p>
                </button>
              </div>

              <FoliageBranch side="right" isLight={isLight} />
            </div>
          </div>
        ) : (
          /* Step 2: Workspace Art (16) + Global Business (14) Picker */
          <div
            className={`w-full max-w-2xl rounded-3xl border p-5 sm:p-7 shadow-2xl space-y-5 ${
              isLight
                ? 'bg-white/95 border-blue-200 text-slate-900'
                : 'bg-[#071436]/95 border-blue-400/35 text-white'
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
                  src="/assets/aistudio/sert_98dabe28.png"
                  alt="FASHART BUSINESS"
                  className="w-7 h-7 rounded-lg bg-white p-0.5 object-contain border border-amber-300/60"
                />
                <span className="text-xs font-semibold text-amber-500 dark:text-amber-300">
                  FASHART BUSINESS
                </span>
              </div>
            </div>

            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl">{t.chooseDomainTitle}</h2>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-sky-200/80'}`}>
                {t.chooseDomainSubtitle}
              </p>
            </div>

            {/* Universe Switcher: Arts (16) vs Global Business (14) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setUniverseTab('art');
                  if (getCategoryUniverse(selectedCategory) !== 'art') {
                    setSelectedCategory(ART_CATEGORIES[0]);
                  }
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
                <span>{t.artUniverseLabel} ({ART_CATEGORIES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUniverseTab('business');
                  if (getCategoryUniverse(selectedCategory) !== 'business') {
                    setSelectedCategory(BUSINESS_CATEGORIES[0]);
                  }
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
                <span>{t.businessUniverseLabel} ({BUSINESS_CATEGORIES.length})</span>
              </button>
            </div>

            {/* Domains Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
              {visibleDomains.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-3 rounded-xl text-left border transition-all flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-gradient-to-r from-blue-600/25 to-rose-500/20 border-rose-400 font-semibold'
                        : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400'
                          : 'bg-[#040D28] border-blue-400/20 text-sky-100 hover:border-blue-400/50'
                    }`}
                  >
                    <span className="text-xs">{getCategoryLabel(cat, lang)}</span>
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

            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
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
        )}
      </div>

      {/* Bottom Charismatic Characters: Stylish Waving Boy (Left) + Stylish Girl (Right) */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-3 sm:px-8 pt-1 pb-2 flex items-end justify-between pointer-events-none shrink-0">
        <div className="flex flex-col items-start">
          <CharismaticBoyIllustration isLight={isLight} />
        </div>
        <div className="flex flex-col items-end">
          <CharismaticGirlIllustration isLight={isLight} />
        </div>
      </div>
    </div>
  );
}
