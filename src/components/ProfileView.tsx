import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Film,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Link as LinkIcon,
  LogIn,
  LogOut,
  Music,
  Pencil,
  Plus,
  Send,
  Shirt,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CREATOR_PROFILE_STATUSES,
  FashionPost,
  FIELD_LIMITS,
  formatCompactCount,
  PublicCreatorProfile,
} from '../types/fashion';
import { AppLang, AppTheme, AUDIO_PRESETS, getCategoryLabel, UI_COPY } from '../i18n/translations';
import { FloralCorner } from './FloralFrame';

export interface WorkspaceMediaItem {
  id: string;
  title: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  musicUrl?: string;
  soundTitle?: string;
  addedAtMs: number;
}

export interface LocalCreatorProfile {
  displayName: string;
  handle: string;
  bio: string;
  styleSignature: string;
  profileStatus: string;
  preferredMusicUrl?: string;
  preferredMusicTitle?: string;
}

interface ProfileViewProps {
  mode: 'profile' | 'saved';
  isSignedIn: boolean;
  userProfile: PublicCreatorProfile | null;
  localCreatorProfile: LocalCreatorProfile;
  allPosts: FashionPost[];
  likedIds: Set<string>;
  bookmarkedIds: Set<string>;
  workspaceMedia?: WorkspaceMediaItem[];
  lang: AppLang;
  theme: AppTheme;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateProfile: (updates: {
    displayName: string;
    handle: string;
    bio: string;
    styleSignature: string;
    profileStatus: string;
    preferredMusicUrl?: string;
    preferredMusicTitle?: string;
  }) => Promise<void>;
  onOpenPostInFeed: (postId: string) => void;
  onOpenPublishModal: () => void;
  onImportWorkspaceMedia?: (item: WorkspaceMediaItem) => void;
  onRemoveWorkspaceMedia?: (id: string) => void;
  onUpdateWorkspaceMediaMusic?: (id: string, musicUrl: string, soundTitle: string) => void;
  onPublishWorkspaceMedia?: (item: WorkspaceMediaItem) => void;
  onOpenMusicPicker?: (post: FashionPost) => void;
}

