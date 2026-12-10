import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, Check, MessageCircle, Plus, Send, Shirt, X } from 'lucide-react';
import {
  FashionComment,
  FashionPost,
  FIELD_LIMITS,
  formatCompactCount,
  formatWhatsappLink,
  parseOutfitPieces,
  PublicCreatorProfile,
  validateFashionTopic,
} from '../types/fashion';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';
import { FloralCorner } from './FloralFrame';
import { StylistChatPanel, StylistMessage } from './StylistChatPanel';

interface ContextDrawerPanelProps {
  post: FashionPost | null;
  creatorProfile?: PublicCreatorProfile;
  activeTab: 'stylist' | 'pieces' | 'comments';
  onTabChange: (tab: 'stylist' | 'pieces' | 'comments') => void;
  comments: FashionComment[];
  isLoadingComments: boolean;
  isFollowing: boolean;
  isOwnPost: boolean;
  isSignedIn: boolean;
  lang: AppLang;
  theme: AppTheme;
  onToggleFollow: (authorId: string) => void;
  onSubmitComment: (post: FashionPost, text: string) => Promise<void>;
  onRequireAuth: () => void;
  onSelectTag: (tag: string) => void;
  onOpenAuthorPortfolio?: (authorId: string) => void;
  stylistMessages: StylistMessage[];
  onStylistMessagesChange: (updater: (prev: StylistMessage[]) => StylistMessage[]) => void;
  workspaceContext?: { category: string; studioName?: string } | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ContextDrawerPanel({
  post,
  creatorProfile,
  activeTab,
  onTabChange,
  comments,
  isLoadingComments,
  isFollowing,
  isOwnPost,
  isSignedIn,
  lang,
  theme,
  onToggleFollow,
  onSubmitComment,
  onRequireAuth,
  onSelectTag,
  onOpenAuthorPortfolio,
  stylistMessages,
  onStylistMessagesChange,
  workspaceContext,
  isOpen,
  onClose,
}: ContextDrawerPanelProps) {
  const t = UI_COPY[lang];
  const isLight = theme === 'light';
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const commentsScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && activeTab === 'comments') {
      const timer = window.setTimeout(() => {
        commentInputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, activeTab, post?.id]);

  if (!post || !isOpen) return null;

  const pieces = parseOutfitPieces(post.piecesSummary);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCommentError(null);

    const trimmed = commentText.trim();
    if (!trimmed) return;

    const topicCheck = validateFashionTopic(trimmed);
    if (!topicCheck.valid) {
      setCommentError(topicCheck.reason || 'Contenu non autorisé.');
      return;
    }

    setIsSending(true);
    try {
      await onSubmitComment(post, trimmed);
      setCommentText('');
      window.setTimeout(() => {
        commentsScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 60);
    } catch (err) {
      setCommentError(
        err instanceof Error
          ? err.message
          : lang === 'en'
            ? 'Unable to send comment.'
            : 'Impossible d’envoyer le commentaire.',
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#020716]/75 backdrop-blur-sm flex items-end lg:items-stretch justify-center lg:justify-end"
      onClick={onClose}
    >
      <aside
        className={`relative w-full max-w-xl lg:max-w-[440px] h-[84dvh] lg:h-full border-t lg:border-t-0 lg:border-l rounded-t-3xl lg:rounded-none flex flex-col overflow-hidden shadow-2xl ${
          isLight ? 'bg-white border-blue-200 text-slate-900' : 'bg-[#071436] border-blue-400/30 text-white'
        }`}
        onClick={(e) => e.stopPropagation()}
        aria-label="FASHART BUSINESS Panel"
      >
        <FloralCorner position="top-left" />
        <FloralCorner position="bottom-right" />

        <div
          className={`px-5 pt-4 pb-3 border-b shrink-0 ${
            isLight
              ? 'border-blue-100 bg-gradient-to-r from-blue-50 via-white to-rose-50'
              : 'border-blue-400/20 bg-gradient-to-r from-[#0A1A47] via-[#071436] to-[#260D2A]/80'
          }`}
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <button
              type="button"
              onClick={() => {
                if (onOpenAuthorPortfolio) {
                  onOpenAuthorPortfolio(post.authorId);
                  onClose();
                }
              }}
              className="min-w-0 text-left group"
            >
              <p className={`text-[11px] font-medium truncate ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
                FASHART BUSINESS · {getCategoryLabel(post.category, lang)}
              </p>
              <h2 className="font-editorial text-xl truncate group-hover:text-amber-400 transition-colors">
                {post.authorName}
              </h2>
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors ${
                isLight ? 'text-slate-600 hover:bg-blue-100' : 'text-sky-200 hover:text-white hover:bg-blue-900/60'
              }`}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className={`grid grid-cols-3 gap-1 p-1 border rounded-xl ${
              isLight ? 'bg-slate-100 border-blue-200' : 'bg-[#040C24] border-blue-400/20'
            }`}
          >
            <button
              type="button"
              onClick={() => onTabChange('stylist')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'stylist'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-sky-200/80 hover:text-white'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>FASHART {t.navAi}</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('pieces')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'pieces'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-sky-200/80 hover:text-white'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              <span>{t.details}</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('comments')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'comments'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white shadow-sm'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-sky-200/80 hover:text-white'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>
                {t.comments} ({formatCompactCount(Math.max(post.commentsCount, comments.length))})
              </span>
            </button>
          </div>
        </div>

        {activeTab === 'stylist' ? (
          <StylistChatPanel
            activeLook={post}
            workspaceContext={workspaceContext}
            messages={stylistMessages}
            onMessagesChange={onStylistMessagesChange}
            lang={lang}
            theme={theme}
            compact
          />
        ) : activeTab === 'pieces' ? (
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-blue-400/20">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenAuthorPortfolio) {
                        onOpenAuthorPortfolio(post.authorId);
                        onClose();
                      }
                    }}
                    className="text-sm font-semibold truncate hover:text-amber-400 transition-colors"
                  >
                    {post.authorHandle}
                  </button>
                  {creatorProfile && (
                    <span className="text-xs text-sky-400 font-mono-tabular">
                      · {formatCompactCount(creatorProfile.followersCount)}
                    </span>
                  )}
                </div>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-sky-200/80'}`}>
                  {creatorProfile?.bio || post.caption}
                </p>
              </div>
              {!isOwnPost && (
                <button
                  type="button"
                  onClick={() => onToggleFollow(post.authorId)}
                  className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    isFollowing
                      ? 'bg-blue-900/70 text-sky-200 border border-blue-400/35'
                      : 'bg-gradient-to-r from-blue-600 to-rose-500 text-white hover:opacity-95'
                  }`}
                >
                  {isFollowing ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{isFollowing ? t.followed : t.follow}</span>
                </button>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-sky-400 mb-3">
                {lang === 'en' ? 'Details, Services & Materials' : 'Détails, Offres & Matières'}
              </h3>
              {pieces.length > 0 ? (
                <ul className="divide-y divide-blue-400/15">
                  {pieces.map((piece, idx) => (
                    <li key={`${piece.brand}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className={`text-xs font-semibold ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
                          {piece.brand}
                        </span>
                        <span className="text-xs font-mono-tabular text-sky-400 shrink-0">
                          {piece.price}
                        </span>
                      </div>
                      <p className="text-sm mt-0.5">{piece.item}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-sky-200/75'}`}>
                  {lang === 'en' ? 'No additional details listed.' : 'Aucun détail supplémentaire renseigné.'}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-blue-400/20 space-y-3">
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                {post.caption}
              </p>
              {post.tags.length > 0 && (
                <div className="flex items-center gap-3 flex-wrap text-xs text-rose-400">
                  {post.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        onSelectTag(tag);
                        onClose();
                      }}
                      className="hover:underline transition-colors font-medium"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {post.contactWhatsapp && (
              <div className="pt-3 border-t border-blue-400/20 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-[11px] font-semibold ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                    WhatsApp
                  </p>
                  <p className="text-xs font-mono-tabular truncate mt-0.5">{post.contactWhatsapp}</p>
                </div>
                <a
                  href={formatWhatsappLink(post.contactWhatsapp, post.category)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
                    isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800'
                      : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/40 text-emerald-300'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.24 1.07-2.54c.28-.3.61-.38.81-.38h.59c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.17 1.38 2.47 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.12.08.73-.16 1.41z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <div ref={commentsScrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {isLoadingComments && comments.length === 0 ? (
                <p className="text-xs text-sky-400 py-8 text-center">...</p>
              ) : comments.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <MessageCircle className="w-7 h-7 text-sky-400 mx-auto" strokeWidth={1.5} />
                  <p className="text-sm">
                    {lang === 'en' ? 'No comments yet — be the first!' : 'Aucun commentaire — soyez le premier !'}
                  </p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="pb-3.5 border-b border-blue-400/15 last:border-none">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold truncate">{comment.authorName}</span>
                        <span className="text-xs text-rose-400 truncate">{comment.authorHandle}</span>
                      </div>
                      <span className="text-[11px] opacity-60 font-mono-tabular shrink-0">
                        {new Date(comment.createdAtMs).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                      {comment.text}
                    </p>
                    {comment.isLocalOnly && !isSignedIn && (
                      <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-amber-400/90">
                          {lang === 'en'
                            ? 'Saved on this device · Sign in with Google to share publicly'
                            : 'Visible ici · Connectez Google pour publier à tout le monde'}
                        </span>
                        <button
                          type="button"
                          onClick={onRequireAuth}
                          className="text-sky-400 hover:underline font-semibold shrink-0"
                        >
                          Google
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className={`p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t shrink-0 space-y-2.5 ${
                isLight ? 'border-blue-100 bg-blue-50/50' : 'border-blue-400/20 bg-[#050E2A]'
              }`}
            >
              {commentError && <p className="text-xs text-rose-400 leading-snug">{commentError}</p>}

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(lang === 'en'
                  ? ['Impressive work! 👏', 'Interested for collaboration 🤝', 'Love the music 🎵', 'WhatsApp details please 📲']
                  : ['Superbe travail ! 👏', 'Intéressé(e) pour collaborer 🤝', 'J’adore la musique 🎵', 'Infos sur WhatsApp svp 📲']
                ).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setCommentText(chip);
                      commentInputRef.current?.focus();
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap border transition-colors ${
                      isLight
                        ? 'bg-white border-blue-200 text-slate-700 hover:border-rose-400'
                        : 'bg-[#071436] border-blue-400/25 text-sky-200 hover:border-rose-400'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {!isSignedIn ? (
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="opacity-80">
                    {lang === 'en'
                      ? 'Sign in with Google so everyone worldwide sees your comments'
                      : 'Connectez Google pour que tout le monde voie vos commentaires'}
                  </span>
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 shrink-0"
                  >
                    {t.enterGoogle}
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-emerald-400 font-medium">
                  {lang === 'en'
                    ? 'Connected · Your comments appear live for all users'
                    : 'Connecté · Vos commentaires sont visibles en direct par tous'}
                </p>
              )}

              <div className="flex items-center gap-2">
                <input
                  ref={commentInputRef}
                  type="text"
                  value={commentText}
                  maxLength={FIELD_LIMITS.commentMax}
                  onChange={(e) => {
                    setCommentText(e.target.value);
                    if (commentError) setCommentError(null);
                  }}
                  placeholder={lang === 'en' ? 'Write a comment...' : 'Écrire un commentaire...'}
                  className={`flex-1 min-w-0 border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-rose-400 ${
                    isLight
                      ? 'bg-white border-blue-200 text-slate-900 placeholder:text-slate-400'
                      : 'bg-[#040D28] border-blue-400/25 text-white placeholder:text-sky-200/40'
                  }`}
                />
                <button
                  type="submit"
                  disabled={isSending || !commentText.trim()}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 disabled:opacity-40 text-white flex items-center justify-center transition-opacity shrink-0 cursor-pointer"
                  aria-label="Send"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
