import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Disc3,
  Heart,
  MessageCircle,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Music,
  Play,
  Plus,
  Share2,
  Shirt,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  FashionPost,
  formatCompactCount,
  formatWhatsappLink,
  formatWhatsappShareLink,
} from '../types/fashion';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';
import { FloralCorner } from './FloralFrame';

interface PassaleStageCardProps {
  post: FashionPost;
  isActive: boolean;
  isPaused: boolean;
  playbackRate?: 1 | 1.5 | 2;
  monochromeMode?: boolean;
  index: number;
  total: number;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowing: boolean;
  isOwnPost: boolean;
  isMuted: boolean;
  lang: AppLang;
  theme: AppTheme;
  onLangChange: (lang: AppLang) => void;
  onThemeChange: (theme: AppTheme) => void;
  onTogglePause: () => void;
  onToggleLike: (post: FashionPost) => void;
  onToggleBookmark: (post: FashionPost) => void;
  onToggleFollow: (authorId: string) => void;
  onOpenComments: () => void;
  onOpenDetails: () => void;
  onOpenPublish: () => void;
  onOpenMusicPicker: (post: FashionPost) => void;
  onShare: (post: FashionPost) => void;
  onCopyWhatsapp: (phone: string) => void;
  onSelectTag: (tag: string) => void;
}