export function ProfileView({
  mode,
  isSignedIn,
  userProfile,
  localCreatorProfile,
  allPosts,
  likedIds,
  bookmarkedIds,
  workspaceMedia = [],
  lang,
  theme,
  onSignIn,
  onSignOut,
  onUpdateProfile,
  onOpenPostInFeed,
  onOpenPublishModal,
  onImportWorkspaceMedia,
  onRemoveWorkspaceMedia,
  onUpdateWorkspaceMediaMusic,
  onPublishWorkspaceMedia,
  onOpenMusicPicker,
}: ProfileViewProps) {
  const t = UI_COPY[lang];
  const isLight = theme === 'light';
  const [activeTab, setActiveTab] = useState<'looks' | 'saved' | 'likes'>(
    mode === 'saved' ? 'saved' : 'looks',
  );

  const effectiveProfile: PublicCreatorProfile = userProfile || {
    uid: 'local_creator',
    handle: localCreatorProfile.handle || '@createur.fashart',
    displayName: localCreatorProfile.displayName || (lang === 'en' ? 'My Creator Studio' : 'Mon Profil Créateur'),
    bio:
      localCreatorProfile.bio ||
      (lang === 'en'
        ? 'Art & Business creator on FASHART BUSINESS.'
        : 'Créateur sur FASHART BUSINESS · Arts & Business.'),
    styleSignature: localCreatorProfile.styleSignature || 'Art & Business',
    profileStatus: localCreatorProfile.profileStatus || 'Étudiant(e)',
    preferredMusicUrl: localCreatorProfile.preferredMusicUrl || AUDIO_PRESETS[0].url,
    preferredMusicTitle:
      localCreatorProfile.preferredMusicTitle ||
      (lang === 'en' ? AUDIO_PRESETS[0].titleEn : AUDIO_PRESETS[0].titleFr),
    isPublic: true,
    followersCount: 0,
    followingCount: 0,
    createdAtMs: Date.now(),
  };

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(effectiveProfile.displayName);
  const [handle, setHandle] = useState(effectiveProfile.handle);
  const [styleSignature, setStyleSignature] = useState(effectiveProfile.styleSignature);
  const [profileStatus, setProfileStatus] = useState(
    effectiveProfile.profileStatus || 'Créateur Indépendant',
  );
  const [bio, setBio] = useState(effectiveProfile.bio);
  const [saving, setSaving] = useState(false);

  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [selectedMusicUrl, setSelectedMusicUrl] = useState(
    effectiveProfile.preferredMusicUrl || AUDIO_PRESETS[0].url,
  );
  const [selectedMusicTitle, setSelectedMusicTitle] = useState(
    effectiveProfile.preferredMusicTitle ||
      (lang === 'en' ? AUDIO_PRESETS[0].titleEn : AUDIO_PRESETS[0].titleFr),
  );
  const [customAudioUrl, setCustomAudioUrl] = useState('');
  const [customAudioTitle, setCustomAudioTitle] = useState('');
  const [savingMusicPref, setSavingMusicPref] = useState(false);

  useEffect(() => {
    if (effectiveProfile.preferredMusicUrl) {
      setSelectedMusicUrl(effectiveProfile.preferredMusicUrl);
    }
    if (effectiveProfile.preferredMusicTitle) {
      setSelectedMusicTitle(effectiveProfile.preferredMusicTitle);
    }
  }, [effectiveProfile.preferredMusicUrl, effectiveProfile.preferredMusicTitle]);

  const wsVideoInputRef = useRef<HTMLInputElement | null>(null);
  const wsImageInputRef = useRef<HTMLInputElement | null>(null);
  const wsAudioInputRef = useRef<HTMLInputElement | null>(null);

  const myPosts = userProfile
    ? allPosts.filter((p) => p.authorId === userProfile.uid || p.authorId === 'local_creator')
    : allPosts.filter((p) => p.authorId === 'local_creator');
  const savedPosts = allPosts.filter((p) => bookmarkedIds.has(p.id));
  const likedPosts = allPosts.filter((p) => likedIds.has(p.id));

  const currentTab = mode === 'saved' ? 'saved' : activeTab;
  const displayedPosts =
    currentTab === 'saved' ? savedPosts : currentTab === 'likes' ? likedPosts : myPosts;

  const startEdit = () => {
    setDisplayName(effectiveProfile.displayName);
    setHandle(effectiveProfile.handle);
    setStyleSignature(effectiveProfile.styleSignature);
    setProfileStatus(effectiveProfile.profileStatus || 'Créateur Indépendant');
    setBio(effectiveProfile.bio);
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({
        displayName,
        handle,
        styleSignature,
        profileStatus: profileStatus.trim() || 'Créateur Indépendant',
        bio,
        preferredMusicUrl: selectedMusicUrl,
        preferredMusicTitle: selectedMusicTitle,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStudioMusicToProfile = async (url: string, title: string) => {
    setSelectedMusicUrl(url);
    setSelectedMusicTitle(title);
    setSavingMusicPref(true);
    try {
      await onUpdateProfile({
        displayName: effectiveProfile.displayName,
        handle: effectiveProfile.handle,
        styleSignature: effectiveProfile.styleSignature,
        profileStatus: effectiveProfile.profileStatus || 'Créateur Indépendant',
        bio: effectiveProfile.bio,
        preferredMusicUrl: url,
        preferredMusicTitle: title,
      });
    } finally {
      setSavingMusicPref(false);
    }
  };

  const handleWorkspaceMediaFiles = async (
    e: ChangeEvent<HTMLInputElement>,
    forcedType: 'image' | 'video',
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !onImportWorkspaceMedia) return;
    setImportError(null);
    setUploadingMedia(true);
    try {
      for (const file of files) {
        const res = await fetch('/api/media/upload', {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
        });
        const data = (await res.json()) as {
          url?: string;
          mediaType?: 'image' | 'video' | 'audio';
          error?: string;
        };
        if (!res.ok || !data.url) {
          throw new Error(data.error || 'Import error');
        }
        const title = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Média Atelier';
        onImportWorkspaceMedia({
          id: `ws_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title,
          mediaType: forcedType,
          mediaUrl: data.url,
          musicUrl: selectedMusicUrl,
          soundTitle: selectedMusicTitle,
          addedAtMs: Date.now(),
        });
      }
    } catch (err) {
      setImportError(
        err instanceof Error
          ? err.message
          : lang === 'en'
            ? 'Failed to import media'
            : 'Échec de l’importation du fichier',
      );
    } finally {
      setUploadingMedia(false);
      if (wsVideoInputRef.current) wsVideoInputRef.current.value = '';
      if (wsImageInputRef.current) wsImageInputRef.current.value = '';
    }
  };

  const handleWorkspaceAudioFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setUploadingMedia(true);
    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'audio/mpeg' },
        body: file,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Audio error');
      }
      const title = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Ma Musique';
      await handleSaveStudioMusicToProfile(data.url, title);
    } catch (err) {
      setImportError(
        err instanceof Error
          ? err.message
          : lang === 'en'
            ? 'Failed to import audio'
            : 'Échec de l’importation audio',
      );
    } finally {
      setUploadingMedia(false);
      if (wsAudioInputRef.current) wsAudioInputRef.current.value = '';
    }
  };

  return (
    <section
      className={`flex-1 h-full w-full overflow-y-auto px-4 sm:px-8 pt-6 pb-24 ${
        isLight ? 'bg-[#F4F7FF] text-slate-900' : 'bg-[#03091B] text-white'
      }`}
    >
      <div className="w-full space-y-6">
        {mode === 'saved' ? (
          <div className="border-b border-blue-400/20 pb-6 flex items-end justify-between gap-4">
            <div>
              <p className={`text-xs font-medium mb-1 ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
                FASHART BUSINESS
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl tracking-tight">
                {t.navSaved}
              </h1>
            </div>
            <span className="text-xs font-mono-tabular text-blue-500">
              {savedPosts.length}
            </span>
          </div>
        ) : (
          /* Always-Available Editable Creator Profile Card (With Profile Status like Étudiant(e) & Google Sync) */
          <div
            className={`relative border ring-1 ring-inset rounded-3xl p-6 space-y-5 shadow-xl overflow-hidden ${
              isLight ? 'bg-white border-blue-200 ring-rose-100' : 'bg-[#071436] border-blue-400/30 ring-rose-400/35'
            }`}
          >
            <FloralCorner position="top-left" />
            <FloralCorner position="bottom-right" />
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-rose-500 text-white font-editorial text-2xl flex items-center justify-center shrink-0 shadow-md">
                  {effectiveProfile.displayName.slice(0, 2).toUpperCase()}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="font-editorial text-3xl leading-none">
                      {effectiveProfile.displayName}
                    </h1>
                    {effectiveProfile.profileStatus && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-amber-500 dark:text-amber-300">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{effectiveProfile.profileStatus}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="text-rose-500 dark:text-rose-400 font-medium">
                      {effectiveProfile.handle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="opacity-85">{effectiveProfile.styleSignature}</span>
                    {selectedMusicTitle && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-300 font-medium">
                          <Music className="w-3 h-3" />
                          <span className="truncate max-w-[220px]">{selectedMusicTitle}</span>
                        </span>
                      </>
                    )}
                  </div>
                  <p className={`text-sm pt-1 max-w-xl leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-200'}`}>
                    {effectiveProfile.bio}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={editing ? () => setEditing(false) : startEdit}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                    isLight
                      ? 'bg-slate-50 border-blue-200 text-slate-700 hover:bg-blue-50'
                      : 'bg-[#0B1C4A] hover:bg-blue-900 border-blue-400/30 text-sky-100'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5 text-rose-400" />
                  <span>{lang === 'en' ? 'Edit Profile & Status' : 'Modifier Profil & Statut'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPublishModal}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-xs font-medium text-white flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.navPublish}</span>
                </button>
                {isSignedIn ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className={`p-2 rounded-xl border transition-colors ${
                      isLight ? 'bg-slate-50 border-blue-200 text-slate-600' : 'bg-[#0B1C4A] border-blue-400/30 text-sky-200'
                    }`}
                    aria-label="Sign out"
                    title={lang === 'en' ? 'Sign out' : 'Se déconnecter'}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isLight
                        ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                        : 'bg-amber-400/15 border-amber-300/40 text-amber-200 hover:bg-amber-400/25'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'Sync Google' : 'Synchroniser Google'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-6 pt-3 border-t border-blue-400/20 text-xs">
              <div>
                <span className="font-mono-tabular text-base font-semibold mr-1.5">
                  {formatCompactCount(effectiveProfile.followingCount)}
                </span>
                <span className="opacity-70">{t.following}</span>
              </div>
              <div>
                <span className="font-mono-tabular text-base font-semibold mr-1.5">
                  {formatCompactCount(effectiveProfile.followersCount)}
                </span>
                <span className="opacity-70">{lang === 'en' ? 'Followers' : 'Abonnés'}</span>
              </div>
              <div>
                <span className="font-mono-tabular text-base font-semibold mr-1.5">
                  {myPosts.length}
                </span>
                <span className="opacity-70">{lang === 'en' ? 'Posts' : 'Publications'}</span>
              </div>
            </div>

            {editing && (
              <form
                onSubmit={handleSave}
                className="pt-4 border-t border-blue-400/20 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div className="sm:col-span-2 space-y-2">
                  <p className="text-xs font-semibold text-amber-500 dark:text-amber-300 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'en'
                        ? 'Profile Status (e.g. Student, Independent, Artist, Brand)'
                        : 'Statut du profil (ex: Étudiant(e), Indépendant, Artiste, Entreprise)'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {CREATOR_PROFILE_STATUSES.map((st) => {
                      const active = profileStatus === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setProfileStatus(st.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white border-transparent shadow-sm'
                              : isLight
                                ? 'bg-slate-50 border-blue-200 text-slate-700 hover:border-rose-400'
                                : 'bg-[#040D28] border-blue-400/25 text-sky-200 hover:border-rose-400'
                          }`}
                        >
                          {lang === 'en' ? st.labelEn : st.labelFr}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.profileStatusMax}
                    value={profileStatus}
                    onChange={(e) => setProfileStatus(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Or write custom status (e.g. Fashion Student)'
                        : 'Ou précisez votre statut (ex: Étudiant(e) en Stylisme, Stagiaire...)'
                    }
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  />
                </div>

                <label className="space-y-1 text-xs">
                  <span>{lang === 'en' ? 'Display Name' : 'Nom affiché'}</span>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.displayNameMax}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-400 ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>@handle</span>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.handleMax}
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-400 ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>{lang === 'en' ? 'Specialty (Art or Business)' : 'Domaine Art / Business'}</span>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.styleSignatureMax}
                    value={styleSignature}
                    onChange={(e) => setStyleSignature(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-400 ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>Bio</span>
                  <textarea
                    rows={2}
                    maxLength={FIELD_LIMITS.bioMax}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-400 ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  />
                </label>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 rounded-xl bg-blue-600/15 text-xs"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-xs font-medium text-white disabled:opacity-50"
                  >
                    {saving ? '...' : lang === 'en' ? 'Save Profile' : 'Enregistrer mon profil'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Creator Music Studio: Self-Serve Soundtrack Chooser, Live Audio Player & Custom Upload/URL */}
        {mode === 'profile' && (
          <div
            className={`relative border rounded-3xl p-5 space-y-4 shadow-xl ${
              isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-rose-400/30'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-rose-500 dark:text-rose-300 flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'en'
                      ? 'Creator Music Choice & Audio Studio'
                      : 'Ma Musique de Créateur · Choisir librement votre son'}
                  </span>
                </p>
                <h2 className="font-editorial text-xl sm:text-2xl mt-0.5">
                  {lang === 'en'
                    ? 'Pick, preview, or upload your own soundtrack'
                    : 'Choisissez, écoutez ou importez votre musique personnelle'}
                </h2>
              </div>

              <button
                type="button"
                disabled={uploadingMedia}
                onClick={() => wsAudioInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-50 shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {lang === 'en' ? 'Import MP3 / WAV / M4A' : 'Importer ma musique (MP3 / M4A)'}
                </span>
              </button>
            </div>

            {/* Active Soundtrack & Live Audio Preview */}
            <div
              className={`rounded-2xl border p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-amber-500 dark:text-amber-300 font-semibold">
                  {lang === 'en' ? 'Selected Creator Soundtrack' : 'Musique active dans votre espace'}
                  {savingMusicPref ? ' · ...' : ''}
                </p>
                <p className="text-sm font-semibold truncate mt-0.5">♪ {selectedMusicTitle}</p>
              </div>
              {selectedMusicUrl && (
                <audio
                  key={selectedMusicUrl}
                  src={selectedMusicUrl}
                  controls
                  preload="metadata"
                  className="w-full md:w-80 h-9"
                />
              )}
            </div>

            {/* All 8 Curated Music Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {AUDIO_PRESETS.map((track) => {
                const title = lang === 'en' ? track.titleEn : track.titleFr;
                const genre = lang === 'en' ? track.genreEn : track.genreFr;
                const active = selectedMusicUrl === track.url;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => void handleSaveStudioMusicToProfile(track.url, title)}
                    className={`p-3 rounded-xl border text-left flex items-start justify-between gap-2 transition-all ${
                      active
                        ? 'bg-gradient-to-r from-blue-600/20 to-rose-500/20 border-rose-400 shadow-sm'
                        : isLight
                          ? 'bg-slate-50 border-blue-200 hover:border-blue-400'
                          : 'bg-[#040D28] border-blue-400/20 hover:border-rose-400/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">♪ {track.artist}</p>
                      <p className="text-[11px] opacity-80 truncate">{title}</p>
                      <p className="text-[10px] opacity-60 truncate mt-0.5">{genre}</p>
                    </div>
                    {active && <Check className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            {/* Custom Audio Link Option */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <input
                type="text"
                maxLength={FIELD_LIMITS.soundTitleMax}
                value={customAudioTitle}
                onChange={(e) => setCustomAudioTitle(e.target.value)}
                placeholder={lang === 'en' ? 'Track name (optional)...' : 'Nom de votre musique...'}
                className={`border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${
                  isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                }`}
              />
              <div className="sm:col-span-2 flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <LinkIcon className="w-3.5 h-3.5 opacity-55 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={customAudioUrl}
                    onChange={(e) => setCustomAudioUrl(e.target.value)}
                    placeholder="https://... (.mp3 / .m4a / .wav)"
                    className={`w-full border rounded-xl pl-8 pr-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  />
                </div>
                <button
                  type="button"
                  disabled={!customAudioUrl.trim() || savingMusicPref}
                  onClick={() => {
                    const url = customAudioUrl.trim();
                    if (!url) return;
                    const title =
                      customAudioTitle.trim() ||
                      (lang === 'en' ? 'My Custom Track' : 'Ma Musique Personnelle');
                    void handleSaveStudioMusicToProfile(url, title);
                    setCustomAudioUrl('');
                    setCustomAudioTitle('');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 text-[#05102E] text-xs font-bold disabled:opacity-40 shrink-0"
                >
                  {lang === 'en' ? 'Apply' : 'Choisir'}
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'profile' && onImportWorkspaceMedia && (
          <div
            className={`relative border rounded-3xl p-5 space-y-4 shadow-xl ${
              isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-amber-300/35'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-500 dark:text-amber-300 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'en'
                      ? 'Working Environment Media Studio'
                      : 'Espace de Travail · Importer Vidéos & Photos'}
                  </span>
                </p>
                <h2 className="font-editorial text-xl sm:text-2xl mt-0.5">
                  {lang === 'en'
                    ? 'Import files directly into your workspace'
                    : 'Importez vos vidéos et photos dans votre Atelier'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={wsVideoInputRef}
                  type="file"
                  multiple
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  className="hidden"
                  onChange={(e) => void handleWorkspaceMediaFiles(e, 'video')}
                />
                <input
                  ref={wsImageInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/*"
                  className="hidden"
                  onChange={(e) => void handleWorkspaceMediaFiles(e, 'image')}
                />
                <input
                  ref={wsAudioInputRef}
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/*"
                  className="hidden"
                  onChange={(e) => void handleWorkspaceAudioFile(e)}
                />

                <button
                  type="button"
                  disabled={uploadingMedia}
                  onClick={() => wsVideoInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>
                    {uploadingMedia
                      ? '...'
                      : lang === 'en'
                        ? 'Import Videos'
                        : 'Importer Vidéo(s)'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={uploadingMedia}
                  onClick={() => wsImageInputRef.current?.click()}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 ${
                    isLight
                      ? 'bg-slate-50 border-blue-200 text-slate-800 hover:bg-blue-50'
                      : 'bg-[#040D28] border-blue-400/30 text-sky-100 hover:border-amber-300'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {uploadingMedia
                      ? '...'
                      : lang === 'en'
                        ? 'Import Photos'
                        : 'Importer Photo(s)'}
                  </span>
                </button>
              </div>
            </div>

            {importError && (
              <p className="text-xs text-rose-400 font-medium">{importError}</p>
            )}

            {workspaceMedia.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {workspaceMedia.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl overflow-hidden border flex flex-col ${
                      isLight ? 'bg-slate-50 border-blue-200' : 'bg-[#040D28] border-blue-400/25'
                    }`}
                  >
                    <div className="relative aspect-[3/4] bg-black">
                      {item.mediaType === 'video' ? (
                        <video
                          src={item.mediaUrl}
                          controls
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.mediaUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                      {onRemoveWorkspaceMedia && (
                        <button
                          type="button"
                          onClick={() => onRemoveWorkspaceMedia(item.id)}
                          aria-label="Retirer"
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-rose-300 hover:bg-rose-600 hover:text-white transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] opacity-70 truncate">
                          ♪ {item.soundTitle || selectedMusicTitle}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        {onUpdateWorkspaceMediaMusic && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateWorkspaceMediaMusic(
                                item.id,
                                selectedMusicUrl,
                                selectedMusicTitle,
                              )
                            }
                            className={`w-full py-1 px-2 rounded-lg border text-[10px] font-medium flex items-center justify-center gap-1 transition-colors ${
                              isLight
                                ? 'bg-white border-blue-200 text-blue-700 hover:bg-blue-50'
                                : 'bg-[#0B1C4A] border-blue-400/30 text-sky-200 hover:border-rose-400'
                            }`}
                          >
                            <Music className="w-3 h-3 text-rose-400" />
                            <span>
                              {lang === 'en' ? 'Apply selected music' : 'Mettre musique choisie'}
                            </span>
                          </button>
                        )}
                        {onPublishWorkspaceMedia && (
                          <button
                            type="button"
                            onClick={() => onPublishWorkspaceMedia(item)}
                            className="w-full py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-amber-400 to-rose-500 text-[#05102E] text-[11px] font-bold flex items-center justify-center gap-1 hover:brightness-105"
                          >
                            <Send className="w-3 h-3" />
                            <span>{lang === 'en' ? 'Publish' : 'Publier sur Passale'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'profile' && (
          <div className="flex items-center gap-2 border-b border-blue-400/20 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('looks')}
              className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                activeTab === 'looks'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              <span>
                {lang === 'en' ? 'My Posts' : 'Mes posts'} ({myPosts.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                activeTab === 'saved'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>
                {t.navSaved} ({savedPosts.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('likes')}
              className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                activeTab === 'likes'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>
                {lang === 'en' ? 'Likes' : 'J’aime'} ({likedPosts.length})
              </span>
            </button>
          </div>
        )}

        {displayedPosts.length === 0 ? (
          <div
            className={`py-16 text-center border rounded-2xl space-y-3 ${
              isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-blue-400/25'
            }`}
          >
            <p className="text-sm opacity-80">{t.emptyFilterTitle}</p>
            {currentTab === 'looks' && (
              <button
                type="button"
                onClick={onOpenPublishModal}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-xs font-medium text-white"
              >
                {t.navPublish}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {displayedPosts.map((post) => (
              <div
                key={post.id}
                className={`relative group rounded-2xl overflow-hidden border hover:border-rose-400 transition-colors shadow-lg flex flex-col ${
                  isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-blue-400/25'
                }`}
              >
                <FloralCorner position="top-left" className="w-5 h-5" />
                <button
                  type="button"
                  onClick={() => onOpenPostInFeed(post.id)}
                  className="relative aspect-[3/4] w-full text-left bg-[#040C24] overflow-hidden"
                >
                  {post.mediaType === 'video' ? (
                    <video
                      src={post.mediaUrl}
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <img loading="lazy" decoding="async"
                      src={post.mediaUrl}
                      alt={post.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  {post.mediaType === 'video' && (
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-1 rounded-lg bg-[#03091B]/80 border border-blue-400/30 text-[10px] text-rose-200">
                      <Film className="w-3 h-3 text-rose-400" />
                      <span>Video</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#03091B]/90 to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <p className="text-[11px] text-rose-300 font-medium">
                      {getCategoryLabel(post.category, lang)}
                    </p>
                    <p className="text-xs text-white truncate">{post.caption}</p>
                  </div>
                </button>
                {currentTab === 'looks' && onOpenMusicPicker && (
                  <button
                    type="button"
                    onClick={() => onOpenMusicPicker(post)}
                    className={`w-full px-2.5 py-2 border-t text-[11px] font-medium flex items-center justify-between gap-1.5 transition-colors ${
                      isLight
                        ? 'border-blue-100 hover:bg-blue-50 text-blue-800'
                        : 'border-blue-400/20 hover:bg-blue-900/40 text-sky-200'
                    }`}
                  >
                    <span className="truncate">♪ {post.soundTitle}</span>
                    <span className="text-rose-400 font-semibold shrink-0">
                      {lang === 'en' ? 'Change' : 'Changer'}
                    </span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
