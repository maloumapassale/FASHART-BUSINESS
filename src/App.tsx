/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Compass,
  Contrast,
  Film,
  Heart,
  Moon,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  Search,
  Shirt,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User as UserIcon,
  Volume2,
  VolumeX,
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
  getCategoryUniverse,
  NavDestination,
  PublicCreatorProfile,
} from './types/fashion';
import { AppLang, AppTheme, AUDIO_PRESETS, getCategoryLabel, UI_COPY } from './i18n/translations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PassaleStageCard } from './components/PassaleStageCard';
import { ContextDrawerPanel } from './components/ContextDrawerPanel';
import { ExploreGridView } from './components/ExploreGridView';
import { ProfileView } from './components/ProfileView';
import { PublishLookModal } from './components/PublishLookModal';
import { StylistChatPanel, StylistMessage } from './components/StylistChatPanel';
import { WelcomeChoiceOverlay } from './components/WelcomeChoiceOverlay';

const LOCAL_STORAGE_KEY = 'fashart_business_state_v1';
const ENTRY_CHOICE_KEY = 'fashart_business_entry_v1';
const LANG_STORAGE_KEY = 'fashart_lang_v1';
const THEME_STORAGE_KEY = 'fashart_theme_v1';

interface EntryChoiceState {
  mode: 'visitor' | 'workspace';
  category?: FashionCategory;
  studioName?: string;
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

function loadLang(): AppLang {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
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
    };
  } catch {
    return {
      likedIds: [],
      bookmarkedIds: [],
      followingIds: [],
      curatedComments: {},
      localPosts: [],
      musicOverrides: {},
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
  const [musicPickerPost, setMusicPickerPost] = useState<FashionPost | null>(null);
  const [uploadingMusicLive, setUploadingMusicLive] = useState(false);
  const liveAudioInputRef = useRef<HTMLInputElement | null>(null);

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
  }, [lang]);

  const workspaceContext = useMemo(() => {
    if (entryChoice?.mode !== 'workspace' || !entryChoice.category) return null;
    return {
      category: entryChoice.category,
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
      const extraComments = (localState.curatedComments[post.id] || []).length;
      const musicOverride = localState.musicOverrides[post.id];
      return {
        ...post,
        musicUrl: musicOverride?.musicUrl ?? post.musicUrl,
        soundTitle: musicOverride?.soundTitle ?? post.soundTitle,
        likesCount: post.likesCount + (localLiked && post.isCurated ? 1 : 0),
        savesCount: post.savesCount + (localSaved && post.isCurated ? 1 : 0),
        commentsCount: post.commentsCount + extraComments,
      };
    };

    return [
      ...localState.localPosts.map(mergePost),
      ...communityPosts.map(mergePost),
      ...CURATED_LOOKS.map(mergePost),
    ];
  }, [communityPosts, localState]);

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

  useEffect(() => {
    if (!activePost || activePost.isCurated) return;
    if (commentsByPostId[activePost.id]) return;

    let cancelled = false;
    setLoadingComments(true);
    fetchPostComments(activePost.id)
      .then((items) => {
        if (!cancelled) {
          setCommentsByPostId((prev) => ({ ...prev, [activePost.id]: items }));
        }
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (!cancelled) setLoadingComments(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activePost, commentsByPostId]);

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
        id: `local_${Date.now()}`,
        postId: post.id,
        authorId: user?.uid || 'local_creator',
        authorName:
          userProfile?.displayName ||
          entryChoice?.studioName ||
          (lang === 'en' ? 'Studio Member' : 'Créateur / Visiteur'),
        authorHandle: userProfile?.handle || '@fashart.studio',
        text,
        createdAtMs: Date.now(),
      };
      setLocalState((prev) => ({
        ...prev,
        curatedComments: {
          ...prev.curatedComments,
          [post.id]: [comment, ...(prev.curatedComments[post.id] || [])],
        },
      }));
      showToast(lang === 'en' ? 'Comment posted!' : 'Commentaire publié !');
    };

    if (post.isCurated || post.id.startsWith('local_') || !user || !userProfile) {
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
      });
      setCommentsByPostId((prev) => ({
        ...prev,
        [post.id]: [created, ...(prev[post.id] || [])],
      }));
      setCommunityPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, commentsCount: p.commentsCount + 1 } : p)),
      );
      showToast(lang === 'en' ? 'Comment posted!' : 'Commentaire publié !');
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
    if (activePost.isCurated || activePost.id.startsWith('local_')) {
      return [...localList, ...(CURATED_COMMENTS[activePost.id] || [])];
    }
    return [...localList, ...(commentsByPostId[activePost.id] || [])];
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

      {/* Slim Clean Top Brand & Quick Controls Header */}
      <header
        className={`relative z-30 h-13 lg:h-14 px-3 sm:px-6 border-b backdrop-blur-xl flex items-center justify-between gap-3 shrink-0 transition-colors ${
          isLight
            ? 'bg-white/85 border-blue-200 text-slate-900'
            : 'bg-[#040d26]/85 border-blue-400/20 text-white'
        }`}
      >
        {/* Left: Official Logo + FASHART BUSINESS */}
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
            src="/assets/aistudio/sert_98dabe28.png"
            alt="Logo FASHART BUSINESS"
            className="w-8 h-8 rounded-lg bg-white p-0.5 object-contain shrink-0 border border-amber-300/60 shadow-sm"
          />
          <span className="font-editorial text-lg sm:text-xl tracking-tight whitespace-nowrap">
            FASHART <span className="text-rose-500 font-semibold">BUSINESS</span>
          </span>
        </button>

        {/* Center: Pour toi / Abonnements when in Passale */}
        {nav === 'passale' && (
          <div
            className={`hidden sm:flex items-center gap-1 p-0.5 rounded-xl border shrink-0 ${
              isLight
                ? 'bg-slate-100 border-blue-200'
                : 'bg-[#071436]/90 border-blue-400/25'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setPassaleScope('for-you');
                setActiveIndex(0);
                feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                passaleScope === 'for-you'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-sky-200/80 hover:text-white'
              }`}
            >
              {t.forYou}
            </button>
            <button
              type="button"
              onClick={() => {
                setPassaleScope('following');
                setActiveIndex(0);
                feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                passaleScope === 'following'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-sky-200/80 hover:text-white'
              }`}
            >
              {t.following}
            </button>
          </div>
        )}

        {/* Right: FR/EN Switch + Dark/Light Toggle + Publish */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className={`inline-flex items-center rounded-lg border p-0.5 text-[11px] font-semibold ${
              isLight
                ? 'bg-slate-100 border-blue-200 text-slate-700'
                : 'bg-[#071436] border-blue-400/30 text-sky-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setLang('fr')}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                lang === 'fr' ? 'bg-blue-600 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                lang === 'en' ? 'bg-blue-600 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
              isLight
                ? 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50'
                : 'bg-[#071436] border-blue-400/30 text-amber-300 hover:bg-blue-900/50'
            }`}
            aria-label={isLight ? t.darkMode : t.lightMode}
            title={isLight ? t.darkMode : t.lightMode}
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleOpenPublishModal}
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-rose-500 hover:opacity-95 text-white text-xs font-semibold items-center gap-1.5 whitespace-nowrap shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.navPublish}</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        {nav === 'passale' ? (
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Sketch-2 Top Domain Bar: ← Back | Tout/Arts/Business | Scrollable Tabs | Recherche 🔍 */}
            <div
              className={`px-2.5 sm:px-6 py-2 border-b backdrop-blur-md flex items-center justify-between gap-2 shrink-0 ${
                isLight
                  ? 'bg-white/75 border-blue-200/80'
                  : 'bg-[#040d26]/70 border-blue-400/15'
              }`}
            >
              {/* Back arrow ← (returns to Page 1 Welcome) */}
              <button
                type="button"
                onClick={() => setShowWelcomeModal(true)}
                className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                  isLight
                    ? 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50'
                    : 'bg-[#071436] border-blue-400/30 text-sky-200 hover:text-white hover:border-rose-400'
                }`}
                aria-label={t.backHome}
                title={t.backHome}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Universe Switcher Pills: Tout | Arts | Business */}
              <div
                className={`flex items-center gap-0.5 p-0.5 rounded-xl border shrink-0 ${
                  isLight ? 'bg-slate-100 border-blue-200' : 'bg-[#071436] border-blue-400/25'
                }`}
              >
                {(
                  [
                    { id: 'all' as const, label: t.allDomains },
                    { id: 'art' as const, label: t.artDomains },
                    { id: 'business' as const, label: t.businessDomains },
                  ] as const
                ).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelectedUniverse(u.id);
                      setSelectedCategory('Toutes');
                      setActiveIndex(0);
                      feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      selectedUniverse === u.id
                        ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-900'
                          : 'text-sky-200/75 hover:text-white'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Domain Tabs matching Sketch 2 (Stylisme, Modélisme, Danse, Sculpture, Business...) */}
              <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Toutes');
                    setActiveIndex(0);
                    feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                    selectedCategory === 'Toutes'
                      ? 'bg-gradient-to-r from-blue-600/35 to-rose-500/30 border-rose-400 font-semibold ' +
                        (isLight ? 'text-blue-900' : 'text-white')
                      : isLight
                        ? 'border-transparent text-slate-600 hover:bg-blue-50'
                        : 'border-transparent text-sky-200/80 hover:text-white hover:bg-blue-900/40'
                  }`}
                >
                  {t.allDomains}
                </button>
                {visibleTabs.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setActiveIndex(0);
                      feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                      selectedCategory === cat
                        ? 'bg-gradient-to-r from-blue-600/35 to-rose-500/30 border-rose-400 font-semibold ' +
                          (isLight ? 'text-blue-900' : 'text-white')
                        : isLight
                          ? 'border-transparent text-slate-600 hover:bg-blue-50'
                          : 'border-transparent text-sky-200/80 hover:text-white hover:bg-blue-900/40'
                    }`}
                  >
                    {getCategoryLabel(cat, lang)}
                  </button>
                ))}
              </div>

              {/* Top-Right Search Bar matching Sketch 2 ("recherche 🔍") */}
              <div
                className={`relative flex items-center rounded-xl border px-2.5 py-1 w-28 sm:w-44 shrink-0 ${
                  isLight
                    ? 'bg-white border-blue-200 text-slate-800'
                    : 'bg-[#071436] border-blue-400/30 text-white'
                }`}
              >
                <input
                  type="text"
                  value={passaleSearch}
                  onChange={(e) => {
                    setPassaleSearch(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder={t.search}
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
                    className="absolute right-1.5 text-rose-400 hover:opacity-80"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setNav('explore')}
                    aria-label={t.search}
                    className="absolute right-2 text-amber-400 hover:scale-110 transition-transform"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Passale Stage: Simple Left Manipulation Rail + Vertical Scroll-Snap Feed */}
            <div className="relative flex-1 min-h-0 max-w-4xl w-full mx-auto px-2 sm:px-6 pt-2.5 pb-20 flex items-center justify-center gap-2 sm:gap-5 overflow-hidden">
              {passalePosts.length === 0 ? (
                <div
                  className={`w-full max-w-md flex flex-col items-center justify-center text-center p-8 border rounded-3xl shadow-xl ${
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
                  {/* Centered Passale Scroll-Snap Feed (Clean Left Side, Card Centered) */}
                  <div
                    ref={feedContainerRef}
                    className="flex-1 min-w-0 h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
                    aria-label="Flux vertical Passale"
                  >
                    {passalePosts.map((post, index) => (
                      <div
                        key={post.id}
                        data-index={index}
                        ref={(el) => {
                          cardRefs.current[index] = el;
                        }}
                        className="h-full w-full snap-start snap-always py-0.5 flex items-center justify-center"
                      >
                        <PassaleStageCard
                          post={post}
                          isActive={index === activeIndex}
                          isPaused={index === activeIndex ? isPaused : false}
                          playbackRate={playbackRate}
                          monochromeMode={monochromeMode}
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
                          onLangChange={setLang}
                          onThemeChange={setTheme}
                          onTogglePause={() => setIsPaused((prev) => !prev)}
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
                          onOpenPublish={handleOpenPublishModal}
                          onOpenMusicPicker={(targetPost) => setMusicPickerPost(targetPost)}
                          onShare={handleShare}
                          onCopyWhatsapp={(phone) => {
                            navigator.clipboard
                              .writeText(phone)
                              .then(() => showToast(`WhatsApp : ${phone}`))
                              .catch(() => showToast(`WhatsApp : ${phone}`));
                          }}
                          onSelectTag={handleSelectTag}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Unified Right-Side Technical Manipulation Rail (ALL Technical Controls on the RIGHT) */}
                  <aside
                    aria-label="Contrôles techniques à droite"
                    className={`shrink-0 max-h-full overflow-y-auto no-scrollbar w-[54px] sm:w-[76px] py-2 px-1 sm:px-1.5 rounded-2xl border backdrop-blur-xl flex flex-col items-center gap-1.5 shadow-xl z-20 ${
                      isLight
                        ? 'bg-white/92 border-blue-200 text-slate-700 shadow-blue-900/10'
                        : 'bg-[#071436]/92 border-blue-400/25 ring-1 ring-inset ring-rose-400/25 text-sky-100 shadow-blue-950/60'
                    }`}
                  >
                    {passalePosts.length > 1 && (
                      <div
                        className={`w-full flex flex-col gap-1 pb-1.5 border-b ${
                          isLight ? 'border-slate-200' : 'border-blue-400/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => goToIndex(activeIndex - 1)}
                          disabled={activeIndex <= 0}
                          className={`w-full py-1.5 rounded-xl border disabled:opacity-30 flex items-center justify-center transition-colors ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/60'
                          }`}
                          aria-label={t.prev}
                          title={t.prev}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => goToIndex(activeIndex + 1)}
                          disabled={activeIndex >= passalePosts.length - 1}
                          className={`w-full py-1.5 rounded-xl border disabled:opacity-30 flex items-center justify-center transition-colors ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/60'
                          }`}
                          aria-label={t.next}
                          title={t.next}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Playback, Audio, Music, Speed & Filters */}
                    <div className="w-full flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setIsPaused((prev) => !prev)}
                        className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                          isPaused
                            ? 'bg-amber-400/25 border-amber-400/70 text-amber-500 dark:text-amber-200'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/50'
                        }`}
                        aria-label={isPaused ? t.play : t.pause}
                      >
                        {isPaused ? (
                          <Play className="w-4 h-4 text-amber-400 fill-amber-300" />
                        ) : (
                          <Pause className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">{isPaused ? t.play : t.pause}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                          !isMuted
                            ? 'bg-rose-500/15 border-rose-400/50 text-rose-500 dark:text-rose-200'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/50'
                        }`}
                        aria-label={isMuted ? t.soundOn : t.soundOff}
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-rose-400" />
                        )}
                        <span className="hidden sm:inline">
                          {isMuted ? t.soundOff : t.soundOn}
                        </span>
                      </button>

                      {activePost && (
                        <button
                          type="button"
                          onClick={() => setMusicPickerPost(activePost)}
                          className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                            isLight
                              ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                              : 'bg-amber-400/15 border-amber-400/50 text-amber-300 hover:bg-amber-400/25'
                          }`}
                          aria-label={lang === 'en' ? 'Music' : 'Musique'}
                          title={lang === 'en' ? 'Add or change music' : 'Ajouter / Changer la musique'}
                        >
                          <Music className="w-4 h-4" />
                          <span className="hidden sm:inline">
                            {lang === 'en' ? 'Music' : 'Musique'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setPlaybackRate((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1))
                        }
                        className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono-tabular font-semibold transition-colors ${
                          playbackRate > 1
                            ? 'bg-blue-600/25 border-blue-400 text-blue-300'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/50'
                        }`}
                        aria-label="Vitesse de lecture"
                        title={lang === 'en' ? 'Playback speed' : 'Vitesse'}
                      >
                        <span>{playbackRate}x</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMediaFilter((prev) => (prev === 'video' ? 'all' : 'video'));
                          setActiveIndex(0);
                          feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                          mediaFilter === 'video'
                            ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/50'
                        }`}
                        aria-label={t.videosOnly}
                      >
                        <Film className="w-4 h-4 text-rose-400" />
                        <span className="hidden sm:inline">{t.videosOnly}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMonochromeMode((prev) => !prev)}
                        className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                          monochromeMode
                            ? 'bg-slate-900 text-white border-amber-300 font-semibold'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                              : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/50'
                        }`}
                        aria-label={t.bwMode}
                      >
                        <Contrast className="w-4 h-4" />
                        <span className="hidden sm:inline">{t.bwMode}</span>
                      </button>

                      {activePost && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setDrawerTab('pieces');
                              setDrawerOpen(true);
                            }}
                            className={`w-full py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                              isLight
                                ? 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                                : 'bg-[#040D28] border-blue-400/20 hover:bg-blue-900/50'
                            }`}
                            aria-label={t.details}
                          >
                            <Shirt className="w-4 h-4 text-blue-500 dark:text-sky-300" />
                            <span className="hidden sm:inline">{t.details}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDrawerTab('stylist');
                              setDrawerOpen(true);
                            }}
                            className="w-full py-1.5 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-rose-500 text-[#05102E] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold shadow-sm hover:opacity-95 transition-opacity"
                            aria-label="FASHART IA"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>{t.navAi}</span>
                          </button>

                          {((user && activePost.authorId === user.uid) ||
                            activePost.id.startsWith('local_')) && (
                            <button
                              type="button"
                              onClick={() => void handleDeletePost(activePost)}
                              className="w-full py-1.5 rounded-xl bg-rose-950/50 border border-rose-400/35 text-rose-300 hover:bg-rose-500/25 flex items-center justify-center transition-colors"
                              aria-label="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </aside>

                  {/* Slide-Over Details, Comments & FASHART IA Drawer */}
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
                    stylistMessages={stylistMessages}
                    onStylistMessagesChange={setStylistMessages}
                    workspaceContext={workspaceContext}
                    isOpen={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                  />
                </>
              )}
            </div>
          </div>
        ) : nav === 'stylist' ? (
          <div className="flex-1 min-h-0 flex flex-col pb-20">
            <div
              className={`max-w-3xl w-full mx-auto px-4 pt-4 pb-3 border-b flex items-center justify-between gap-4 shrink-0 ${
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
              <StylistChatPanel
                activeLook={activePost}
                workspaceContext={workspaceContext}
                messages={stylistMessages}
                onMessagesChange={setStylistMessages}
                lang={lang}
                theme={theme}
              />
            </div>
          </div>
        ) : nav === 'explore' ? (
          <div className="flex-1 min-h-0 flex flex-col pb-20">
            <ExploreGridView
              posts={allPosts}
              selectedUniverse={selectedUniverse}
              selectedCategory={selectedCategory}
              searchQuery={exploreQuery}
              monochromeMode={monochromeMode}
              mediaFilter={mediaFilter}
              lang={lang}
              theme={theme}
              onUniverseChange={setSelectedUniverse}
              onMediaFilterChange={setMediaFilter}
              onSelectCategory={setSelectedCategory}
              onSearchChange={setExploreQuery}
              onOpenPostInFeed={handleOpenPostInPassale}
            />
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col pb-20">
            <ProfileView
              mode={nav === 'saved' ? 'saved' : 'profile'}
              isSignedIn={Boolean(user)}
              userProfile={userProfile}
              allPosts={allPosts}
              likedIds={likedSet}
              bookmarkedIds={bookmarkedSet}
              lang={lang}
              theme={theme}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onUpdateProfile={async (updates) => {
                if (!user) return;
                await updateCreatorProfile(user.uid, updates);
                setUserProfile((prev) => (prev ? { ...prev, ...updates } : prev));
                showToast(lang === 'en' ? 'Profile updated' : 'Profil mis à jour');
              }}
              onOpenPostInFeed={handleOpenPostInPassale}
              onOpenPublishModal={handleOpenPublishModal}
            />
          </div>
        )}
      </main>

      {/* Redesigned Luxury Floating Bottom Navigation Dock (All Icons Clearly Visible & Balanced) */}
      <nav
        aria-label="Navigation principale en bas"
        className="fixed bottom-0 inset-x-0 z-40 px-2 sm:px-6 pb-2 pt-1 pointer-events-none"
      >
        <div
          className={`pointer-events-auto max-w-2xl mx-auto h-16 rounded-2xl border backdrop-blur-2xl grid grid-cols-6 items-center px-1.5 shadow-2xl transition-colors ${
            isLight
              ? 'bg-white/95 border-blue-200/90 shadow-blue-900/15'
              : 'bg-[#05102E]/95 border-blue-400/30 ring-1 ring-inset ring-rose-400/20 shadow-[0_-8px_32px_rgba(2,6,23,0.75)]'
          }`}
        >
          {/* 1. Passale */}
          <button
            type="button"
            onClick={() => setNav('passale')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 rounded-xl transition-all ${
              nav === 'passale'
                ? 'text-amber-500 dark:text-amber-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/80 hover:text-white'
            }`}
          >
            <div
              className={`w-8 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                nav === 'passale'
                  ? 'bg-gradient-to-br from-blue-600/20 to-amber-400/25 border border-amber-400/50'
                  : ''
              }`}
            >
              <Clapperboard className="w-4 h-4 shrink-0" />
            </div>
            <span className="text-[10px] leading-none">{t.navPassale}</span>
          </button>

          {/* 2. Explorer */}
          <button
            type="button"
            onClick={() => setNav('explore')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 rounded-xl transition-all ${
              nav === 'explore'
                ? 'text-rose-500 dark:text-rose-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/80 hover:text-white'
            }`}
          >
            <div
              className={`w-8 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                nav === 'explore'
                  ? 'bg-rose-500/20 border border-rose-400/50'
                  : ''
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
            </div>
            <span className="text-[10px] leading-none">{t.navExplore}</span>
          </button>

          {/* 3. Publier (+) Elevated Action */}
          <button
            type="button"
            onClick={handleOpenPublishModal}
            className="flex flex-col items-center justify-center h-full gap-0.5 group"
            aria-label={t.navPublish}
          >
            <div className="w-10 h-8 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 border border-white/25 group-hover:scale-105 transition-transform shrink-0">
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span
              className={`text-[10px] leading-none font-semibold ${
                isLight ? 'text-blue-700' : 'text-sky-100'
              }`}
            >
              {t.navPublish}
            </span>
          </button>

          {/* 4. FASHART IA (Glowing Golden Orb) */}
          <button
            type="button"
            onClick={() => setNav('stylist')}
            className="flex flex-col items-center justify-center h-full gap-0.5 group"
            aria-label="FASHART IA"
          >
            <div
              className={`w-10 h-8 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 shrink-0 ${
                nav === 'stylist'
                  ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-rose-400 text-[#05102E] ring-2 ring-amber-200/60'
                  : 'bg-gradient-to-r from-amber-400 to-amber-500 text-[#05102E] shadow-amber-500/30'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
            </div>
            <span
              className={`text-[10px] leading-none font-bold ${
                nav === 'stylist'
                  ? 'text-amber-500 dark:text-amber-300'
                  : 'text-amber-600 dark:text-amber-300'
              }`}
            >
              {t.navAi}
            </span>
          </button>

          {/* 5. Favoris */}
          <button
            type="button"
            onClick={() => setNav('saved')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 rounded-xl transition-all ${
              nav === 'saved'
                ? 'text-rose-500 dark:text-rose-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/80 hover:text-white'
            }`}
          >
            <div
              className={`w-8 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                nav === 'saved' ? 'bg-rose-500/20 border border-rose-400/50' : ''
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" />
            </div>
            <span className="text-[10px] leading-none">{t.navSaved}</span>
          </button>

          {/* 6. Atelier / Compte */}
          <button
            type="button"
            onClick={() => setNav('profile')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 rounded-xl transition-all ${
              nav === 'profile'
                ? 'text-blue-600 dark:text-sky-300 font-bold'
                : isLight
                  ? 'text-slate-500 hover:text-blue-700'
                  : 'text-sky-200/80 hover:text-white'
            }`}
          >
            <div
              className={`w-8 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                nav === 'profile'
                  ? 'bg-blue-500/20 border border-blue-400/50'
                  : ''
              }`}
            >
              {authReady && user ? (
                <Palette className="w-4 h-4 shrink-0" />
              ) : (
                <UserIcon className="w-4 h-4 shrink-0" />
              )}
            </div>
            <span className="text-[10px] leading-none">
              {authReady && user ? t.navProfile : t.account}
            </span>
          </button>
        </div>
      </nav>

      {/* Publish Photo / Video + Custom Music Modal (Accessible directly for all creators) */}
      <PublishLookModal
        isOpen={publishOpen}
        authorId={user?.uid || 'local_creator'}
        authorName={
          userProfile?.displayName ||
          entryChoice?.studioName ||
          (lang === 'en' ? 'FASHART Creator' : 'Créateur FASHART')
        }
        authorHandle={userProfile?.handle || '@createur.fashart'}
        defaultCategory={selectedCategory === 'Toutes' ? 'Mode & Stylisme' : selectedCategory}
        lang={lang}
        theme={theme}
        onClose={() => setPublishOpen(false)}
        onPublish={handlePublish}
      />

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

            <div className="space-y-2">
              <p className="text-xs font-semibold text-amber-400">
                {lang === 'en' ? 'Built-in Studio Tracks' : 'Musiques Studio intégrées'}
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {AUDIO_PRESETS.map((track) => {
                  const title = lang === 'en' ? track.titleEn : track.titleFr;
                  const active = musicPickerPost.musicUrl === track.url;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleApplyMusicToPost(musicPickerPost, track.url, title)}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-amber-400/20 border-amber-400 text-amber-300 font-semibold'
                          : isLight
                            ? 'bg-slate-50 border-blue-200 hover:bg-blue-50'
                            : 'bg-[#040D28] border-blue-400/25 hover:border-amber-400/60'
                      }`}
                    >
                      <span>♪ {title}</span>
                      <span className="text-[11px] opacity-75">
                        {lang === 'en' ? 'Apply' : 'Choisir'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-blue-400/20 space-y-2">
              <p className="text-xs font-semibold">
                {lang === 'en' ? 'Or upload your own track' : 'Ou importer votre propre musique'}
              </p>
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
          showToast(
            lang === 'en'
              ? 'Welcome to FASHART BUSINESS'
              : 'Bienvenue sur FASHART BUSINESS',
          );
        }}
        onChooseWorkspace={async ({ category, studioName, connectGoogle }) => {
          const next: EntryChoiceState = { mode: 'workspace', category, studioName };
          setEntryChoice(next);
          localStorage.setItem(ENTRY_CHOICE_KEY, JSON.stringify(next));
          setSelectedUniverse(getCategoryUniverse(category));
          setSelectedCategory(category);
          setActiveIndex(0);
          setStylistMessages([
            {
              id: `ws_${Date.now()}`,
              role: 'model',
              text:
                lang === 'en'
                  ? `Workspace ready${studioName ? ` for ${studioName}` : ''} (${getCategoryLabel(category, lang)}). I am FASHART IA: ask me anything about your creative craft or business growth.`
                  : `Poste de travail activé${studioName ? ` pour ${studioName}` : ''} (${category}). Je suis FASHART IA : prêt à vous accompagner dans votre domaine.`,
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
                styleSignature: category,
              });
            } catch (err) {
              console.error(err);
            }
          } else if (user && userProfile) {
            await updateCreatorProfile(user.uid, {
              displayName: studioName || userProfile.displayName,
              handle: userProfile.handle,
              bio: userProfile.bio,
              styleSignature: category,
            });
            setUserProfile((prev) =>
              prev
                ? {
                    ...prev,
                    displayName: studioName || prev.displayName,
                    styleSignature: category,
                  }
                : prev,
            );
          }
          setShowWelcomeModal(false);
          showToast(
            lang === 'en'
              ? `${getCategoryLabel(category, lang)} workspace ready`
              : `Espace ${category} prêt`,
          );
        }}
      />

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
