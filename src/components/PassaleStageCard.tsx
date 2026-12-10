import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Contrast,
  Disc3,
  Film,
  Heart,
  MessageCircle,
  MoreVertical,
  Music,
  Play,
  Share2,
  Shirt,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FashionPost,
  formatCompactCount,
  formatWhatsappShareLink,
} from '../types/fashion';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';

interface PassaleStageCardProps {
  post: FashionPost;
  isActive: boolean;
  isPaused: boolean;
  playbackRate: 1 | 1.5 | 2;
  monochromeMode: boolean;
  mediaFilter: 'all' | 'video' | 'image';
  index: number;
  total: number;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowing: boolean;
  isOwnPost: boolean;
  isMuted: boolean;
  lang: AppLang;
  theme: AppTheme;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onToggleMonochrome: () => void;
  onToggleVideosOnly: () => void;
  onToggleLike: (post: FashionPost) => void;
  onToggleBookmark: (post: FashionPost) => void;
  onToggleFollow: (authorId: string) => void;
  onOpenComments: () => void;
  onOpenDetails: () => void;
  onOpenAi: () => void;
  onOpenMusicPicker: (post: FashionPost) => void;
  onOpenShare: (post: FashionPost) => void;
  onOpenAuthorPortfolio?: (authorId: string) => void;
  onDeletePost?: (post: FashionPost) => void;
}

