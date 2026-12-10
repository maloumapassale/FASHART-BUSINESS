import { Film, Search, Sparkles, Star, X } from 'lucide-react';
import {
  ART_CATEGORIES,
  BUSINESS_CATEGORIES,
  CategoryUniverse,
  FASHION_CATEGORIES,
  FashionCategory,
  FashionPost,
  formatCompactCount,
  getCategoryUniverse,
} from '../types/fashion';
import {
  ALL_DOMAIN_FAMILIES,
  getSpecialtyShowcaseMeta,
  TOTAL_ART_SPECIALTIES,
  TOTAL_BUSINESS_SPECIALTIES,
} from '../data/domainsDirectory';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';
import { FloralCorner } from './FloralFrame';

interface ExploreGridViewProps {
  posts: FashionPost[];
  selectedUniverse: CategoryUniverse;
  selectedCategory: FashionCategory | 'Toutes';
  searchQuery: string;
  monochromeMode?: boolean;
  mediaFilter?: 'all' | 'video' | 'image';
  lang: AppLang;
  theme: AppTheme;
  onUniverseChange: (u: CategoryUniverse) => void;
  onMediaFilterChange?: (mode: 'all' | 'video' | 'image') => void;
  onSelectCategory: (cat: FashionCategory | 'Toutes') => void;
  onSearchChange: (q: string) => void;
  onOpenPostInFeed: (postId: string) => void;
  onOpenDirectory?: () => void;
  onOpenCreatorPortfolio?: (authorId: string) => void;
}

