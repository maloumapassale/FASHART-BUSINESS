import { FormEvent, useState } from 'react';
import { Bookmark, Film, Heart, LogIn, LogOut, Pencil, Plus, Shirt, User as UserIcon } from 'lucide-react';
import {
  FashionPost,
  FIELD_LIMITS,
  formatCompactCount,
  PublicCreatorProfile,
} from '../types/fashion';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';
import { FloralCorner } from './FloralFrame';

interface ProfileViewProps {
  mode: 'profile' | 'saved';
  isSignedIn: boolean;
  userProfile: PublicCreatorProfile | null;
  allPosts: FashionPost[];
  likedIds: Set<string>;
  bookmarkedIds: Set<string>;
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
}

export function ProfileView({
  mode,
  isSignedIn,
  userProfile,
  allPosts,
  likedIds,
  bookmarkedIds,
  lang,
  theme,
  onSignIn,
  onSignOut,
  onUpdateProfile,
  onOpenPostInFeed,
  onOpenPublishModal,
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