export function PassaleStageCard({
  post,
  isActive,
  isPaused,
  playbackRate,
  monochromeMode,
  mediaFilter,
  index,
  total,
  isLiked,
  isBookmarked,
  isFollowing,
  isOwnPost,
  isMuted,
  lang,
  onTogglePause,
  onToggleMute,
  onCycleSpeed,
  onToggleMonochrome,
  onToggleVideosOnly,
  onToggleLike,
  onToggleBookmark,
  onToggleFollow,
  onOpenComments,
  onOpenDetails,
  onOpenAi,
  onOpenMusicPicker,
  onOpenShare,
  onOpenAuthorPortfolio,
  onDeletePost,
}: PassaleStageCardProps) {
  const t = UI_COPY[lang];

  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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

  const initials = post.authorName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const whatsappShareUrl = formatWhatsappShareLink(
    post,
    typeof window !== 'undefined' ? window.location.href : 'https://fashart.business',
  );

  return (
    <article
      className="relative flex flex-col h-full w-full overflow-hidden bg-black"
      aria-label={`Passale — ${post.authorName}`}
    >
      {/* Synced Custom Music Track */}
      {post.musicUrl && (
        <audio ref={audioRef} src={post.musicUrl} loop muted={isMuted} preload="metadata" />
      )}

      {/* Clean Full-Frame Media Stage */}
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
        className="relative flex-1 min-h-0 cursor-pointer overflow-hidden bg-black"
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
          <img loading="lazy" decoding="async"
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

        {/* Top-Left Minimal Sound & Category */}
        <div
          className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onToggleMute}
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition-colors"
            aria-label={isMuted ? t.soundOn : t.soundOff}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <span className="px-2.5 py-1 rounded-full bg-black/45 border border-white/15 backdrop-blur-md text-[11px] font-medium text-white/95 shadow-sm">
            {getCategoryLabel(post.category, lang)} · {index + 1}/{total}
          </span>
        </div>

        {/* Top-Right Compact More Options Menu (Speed, B&W, Videos, Details, AI, Delete) */}
        <div
          className="absolute top-3 right-3 z-30 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition-colors"
            aria-label="Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-2xl border border-white/15 bg-[#09122c]/95 backdrop-blur-xl p-1.5 shadow-2xl space-y-1 text-white z-40">
              <button
                type="button"
                onClick={() => {
                  onOpenDetails();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 hover:bg-white/10"
              >
                <Shirt className="w-4 h-4 text-sky-300" />
                <span>{t.details}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenAi();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 hover:bg-white/10 text-amber-300 font-semibold"
              >
                <Sparkles className="w-4 h-4" />
                <span>FASHART IA</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onCycleSpeed();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between hover:bg-white/10"
              >
                <span>{lang === 'en' ? 'Playback speed' : 'Vitesse'}</span>
                <span className="font-mono-tabular font-bold text-sky-300">{playbackRate}x</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleVideosOnly();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-rose-400" />
                  <span>{t.videosOnly}</span>
                </span>
                {mediaFilter === 'video' && <Check className="w-3.5 h-3.5 text-rose-400" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleMonochrome();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Contrast className="w-4 h-4" />
                  <span>{t.bwMode}</span>
                </span>
                {monochromeMode && <Check className="w-3.5 h-3.5 text-amber-300" />}
              </button>
              {isOwnPost && onDeletePost && (
                <button
                  type="button"
                  onClick={() => {
                    onDeletePost(post);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Delete' : 'Supprimer'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* Right-Side Vertical Action Column Positioned Compactly Above Slim Bottom Bar */}
        <div
          className="absolute right-3 sm:right-5 bottom-[52px] z-20 flex flex-col items-center gap-2 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Like */}
          <button
            type="button"
            onClick={() => onToggleLike(post)}
            className="flex flex-col items-center gap-0.5 text-white group"
            aria-label="J'aime"
          >
            <div
              className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all active:scale-90 ${
                isLiked
                  ? 'bg-rose-500/30 border-rose-400/60 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                  : 'bg-black/40 border-white/15 hover:bg-black/60'
              }`}
            >
              <Heart className={`w-4.5 h-4.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            </div>
            <span className="text-[10px] font-semibold drop-shadow tabular-nums">
              {formatCompactCount(post.likesCount)}
            </span>
          </button>

          {/* Comments */}
          <button
            type="button"
            onClick={onOpenComments}
            className="flex flex-col items-center gap-0.5 text-white"
            aria-label={t.comments}
          >
            <div className="w-9 h-9 rounded-full bg-black/40 border border-white/15 backdrop-blur-md hover:bg-black/60 flex items-center justify-center transition-all active:scale-90">
              <MessageCircle className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-semibold drop-shadow tabular-nums">
              {formatCompactCount(post.commentsCount)}
            </span>
          </button>

          {/* Compact Refined WhatsApp Direct Contact */}
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-0.5 text-white group"
            title={
              lang === 'en' ? 'Send this post on WhatsApp' : 'Envoyer ce poste sur WhatsApp'
            }
          >
            <div className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-emerald-400/55 text-emerald-300 flex items-center justify-center group-hover:bg-emerald-500/25 group-hover:border-emerald-300 transition-all active:scale-90 shadow-[0_0_10px_rgba(16,185,129,0.28)]">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-current"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.24 1.07-2.54c.28-.3.61-.38.81-.38h.59c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.17 1.38 2.47 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.12.08.73-.16 1.41z" />
              </svg>
            </div>
            <span className="text-[9px] font-semibold tracking-wide text-emerald-300/90 drop-shadow">
              WA
            </span>
          </a>

          {/* Share */}
          <button
            type="button"
            onClick={() => onOpenShare(post)}
            className="flex flex-col items-center gap-0.5 text-white"
            aria-label={t.share}
          >
            <div className="w-9 h-9 rounded-full bg-black/40 border border-white/15 backdrop-blur-md hover:bg-black/60 flex items-center justify-center transition-all active:scale-90">
              <Share2 className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-medium drop-shadow">{t.share}</span>
          </button>

          {/* Bookmark */}
          <button
            type="button"
            onClick={() => onToggleBookmark(post)}
            className="flex flex-col items-center gap-0.5 text-white"
            aria-label={t.save}
          >
            <div
              className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all active:scale-90 ${
                isBookmarked
                  ? 'bg-amber-400/25 border-amber-300/60 text-amber-300'
                  : 'bg-black/40 border-white/15 hover:bg-black/60'
              }`}
            >
              <Bookmark className={`w-4.5 h-4.5 ${isBookmarked ? 'fill-amber-300' : ''}`} />
            </div>
            <span className="text-[10px] font-semibold drop-shadow tabular-nums">
              {formatCompactCount(post.savesCount)}
            </span>
          </button>

          {/* Music Studio Disc */}
          <button
            type="button"
            onClick={() => onOpenMusicPicker(post)}
            className="flex flex-col items-center gap-1 text-white"
            title={lang === 'en' ? 'Change or add music' : 'Changer ou ajouter une musique'}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 via-rose-500 to-amber-400 border border-amber-200/70 flex items-center justify-center shadow-md overflow-hidden">
              <Disc3
                className={`w-4.5 h-4.5 text-white ${isActive ? 'animate-spin-disc' : ''} ${
                  isPaused ? 'animate-spin-disc-paused' : ''
                }`}
              />
            </div>
          </button>
        </div>

        {/* Bottom-Left Creator & Title Block */}
        <div
          className="absolute inset-x-3.5 sm:inset-x-6 bottom-[52px] z-20 pr-16 space-y-1.5 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Avatar + @handle (click to browse creator portfolio) + Crisp White Follow Button */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() =>
                onOpenAuthorPortfolio ? onOpenAuthorPortfolio(post.authorId) : onOpenDetails()
              }
              title={
                lang === 'en'
                  ? `View ${post.authorName}'s portfolio`
                  : `Voir le portfolio de ${post.authorName}`
              }
              className="flex items-center gap-2 min-w-0 group text-left"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border border-amber-300/70 bg-[#071436] shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-[0_0_10px_rgba(251,191,36,0.35)]">
                {post.mediaType === 'image' && !imageError && !avatarError ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={post.mediaUrl}
                    alt={post.authorName}
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials[0]
                )}
              </div>
              <span className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors truncate max-w-[150px]">
                {post.authorHandle}
              </span>
            </button>
            {!isOwnPost && (
              <button
                type="button"
                onClick={() => onToggleFollow(post.authorId)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                  isFollowing
                    ? 'bg-white/20 text-white border border-white/30'
                    : 'bg-white text-slate-950 hover:bg-white/90'
                }`}
              >
                {isFollowing ? t.followed : t.follow}
              </button>
            )}
          </div>

          {/* Clean Caption */}
          <p className="text-sm text-white font-medium leading-snug line-clamp-2">
            {post.caption}
          </p>

          {/* Prominent Music Selector / Importer Pill */}
          <button
            type="button"
            onClick={() => onOpenMusicPicker(post)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 hover:bg-black/75 border border-amber-300/45 text-xs text-white hover:text-amber-200 transition-all max-w-full shadow-md"
          >
            <Music className="w-3 h-3 text-amber-300 shrink-0" />
            <span className="truncate font-medium">{post.soundTitle}</span>
            <span className="text-[10px] font-bold text-amber-300 shrink-0 pl-1 border-l border-white/20">
              {lang === 'en' ? 'Change' : 'Choisir'}
            </span>
          </button>
        </div>

        {/* Structure-Free Celestial Light & Prism Magic Pause (Zero Box, Zero Circle, Pure Floating Light) */}
        {isPaused && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              {/* Soft Feathered Multi-Hue Starlight Mist (No Hard Edges) */}
              <div
                aria-hidden="true"
                className="animate-magic-star-halo absolute w-24 h-24 bg-[radial-gradient(circle,_rgba(255,255,255,0.65)_0%,_rgba(251,191,36,0.45)_22%,_rgba(56,189,248,0.28)_45%,_rgba(244,63,94,0)_72%)] blur-md"
              />

              {/* Anamorphic Crossing Celestial Light Beams */}
              <div aria-hidden="true" className="animate-magic-star-flare absolute flex items-center justify-center">
                <span className="absolute w-20 h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent opacity-95 shadow-[0_0_12px_#fbbf24]" />
                <span className="absolute w-[1.5px] h-20 bg-gradient-to-b from-transparent via-amber-200 to-transparent opacity-90 shadow-[0_0_12px_#38bdf8]" />
                <span className="absolute w-12 h-[1px] rotate-45 bg-gradient-to-r from-transparent via-sky-200 to-transparent opacity-80" />
                <span className="absolute w-12 h-[1px] -rotate-45 bg-gradient-to-r from-transparent via-rose-200 to-transparent opacity-80" />
              </div>

              {/* Weightless Drifting Starlight Glints */}
              <Sparkles
                aria-hidden="true"
                className="absolute -top-4 -right-4 w-3 h-3 text-amber-200 drop-shadow-[0_0_10px_rgba(251,191,36,1)] animate-sparkle"
              />
              <Sparkles
                aria-hidden="true"
                className="absolute -bottom-3.5 -left-4 w-2.5 h-2.5 text-sky-200 drop-shadow-[0_0_10px_rgba(56,189,248,1)] animate-sparkle"
              />

              {/* Pure Floating Luminous Filament Glyph — Zero Structure Around It */}
              <Play className="relative w-5 h-5 text-white/95 fill-white/80 translate-x-[1px] drop-shadow-[0_0_6px_rgba(255,255,255,1)] drop-shadow-[0_0_16px_rgba(251,191,36,0.95)] drop-shadow-[0_0_30px_rgba(56,189,248,0.9)]" />
            </div>
          </div>
        )}

        {showHeartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="w-20 h-20 text-rose-500 fill-rose-500 drop-shadow-2xl animate-ping" />
          </div>
        )}

        {/* Hairline Progress Bar Glued Directly Above Slim Bottom Dock */}
        <div className="absolute bottom-11 left-0 right-0 h-[2.5px] bg-white/15 z-30">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-blue-500 transition-[width] duration-150"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>
    </article>
  );
}
