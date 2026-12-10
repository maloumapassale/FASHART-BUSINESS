import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  Bookmark,
  Film,
  Heart,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Music,
  Pencil,
  Plus,
  Send,
  Shirt,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import {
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

interface ProfileViewProps {
  mode: 'profile' | 'saved';
  isSignedIn: boolean;
  userProfile: PublicCreatorProfile | null;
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
  }) => Promise<void>;
  onOpenPostInFeed: (postId: string) => void;
  onOpenPublishModal: () => void;
  onImportWorkspaceMedia?: (item: WorkspaceMediaItem) => void;
  onRemoveWorkspaceMedia?: (id: string) => void;
  onPublishWorkspaceMedia?: (item: WorkspaceMediaItem) => void;
}

export function ProfileView({
  mode,
  isSignedIn,
  userProfile,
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
  onPublishWorkspaceMedia,
}: ProfileViewProps) {
  const t = UI_COPY[lang];
  const isLight = theme === 'light';
  const [activeTab, setActiveTab] = useState<'looks' | 'saved' | 'likes'>(
    mode === 'saved' ? 'saved' : 'looks',
  );
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [handle, setHandle] = useState(userProfile?.handle || '');
  const [styleSignature, setStyleSignature] = useState(userProfile?.styleSignature || '');
  const [bio, setBio] = useState(userProfile?.bio || '');
  const [saving, setSaving] = useState(false);

  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [selectedMusicUrl, setSelectedMusicUrl] = useState(AUDIO_PRESETS[0].url);
  const [selectedMusicTitle, setSelectedMusicTitle] = useState(
    lang === 'en' ? AUDIO_PRESETS[0].titleEn : AUDIO_PRESETS[0].titleFr,
  );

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
    setDisplayName(userProfile?.displayName || '');
    setHandle(userProfile?.handle || '');
    setStyleSignature(userProfile?.styleSignature || '');
    setBio(userProfile?.bio || '');
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({ displayName, handle, styleSignature, bio });
      setEditing(false);
    } finally {
      setSaving(false);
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
      setSelectedMusicUrl(data.url);
      setSelectedMusicTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Ma Musique');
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
      <div className="w-full space-y-8">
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
        ) : !isSignedIn || !userProfile ? (
          <div
            className={`relative border ring-1 ring-inset rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl overflow-hidden ${
              isLight ? 'bg-white border-blue-200 ring-rose-100' : 'bg-[#071436] border-blue-400/30 ring-rose-400/35'
            }`}
          >
            <FloralCorner position="top-left" />
            <FloralCorner position="bottom-right" />
            <div className="flex items-start gap-4 max-w-lg">
              <img
                src="/assets/fashart_business_logo.jpg"
                alt="FASHART BUSINESS"
                className="w-16 h-16 rounded-2xl bg-white p-1 object-contain shrink-0 border border-blue-400/30"
              />
              <div className="space-y-2">
                <div className={`flex items-center gap-2 text-xs font-medium ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
                  <UserIcon className="w-4 h-4" />
                  <span>FASHART BUSINESS</span>
                </div>
                <h1 className="font-editorial text-3xl">
                  {lang === 'en' ? 'Your Art & Business Showcase' : 'Votre vitrine Art & Business'}
                </h1>
                <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-sky-200/80'}`}>
                  {lang === 'en'
                    ? 'Sign in with Google to publish your videos, photos, music tracks, and WhatsApp business links.'
                    : 'Connectez-vous avec Google pour publier vos vidéos, photos, musiques et coordonnées WhatsApp.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-opacity shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.enterGoogle}</span>
            </button>
          </div>
        ) : (
          <div
            className={`relative border ring-1 ring-inset rounded-3xl p-6 space-y-6 shadow-xl overflow-hidden ${
              isLight ? 'bg-white border-blue-200 ring-rose-100' : 'bg-[#071436] border-blue-400/30 ring-rose-400/35'
            }`}
          >
            <FloralCorner position="top-left" />
            <FloralCorner position="bottom-right" />
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-rose-500 text-white font-editorial text-2xl flex items-center justify-center shrink-0">
                  {userProfile.displayName.slice(0, 2).toUpperCase()}
                </div>
                <div className="space-y-1">
                  <h1 className="font-editorial text-3xl leading-none">{userProfile.displayName}</h1>
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="text-rose-400 font-medium">{userProfile.handle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="opacity-80">{userProfile.styleSignature}</span>
                  </div>
                  <p className={`text-sm pt-1 max-w-xl leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-200'}`}>
                    {userProfile.bio}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={startEdit}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                    isLight
                      ? 'bg-slate-50 border-blue-200 text-slate-700 hover:bg-blue-50'
                      : 'bg-[#0B1C4A] hover:bg-blue-900 border-blue-400/30 text-sky-100'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Edit' : 'Modifier'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPublishModal}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 text-xs font-medium text-white flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.navPublish}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className={`p-2 rounded-xl border transition-colors ${
                    isLight ? 'bg-slate-50 border-blue-200 text-slate-600' : 'bg-[#0B1C4A] border-blue-400/30 text-sky-200'
                  }`}
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-4 border-t border-blue-400/20 text-xs">
              <div>
                <span className="font-mono-tabular text-base font-semibold mr-1.5">
                  {formatCompactCount(userProfile.followingCount)}
                </span>
                <span className="opacity-70">{t.following}</span>
              </div>
              <div>
                <span className="font-mono-tabular text-base font-semibold mr-1.5">
                  {formatCompactCount(userProfile.followersCount)}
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
                  <span>{lang === 'en' ? 'Specialty' : 'Domaine Art / Business'}</span>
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
                    {saving ? '...' : lang === 'en' ? 'Save' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            )}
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
                      : 'Espace de Travail · Importer Vidéos, Photos & Musiques'}
                  </span>
                </p>
                <h2 className="font-editorial text-xl sm:text-2xl mt-0.5">
                  {lang === 'en'
                    ? 'Import files directly into your workspace'
                    : 'Importez vos vidéos, photos et sons dans votre Atelier'}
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
                <button
                  type="button"
                  disabled={uploadingMedia}
                  onClick={() => wsAudioInputRef.current?.click()}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 ${
                    isLight
                      ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                      : 'bg-amber-400/15 border-amber-300/40 text-amber-200 hover:bg-amber-400/25'
                  }`}
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Import Music' : 'Importer Musique'}</span>
                </button>
              </div>
            </div>

            {importError && (
              <p className="text-xs text-rose-400 font-medium">{importError}</p>
            )}

            {/* Quick Default Music Choice for Imported Media */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <span className="text-[11px] opacity-75 shrink-0">
                {lang === 'en' ? 'Workspace soundtrack:' : 'Musique par défaut :'}
              </span>
              {AUDIO_PRESETS.slice(0, 4).map((track) => {
                const title = lang === 'en' ? track.titleEn : track.titleFr;
                const active = selectedMusicUrl === track.url;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      setSelectedMusicUrl(track.url);
                      setSelectedMusicTitle(title);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap shrink-0 border transition-colors ${
                      active
                        ? 'bg-amber-400/25 border-amber-400 text-amber-600 dark:text-amber-300 font-semibold'
                        : isLight
                          ? 'bg-slate-50 border-blue-200 text-slate-700'
                          : 'bg-[#040D28] border-blue-400/20 text-sky-200'
                    }`}
                  >
                    ♪ {track.artist}
                  </button>
                );
              })}
              {selectedMusicUrl && !AUDIO_PRESETS.slice(0, 4).some((p) => p.url === selectedMusicUrl) && (
                <span className="px-2.5 py-1 rounded-lg text-[11px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 whitespace-nowrap shrink-0">
                  ♪ {selectedMusicTitle}
                </span>
              )}
            </div>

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
            {currentTab === 'looks' && isSignedIn && (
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
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenPostInFeed(post.id)}
                className={`relative group text-left rounded-2xl overflow-hidden border hover:border-rose-400 transition-colors shadow-lg ${
                  isLight ? 'bg-white border-blue-200' : 'bg-[#071436] border-blue-400/25'
                }`}
              >
                <FloralCorner position="top-left" className="w-5 h-5" />
                <div className="relative aspect-[3/4] bg-[#040C24] overflow-hidden">
                  {post.mediaType === 'video' ? (
                    <video
                      src={post.mediaUrl}
                      muted
                      loop
                      playsInline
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
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
