/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Compass,
  Copy,
  Moon,
  Music,
  Palette,
  Plus,
  Search,
  Sparkles,
  Sun,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import { CURATED_COMMENTS, CURATED_CREATORS, CURATED_LOOKS } from './data/curatedLooks';
import {
  addFashionComment,
  createFashionPost,
  CreatePostInput,
  deleteFashionPost,
  ensureUserProfile,
  fetchPostComments,
  fetchPublicPosts,
  fetchUserInteractions,
  subscribePostComments,
  toggleBookmarkPost,
  toggleFollowCreator,
  toggleLikePost,
  updateCreatorProfile,
} from './services/fashionService';
import {
  ART_CATEGORIES,
  BUSINESS_CATEGORIES,
  CategoryUniverse,
  FASHION_CATEGORIES,
  FashionCategory,
  FashionComment,
  FashionPost,
  formatWhatsappLink,
  formatWhatsappShareLink,
  getCategoryUniverse,
  NavDestination,
  PublicCreatorProfile,
} from './types/fashion';
import { AppLang, AppTheme, AUDIO_PRESETS, getCategoryLabel, UI_COPY } from './i18n/translations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PassaleStageCard } from './components/PassaleStageCard';
import type { StylistMessage } from './components/StylistChatPanel';
import type { LocalCreatorProfile, WorkspaceMediaItem } from './components/ProfileView';
import { WelcomeChoiceOverlay } from './components/WelcomeChoiceOverlay';

// Code-splitting : ces écrans/modales sont chargés à la demande pour alléger le premier chargement.
const ContextDrawerPanel = lazy(() =>
  import('./components/ContextDrawerPanel').then((m) => ({ default: m.ContextDrawerPanel })),
);
const ExploreGridView = lazy(() =>
  import('./components/ExploreGridView').then((m) => ({ default: m.ExploreGridView })),
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView })),
);
const PublishLookModal = lazy(() =>
  import('./components/PublishLookModal').then((m) => ({ default: m.PublishLookModal })),
);
const StylistChatPanel = lazy(() =>
  import('./components/StylistChatPanel').then((m) => ({ default: m.StylistChatPanel })),
);
const DomainsDirectoryModal = lazy(() =>
  import('./components/DomainsDirectoryModal').then((m) => ({ default: m.DomainsDirectoryModal })),
);
const CreatorPortfolioModal = lazy(() =>
  import('./components/CreatorPortfolioModal').then((m) => ({ default: m.CreatorPortfolioModal })),
);
import { TOTAL_ART_SPECIALTIES, TOTAL_BUSINESS_SPECIALTIES } from './data/domainsDirectory';

const LOCAL_STORAGE_KEY = 'fashart_business_state_v1';
const ENTRY_CHOICE_KEY = 'fashart_business_entry_v1';
const LANG_STORAGE_KEY = 'fashart_lang_v1';
const THEME_STORAGE_KEY = 'fashart_theme_v1';

const SEO_COPY = {
  fr: {
    title: 'FASHART BUSINESS — Arts d’Afrique & Business Mondial',
    description:
      'FASHART BUSINESS : plateforme Passale pour les créateurs et entrepreneurs — mode, danse, peinture, sculpture, commerce, finance, tech et export dans le monde entier.',
  },
  en: {
    title: 'FASHART BUSINESS — African Arts & Global Business',
    description:
      'FASHART BUSINESS: the Passale platform for creators and entrepreneurs — fashion, dance, painting, sculpture, commerce, finance, tech and export worldwide.',
  },
} as const;

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex-1 flex items-center justify-center py-16 text-sm opacity-70"
    >
      <span className="inline-block w-5 h-5 mr-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
      Loading…
    </div>
  );
}

interface EntryChoiceState {
  mode: 'visitor' | 'workspace';
  category?: FashionCategory;
  specialty?: string;
  studioName?: string;
  profileStatus?: string;
}

function loadEntryChoice(): EntryChoiceState | null {
  try {
    const raw = localStorage.getItem(ENTRY_CHOICE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EntryChoiceState;
    if (parsed.mode === 'visitor' || parsed.mode === 'workspace') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function detectBrowserLang(): AppLang {
  // Marché international : français pour les navigateurs francophones, anglais pour tous les autres.
  try {
    const nav = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
    return nav.startsWith('fr') ? 'fr' : 'en';
  } catch {
    return 'en';
  }
}

function loadLang(): AppLang {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'fr') return stored;
  } catch {
    // Ignore storage errors
  }
  return detectBrowserLang();
}

function loadTheme(): AppTheme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

interface LocalCuratedState {
  likedIds: string[];
  bookmarkedIds: string[];
  followingIds: string[];
  curatedComments: Record<string, FashionComment[]>;
  localPosts: FashionPost[];
  musicOverrides: Record<string, { musicUrl: string; soundTitle: string }>;
  workspaceMedia: WorkspaceMediaItem[];
  localProfile?: LocalCreatorProfile;
}

function loadLocalState(): LocalCuratedState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return {
        likedIds: [],
        bookmarkedIds: [],
        followingIds: [],
        curatedComments: {},
        localPosts: [],
        musicOverrides: {},
        workspaceMedia: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalCuratedState>;
    return {
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      followingIds: Array.isArray(parsed.followingIds) ? parsed.followingIds : [],
      curatedComments: parsed.curatedComments || {},
      localPosts: Array.isArray(parsed.localPosts) ? parsed.localPosts : [],
      musicOverrides: parsed.musicOverrides || {},
      workspaceMedia: Array.isArray(parsed.workspaceMedia) ? parsed.workspaceMedia : [],
      localProfile: parsed.localProfile,
    };
  } catch {
    return {
      likedIds: [],
      bookmarkedIds: [],
      followingIds: [],
      curatedComments: {},
      localPosts: [],
      musicOverrides: {},
      workspaceMedia: [],
    };
  }
}

