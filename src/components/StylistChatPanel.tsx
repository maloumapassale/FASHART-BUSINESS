import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, RotateCcw, Send, Sparkles, User } from 'lucide-react';
import { FashionPost } from '../types/fashion';
import { AppLang, AppTheme, getCategoryLabel, UI_COPY } from '../i18n/translations';

export interface StylistMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface StylistChatPanelProps {
  activeLook: FashionPost | null;
  workspaceContext?: { category: string; studioName?: string } | null;
  messages: StylistMessage[];
  onMessagesChange: (updater: (prev: StylistMessage[]) => StylistMessage[]) => void;
  lang: AppLang;
  theme: AppTheme;
  compact?: boolean;
}

export function StylistChatPanel({
  activeLook,
  workspaceContext,
  messages,
  onMessagesChange,
  lang,
  theme,
  compact = false,
}: StylistChatPanelProps) {
  const t = UI_COPY[lang];
  const isLight = theme === 'light';
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const quickPrompts =
    lang === 'en'
      ? [
          'How does Imane Ayissi blend dance & raffia?',
          'How can I grow my Art or Business via WhatsApp?',
          'African textiles: Kente, Obom, Faso Dan Fani',
          'Analyze this post & business opportunity',
        ]
      : [
          'Comment Imane Ayissi marie danse et raphia ?',
          'Stratégie pour développer mon business ?',
          'Matières africaines : kente, obom, faso dan fani',
          'Analyse ce poste et son potentiel',
        ];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: StylistMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    onMessagesChange(() => nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/stylist/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          workspaceContext: workspaceContext || null,
          activeLook: activeLook
            ? {
                authorName: activeLook.authorName,
                authorHandle: activeLook.authorHandle,
                category: activeLook.category,
                city: activeLook.city,
                season: activeLook.season,
                caption: activeLook.caption,
                piecesSummary: activeLook.piecesSummary,
              }
            : null,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'FASHART IA est momentanément indisponible.');
      }

      const aiMsg: StylistMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: data.reply,
      };
      onMessagesChange((prev) => [...prev, aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion IA.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setError(null);
    onMessagesChange(() => [
      {
        id: `welcome_${Date.now()}`,
        role: 'model',
        text: t.aiGreeting,
      },
    ]);
  };

  return (
    <div className={`flex flex-col h-full min-h-0 ${isLight ? 'bg-white text-slate-900' : 'bg-[#071436] text-white'}`}>
      {activeLook && (
        <div
          className={`px-4 py-2.5 border-b flex items-center justify-between gap-3 shrink-0 ${
            isLight ? 'border-blue-100 bg-blue-50/70' : 'border-blue-400/20 bg-[#050E2A]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {activeLook.mediaType === 'video' ? (
              <video
                src={activeLook.mediaUrl}
                muted
                loop
                autoPlay
                playsInline
                className="w-8 h-10 rounded-md object-cover border border-blue-400/35 shrink-0"
              />
            ) : (
              <img
                src={activeLook.mediaUrl}
                alt={activeLook.category}
                referrerPolicy="no-referrer"
                className="w-8 h-10 rounded-md object-cover border border-blue-400/35 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className={`text-[11px] font-medium truncate ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
                Passale · {getCategoryLabel(activeLook.category, lang)}
              </p>
              <p className={`text-xs truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {activeLook.authorName} · {activeLook.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className={`p-2 rounded-lg transition-colors shrink-0 ${
              isLight ? 'text-slate-500 hover:bg-blue-100' : 'text-sky-200 hover:text-white hover:bg-blue-900/60'
            }`}
            title="Reset"
            aria-label="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className={`flex-1 overflow-y-auto px-4 py-4 space-y-4 ${compact ? '' : 'max-w-3xl w-full mx-auto'}`}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'model' && (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-rose-500 text-white rounded-br-sm shadow-sm'
                  : isLight
                    ? 'bg-slate-100 border border-blue-200 text-slate-800 rounded-bl-sm'
                    : 'bg-[#040D28] border border-blue-400/20 text-slate-100 rounded-bl-sm'
              }`}
            >
              {msg.text}
            </div>

            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-rose-500 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div
              className={`rounded-2xl rounded-bl-sm px-4 py-3 border text-xs ${
                isLight ? 'bg-slate-100 border-blue-200 text-slate-600' : 'bg-[#040D28] border-blue-400/20 text-sky-200'
              }`}
            >
              {lang === 'en' ? 'Thinking...' : 'Analyse en cours...'}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl p-3 bg-rose-950/60 border border-rose-400/40 text-xs text-rose-200 space-y-2">
            <p>{error}</p>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      <div
        className={`p-3.5 border-t shrink-0 space-y-2.5 ${
          isLight ? 'border-blue-100 bg-blue-50/50' : 'border-blue-400/20 bg-[#050E2A]'
        } ${compact ? '' : 'max-w-3xl w-full mx-auto border-x border-b rounded-b-2xl mb-4'}`}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(prompt)}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 ${
                isLight
                  ? 'bg-white hover:bg-blue-50 border-blue-200 text-slate-700'
                  : 'bg-[#0B1C4A] hover:bg-blue-900 border-blue-400/25 text-sky-100'
              }`}
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.aiPlaceholder}
            className={`flex-1 min-w-0 border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-rose-400 ${
              isLight
                ? 'bg-white border-blue-200 text-slate-900 placeholder:text-slate-400'
                : 'bg-[#040D28] border-blue-400/25 text-white placeholder:text-sky-200/40'
            }`}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 disabled:opacity-40 text-white flex items-center justify-center transition-opacity shrink-0 shadow-sm"
            aria-label="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