export function PassaleStageCard({
  post,
  isActive,
  isPaused,
  playbackRate = 1,
  monochromeMode = false,
  index,
  total,
  isLiked,
  isBookmarked,
  isFollowing,
  isOwnPost,
  isMuted,
  lang,
  theme,
  onLangChange,
  onThemeChange,
  onTogglePause,
  onToggleLike,
  onToggleBookmark,
  onToggleFollow,
  onOpenComments,
  onOpenDetails,
  onOpenPublish,
  onOpenMusicPicker,
  onShare,
  onCopyWhatsapp,
  onSelectTag,
}: PassaleStageCardProps) {
  const t = UI_COPY[lang];
  const isLight = theme === 'light';

  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    setImageError(false);
    setAvatarError(false);
  }, [post.mediaUrl]);

  useEffect(() => {
    const v = videoRef.current;
    const a = audioRef.current;

    if (!isActive) {
      setProgress(0);
      setMenuOpen(false);
      setShareSheetOpen(false);
      if (v) {
        v.pause();
        v.currentTime = 0;
      }
      if (a) {
        a.pause();
        a.currentTime = 0;
      }
      return;
    }

    if (post.mediaType === 'video' && v) {
      v.playbackRate = playbackRate;
      if (isPaused) v.pause();
      else v.play().catch(() => {});
    }

    if (post.musicUrl && a) {
      a.muted = isMuted;
      if (isPaused) a.pause();
      else a.play().catch(() => {});
    }
  }, [isActive, isPaused, isMuted, playbackRate, post.mediaType, post.musicUrl]);

  useEffect(() => {
    if (!isActive || isPaused || post.mediaType === 'video') return;
    const interval = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.2 * playbackRate));
    }, 120);
    return () => window.clearInterval(interval);
  }, [isActive, isPaused, playbackRate, post.mediaType]);

  const handleStageTap = () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    if (shareSheetOpen) {
      setShareSheetOpen(false);
      return;
    }
    const now = Date.now();
    if (now - lastTapRef.current < 260) {
      if (!isLiked) onToggleLike(post);
      setShowHeartBurst(true);
      window.setTimeout(() => setShowHeartBurst(false), 650);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    onTogglePause();
  };

  const firstName = post.authorName.trim().split(' ')[0] || post.authorName;
  const initials = post.authorName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const whatsappContactUrl = post.contactWhatsapp
    ? formatWhatsappLink(post.contactWhatsapp, post.category)
    : '';
  const whatsappShareUrl = formatWhatsappShareLink(
    post,
    typeof window !== 'undefined' ? window.location.href : 'https://fashart.business',
  );

  return (
    <article
      className={`relative flex flex-col h-full w-full max-w-[440px] mx-auto rounded-3xl overflow-hidden border shadow-2xl transition-colors ${
        isLight
          ? 'bg-white border-blue-200 ring-1 ring-inset ring-rose-300/45 shadow-blue-900/15'
          : 'bg-[#071436] border-blue-400/35 ring-1 ring-inset ring-rose-400/35 shadow-blue-950/80'
      }`}
      aria-label={`Passale — ${post.authorName}`}
    >
      {/* Simple & Elegant Floral Corner Borders */}
      <FloralCorner position="top-left" />
      <FloralCorner position="top-right" />
      <FloralCorner position="bottom-left" />
      <FloralCorner position="bottom-right" />

      {/* Synced Custom Music Track (<audio>) */}
      {post.musicUrl && (
        <audio ref={audioRef} src={post.musicUrl} loop muted={isMuted} preload="metadata" />
      )}

      {/* Main Stage (matching sketch 2 overlays cleanly inside card) */}
      <div
        onClick={handleStageTap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            onTogglePause();
          }
        }}
        aria-label={isPaused ? t.play : t.pause}
        className={`relative flex-1 min-h-0 cursor-pointer overflow-hidden ${
          isLight ? 'bg-slate-900' : 'bg-[#040C24]'
        }`}
      >
        {post.mediaType === 'video' && !imageError ? (
          <video
            ref={videoRef}
            src={post.mediaUrl}
            loop
            autoPlay={isActive && !isPaused}
            playsInline
            muted={Boolean(post.musicUrl) || isMuted}
            onError={() => setImageError(true)}
            onTimeUpdate={() => {
              const v = videoRef.current;
              if (v && v.duration) setProgress((v.currentTime / v.duration) * 100);
            }}
            className={`w-full h-full object-cover ${monochromeMode ? 'grayscale contrast-110' : ''}`}
          />
        ) : !imageError ? (
          <img
            src={post.mediaUrl}
            alt={`${post.category} — ${post.caption}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover ${
              monochromeMode ? 'grayscale contrast-110' : ''
            } ${isActive ? 'animate-ken-burns' : ''} ${
              isPaused ? 'animate-ken-burns-paused' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#071436] via-[#0A1D4D] to-[#280D2B]">
            <Shirt className="w-12 h-12 text-rose-400 mb-3" strokeWidth={1.25} />
            <p className="font-editorial text-3xl text-white mb-2">
              {getCategoryLabel(post.category, lang)}
            </p>
            <p className="text-xs text-sky-200/80 max-w-xs">{post.caption}</p>
          </div>
        )}

        {/* Top-Left Subtle Domain + Counter Badge */}
        <div
          className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onOpenDetails}
            className="px-2.5 py-1 rounded-full bg-[#040C24]/70 backdrop-blur-md border border-blue-400/35 text-[11px] font-medium text-sky-100 hover:border-rose-400 transition-colors flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>{getCategoryLabel(post.category, lang)}</span>
            <span className="text-sky-300/75 font-mono-tabular">
              {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
            </span>
          </button>
        </div>

        {/* Top-Right: `...` Menu + Oval Creator Portrait + First Name (matching sketch 2) */}
        <div
          className="absolute top-3 right-3 z-30 flex flex-col items-center gap-1.5 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-8 h-6 rounded-full bg-[#040C24]/65 backdrop-blur-md border border-white/25 text-white flex items-center justify-center hover:bg-blue-900/70 transition-colors"
              aria-label="Options FR/EN et thème"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                className={`absolute right-0 mt-1.5 w-44 rounded-2xl border p-2 shadow-2xl space-y-1.5 z-40 ${
                  isLight
                    ? 'bg-white border-blue-200 text-slate-800'
                    : 'bg-[#071436] border-blue-400/35 text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1 px-1.5 py-1 text-[11px]">
                  <span className="opacity-75">Langue</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onLangChange('fr')}
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        lang === 'fr' ? 'bg-blue-600 text-white' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      FR
                    </button>
                    <button
                      type="button"
                      onClick={() => onLangChange('en')}
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        lang === 'en' ? 'bg-blue-600 text-white' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onThemeChange(isLight ? 'dark' : 'light');
                    setMenuOpen(false);
                  }}
                  className="w-full px-2 py-1.5 rounded-lg text-[11px] font-medium flex items-center justify-between hover:bg-blue-500/15"
                >
                  <span>{isLight ? t.darkMode : t.lightMode}</span>
                  {isLight ? (
                    <Moon className="w-3.5 h-3.5 text-blue-600" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                  )}
                </button>
                {post.contactWhatsapp && (
                  <button
                    type="button"
                    onClick={() => {
                      onCopyWhatsapp(post.contactWhatsapp);
                      setMenuOpen(false);
                    }}
                    className="w-full px-2 py-1.5 rounded-lg text-[11px] font-medium flex items-center justify-between hover:bg-blue-500/15"
                  >
                    <span>{t.copyNumber} WhatsApp</span>
                    <Copy className="w-3.5 h-3.5 text-rose-400" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Oval Creator Portrait + First Name (e.g. Helena) */}
          <button
            type="button"
            onClick={onOpenDetails}
            className="flex flex-col items-center gap-1 group"
            title={post.authorName}
          >
            <div className="w-12 h-14 rounded-full p-0.5 bg-gradient-to-b from-amber-300 via-rose-400 to-blue-600 shadow-lg overflow-hidden">
              {post.mediaType === 'image' && !imageError && !avatarError ? (
                <img
                  src={post.mediaUrl}
                  alt={post.authorName}
                  onError={() => setAvatarError(true)}
                  className="w-full h-full rounded-full object-cover bg-[#05102E]"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#0B1F54] to-[#260D2A] flex items-center justify-center text-white font-editorial text-lg font-semibold">
                  {initials}
                </div>
              )}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#040C24]/70 backdrop-blur-sm text-[11px] font-semibold text-white shadow-sm max-w-[82px] truncate group-hover:text-amber-300 transition-colors">
              {firstName}
            </span>
          </button>
        </div>

        {/* Right-Side Vertical Social & Contact Rail (matching sketch 2: +/Remix, Bookmark, Share, WhatsApp, Comments, Heart) */}
        <div
          className="absolute right-2.5 bottom-24 z-20 flex flex-col items-center gap-2.5 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Publish Photo / Video */}
          <button
            type="button"
            onClick={onOpenPublish}
            className="w-9 h-9 rounded-full bg-[#040C24]/75 backdrop-blur-md border border-blue-400/45 text-white hover:border-amber-300 flex items-center justify-center transition-colors shadow-md"
            aria-label={t.navPublish}
            title={t.navPublish}
          >
            <Plus className="w-4 h-4 text-amber-300" />
          </button>

          {/* Bookmark */}
          <button
            type="button"
            onClick={() => onToggleBookmark(post)}
            className="flex flex-col items-center gap-0.5 text-white"
            aria-label={t.save}
          >
            <div
              className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${
                isBookmarked
                  ? 'bg-amber-400/25 border-amber-300 text-amber-300'
                  : 'bg-[#040C24]/70 border-white/25 text-white hover:border-amber-300'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-300' : ''}`} />
            </div>
            <span className="text-[10px] font-mono-tabular drop-shadow">
              {formatCompactCount(post.savesCount)}
            </span>
          </button>

          {/* Share Menu Trigger (TikTok Pro Share + WhatsApp) */}
          <button
            type="button"
            onClick={() => setShareSheetOpen((prev) => !prev)}
            className="w-9 h-9 rounded-full bg-[#040C24]/70 backdrop-blur-md border border-white/25 text-white hover:border-sky-300 flex items-center justify-center transition-colors"
            aria-label={t.share}
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* Universal Send / Contact WhatsApp Pill */}
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white text-[10px] font-bold flex items-center gap-1 shadow-lg border border-emerald-200/40 transition-opacity"
            title={
              lang === 'en'
                ? 'Send this post on WhatsApp'
                : 'Envoyer ce poste sur WhatsApp'
            }
          >
            <MessageSquare className="w-3 h-3" />
            <span>WhatsApp</span>
          </a>

          {/* Comments */}
          <button
            type="button"
            onClick={onOpenComments}
            className="flex flex-col items-center gap-0.5 text-white"
            aria-label={t.comments}
          >
            <div className="w-9 h-9 rounded-full bg-[#040C24]/70 backdrop-blur-md border border-white/25 text-white hover:border-rose-300 flex items-center justify-center transition-colors">
              <MessageCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-mono-tabular drop-shadow">
              {formatCompactCount(post.commentsCount)}
            </span>
          </button>

          {/* Heart Like */}
          <button
            type="button"
            onClick={() => onToggleLike(post)}
            className="flex flex-col items-center gap-0.5 text-white"
            aria-label="Like"
          >
            <div
              className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${
                isLiked
                  ? 'bg-rose-500/30 border-rose-400 text-rose-400'
                  : 'bg-[#040C24]/70 border-white/25 text-white hover:border-rose-400'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
            </div>
            <span className="text-[10px] font-mono-tabular drop-shadow">
              {formatCompactCount(post.likesCount)}
            </span>
          </button>
        </div>

        {/* Bottom Scrim & Creator Bottom Row (matching sketch 2: [H] @Styliste_Ima [S'abonner] + Caption + Music) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#020718]/95 via-[#020718]/60 to-transparent" />
        <div
          className="absolute inset-x-3.5 bottom-3 z-20 space-y-2 pointer-events-auto pr-16"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-xs sm:text-sm text-white leading-snug line-clamp-2 drop-shadow-sm">
            {post.caption}
          </p>

          {post.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap text-[11px] text-rose-200">
              {post.tags.slice(0, 3).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag(tag)}
                  className="hover:text-white transition-colors font-medium"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* Account Initial + @handle + S'abonner + Music Track Pill */}
          <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onOpenDetails}
                className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-rose-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0 border border-white/40"
                title={t.account}
              >
                {initials[0]}
              </button>
              <span className="text-xs font-semibold text-white truncate max-w-[130px]">
                {post.authorHandle}
              </span>
              {!isOwnPost && (
                <button
                  type="button"
                  onClick={() => onToggleFollow(post.authorId)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all shrink-0 ${
                    isFollowing
                      ? 'bg-white/20 text-white border border-white/30'
                      : 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm hover:opacity-95'
                  }`}
                >
                  {isFollowing && <Check className="w-3 h-3" />}
                  <span>{isFollowing ? t.followed : t.follow}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenMusicPicker(post)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#040C24]/80 border border-amber-300/40 hover:border-amber-300 text-[10px] text-amber-200 max-w-[175px] transition-colors"
              title={
                lang === 'en' ? 'Change or add music' : 'Changer ou ajouter une musique'
              }
            >
              <Disc3
                className={`w-3 h-3 text-amber-300 shrink-0 ${
                  isActive ? 'animate-spin-disc' : ''
                } ${isPaused ? 'animate-spin-disc-paused' : ''}`}
              />
              <span className="truncate">{post.soundTitle}</span>
              <Music className="w-2.5 h-2.5 text-rose-300 shrink-0" />
            </button>
          </div>
        </div>

        {/* TikTok-Pro Share & Send to WhatsApp Sheet */}
        {shareSheetOpen && (
          <div
            className="absolute inset-x-3 bottom-3 z-40 rounded-2xl border border-blue-400/40 bg-[#05102E]/96 backdrop-blur-xl p-4 shadow-2xl space-y-2.5 text-white pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-amber-300">
                {lang === 'en'
                  ? 'Share & WhatsApp Pro'
                  : 'Partager & Envoyer sur WhatsApp'}
              </p>
              <button
                type="button"
                onClick={() => setShareSheetOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white text-xs font-semibold flex items-center justify-between"
              >
                <span>
                  {lang === 'en'
                    ? 'Send this post on WhatsApp'
                    : 'Envoyer ce poste sur WhatsApp'}
                </span>
                <MessageSquare className="w-4 h-4" />
              </a>

              {whatsappContactUrl && (
                <a
                  href={whatsappContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#0B1C4A] hover:bg-blue-900 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center justify-between"
                >
                  <span>
                    {lang === 'en'
                      ? `Contact ${firstName} (${post.contactWhatsapp})`
                      : `Contacter ${firstName} (${post.contactWhatsapp})`}
                  </span>
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  onShare(post);
                  setShareSheetOpen(false);
                }}
                className="w-full py-2 px-3.5 rounded-xl bg-[#0B1C4A] hover:bg-blue-900 border border-blue-400/30 text-sky-100 text-xs font-medium flex items-center justify-between"
              >
                <span>{lang === 'en' ? 'Copy post link' : 'Copier le lien du poste'}</span>
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Smaller Compact Golden & Sparkling Center Pause Indicator */}
        {isPaused && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-16 h-16 rounded-full bg-amber-400/25 blur-xl animate-pulse" />
              <svg
                viewBox="0 0 140 140"
                className="w-20 h-20 drop-shadow-[0_0_16px_rgba(251,191,36,0.92)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="fashartGoldPause" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="50%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>
                <path
                  d="M70 12 L76 62 L126 70 L76 78 L70 128 L64 78 L14 70 L64 62 Z"
                  fill="url(#fashartGoldPause)"
                  fillOpacity="0.26"
                />
                <circle
                  cx="70"
                  cy="70"
                  r="30"
                  fill="none"
                  stroke="url(#fashartGoldPause)"
                  strokeWidth="1.6"
                  strokeDasharray="3 5"
                />
                <circle cx="30" cy="34" r="2.4" fill="#FEF08A" />
                <circle cx="110" cy="34" r="2" fill="#FDE047" />
                <circle cx="106" cy="106" r="2.2" fill="#FBBF24" />
              </svg>

              <div className="absolute flex items-center justify-center">
                <Play className="w-6 h-6 text-amber-300 fill-amber-200 translate-x-0.5 drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]" />
              </div>

              <Sparkles className="absolute top-0 right-2 w-3.5 h-3.5 text-amber-200 animate-pulse" />
            </div>
          </div>
        )}

        {showHeartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="w-20 h-20 text-rose-500 fill-rose-500 drop-shadow-2xl animate-ping" />
          </div>
        )}

        {/* Hairline Blue-Gold-Rose Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-blue-950/80 z-30">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-amber-400 to-rose-500 transition-[width] duration-150"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>
    </article>
  );
}