export function ExploreGridView({
  posts,
  selectedUniverse,
  selectedCategory,
  searchQuery,
  monochromeMode = false,
  mediaFilter = 'all',
  lang,
  theme,
  onUniverseChange,
  onMediaFilterChange,
  onSelectCategory,
  onSearchChange,
  onOpenPostInFeed,
  onOpenDirectory,
  onOpenCreatorPortfolio,
}: ExploreGridViewProps) {
  const totalDirectoryCount = TOTAL_ART_SPECIALTIES + TOTAL_BUSINESS_SPECIALTIES;
  const featuredAtlasCards = ALL_DOMAIN_FAMILIES.slice(0, 14).map((fam, idx) => {
    const spec =
      fam.id === 'art_music'
        ? 'Musique classique'
        : fam.id === 'art_fashion'
          ? 'Haute couture'
          : fam.specialties[0];
    return {
      fam,
      spec,
      meta: getSpecialtyShowcaseMeta(spec, fam, idx),
    };
  });
  const t = UI_COPY[lang];
  const isLight = theme === 'light';
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCategories =
    selectedUniverse === 'art'
      ? ART_CATEGORIES
      : selectedUniverse === 'business'
        ? BUSINESS_CATEGORIES
        : FASHION_CATEGORIES;

  const filtered = posts.filter((post) => {
    if (selectedUniverse !== 'all' && getCategoryUniverse(post.category) !== selectedUniverse) {
      return false;
    }
    const matchesCat = selectedCategory === 'Toutes' || post.category === selectedCategory;
    if (!matchesCat) return false;
    if (mediaFilter !== 'all' && post.mediaType !== mediaFilter) return false;
    if (!normalizedQuery) return true;
    return (
      post.caption.toLowerCase().includes(normalizedQuery) ||
      post.authorName.toLowerCase().includes(normalizedQuery) ||
      post.authorHandle.toLowerCase().includes(normalizedQuery) ||
      post.city.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery) ||
      post.season.toLowerCase().includes(normalizedQuery) ||
      post.piecesSummary.toLowerCase().includes(normalizedQuery) ||
      post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
    );
  });

  return (
    <section
      className={`flex-1 h-full w-full overflow-y-auto px-4 sm:px-8 pt-6 pb-24 ${
        isLight ? 'bg-[#F4F7FF] text-slate-900' : 'bg-[#03091B] text-white'
      }`}
    >
      <div className="w-full space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-blue-400/20 pb-5">
          <div>
            <p className={`text-xs font-medium mb-1 ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
              FASHART BUSINESS · {t.brandSubtitle}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl tracking-tight">
              {lang === 'en' ? 'Explore Art & Global Business' : 'Explorer les Arts & le Business'}
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            {onMediaFilterChange && (
              <div
                className={`flex items-center gap-1 p-1 border rounded-xl shrink-0 ${
                  isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-blue-400/25'
                }`}
              >
                {(
                  [
                    { id: 'all', label: t.allDomains },
                    { id: 'video', label: t.videosOnly },
                    { id: 'image', label: 'Photos' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onMediaFilterChange(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      mediaFilter === item.id
                        ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-900'
                          : 'text-sky-200/80 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className={`w-full border rounded-xl pl-10 pr-9 py-2.5 text-sm focus:outline-none focus:border-rose-400 ${
                  isLight
                    ? 'bg-white border-blue-200 text-slate-900 placeholder:text-slate-400'
                    : 'bg-[#071436] border-blue-400/25 text-white placeholder:text-sky-200/40'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 p-1"
                  aria-label="Clear"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Universe Switch + Category Tabs */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'all', label: t.allDomains },
                { id: 'art', label: t.artDomains },
                { id: 'business', label: t.businessDomains },
              ] as const
            ).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  onUniverseChange(u.id);
                  onSelectCategory('Toutes');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors border ${
                  selectedUniverse === u.id
                    ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent'
                    : isLight
                      ? 'bg-white border-blue-200 text-slate-700 hover:bg-blue-50'
                      : 'bg-[#071436] border-blue-400/25 text-sky-200 hover:text-white'
                }`}
              >
                {u.label}
              </button>
            ))}
            {onOpenDirectory && (
              <button
                type="button"
                onClick={onOpenDirectory}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors"
              >
                {lang === 'en' ? 'All Fields Directory (400+)' : 'Répertoire complet (400+)'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => onSelectCategory('Toutes')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === 'Toutes'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                  : isLight
                    ? 'bg-white text-slate-700 border border-blue-200'
                    : 'bg-[#071436] text-sky-200/80 hover:text-white border border-blue-400/20'
              }`}
            >
              {t.allDomains}
            </button>
            {visibleCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                    : isLight
                      ? 'bg-white text-slate-700 border border-blue-200'
                      : 'bg-[#071436] text-sky-200/80 hover:text-white border border-blue-400/20'
                }`}
              >
                {getCategoryLabel(category, lang)}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Star Showcase Strip for the 430 Global Art & Business Domains */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold flex items-center gap-1.5 text-amber-500 dark:text-amber-300">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>
                {lang === 'en'
                  ? `Global Stars & ${totalDirectoryCount} Art / Business Domains`
                  : `Stars Mondiales & ${totalDirectoryCount} Domaines Art / Business`}
              </span>
            </p>
            {onOpenDirectory && (
              <button
                type="button"
                onClick={onOpenDirectory}
                className="text-xs font-semibold text-blue-500 dark:text-sky-300 hover:underline"
              >
                {lang === 'en' ? `See all ${totalDirectoryCount} →` : `Explorer les ${totalDirectoryCount} →`}
              </button>
            )}
          </div>
          <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {featuredAtlasCards.map(({ fam, spec, meta }) => (
              <button
                key={`${fam.id}_${spec}`}
                type="button"
                onClick={() => {
                  onUniverseChange(fam.universe);
                  onSelectCategory(fam.coreCategory);
                }}
                className={`group w-40 shrink-0 rounded-2xl overflow-hidden border text-left transition-all hover:border-amber-400 ${
                  isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-blue-400/25'
                }`}
              >
                <div className="relative h-24 w-full overflow-hidden bg-slate-950">
                  <img
                    src={meta.imageUrl}
                    alt={`${spec} — ${meta.starExample}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/85 to-transparent" />
                  <span className="absolute bottom-1 left-2 right-2 text-[10px] font-semibold text-amber-200 truncate">
                    {spec}
                  </span>
                </div>
                <div className="p-2">
                  <p className="text-[10px] font-semibold truncate text-sky-600 dark:text-sky-300">
                    ★ {meta.starExample}
                  </p>
                  <p className="text-[9px] opacity-65 truncate">{meta.starCity}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            className={`py-20 text-center border rounded-2xl space-y-3 ${
              isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-blue-400/25'
            }`}
          >
            <Sparkles className="w-8 h-8 text-rose-400 mx-auto" strokeWidth={1.5} />
            <p className="text-base font-medium">{t.emptyFilterTitle}</p>
            <button
              type="button"
              onClick={() => {
                onUniverseChange('all');
                onSelectCategory('Toutes');
                onSearchChange('');
                onMediaFilterChange?.('all');
              }}
              className="mt-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-rose-500 text-xs text-white"
            >
              {t.emptyFilterAction}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {filtered.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenPostInFeed(post.id)}
                className={`relative group text-left rounded-2xl overflow-hidden border ring-1 ring-inset hover:border-rose-400 transition-colors flex flex-col shadow-lg ${
                  isLight
                    ? 'bg-white border-blue-200 ring-rose-100'
                    : 'bg-[#071436] border-blue-400/25 ring-rose-400/25 shadow-blue-950/50'
                }`}
              >
                <FloralCorner position="top-left" className="w-5 h-5" />
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#040C24]">
                  {post.mediaType === 'video' ? (
                    <video
                      src={post.mediaUrl}
                      muted
                      loop
                      playsInline
                      onMouseEnter={(e) => {
                        e.currentTarget.play().catch(() => {});
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                      }}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                        monochromeMode ? 'grayscale contrast-110' : ''
                      }`}
                    />
                  ) : (
                    <img loading="lazy" decoding="async"
                      src={post.mediaUrl}
                      alt={post.caption}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                        monochromeMode ? 'grayscale contrast-110' : ''
                      }`}
                    />
                  )}
                  {post.mediaType === 'video' && (
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-1 rounded-lg bg-[#03091B]/80 border border-blue-400/30 text-[10px] font-medium text-rose-200">
                      <Film className="w-3 h-3 text-rose-400" />
                      <span>Video</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#03091B]/90 via-[#03091B]/45 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        if (!onOpenCreatorPortfolio) return;
                        e.stopPropagation();
                        onOpenCreatorPortfolio(post.authorId);
                      }}
                      onKeyDown={(e) => {
                        if (!onOpenCreatorPortfolio) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenCreatorPortfolio(post.authorId);
                        }
                      }}
                      className="font-medium truncate hover:text-amber-300 hover:underline cursor-pointer"
                    >
                      {post.authorHandle}
                    </span>
                    <span className="font-mono-tabular text-rose-300 shrink-0">
                      {formatCompactCount(post.likesCount)} ♥
                    </span>
                  </div>
                </div>

                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] truncate">
                    <span className="text-blue-500 font-medium">
                      {getCategoryLabel(post.category, lang)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="opacity-70">{post.city}</span>
                  </div>
                  <p className={`text-xs line-clamp-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-200'}`}>
                    {post.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
