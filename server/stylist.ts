import { GoogleGenAI } from '@google/genai';

export interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

export interface ActiveLookContext {
  authorName?: string;
  authorHandle?: string;
  category?: string;
  city?: string;
  season?: string;
  caption?: string;
  piecesSummary?: string;
}

export interface StylistChatBody {
  messages?: ChatMessageInput[];
  activeLook?: ActiveLookContext | null;
  workspaceContext?: { category?: string; studioName?: string } | null;
  lang?: 'fr' | 'en';
}

export interface StylistResult {
  status: number;
  json: { reply: string } | { error: string };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY manquante dans la configuration serveur.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}


/** Erreurs temporaires de Gemini (surcharge 503, quota 429) : on réessaie puis on bascule de modèle. */
function isTransientError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /"code":\s*(429|500|503|504)|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand/i.test(text);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithFallback(
  ai: GoogleGenAI,
  contents: { role: 'user' | 'model'; parts: { text: string }[] }[],
  systemInstruction: string,
) {
  const models = [
    process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
    ...(process.env.GEMINI_FALLBACK_MODELS || 'gemini-2.5-flash')
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean),
  ];
  let lastError: unknown;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await ai.models.generateContent({ model, contents, config: { systemInstruction } });
      } catch (error) {
        lastError = error;
        console.error(`FASHART IA attempt failed (${model}, try ${attempt + 1}):`, error instanceof Error ? error.message : error);
        if (!isTransientError(error)) break; // modèle inconnu / requête invalide → modèle suivant
        await sleep(600 * (attempt + 1));
      }
    }
  }
  throw lastError;
}

/**
 * Logique du conseiller FASHART IA, partagée entre le serveur Express (dev / hébergement Node)
 * et la fonction Vercel `api/stylist/chat.ts`.
 */
export async function generateStylistReply(body: StylistChatBody | undefined): Promise<StylistResult> {
  const lang = body?.lang === 'en' ? 'en' : 'fr';
  try {
    const rawMessages = Array.isArray(body?.messages) ? body!.messages! : [];
    if (rawMessages.length === 0) {
      return { status: 400, json: { error: 'Veuillez saisir un message pour démarrer.' } };
    }

    const cleanMessages = rawMessages
      .slice(-12)
      .filter((m) => (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim().slice(0, 1200) }],
      }));

    if (cleanMessages.length === 0) {
      return { status: 400, json: { error: 'Message invalide.' } };
    }

    const look = body?.activeLook;
    const lookContextBlock = look
      ? `\n\nActive Passale post context:\n- Creator / Company: ${look.authorName || 'Unknown'} (${look.authorHandle || ''})\n- Domain: ${look.category || 'Art & Business'}\n- City & Series: ${look.city || 'Kinshasa'} · ${look.season || ''}\n- Description: ${look.caption || ''}\n- Details: ${look.piecesSummary || 'N/A'}`
      : '';

    const ws = body?.workspaceContext;
    const workspaceBlock = ws?.category
      ? `\n\nUser workspace domain: ${ws.studioName ? `${ws.studioName} — ` : ''}${ws.category}. Tailor your practical artistic or business advice specifically to this domain.`
      : '';

  const systemInstruction = `You are FASHART IA, the creative Art & Global Business advisor of FASHART BUSINESS (Passale).
Strict rules:
1. Respond strictly in ${lang === 'en' ? 'English' : 'French'} with a warm, simple, clear, motivating, and practical tone (avoid heavy jargon).
2. You expertly advise across ALL Art domains AND ALL Global Business sectors:
   - Art & Fashion: Stylisme & Haute Couture (especially African pioneers like Imane Ayissi who blends Cameroon ballet/dance fluid lines with raphia, obom, kente, faso dan fani and ndop), Danse & Arts Vivants (Germaine Acogny / École des Sables, Sabar, Zaouli), Peinture (Chéri Samba / Kinshasa), Sculpture (Ousmane Sow, El Anatsui), Photographie N&B (Malick Sidibé, Seydou Keïta), Tissage Kente/Bogolan, Céramique, Joaillerie, Cinéma, Architecture, Musique & Design.
   - Global Business: Commerce & E-commerce, Finance & Investment, Tech & AI, Real Estate & Construction, Agribusiness, Marketing & Ads, Industry & Logistics, Hospitality & Tourism, Health & Wellness, Education, Clean Energy, Media, Consulting & Management, Trade & Export.
3. Give concrete, actionable advice (positioning, clients, materials, pricing, partnerships, colors, composition, WhatsApp business pitching) in 3 to 6 concise structured sentences.${workspaceBlock}${lookContextBlock}`;

    const ai = getGeminiClient();
    const response = await generateWithFallback(ai, cleanMessages, systemInstruction);

    const replyText = response.text?.trim();
    if (!replyText) {
      return { status: 502, json: { error: 'Réponse vide reçue.' } };
    }
    return { status: 200, json: { reply: replyText } };
  } catch (error) {
    console.error('FASHART IA error:', error instanceof Error ? error.message : error);
    return {
      status: 500,
      json: {
        error:
          lang === 'en'
            ? 'The AI assistant is temporarily unavailable. Please try again.'
            : 'L’assistant IA est momentanément indisponible. Réessayez dans un instant.',
      },
    };
  }
}
