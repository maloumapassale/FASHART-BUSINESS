import { useMemo, useState } from 'react';
import {
  Check,
  Film,
  Image as ImageIcon,
  MapPin,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  FashionPost,
  formatCompactCount,
  formatWhatsappLink,
  PublicCreatorProfile,
} from '../types/fashion';
import { CURATED_CREATORS } from '../data/curatedLooks';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';

interface CreatorPortfolioModalProps {
  authorId: string | null;
  allPosts: FashionPost[];
  isFollowing: boolean;
  isOwnProfile: boolean;
  lang: AppLang;
  theme: AppTheme;
  onClose: () => void;
  onToggleFollow: (authorId: string) => void;
  onOpenPostInFeed: (postId: string) => void;
}

export function CreatorPortfolioModal({
  authorId,
  allPosts,
  isFollowing,
  isOwnProfile,
  lang,
  theme,
  onClose,
  onToggleFollow,
  onOpenPostInFeed,
}: CreatorPortfolioModalProps) {
  const [tab, setTab] = useState<'all' | 'video' | 'image'>('all');

  const creatorPosts = useMemo(
    () => (authorId ? allPosts.filter((p) => p.authorId === authorId) : []),
    [allPosts, authorId],
  );

  const profile: PublicCreatorProfile | null = useMemo(() => {
    if (!authorId) return null;
    if (CURATED_CREATORS[authorId]) return CURATED_CREATORS[authorId];
    const lead = creatorPosts[0];
    if (!lead) return null;
    return {
      uid: authorId,
      handle: lead.authorHandle,
      displayName: lead.authorName,
      bio:
        lang === 'en'
          ? `Creator & Entrepreneur active in ${lead.category} (${lead.city}).`
          : `Créateur & Entrepreneur actif en ${lead.category} (${lead.city}).`,
      styleSignature: lead.category,
      isPublic: true,
      followersCount: Math.max(1200, Math.round(lead.likesCount / 3)),
      followingCount: 120,
      createdAtMs: lead.createdAtMs,
    };
  }, [authorId, creatorPosts, lang]);

  const filteredPosts = useMemo(() => {
    if (tab === 'all') return creatorPosts;
    return creatorPosts.filter((p) => p.mediaType === tab);
  }, [creatorPosts, tab]);

  if (!authorId || !profile) return null;

  const isLight = theme === 'light';
  const t = UI_COPY[lang];
  const leadPost = creatorPosts[0];
  const whatsappNumber = creatorPosts.find((p) => p.contactWhatsapp)?.contactWhatsapp || '';
  const totalLikes = creatorPosts.reduce((sum, p) => sum + p.likesCount, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020716]/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-4xl max-h-[90dvh] rounded-3xl border overflow-hidden flex flex-col shadow-2xl ${
          isLight
            ? 'bg-white border-blue-200 text-slate-900'
            : 'bg-[#071436] border-amber-300/40 text-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Creator Header */}
        <div
          className={`px-5 py-4 border-b flex items-start justify-between gap-4 shrink-0 ${
            isLight
              ? 'border-blue-100 bg-gradient-to-r from-blue-50 via-white to-amber-50'
              : 'border-blue-400/20 bg-gradient-to-r from-[#091844] via-[#061233] to-[#230b29]'
          }`}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-amber-300/80 bg-[#040D28] shrink-0 flex items-center justify-center shadow-lg">
              {leadPost?.mediaType === 'image' ? (
                <img
                  src={leadPost.mediaUrl}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-editorial text-2xl font-bold text-amber-300">
                  {profile.displayName.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-editorial text-2xl leading-none truncate">
                  {profile.displayName}
                </h2>
                <span className="text-xs font-semibold text-amber-500 dark:text-amber-300">
                  {profile.handle}
                </span>
              </div>
              <p className="text-xs font-medium text-rose-500 dark:text-rose-300 flex items-center gap-2 flex-wrap">
                {profile.profileStatus && (
                  <span className="font-semibold text-amber-500 dark:text-amber-300">
                    {profile.profileStatus}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {profile.styleSignature}
                </span>
                {leadPost?.city && (
                  <span className="inline-flex items-center gap-1 opacity-80">
                    <MapPin className="w-3 h-3" />
                    {leadPost.city}
                  </span>
                )}
              </p>
              <p className={`text-xs leading-relaxed line-clamp-2 ${isLight ? 'text-slate-600' : 'text-sky-100/85'}`}>
                {profile.bio}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-blue-500/15 shrink-0"
            aria-label={t.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats + Follow / WhatsApp Actions */}
        <div
          className={`px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
            isLight ? 'border-blue-100 bg-slate-50/70' : 'border-blue-400/15 bg-[#050E2A]'
          }`}
        >
          <div className="flex items-center gap-5 text-xs">
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono-tabular font-bold">
                {formatCompactCount(profile.followersCount)}
              </span>
              <span className="opacity-70">{lang === 'en' ? 'Followers' : 'Abonnés'}</span>
            </div>
            <div>
              <span className="font-mono-tabular font-bold mr-1">
                {creatorPosts.length}
              </span>
              <span className="opacity-70">{lang === 'en' ? 'Works' : 'Réalisations'}</span>
            </div>
            <div>
              <span className="font-mono-tabular font-bold mr-1 text-rose-400">
                {formatCompactCount(totalLikes)}
              </span>
              <span className="opacity-70">♥</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOwnProfile && (
              <button
                type="button"
                onClick={() => onToggleFollow(authorId)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isFollowing
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40'
                    : 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm'
                }`}
              >
                {isFollowing ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isFollowing ? t.followed : t.follow}</span>
              </button>
            )}
            {whatsappNumber && (
              <a
                href={formatWhatsappLink(whatsappNumber, profile.styleSignature)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#075E54] via-[#25D366] to-emerald-400 text-white text-xs font-bold shadow-sm hover:brightness-105 transition-all"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 pt-3 pb-2 flex items-center gap-2 shrink-0">
          {(
            [
              { id: 'all', label: `${t.allDomains} (${creatorPosts.length})` },
              {
                id: 'video',
                label: `${t.videosOnly} (${creatorPosts.filter((p) => p.mediaType === 'video').length})`,
              },
              {
                id: 'image',
                label: `Photos (${creatorPosts.filter((p) => p.mediaType === 'image').length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950'
                  : isLight
                    ? 'bg-slate-100 text-slate-700 hover:bg-blue-50'
                    : 'bg-[#040D28] text-sky-200 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-1">
          {filteredPosts.length === 0 ? (
            <div className="py-12 text-center text-xs opacity-70">
              {t.emptyFilterTitle}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {filteredPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => {
                    onOpenPostInFeed(post.id);
                    onClose();
                  }}
                  className={`group text-left rounded-2xl overflow-hidden border transition-all hover:border-amber-400 flex flex-col shadow-md ${
                    isLight
                      ? 'bg-white border-blue-200 text-slate-900'
                      : 'bg-[#040D28] border-blue-400/25 text-white'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
                    {post.mediaType === 'video' ? (
                      <video
                        src={post.mediaUrl}
                        muted
                        loop
                        playsInline
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                        onMouseLeave={(e) => e.currentTarget.pause()}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <img
                        src={post.mediaUrl}
                        alt={post.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-black/70 border border-white/15 text-[10px] font-medium text-white flex items-center gap-1">
                      {post.mediaType === 'video' ? (
                        <>
                          <Film className="w-3 h-3 text-rose-400" />
                          <span>Vidéo</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-3 h-3 text-amber-300" />
                          <span>Photo</span>
                        </>
                      )}
                    </span>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white">
                      <span className="truncate font-medium text-amber-300">
                        {getCategoryLabel(post.category, lang)}
                      </span>
                      <span className="font-mono-tabular shrink-0">
                        {formatCompactCount(post.likesCount)} ♥
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 space-y-1">
                    <p className="text-xs line-clamp-2 leading-snug">{post.caption}</p>
                    <p className="text-[10px] opacity-65 truncate">♪ {post.soundTitle}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