function saveLocalState(state: LocalCuratedState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function FashartBusinessApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<PublicCreatorProfile | null>(null);

  const [lang, setLang] = useState<AppLang>(() => loadLang());
  const [theme, setTheme] = useState<AppTheme>(() => loadTheme());
  const isLight = theme === 'light';
  const t = UI_COPY[lang];

  const [communityPosts, setCommunityPosts] = useState<FashionPost[]>([]);
  const [localState, setLocalState] = useState<LocalCuratedState>(() => loadLocalState());
  const [remoteLikedIds, setRemoteLikedIds] = useState<Set<string>>(new Set());
  const [remoteBookmarkedIds, setRemoteBookmarkedIds] = useState<Set<string>>(new Set());
  const [remoteFollowingIds, setRemoteFollowingIds] = useState<Set<string>>(new Set());

  const [entryChoice, setEntryChoice] = useState<EntryChoiceState | null>(() => loadEntryChoice());
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() => loadEntryChoice() === null);
  const [welcomeInitialStep, setWelcomeInitialStep] = useState<'choice' | 'workspace-setup'>('choice');
  const [justEntered, setJustEntered] = useState(false);

  const [nav, setNav] = useState<NavDestination>('passale');
  const [passaleScope, setPassaleScope] = useState<'for-you' | 'following'>('for-you');
  const [selectedUniverse, setSelectedUniverse] = useState<CategoryUniverse>('all');
  const [selectedCategory, setSelectedCategory] = useState<FashionCategory | 'Toutes'>(
    () => loadEntryChoice()?.category || 'Toutes',
  );
  const [mediaFilter, setMediaFilter] = useState<'all' | 'video' | 'image'>('all');
  const [exploreQuery, setExploreQuery] = useState('');
  const [passaleSearch, setPassaleSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5 | 2>(1);
  const [monochromeMode, setMonochromeMode] = useState(false);

  const [drawerTab, setDrawerTab] = useState<'stylist' | 'pieces' | 'comments'>('stylist');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishInitialMedia, setPublishInitialMedia] = useState<{
    mediaUrl: string;
    mediaType: 'image' | 'video';
    soundTitle?: string;
    musicUrl?: string;
  } | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [portfolioAuthorId, setPortfolioAuthorId] = useState<string | null>(null);
  const [musicPickerPost, setMusicPickerPost] = useState<FashionPost | null>(null);
  const [customMusicUrl, setCustomMusicUrl] = useState('');
  const [customMusicTitle, setCustomMusicTitle] = useState('');
  const [shareModalPost, setShareModalPost] = useState<FashionPost | null>(null);
  const [uploadingMusicLive, setUploadingMusicLive] = useState(false);
  const liveAudioInputRef = useRef<HTMLInputElement | null>(null);

  const [scrollAccountPromptOpen, setScrollAccountPromptOpen] = useState(false);
  const seenPostIndicesRef = useRef<Set<number>>(new Set([0]));
  const scrollPromptDismissedRef = useRef(false);

  const [commentsByPostId, setCommentsByPostId] = useState<Record<string, FashionComment[]>>({});
  const [loadingComments, setLoadingComments] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const feedContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stylistMessages, setStylistMessages] = useState<StylistMessage[]>([
    {
      id: 'welcome_stylist',
      role: 'model',
      text: UI_COPY[loadLang()].aiGreeting,
    },
  ]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    // Accessibilité + SEO : <html lang>, titre et description suivent la langue choisie.
    document.documentElement.lang = lang;
    const seo = SEO_COPY[lang];
    document.title = seo.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', seo.description);
  }, [lang]);

  const workspaceContext = useMemo(() => {
    if (entryChoice?.mode !== 'workspace' || !entryChoice.category) return null;
    return {
      category: entryChoice.specialty || entryChoice.category,
      studioName: entryChoice.studioName,
    };
  }, [entryChoice]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    saveLocalState(localState);
  }, [localState]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        try {
          const [profile, interactions] = await Promise.all([
            ensureUserProfile(nextUser),
            fetchUserInteractions(nextUser.uid),
          ]);
          setUserProfile(profile);
          setRemoteLikedIds(new Set(interactions.likedIds));
          setRemoteBookmarkedIds(new Set(interactions.bookmarkedIds));
          setRemoteFollowingIds(new Set(interactions.followingIds));
        } catch (err) {
          console.error(err);
        }
      } else {
        setUserProfile(null);
        setRemoteLikedIds(new Set());
        setRemoteBookmarkedIds(new Set());
        setRemoteFollowingIds(new Set());
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicPosts()
      .then((posts) => {
        if (active) setCommunityPosts(posts);
      })
      .catch((err) => {
        console.error('Impossible de charger les œuvres Firestore:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  const likedSet = useMemo(() => {
    const merged = new Set(localState.likedIds);
    remoteLikedIds.forEach((id) => merged.add(id));
    return merged;
  }, [localState.likedIds, remoteLikedIds]);

  const bookmarkedSet = useMemo(() => {
    const merged = new Set(localState.bookmarkedIds);
    remoteBookmarkedIds.forEach((id) => merged.add(id));
    return merged;
  }, [localState.bookmarkedIds, remoteBookmarkedIds]);

  const followingSet = useMemo(() => {
    const merged = new Set(localState.followingIds);
    remoteFollowingIds.forEach((id) => merged.add(id));
    return merged;
  }, [localState.followingIds, remoteFollowingIds]);

  const allPosts = useMemo(() => {
    const mergePost = (post: FashionPost): FashionPost => {
      const localLiked = localState.likedIds.includes(post.id);
      const localSaved = localState.bookmarkedIds.includes(post.id);
      const liveRemoteCount = (commentsByPostId[post.id] || []).length;
      const curatedSeedCount = (CURATED_COMMENTS[post.id] || []).length;
      const extraLocalComments = (localState.curatedComments[post.id] || []).length;
      const musicOverride = localState.musicOverrides[post.id];
      return {
        ...post,
        musicUrl: musicOverride?.musicUrl ?? post.musicUrl,
        soundTitle: musicOverride?.soundTitle ?? post.soundTitle,
        likesCount: post.likesCount + (localLiked && post.isCurated ? 1 : 0),
        savesCount: post.savesCount + (localSaved && post.isCurated ? 1 : 0),
        commentsCount: Math.max(
          post.commentsCount,
          liveRemoteCount + curatedSeedCount + extraLocalComments,
        ),
      };
    };

    return [
      ...localState.localPosts.map(mergePost),
      ...communityPosts.map(mergePost),
      ...CURATED_LOOKS.map(mergePost),
    ];
  }, [communityPosts, localState, commentsByPostId]);

  const visibleTabs = useMemo(() => {
    if (selectedUniverse === 'art') return ART_CATEGORIES;
    if (selectedUniverse === 'business') return BUSINESS_CATEGORIES;
    return FASHION_CATEGORIES;
  }, [selectedUniverse]);

  const passalePosts = useMemo(() => {
    let list = allPosts;
    if (passaleScope === 'following') {
      list = list.filter((p) => followingSet.has(p.authorId));
    }
    if (selectedUniverse !== 'all') {
      list = list.filter((p) => getCategoryUniverse(p.category) === selectedUniverse);
    }
    if (selectedCategory !== 'Toutes') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (mediaFilter !== 'all') {
      list = list.filter((p) => p.mediaType === mediaFilter);
    }
    const q = passaleSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.authorName.toLowerCase().includes(q) ||
          p.authorHandle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.season.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.caption.toLowerCase().includes(q) ||
          p.tags.some((tag) => tag.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [
    allPosts,
    passaleScope,
    selectedUniverse,
    selectedCategory,
    mediaFilter,
    passaleSearch,
    followingSet,
  ]);

  const activePost = passalePosts[activeIndex] || passalePosts[0] || allPosts[0] || null;

  useEffect(() => {
    if (activeIndex >= passalePosts.length && passalePosts.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, passalePosts.length]);

  useEffect(() => {
    setIsPaused(false);
  }, [activeIndex, selectedCategory, selectedUniverse, passaleScope, mediaFilter]);

  // Live real-time shared comments subscription across ALL posts (curated & community)
  useEffect(() => {
    if (!activePost) return;

    let cancelled = false;
    setLoadingComments(true);

    const unsubscribe = subscribePostComments(activePost.id, (liveComments) => {
      if (cancelled) return;
      setCommentsByPostId((prev) => {
        const existing = prev[activePost.id] || [];
        const byId = new Map<string, FashionComment>();
        liveComments.forEach((c) => byId.set(c.id, c));
        existing.forEach((c) => {
          if (!byId.has(c.id)) byId.set(c.id, c);
        });
        return {
          ...prev,
          [activePost.id]: Array.from(byId.values()).sort((a, b) => b.createdAtMs - a.createdAtMs),
        };
      });
      setLoadingComments(false);
    });

    if (!activePost.isCurated && !activePost.id.startsWith('local_')) {
      fetchPostComments(activePost.id, true)
        .then((items) => {
          if (cancelled) return;
          setCommentsByPostId((prev) => {
            const existing = prev[activePost.id] || [];
            const byId = new Map<string, FashionComment>();
            existing.forEach((c) => byId.set(c.id, c));
            items.forEach((c) => {
              if (!byId.has(c.id)) byId.set(c.id, c);
            });
            return {
              ...prev,
              [activePost.id]: Array.from(byId.values()).sort((a, b) => b.createdAtMs - a.createdAtMs),
            };
          });
        })
        .catch((err) => console.error(err))
        .finally(() => {
          if (!cancelled) setLoadingComments(false);
        });
    } else {
      window.setTimeout(() => {
        if (!cancelled) setLoadingComments(false);
      }, 350);
    }

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [activePost]);

  // Auto-sync any pending local guest comments to global Firestore once signed in
  useEffect(() => {
    if (!user || !userProfile) return;
    const pendingEntries = Object.entries(localState.curatedComments).flatMap(([postId, list]) =>
      (list || [])
        .filter((c) => c.id.startsWith('local_'))
        .map((c) => ({ postId, comment: c })),
    );
    if (pendingEntries.length === 0) return;

    let cancelled = false;
    (async () => {
      for (const { postId, comment } of pendingEntries) {
        if (cancelled) return;
        try {
          await addFashionComment({
            postId,
            authorId: user.uid,
            authorName: userProfile.displayName,
            authorHandle: userProfile.handle,
            text: comment.text,
            isCommunityPost: !postId.startsWith('curated_') && !postId.startsWith('local_'),
          });
          setLocalState((prev) => ({
            ...prev,
            curatedComments: {
              ...prev.curatedComments,
              [postId]: (prev.curatedComments[postId] || []).filter((c) => c.id !== comment.id),
            },
          }));
        } catch (err) {
          console.error('Failed syncing offline comment:', err);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, userProfile, localState.curatedComments]);

  // Scroll-triggered Account Creation Prompt after scrolling through 2–3 posts
  useEffect(() => {
    if (!authReady || user || showWelcomeModal || nav !== 'passale') {
      if (user) setScrollAccountPromptOpen(false);
      return;
    }
    seenPostIndicesRef.current.add(activeIndex);
    if (seenPostIndicesRef.current.size >= 3 && !scrollPromptDismissedRef.current) {
      setScrollAccountPromptOpen(true);
    }
  }, [activeIndex, authReady, user, showWelcomeModal, nav]);

  useEffect(() => {
    if (nav !== 'passale') return;
    const root = feedContainerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { root, threshold: 0.6 },
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [passalePosts.length, nav]);

  const goToIndex = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(passalePosts.length - 1, idx));
      setActiveIndex(clamped);
      const targetEl = cardRefs.current[clamped];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [passalePosts.length],
  );

  // Keyboard navigation in Passale
  useEffect(() => {
    if (nav !== 'passale' || publishOpen || drawerOpen || showWelcomeModal) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goToIndex(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nav, publishOpen, drawerOpen, showWelcomeModal, activeIndex, goToIndex]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast(
        lang === 'en'
          ? 'Connected to your FASHART BUSINESS studio'
          : 'Connecté à votre atelier FASHART BUSINESS',
      );
    } catch (err) {
      console.error(err);
      showToast(
        lang === 'en'
          ? 'Sign-in cancelled or blocked by browser.'
          : 'Connexion annulée ou bloquée par le navigateur.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast(lang === 'en' ? 'Signed out.' : 'Vous êtes déconnecté.');
  };

  const handleToggleLike = async (post: FashionPost) => {
    const currentlyLiked = likedSet.has(post.id);
    if (!user || post.isCurated || post.id.startsWith('local_')) {
      setLocalState((prev) => ({
        ...prev,
        likedIds: currentlyLiked
          ? prev.likedIds.filter((id) => id !== post.id)
          : [...prev.likedIds, post.id],
      }));
      return;
    }

    setRemoteLikedIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(post.id);
      else next.add(post.id);
      return next;
    });
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, likesCount: Math.max(0, p.likesCount + (currentlyLiked ? -1 : 1)) }
          : p,
      ),
    );

    try {
      await toggleLikePost(user.uid, post.id, currentlyLiked);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBookmark = async (post: FashionPost) => {
    const currentlySaved = bookmarkedSet.has(post.id);
    if (!user || post.isCurated || post.id.startsWith('local_')) {
      setLocalState((prev) => ({
        ...prev,
        bookmarkedIds: currentlySaved
          ? prev.bookmarkedIds.filter((id) => id !== post.id)
          : [...prev.bookmarkedIds, post.id],
      }));
      showToast(
        currentlySaved
          ? lang === 'en'
            ? 'Removed from saved'
            : 'Retiré des favoris'
          : lang === 'en'
            ? 'Saved to favorites'
            : 'Enregistré dans vos favoris',
      );
      return;
    }

    setRemoteBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (currentlySaved) next.delete(post.id);
      else next.add(post.id);
      return next;
    });
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, savesCount: Math.max(0, p.savesCount + (currentlySaved ? -1 : 1)) }
          : p,
      ),
    );

    try {
      await toggleBookmarkPost(user.uid, post.id, currentlySaved);
      showToast(
        currentlySaved
          ? lang === 'en'
            ? 'Removed from saved'
            : 'Retiré des favoris'
          : lang === 'en'
            ? 'Saved to favorites'
            : 'Enregistré dans vos favoris',
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFollow = async (authorId: string) => {
    const currentlyFollowing = followingSet.has(authorId);
    const isCuratedAuthor = Boolean(CURATED_CREATORS[authorId]) || authorId === 'local_creator' || !user;

    if (isCuratedAuthor) {
      setLocalState((prev) => ({
        ...prev,
        followingIds: currentlyFollowing
          ? prev.followingIds.filter((id) => id !== authorId)
          : [...prev.followingIds, authorId],
      }));
      showToast(
        currentlyFollowing
          ? lang === 'en'
            ? 'Unfollowed'
            : 'Abonnement retiré'
          : lang === 'en'
            ? 'Subscribed'
            : 'Abonné au créateur',
      );
      return;
    }

    setRemoteFollowingIds((prev) => {
      const next = new Set(prev);
      if (currentlyFollowing) next.delete(authorId);
      else next.add(authorId);
      return next;
    });

    try {
      await toggleFollowCreator(user.uid, authorId, currentlyFollowing);
      showToast(
        currentlyFollowing
          ? lang === 'en'
            ? 'Unfollowed'
            : 'Abonnement retiré'
          : lang === 'en'
            ? 'Subscribed'
            : 'Abonné au créateur',
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitComment = async (post: FashionPost, text: string) => {
    const saveLocalComment = () => {
      const comment: FashionComment = {
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        postId: post.id,
        authorId: user?.uid || 'local_creator',
        authorName:
          userProfile?.displayName ||
          entryChoice?.studioName ||
          (lang === 'en' ? 'Visitor Studio' : 'Visiteur / Créateur'),
        authorHandle: userProfile?.handle || '@fashart.visiteur',
        text,
        createdAtMs: Date.now(),
        isLocalOnly: !user,
      };
      setLocalState((prev) => ({
        ...prev,
        curatedComments: {
          ...prev.curatedComments,
          [post.id]: [comment, ...(prev.curatedComments[post.id] || [])],
        },
      }));
      showToast(
        lang === 'en'
          ? 'Comment added! Sign in with Google to share it worldwide.'
          : 'Commentaire ajouté ! Connectez Google pour qu’il soit visible par tous.',
      );
    };

    if (!user || !userProfile || post.id.startsWith('local_')) {
      saveLocalComment();
      return;
    }

    try {
      const created = await addFashionComment({
        postId: post.id,
        authorId: user.uid,
        authorName: userProfile.displayName,
        authorHandle: userProfile.handle,
        text,
        isCommunityPost: !post.isCurated && !post.id.startsWith('local_'),
      });
      setCommentsByPostId((prev) => {
        const existing = prev[post.id] || [];
        if (existing.some((c) => c.id === created.id)) return prev;
        return {
          ...prev,
          [post.id]: [created, ...existing],
        };
      });
      if (!post.isCurated) {
        setCommunityPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, commentsCount: p.commentsCount + 1 } : p)),
        );
      }
      showToast(lang === 'en' ? 'Comment published live!' : 'Commentaire publié en direct !');
    } catch (err) {
      console.error(err);
      saveLocalComment();
    }
  };

  const handlePublish = async (input: CreatePostInput) => {
    let created: FashionPost;
    if (user && userProfile) {
      try {
        created = await createFashionPost(input);
        setCommunityPosts((prev) => [created, ...prev]);
      } catch (err) {
        console.error(err);
        created = {
          id: `local_${Date.now()}`,
          ...input,
          visibility: 'public',
          likesCount: 0,
          commentsCount: 0,
          savesCount: 0,
          createdAtMs: Date.now(),
          isCurated: true,
        };
        setLocalState((prev) => ({ ...prev, localPosts: [created, ...prev.localPosts] }));
      }
    } else {
      created = {
        id: `local_${Date.now()}`,
        ...input,
        visibility: 'public',
        likesCount: 0,
        commentsCount: 0,
        savesCount: 0,
        createdAtMs: Date.now(),
        isCurated: true,
      };
      setLocalState((prev) => ({ ...prev, localPosts: [created, ...prev.localPosts] }));
    }

    setNav('passale');
    setPassaleScope('for-you');
    setSelectedUniverse('all');
    setSelectedCategory(input.category);
    setMediaFilter('all');
    setActiveIndex(0);
    setIsMuted(false);
    showToast(
      lang === 'en' ? 'Published on Passale!' : 'Votre création a été publiée sur Passale',
    );
  };

  const handleDeletePost = async (post: FashionPost) => {
    if (post.id.startsWith('local_')) {
      setLocalState((prev) => ({
        ...prev,
        localPosts: prev.localPosts.filter((p) => p.id !== post.id),
      }));
      showToast(lang === 'en' ? 'Post deleted' : 'Publication supprimée');
      return;
    }
    if (post.isCurated || !user || post.authorId !== user.uid) return;
    await deleteFashionPost(post.id);
    setCommunityPosts((prev) => prev.filter((p) => p.id !== post.id));
    showToast(lang === 'en' ? 'Post deleted' : 'Publication supprimée');
  };

  const handleApplyMusicToPost = (post: FashionPost, musicUrl: string, soundTitle: string) => {
    setLocalState((prev) => ({
      ...prev,
      musicOverrides: {
        ...prev.musicOverrides,
        [post.id]: { musicUrl, soundTitle },
      },
    }));
    setIsMuted(false);
    setIsPaused(false);
    setMusicPickerPost(null);
    showToast(
      lang === 'en'
        ? `Music updated: ${soundTitle}`
        : `Musique appliquée : ${soundTitle}`,
    );
  };

  const handleOpenPostInPassale = (postId: string) => {
    setNav('passale');
    setPassaleScope('for-you');
    setSelectedUniverse('all');
    setSelectedCategory('Toutes');
    setMediaFilter('all');
    setPassaleSearch('');
    const idx = allPosts.findIndex((p) => p.id === postId);
    const targetIdx = idx >= 0 ? idx : 0;
    setActiveIndex(targetIdx);
    window.setTimeout(() => {
      cardRefs.current[targetIdx]?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 60);
  };

  const handleSelectTag = (tag: string) => {
    setExploreQuery(tag);
    setSelectedUniverse('all');
    setSelectedCategory('Toutes');
    setNav('explore');
  };

  const handleShare = async (post: FashionPost) => {
    const shareText = `${post.authorName} (${post.authorHandle}) · FASHART BUSINESS — ${post.category} : ${post.caption}`;
    try {
      await navigator.clipboard.writeText(`${shareText} · ${window.location.href}`);
      showToast(lang === 'en' ? 'Link copied to clipboard' : 'Lien copié dans le presse-papiers');
    } catch {
      showToast(lang === 'en' ? 'Ready to share' : 'Partage prêt : lien copié');
    }
  };

  const handleOpenPublishModal = () => {
    setPublishOpen(true);
  };

  const activeComments: FashionComment[] = useMemo(() => {
    if (!activePost) return [];
    const localList = localState.curatedComments[activePost.id] || [];
    const liveRemote = commentsByPostId[activePost.id] || [];
    const curatedSeed = activePost.isCurated ? CURATED_COMMENTS[activePost.id] || [] : [];
    const byId = new Map<string, FashionComment>();
    [...localList, ...liveRemote, ...curatedSeed].forEach((c) => {
      if (!byId.has(c.id)) byId.set(c.id, c);
    });
    return Array.from(byId.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [activePost, localState.curatedComments, commentsByPostId]);

  const activeCreatorProfile = activePost
    ? CURATED_CREATORS[activePost.authorId]
    : undefined;

  return (
    <div
      className={`relative h-[100dvh] w-full flex flex-col overflow-hidden transition-colors ${
        isLight ? 'bg-[#f4f7ff] text-slate-900' : 'bg-[#020617] text-slate-100'
      }`}
    >
      {/* Page 2 "Diaboliquement Impressionnant" Cosmic & Architectural Aurora Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {isLight ? (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.16),_transparent_60%),radial-gradient(ellipse_at_bottom_right,_rgba(244,63,94,0.14),_transparent_55%),linear-gradient(135deg,_#f8faff_0%,_#eef4ff_50%,_#fff1f5_100%)]" />
            <div className="animate-aurora-one absolute -top-24 -left-24 w-[38rem] h-[38rem] rounded-full bg-gradient-to-br from-blue-400/20 via-amber-300/18 to-transparent blur-3xl" />
            <div className="animate-aurora-two absolute -bottom-32 -right-24 w-[40rem] h-[40rem] rounded-full bg-gradient-to-tl from-rose-400/20 via-indigo-400/15 to-transparent blur-3xl" />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, #1d4ed8 1px, transparent 0)',
                backgroundSize: '28px 28px',
              }}
            />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.28),_transparent_58%),radial-gradient(ellipse_at_bottom_left,_rgba(236,72,153,0.22),_transparent_55%),linear-gradient(160deg,_#020617_0%,_#061336_48%,_#1b0829_100%)]" />
            <div className="animate-aurora-one absolute -top-28 -left-20 w-[44rem] h-[44rem] rounded-full bg-gradient-to-br from-blue-600/35 via-cyan-400/15 to-transparent blur-3xl" />
            <div className="animate-aurora-two absolute -bottom-32 -right-20 w-[44rem] h-[44rem] rounded-full bg-gradient-to-tl from-rose-600/30 via-amber-400/15 to-transparent blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] rounded-full bg-gradient-to-r from-blue-500/12 via-amber-400/10 to-rose-500/12 blur-3xl" />
            <div
              className="absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(147,197,253,0.75) 1px, transparent 0)',
                backgroundSize: '30px 30px',
              }}
            />
          </>
        )}
      </div>

      {/* Compact Top Header */}
      <header
        className={`relative z-30 h-11 px-3 sm:px-5 border-b backdrop-blur-xl flex items-center justify-between gap-2 sm:gap-3 shrink-0 transition-colors ${
          isLight
            ? 'bg-white/95 border-blue-200 text-slate-900'
            : 'bg-[#040d26]/95 border-blue-400/20 text-white'
        }`}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setWelcomeInitialStep('choice');
              setShowWelcomeModal(true);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-sky-200'
            }`}
            aria-label={t.backHome}
            title={t.backHome}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setNav('passale');
              setSelectedUniverse('all');
              setSelectedCategory('Toutes');
              setMediaFilter('all');
              setPassaleSearch('');
            }}
            className="flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <img
              src="/assets/fashart_business_logo.jpg"
              alt="Logo FASHART BUSINESS"
              className="w-7 h-7 rounded-lg bg-white p-0.5 object-contain shrink-0 border border-rose-400/50 shadow-sm"
            />
            <span className="font-fashart text-xl sm:text-2xl leading-none whitespace-nowrap">
              <span className="text-sky-400 dark:text-sky-300">F</span>ashart{' '}
              <span className="text-rose-500 dark:text-rose-400">B</span>
              <span className="text-amber-500 dark:text-amber-300">usiness</span>
            </span>
          </button>
        </div>

        {/* Center Search Pill */}
        <div
          className={`flex-1 max-w-md relative flex items-center rounded-full border px-3 py-1 transition-colors ${
            isLight
              ? 'bg-slate-100 border-slate-200 text-slate-800'
              : 'bg-[#0a1638] border-white/15 text-white'
          }`}
        >
          <input
            type="text"
            value={passaleSearch}
            onChange={(e) => {
              setPassaleSearch(e.target.value);
              setActiveIndex(0);
              if (nav !== 'passale' && nav !== 'explore') {
                setNav('passale');
              }
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.search}
            className={`w-full bg-transparent text-xs focus:outline-none pr-5 ${
              isLight ? 'placeholder:text-slate-400' : 'placeholder:text-sky-200/50'
            }`}
          />
          {passaleSearch ? (
            <button
              type="button"
              onClick={() => setPassaleSearch('')}
              aria-label="Effacer"
              className="text-rose-400 hover:opacity-80"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Search className="w-3.5 h-3.5 opacity-60 shrink-0" />
          )}
        </div>

        {/* Right: + Créer + Lang/Theme */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenPublishModal}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap transition-colors ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Create' : 'Créer'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'fr' ? 'en' : 'fr'))}
            className={`hidden sm:inline-flex px-2 py-1 rounded-full text-[10px] font-semibold transition-colors ${
              isLight
                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                : 'bg-white/10 text-sky-100 hover:bg-white/20'
            }`}
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              isLight
                ? 'bg-slate-100 text-blue-700 hover:bg-slate-200'
                : 'bg-white/10 text-amber-300 hover:bg-white/20'
            }`}
            aria-label={isLight ? t.darkMode : t.lightMode}
            title={isLight ? t.darkMode : t.lightMode}
          >
            {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main
        className={`relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden ${
          justEntered ? 'animate-whitesand-emerge' : ''
        }`}
      >
        {justEntered && (
          <div
            aria-hidden="true"
            className="animate-whitesand-veil-fade pointer-events-none fixed inset-0 z-50 overflow-hidden mix-blend-screen bg-[radial-gradient(circle_at_50%_54%,rgba(255,250,235,0.52)_0%,rgba(251,191,36,0.22)_34%,rgba(244,63,94,0.1)_64%,transparent_100%)]"
          >
            <div className="animate-spark-needle-x absolute top-[54%] left-1/2 w-[85vw] h-[2px] bg-gradient-to-r from-transparent via-amber-100 to-transparent blur-[0.5px]" />
            <div className="animate-spark-star-main absolute top-[54%] left-1/2 w-[36vmax] h-[36vmax] bg-gradient-to-br from-white/70 via-amber-200/40 to-transparent blur-md" />
            {[18, 62, 108, 154, 198, 244, 288, 332].map((deg) => (
              <div
                key={deg}
                style={{ ['--ang' as string]: `${deg}deg` }}
                className="animate-spark-streak absolute top-[54%] left-1/2 w-8 sm:w-12 h-[1.5px] bg-gradient-to-r from-transparent via-amber-200 to-white"
              />
            ))}
          </div>
        )}
        {nav === 'passale' ? (
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Ultra-Slim 1-Line Minimal Chips Strip */}
            <div className="px-3 sm:px-5 py-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPassaleScope('for-you');
                  setSelectedUniverse('all');
                  setSelectedCategory('Toutes');
                  setActiveIndex(0);
                  feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  passaleScope === 'for-you' && selectedUniverse === 'all' && selectedCategory === 'Toutes'
                    ? isLight
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-950 font-semibold'
                    : isLight
                      ? 'bg-slate-200/75 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {t.allDomains}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPassaleScope(passaleScope === 'following' ? 'for-you' : 'following');
                  setActiveIndex(0);
                  feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  passaleScope === 'following'
                    ? 'bg-rose-500 text-white'
                    : isLight
                      ? 'bg-slate-200/75 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {t.following}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedUniverse('art');
                  setSelectedCategory('Toutes');
                  setActiveIndex(0);
                }}
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedUniverse === 'art' && selectedCategory === 'Toutes'
                    ? 'bg-blue-600 text-white'
                    : isLight
                      ? 'bg-slate-200/75 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {t.artDomains}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedUniverse('business');
                  setSelectedCategory('Toutes');
                  setActiveIndex(0);
                }}
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedUniverse === 'business' && selectedCategory === 'Toutes'
                    ? 'bg-amber-400 text-slate-950 font-semibold'
                    : isLight
                      ? 'bg-slate-200/75 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {t.businessDomains}
              </button>

              <button
                type="button"
                onClick={() => setDirectoryOpen(true)}
                className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 bg-gradient-to-r from-blue-600/85 to-rose-500/85 text-white hover:opacity-95 transition-opacity"
              >
                {TOTAL_ART_SPECIALTIES + TOTAL_BUSINESS_SPECIALTIES}+ {lang === 'en' ? 'Fields' : 'Domaines'}
              </button>

              {visibleTabs.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(selectedCategory === cat ? 'Toutes' : cat);
                    setActiveIndex(0);
                    feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === cat
                      ? isLight
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-950 font-semibold'
                      : isLight
                        ? 'bg-slate-200/75 text-slate-700 hover:bg-slate-200'
                        : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {getCategoryLabel(cat, lang)}
                </button>
              ))}
            </div>

            {/* Full-Screen Edge-to-Edge Passale Stage */}
            <div className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
              {passalePosts.length === 0 ? (
                <div
                  className={`w-full max-w-md flex flex-col items-center justify-center text-center p-8 border rounded-3xl shadow-xl mx-4 ${
                    isLight
                      ? 'bg-white/95 border-blue-200 text-slate-900'
                      : 'bg-[#071436]/95 border-blue-400/30 text-white'
                  }`}
                >
                  <Sparkles className="w-9 h-9 text-amber-400 mb-3" strokeWidth={1.5} />
                  <h2 className="font-editorial text-2xl mb-2">{t.emptyFilterTitle}</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setPassaleScope('for-you');
                      setSelectedUniverse('all');
                      setSelectedCategory('Toutes');
                      setMediaFilter('all');
                      setPassaleSearch('');
                    }}
                    className="mt-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 text-xs font-semibold text-white transition-opacity"
                  >
                    {t.emptyFilterAction}
                  </button>
                </div>
              ) : (
                <>
                  {/* Full-Screen Vertical Scroll-Snap Feed */}
                  <div
                    ref={feedContainerRef}
                    className="w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
                    aria-label="Flux vertical Passale"
                  >
                    {passalePosts.map((post, index) => (
                      <div
                        key={post.id}
                        data-index={index}
                        ref={(el) => {
                          cardRefs.current[index] = el;
                        }}
                        className="h-full w-full snap-start snap-always flex items-center justify-center"
                      >
                        <PassaleStageCard
                          post={post}
                          isActive={index === activeIndex}
                          isPaused={index === activeIndex ? isPaused : false}
                          playbackRate={playbackRate}
                          monochromeMode={monochromeMode}
                          mediaFilter={mediaFilter}
                          index={index}
                          total={passalePosts.length}
                          isLiked={likedSet.has(post.id)}
                          isBookmarked={bookmarkedSet.has(post.id)}
                          isFollowing={followingSet.has(post.authorId)}
                          isOwnPost={Boolean(
                            (user && post.authorId === user.uid) || post.id.startsWith('local_'),
                          )}
                          isMuted={isMuted}
                          lang={lang}
                          theme={theme}
                          onTogglePause={() => setIsPaused((prev) => !prev)}
                          onToggleMute={() => setIsMuted((prev) => !prev)}
                          onCycleSpeed={() =>
                            setPlaybackRate((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1))
                          }
                          onToggleMonochrome={() => setMonochromeMode((prev) => !prev)}
                          onToggleVideosOnly={() => {
                            setMediaFilter((prev) => (prev === 'video' ? 'all' : 'video'));
                            setActiveIndex(0);
                          }}
                          onToggleLike={handleToggleLike}
                          onToggleBookmark={handleToggleBookmark}
                          onToggleFollow={handleToggleFollow}
                          onOpenComments={() => {
                            setDrawerTab('comments');
                            setDrawerOpen(true);
                          }}
                          onOpenDetails={() => {
                            setDrawerTab('pieces');
                            setDrawerOpen(true);
                          }}
                          onOpenAi={() => {
                            setDrawerTab('stylist');
                            setDrawerOpen(true);
                          }}
                          onOpenMusicPicker={(targetPost) => {
                            setCustomMusicUrl('');
                            setCustomMusicTitle('');
                            setMusicPickerPost(targetPost);
                          }}
                          onOpenShare={(targetPost) => setShareModalPost(targetPost)}
                          onOpenAuthorPortfolio={(authorId) => setPortfolioAuthorId(authorId)}
                          onDeletePost={(targetPost) => void handleDeletePost(targetPost)}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Floating Desktop-Only Up/Down Arrows */}
                  {passalePosts.length > 1 && (
                    <div className="hidden md:flex items-center gap-1.5 absolute right-14 top-3 z-30">
                      <button
                        type="button"
                        onClick={() => goToIndex(activeIndex - 1)}
                        disabled={activeIndex <= 0}
                        className="w-8 h-8 rounded-full border border-white/25 bg-black/50 backdrop-blur-md text-white hover:bg-black/75 disabled:opacity-30 flex items-center justify-center transition-colors shadow-lg"
                        aria-label={t.prev}
                        title={t.prev}
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => goToIndex(activeIndex + 1)}
                        disabled={activeIndex >= passalePosts.length - 1}
                        className="w-8 h-8 rounded-full border border-white/25 bg-black/50 backdrop-blur-md text-white hover:bg-black/75 disabled:opacity-30 flex items-center justify-center transition-colors shadow-lg"
                        aria-label={t.next}
                        title={t.next}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : nav === 'stylist' ? (
          <div className="flex-1 min-h-0 flex flex-col pb-12">
            <div
              className={`w-full px-4 sm:px-8 pt-4 pb-3 border-b flex items-center justify-between gap-4 shrink-0 ${
                isLight ? 'border-blue-200' : 'border-blue-400/20'
              }`}
            >
              <div>
                <p className="text-xs text-rose-500 dark:text-rose-300 font-semibold">
                  {t.brandSubtitle}
                </p>
                <h1 className="font-editorial text-2xl sm:text-3xl">
                  FASHART <span className="text-amber-400">IA</span>
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setNav('passale')}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  isLight
                    ? 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50'
                    : 'bg-[#071436] hover:bg-blue-900 border-blue-400/30 text-sky-100'
                }`}
              >
                {t.navPassale}
              </button>
            </div>
            <div className="flex-1 min-h-0 flex flex-col">
              <Suspense fallback={<PageLoader />}>
<StylistChatPanel
                activeLook={activePost}
                workspaceContext={workspaceContext}
                messages={stylistMessages}
                onMessagesChange={setStylistMessages}
                lang={lang}
                theme={theme}
              />
</Suspense>
            </div>
          </div>
        ) : nav === 'explore' ? (
          <div className="flex-1 min-h-0 flex flex-col pb-12">
            <Suspense fallback={<PageLoader />}>
<ExploreGridView
              posts={allPosts}
              selectedUniverse={selectedUniverse}
              selectedCategory={selectedCategory}
              searchQuery={exploreQuery || passaleSearch}
              monochromeMode={monochromeMode}
              mediaFilter={mediaFilter}
              lang={lang}
              theme={theme}
              onUniverseChange={setSelectedUniverse}
              onMediaFilterChange={setMediaFilter}
              onSelectCategory={setSelectedCategory}
              onSearchChange={(q) => {
                setExploreQuery(q);
                setPassaleSearch(q);
              }}
              onOpenPostInFeed={handleOpenPostInPassale}
              onOpenDirectory={() => setDirectoryOpen(true)}
              onOpenCreatorPortfolio={(authorId) => setPortfolioAuthorId(authorId)}
            />
</Suspense>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col pb-12">
            <Suspense fallback={<PageLoader />}>
<ProfileView
              mode="profile"
              isSignedIn={Boolean(user)}
              userProfile={userProfile}
              localCreatorProfile={{
                displayName:
                  localState.localProfile?.displayName ||
                  entryChoice?.studioName ||
                  (lang === 'en' ? 'My Creator Profile' : 'Mon Profil Créateur'),
                handle: localState.localProfile?.handle || '@createur.fashart',
                bio:
                  localState.localProfile?.bio ||
                  (lang === 'en'
                    ? 'Art & Business creator on FASHART BUSINESS.'
                    : 'Créateur sur FASHART BUSINESS · Arts & Business.'),
                styleSignature:
                  localState.localProfile?.styleSignature ||
                  entryChoice?.specialty ||
                  'Art & Business',
                profileStatus:
                  localState.localProfile?.profileStatus ||
                  entryChoice?.profileStatus ||
                  'Étudiant(e)',
                preferredMusicUrl:
                  localState.localProfile?.preferredMusicUrl || AUDIO_PRESETS[0].url,
                preferredMusicTitle:
                  localState.localProfile?.preferredMusicTitle ||
                  (lang === 'en' ? AUDIO_PRESETS[0].titleEn : AUDIO_PRESETS[0].titleFr),
              }}
              allPosts={allPosts}
              likedIds={likedSet}
              bookmarkedIds={bookmarkedSet}
              workspaceMedia={localState.workspaceMedia}
              lang={lang}
              theme={theme}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onUpdateProfile={async (updates) => {
                setLocalState((prev) => ({
                  ...prev,
                  localProfile: updates,
                }));
                if (user) {
                  await updateCreatorProfile(user.uid, updates);
                  setUserProfile((prev) => (prev ? { ...prev, ...updates } : prev));
                }
                showToast(
                  lang === 'en'
                    ? 'Profile & creator music saved'
                    : 'Profil et musique enregistrés',
                );
              }}
              onOpenPostInFeed={handleOpenPostInPassale}
              onOpenPublishModal={() => {
                setPublishInitialMedia(null);
                setPublishOpen(true);
              }}
              onImportWorkspaceMedia={(item) => {
                setLocalState((prev) => ({
                  ...prev,
                  workspaceMedia: [item, ...(prev.workspaceMedia || [])],
                }));
                showToast(
                  lang === 'en'
                    ? `${item.title} imported to your workspace`
                    : `${item.title} importé dans votre Espace de Travail`,
                );
              }}
              onRemoveWorkspaceMedia={(id) => {
                setLocalState((prev) => ({
                  ...prev,
                  workspaceMedia: (prev.workspaceMedia || []).filter((m) => m.id !== id),
                }));
              }}
              onUpdateWorkspaceMediaMusic={(id, musicUrl, soundTitle) => {
                setLocalState((prev) => ({
                  ...prev,
                  workspaceMedia: (prev.workspaceMedia || []).map((m) =>
                    m.id === id ? { ...m, musicUrl, soundTitle } : m,
                  ),
                }));
                showToast(
                  lang === 'en'
                    ? `Music attached: ${soundTitle}`
                    : `Musique associée : ${soundTitle}`,
                );
              }}
              onPublishWorkspaceMedia={(item) => {
                setPublishInitialMedia({
                  mediaUrl: item.mediaUrl,
                  mediaType: item.mediaType,
                  soundTitle: item.soundTitle,
                  musicUrl: item.musicUrl,
                });
                setPublishOpen(true);
              }}
              onOpenMusicPicker={(targetPost) => {
                setCustomMusicUrl('');
                setCustomMusicTitle('');
                setMusicPickerPost(targetPost);
              }}
            />
</Suspense>
          </div>
        )}
      </main>

      {/* Ultra-Slim Luxury Edge-to-Edge Bottom Navigation Dock Glued Flush to Screen */}
      <nav
        aria-label="Navigation principale en bas"
        className={`fixed bottom-0 inset-x-0 z-40 w-full backdrop-blur-2xl transition-colors ${
          isLight
            ? 'bg-gradient-to-t from-white via-[#f8faff]/98 to-[#eef4ff]/95 shadow-[0_-6px_22px_rgba(37,99,235,0.14)]'
            : 'bg-gradient-to-t from-[#020617] via-[#06143a]/98 to-[#0b1f54]/95 shadow-[0_-8px_28px_rgba(37,99,235,0.3)]'
        }`}
      >
        {/* Luminous Iridescent Top Hairline Glow */}
        <div className="h-[1.5px] w-full bg-gradient-to-r from-blue-500 via-amber-300 via-rose-500 to-cyan-400 shadow-[0_0_14px_rgba(251,191,36,0.7)]" />

        <div className="relative h-10 w-full max-w-4xl mx-auto grid grid-cols-5 items-center px-2 sm:px-6 pb-[env(safe-area-inset-bottom)]">
          {/* 1. Passale */}
          <button
            type="button"
            onClick={() => setNav('passale')}
            className={`relative flex flex-col items-center justify-center h-full gap-0.5 transition-all ${
              nav === 'passale'
                ? 'text-amber-500 dark:text-amber-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/75 hover:text-white'
            }`}
          >
            {nav === 'passale' && (
              <span className="absolute top-0 w-7 h-[2px] rounded-full bg-gradient-to-r from-amber-300 via-white to-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
            )}
            <img
              src="/assets/aistudio/image_67da315e.png"
              alt="Passale"
              className="w-4 h-4 rounded-[4px] bg-[#faf8f5] p-[1px] object-contain shrink-0 border border-amber-300/60"
            />
            <span className="text-[9px] leading-none tracking-wide">{t.navPassale}</span>
          </button>

          {/* 2. Explorer */}
          <button
            type="button"
            onClick={() => setNav('explore')}
            className={`relative flex flex-col items-center justify-center h-full gap-0.5 transition-all ${
              nav === 'explore'
                ? 'text-rose-500 dark:text-rose-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/75 hover:text-white'
            }`}
          >
            {nav === 'explore' && (
              <span className="absolute top-0 w-7 h-[2px] rounded-full bg-gradient-to-r from-rose-400 via-white to-pink-400 shadow-[0_0_8px_rgba(244,63,94,0.95)]" />
            )}
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[9px] leading-none tracking-wide">{t.navExplore}</span>
          </button>

          {/* 3. + Publier (Flush Sleek Jewel Portal Center Action) */}
          <button
            type="button"
            onClick={handleOpenPublishModal}
            className="relative flex items-center justify-center h-full group"
            aria-label={t.navPublish}
          >
            <div className="w-10 h-6 rounded-xl bg-gradient-to-tr from-blue-600 via-rose-500 to-amber-400 text-white flex items-center justify-center border border-amber-200/85 shadow-[0_0_16px_rgba(244,63,94,0.65),0_0_8px_rgba(251,191,36,0.5)] group-hover:scale-105 active:scale-95 transition-transform shrink-0">
              <Plus className="w-4 h-4 stroke-[2.5] drop-shadow" />
            </div>
          </button>

          {/* 4. FASHART IA */}
          <button
            type="button"
            onClick={() => setNav('stylist')}
            className={`relative flex flex-col items-center justify-center h-full gap-0.5 transition-all ${
              nav === 'stylist'
                ? 'text-amber-500 dark:text-amber-300 font-bold'
                : isLight
                  ? 'text-slate-600 hover:text-amber-600'
                  : 'text-amber-300/90 hover:text-amber-200'
            }`}
            aria-label="FASHART IA"
          >
            {nav === 'stylist' && (
              <span className="absolute top-0 w-7 h-[2px] rounded-full bg-gradient-to-r from-amber-300 via-white to-yellow-400 shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
            )}
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[9px] leading-none font-semibold tracking-wide">{t.navAi}</span>
          </button>

          {/* 5. Profil (Mes posts + Favoris + J'aime) */}
          <button
            type="button"
            onClick={() => setNav('profile')}
            className={`relative flex flex-col items-center justify-center h-full gap-0.5 transition-all ${
              nav === 'profile' || nav === 'saved'
                ? 'text-blue-600 dark:text-sky-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/75 hover:text-white'
            }`}
          >
            {(nav === 'profile' || nav === 'saved') && (
              <span className="absolute top-0 w-7 h-[2px] rounded-full bg-gradient-to-r from-blue-400 via-white to-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.95)]" />
            )}
            {authReady && user ? (
              <Palette className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <UserIcon className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="text-[9px] leading-none tracking-wide">
              {authReady && user ? t.navProfile : t.account}
            </span>
          </button>
        </div>
      </nav>

      {/* Slide-Over Details, Comments & FASHART IA Drawer (Root-level so never blocked by <nav>) */}
      <Suspense fallback={null}>
<ContextDrawerPanel
        post={activePost}
        creatorProfile={activeCreatorProfile}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        comments={activeComments}
        isLoadingComments={loadingComments}
        isFollowing={activePost ? followingSet.has(activePost.authorId) : false}
        isOwnPost={Boolean(user && activePost && activePost.authorId === user.uid)}
        isSignedIn={Boolean(user)}
        lang={lang}
        theme={theme}
        onToggleFollow={handleToggleFollow}
        onSubmitComment={handleSubmitComment}
        onRequireAuth={handleSignIn}
        onSelectTag={handleSelectTag}
        onOpenAuthorPortfolio={(authorId) => setPortfolioAuthorId(authorId)}
        stylistMessages={stylistMessages}
        onStylistMessagesChange={setStylistMessages}
        workspaceContext={workspaceContext}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
</Suspense>

      {/* Luxury Styled Share & WhatsApp Pro Modal */}
      {shareModalPost && (
        <div
          className="fixed inset-0 z-[60] bg-[#020716]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShareModalPost(null)}
        >
          <div
            className={`relative w-full max-w-sm rounded-3xl border p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden ${
              isLight
                ? 'bg-gradient-to-br from-white via-[#f4fff9] to-[#eef4ff] border-emerald-300/70 text-slate-900'
                : 'bg-gradient-to-br from-[#06183a] via-[#041d29] to-[#020817] border-emerald-400/40 text-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#075E54] via-[#25D366] to-emerald-300 flex items-center justify-center shadow-[0_0_18px_rgba(37,211,102,0.55)] ring-1 ring-amber-200/70">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.24 1.07-2.54c.28-.3.61-.38.81-.38h.59c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.17 1.38 2.47 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.12.08.73-.16 1.41z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-editorial text-xl leading-tight">
                    {lang === 'en' ? 'WhatsApp Pro & Share' : 'WhatsApp Pro & Partage'}
                  </h3>
                  <p className="text-[11px] text-emerald-400 font-semibold">
                    FASHART BUSINESS · {shareModalPost.city}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShareModalPost(null)}
                className="p-1.5 rounded-xl hover:bg-emerald-500/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Post Card Preview */}
            <div
              className={`p-2.5 rounded-2xl border flex items-center gap-3 ${
                isLight
                  ? 'bg-white/90 border-emerald-200'
                  : 'bg-[#041026]/85 border-emerald-400/25'
              }`}
            >
              <div className="w-12 h-14 rounded-xl overflow-hidden bg-black shrink-0 border border-amber-300/40">
                {shareModalPost.mediaType === 'image' ? (
                  <img loading="lazy" decoding="async"
                    src={shareModalPost.mediaUrl}
                    alt={shareModalPost.authorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={shareModalPost.mediaUrl}
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{shareModalPost.authorName}</p>
                <p className="text-[11px] text-amber-400 font-medium truncate">
                  {getCategoryLabel(shareModalPost.category, lang)}
                </p>
                <p className="text-[11px] opacity-75 line-clamp-1">{shareModalPost.caption}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <a
                href={formatWhatsappShareLink(
                  shareModalPost,
                  typeof window !== 'undefined'
                    ? window.location.href
                    : 'https://fashart.business',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#075E54] via-[#25D366] to-emerald-400 hover:brightness-105 text-white text-xs font-bold flex items-center justify-between border border-amber-200/60 shadow-[0_0_24px_rgba(37,211,102,0.45)] transition-all"
              >
                <span>
                  {lang === 'en'
                    ? 'Send this post on WhatsApp'
                    : 'Envoyer ce poste sur WhatsApp'}
                </span>
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white shrink-0" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.24 1.07-2.54c.28-.3.61-.38.81-.38h.59c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.17 1.38 2.47 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.12.08.73-.16 1.41z" />
                </svg>
              </a>

              {shareModalPost.contactWhatsapp && (
                <a
                  href={formatWhatsappLink(
                    shareModalPost.contactWhatsapp,
                    shareModalPost.category,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between transition-colors"
                >
                  <span className="truncate pr-2">
                    {lang === 'en'
                      ? `Chat with ${shareModalPost.authorName} (${shareModalPost.contactWhatsapp})`
                      : `Écrire à ${shareModalPost.authorName} (${shareModalPost.contactWhatsapp})`}
                  </span>
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.24 1.07-2.54c.28-.3.61-.38.81-.38h.59c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.17 1.38 2.47 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.12.08.73-.16 1.41z" />
                  </svg>
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  void handleShare(shareModalPost);
                  setShareModalPost(null);
                }}
                className={`w-full py-2.5 px-4 rounded-2xl border text-xs font-medium flex items-center justify-between transition-colors ${
                  isLight
                    ? 'bg-white border-blue-200 hover:bg-blue-50'
                    : 'bg-[#040D28] border-blue-400/30 hover:bg-blue-900/50'
                }`}
              >
                <span>{lang === 'en' ? 'Copy post link' : 'Copier le lien du poste'}</span>
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Photo / Video + Custom Music Modal (Accessible directly for all creators) */}
      <Suspense fallback={null}>
<PublishLookModal
        isOpen={publishOpen}
        authorId={user?.uid || 'local_creator'}
        authorName={
          userProfile?.displayName ||
          localState.localProfile?.displayName ||
          entryChoice?.studioName ||
          (lang === 'en' ? 'FASHART Creator' : 'Créateur FASHART')
        }
        authorHandle={
          userProfile?.handle || localState.localProfile?.handle || '@createur.fashart'
        }
        defaultCategory={selectedCategory === 'Toutes' ? 'Mode & Stylisme' : selectedCategory}
        initialMedia={publishInitialMedia}
        lang={lang}
        theme={theme}
        onClose={() => {
          setPublishOpen(false);
          setPublishInitialMedia(null);
        }}
        onPublish={handlePublish}
      />
</Suspense>

      {/* Live Music Studio Picker Modal for Any Post */}
      {musicPickerPost && (
        <div
          className="fixed inset-0 z-50 bg-[#020716]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setMusicPickerPost(null)}
        >
          <div
            className={`w-full max-w-md rounded-3xl border p-5 space-y-4 shadow-2xl ${
              isLight
                ? 'bg-white border-blue-200 text-slate-900'
                : 'bg-[#071436] border-blue-400/35 text-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 text-[#05102E] flex items-center justify-center">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-editorial text-xl">
                    {lang === 'en' ? 'Post Music Studio' : 'Musique du Poste'}
                  </h3>
                  <p className="text-[11px] opacity-75 truncate max-w-[230px]">
                    {musicPickerPost.authorName} · {musicPickerPost.soundTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMusicPickerPost(null)}
                className="p-2 rounded-xl hover:bg-blue-500/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[46dvh] overflow-y-auto pr-1">
              <p className="text-xs font-semibold text-amber-400">
                {lang === 'en'
                  ? 'Stars (Maître Gims, Céline Dion, Dadju) & Studio Tracks'
                  : 'Stars (Maître Gims, Céline Dion, Dadju) & Musiques Studio'}
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {AUDIO_PRESETS.map((track) => {
                  const title = lang === 'en' ? track.titleEn : track.titleFr;
                  const genre = lang === 'en' ? track.genreEn : track.genreFr;
                  const active = musicPickerPost.musicUrl === track.url;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleApplyMusicToPost(musicPickerPost, track.url, title)}
                      className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'bg-amber-400/20 border-amber-400 text-amber-300 font-semibold'
                          : isLight
                            ? 'bg-slate-50 border-blue-200 hover:bg-blue-50'
                            : 'bg-[#040D28] border-blue-400/25 hover:border-amber-400/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs truncate">♪ {title}</p>
                        <p className="text-[10px] opacity-70 truncate">
                          {track.artist} · {genre}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-amber-400 shrink-0">
                        {lang === 'en' ? 'Apply' : 'Choisir'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-blue-400/20 space-y-2">
              <p className="text-xs font-semibold">
                {lang === 'en'
                  ? 'Or upload / paste your own music'
                  : 'Ou importer / coller votre propre musique'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={customMusicTitle}
                  onChange={(e) => setCustomMusicTitle(e.target.value)}
                  placeholder={lang === 'en' ? 'Track title...' : 'Nom de la musique...'}
                  className={`border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-amber-400 ${
                    isLight
                      ? 'bg-slate-50 border-blue-200 text-slate-900'
                      : 'bg-[#040D28] border-blue-400/25 text-white'
                  }`}
                />
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={customMusicUrl}
                    onChange={(e) => setCustomMusicUrl(e.target.value)}
                    placeholder="https://... (.mp3 / .m4a)"
                    className={`flex-1 min-w-0 border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-amber-400 ${
                      isLight
                        ? 'bg-slate-50 border-blue-200 text-slate-900'
                        : 'bg-[#040D28] border-blue-400/25 text-white'
                    }`}
                  />
                  {customMusicUrl.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyMusicToPost(
                          musicPickerPost,
                          customMusicUrl.trim(),
                          customMusicTitle.trim() || 'Ma Musique',
                        )
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-[#05102E] text-[11px] font-bold shrink-0"
                    >
                      OK
                    </button>
                  )}
                </div>
              </div>
              <input
                ref={liveAudioInputRef}
                type="file"
                accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/webm,audio/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingMusicLive(true);
                  try {
                    const res = await fetch('/api/media/upload', {
                      method: 'POST',
                      headers: { 'Content-Type': file.type || 'audio/mpeg' },
                      body: file,
                    });
                    const data = (await res.json()) as { url?: string; error?: string };
                    if (!res.ok || !data.url) throw new Error(data.error || 'Upload error');
                    const title = file.name.replace(/\.[^.]+$/, '').slice(0, 50) || 'Ma Musique';
                    handleApplyMusicToPost(musicPickerPost, data.url, title);
                  } catch {
                    showToast(
                      lang === 'en'
                        ? 'Unable to upload audio file'
                        : 'Impossible d’importer le fichier audio',
                    );
                  } finally {
                    setUploadingMusicLive(false);
                    if (liveAudioInputRef.current) liveAudioInputRef.current.value = '';
                  }
                }}
              />
              <button
                type="button"
                disabled={uploadingMusicLive}
                onClick={() => liveAudioInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>
                  {uploadingMusicLive
                    ? '...'
                    : lang === 'en'
                      ? 'Upload MP3 / WAV / M4A'
                      : 'Importer MP3 / WAV / M4A'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page 1: Full-Screen Welcome Showcase (Creator Workspace vs Start) */}
      <WelcomeChoiceOverlay
        isOpen={showWelcomeModal}
        initialStep={welcomeInitialStep}
        isSignedIn={Boolean(user)}
        lang={lang}
        theme={theme}
        onLangChange={setLang}
        onThemeChange={setTheme}
        onChooseVisitor={() => {
          const next: EntryChoiceState = { mode: 'visitor' };
          setEntryChoice(next);
          localStorage.setItem(ENTRY_CHOICE_KEY, JSON.stringify(next));
          setSelectedUniverse('all');
          setSelectedCategory('Toutes');
          setShowWelcomeModal(false);
          setJustEntered(true);
          window.setTimeout(() => setJustEntered(false), 680);
          showToast(
            lang === 'en'
              ? 'Welcome to FASHART BUSINESS'
              : 'Bienvenue sur FASHART BUSINESS',
          );
        }}
        onChooseWorkspace={async ({
          category,
          specialty,
          studioName,
          profileStatus,
          connectGoogle,
        }) => {
          const next: EntryChoiceState = {
            mode: 'workspace',
            category,
            specialty,
            studioName,
            profileStatus,
          };
          setEntryChoice(next);
          localStorage.setItem(ENTRY_CHOICE_KEY, JSON.stringify(next));
          setSelectedUniverse(getCategoryUniverse(category));
          setSelectedCategory(category);
          setActiveIndex(0);
          const displayField = specialty || getCategoryLabel(category, lang);
          setLocalState((prev) => ({
            ...prev,
            localProfile: {
              displayName:
                studioName ||
                prev.localProfile?.displayName ||
                (lang === 'en' ? 'My Creator Studio' : 'Mon Profil Créateur'),
              handle: prev.localProfile?.handle || '@createur.fashart',
              bio:
                prev.localProfile?.bio ||
                (lang === 'en'
                  ? `Active in ${displayField} on FASHART BUSINESS.`
                  : `Actif en ${displayField} sur FASHART BUSINESS.`),
              styleSignature: displayField.slice(0, 60),
              profileStatus: profileStatus || 'Étudiant(e)',
              preferredMusicUrl: prev.localProfile?.preferredMusicUrl || AUDIO_PRESETS[0].url,
              preferredMusicTitle:
                prev.localProfile?.preferredMusicTitle ||
                (lang === 'en' ? AUDIO_PRESETS[0].titleEn : AUDIO_PRESETS[0].titleFr),
            },
          }));
          setStylistMessages([
            {
              id: `ws_${Date.now()}`,
              role: 'model',
              text:
                lang === 'en'
                  ? `Workspace ready${studioName ? ` for ${studioName}` : ''} (${profileStatus} · ${displayField}). I am FASHART IA: ask me anything about your creative craft or business growth.`
                  : `Poste de travail activé${studioName ? ` pour ${studioName}` : ''} (${profileStatus} · ${displayField}). Je suis FASHART IA : prêt à vous accompagner dans votre domaine.`,
            },
          ]);
          if (connectGoogle && !user) {
            try {
              const cred = await signInWithPopup(auth, googleProvider);
              const prof = await ensureUserProfile(cred.user);
              await updateCreatorProfile(cred.user.uid, {
                displayName: studioName || prof.displayName,
                handle: prof.handle,
                bio: prof.bio,
                styleSignature: displayField.slice(0, 60),
                profileStatus,
              });
            } catch (err) {
              console.error(err);
            }
          } else if (user && userProfile) {
            await updateCreatorProfile(user.uid, {
              displayName: studioName || userProfile.displayName,
              handle: userProfile.handle,
              bio: userProfile.bio,
              styleSignature: displayField.slice(0, 60),
              profileStatus,
            });
            setUserProfile((prev) =>
              prev
                ? {
                    ...prev,
                    displayName: studioName || prev.displayName,
                    styleSignature: displayField.slice(0, 60),
                    profileStatus,
                  }
                : prev,
            );
          }
          setShowWelcomeModal(false);
          setJustEntered(true);
          window.setTimeout(() => setJustEntered(false), 680);
          showToast(
            lang === 'en'
              ? `${displayField} workspace ready`
              : `Espace ${displayField} prêt`,
          );
        }}
      />

      {/* World Directory Modal (All 14 Art Families / 248 Specialties & 14 Global Business Families) */}
      <Suspense fallback={null}>
<DomainsDirectoryModal
        isOpen={directoryOpen}
        lang={lang}
        theme={theme}
        onClose={() => setDirectoryOpen(false)}
        onSelectSpecialty={(coreCategory, specialty, universe) => {
          setNav('passale');
          setPassaleScope('for-you');
          setSelectedUniverse(universe);
          setSelectedCategory(coreCategory);
          setActiveIndex(0);
          showToast(specialty);
        }}
      />
</Suspense>

      {/* Creator Portfolio Modal (Browse all works of a chosen creator) */}
      <Suspense fallback={null}>
      <CreatorPortfolioModal
        authorId={portfolioAuthorId}
        allPosts={allPosts}
        isFollowing={portfolioAuthorId ? followingSet.has(portfolioAuthorId) : false}
        isOwnProfile={Boolean(user && portfolioAuthorId === user.uid)}
        lang={lang}
        theme={theme}
        onClose={() => setPortfolioAuthorId(null)}
        onToggleFollow={handleToggleFollow}
        onOpenPostInFeed={handleOpenPostInPassale}
      />
      </Suspense>

      {/* Scroll-Triggered Account Creation Invitation (After 2–3 Scrolls When Unsigned) */}
      {scrollAccountPromptOpen && !user && !showWelcomeModal && nav === 'passale' && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-md px-1">
          <div
            className={`rounded-2xl border p-4 shadow-[0_20px_50px_rgba(2,6,23,0.75)] backdrop-blur-xl space-y-3 ${
              isLight
                ? 'bg-white/96 border-amber-300 text-slate-900'
                : 'bg-[#071436]/96 border-amber-300/60 text-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-[11px] font-bold text-amber-500 dark:text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>PASSALE · FASHART BUSINESS</span>
                </p>
                <h3 className="font-editorial text-lg leading-tight">
                  {lang === 'en'
                    ? 'Create your Art & Business account'
                    : 'Créez votre compte Art & Business'}
                </h3>
                <p className="text-[11px] opacity-80 leading-snug">
                  {lang === 'en'
                    ? 'Import your videos, photos, and music, and share public comments with creators worldwide.'
                    : 'Importez vos vidéos, photos et musiques et commentez en direct avec toute la communauté mondiale.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  scrollPromptDismissedRef.current = true;
                  setScrollAccountPromptOpen(false);
                }}
                className="p-1 rounded-lg hover:bg-white/10 shrink-0"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  scrollPromptDismissedRef.current = true;
                  setScrollAccountPromptOpen(false);
                  void handleSignIn();
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-white text-xs font-semibold hover:opacity-95 transition-opacity"
              >
                {t.enterGoogle}
              </button>
              <button
                type="button"
                onClick={() => {
                  scrollPromptDismissedRef.current = true;
                  setScrollAccountPromptOpen(false);
                  setWelcomeInitialStep('workspace-setup');
                  setShowWelcomeModal(true);
                }}
                className="py-2 px-3 rounded-xl border border-amber-300/60 text-xs font-semibold text-amber-500 dark:text-amber-300 hover:bg-amber-400/10 transition-colors"
              >
                {lang === 'en' ? 'Choose Domain' : 'Choisir Domaine'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl border text-xs font-semibold shadow-2xl whitespace-nowrap ${
            isLight
              ? 'bg-white border-rose-300 text-slate-900'
              : 'bg-[#071436] border-rose-400/50 text-white'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FashartBusinessApp />
    </ErrorBoundary>
  );
}
