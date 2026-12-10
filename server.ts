import 'dotenv/config';
import compression from 'compression';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MEDIA_EXT: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/webm': 'webm',
};

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

interface ActiveLookContext {
  authorName?: string;
  authorHandle?: string;
  category?: string;
  city?: string;
  season?: string;
  caption?: string;
  piecesSummary?: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY manquante dans la configuration serveur.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}


/** Limiteur de débit simple en mémoire (par IP) — protège l'IA et l'upload contre les abus. */
function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  setInterval(() => {
    const now = Date.now();
    for (const [key, v] of hits) if (v.resetAt <= now) hits.delete(key);
  }, windowMs).unref();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    entry.count += 1;
    if (entry.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }
    next();
  };
}

/** Vérifie que le contenu du fichier correspond bien au type annoncé (signature binaire). */
function matchesMagicBytes(buf: Buffer, contentType: string): boolean {
  const startsWith = (...bytes: number[]) => bytes.every((b, i) => buf[i] === b);
  const ascii = (offset: number, text: string) => buf.subarray(offset, offset + text.length).toString('latin1') === text;
  switch (contentType) {
    case 'image/jpeg':
      return startsWith(0xff, 0xd8, 0xff);
    case 'image/png':
      return startsWith(0x89, 0x50, 0x4e, 0x47);
    case 'image/webp':
      return ascii(0, 'RIFF') && ascii(8, 'WEBP');
    case 'video/mp4':
    case 'video/quicktime':
    case 'audio/mp4':
      return ascii(4, 'ftyp');
    case 'video/webm':
    case 'audio/webm':
      return startsWith(0x1a, 0x45, 0xdf, 0xa3);
    case 'audio/mpeg':
    case 'audio/mp3':
      return ascii(0, 'ID3') || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
    case 'audio/wav':
    case 'audio/x-wav':
      return ascii(0, 'RIFF') && ascii(8, 'WAVE');
    case 'audio/ogg':
      return ascii(0, 'OggS');
    case 'audio/aac':
      return (buf[0] === 0xff && (buf[1] & 0xf0) === 0xf0) || ascii(0, 'ID3');
    default:
      return false;
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(compression());
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=()');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  const aiLimiter = createRateLimiter(20, 60_000);
  const uploadLimiter = createRateLimiter(15, 60_000);

  app.get('/healthz', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  const uploadsDir = path.resolve(__dirname, 'public/uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', immutable: true }));

  app.post(
    '/api/media/upload',
    uploadLimiter,
    express.raw({
      type: [
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'image/jpeg',
        'image/png',
        'image/webp',
        'audio/mpeg',
        'audio/mp3',
        'audio/wav',
        'audio/x-wav',
        'audio/ogg',
        'audio/mp4',
        'audio/aac',
        'audio/webm',
      ],
      limit: '25mb',
    }),
    (req: Request, res: Response) => {
      try {
        const contentType = String(req.headers['content-type'] || '')
          .split(';')[0]
          .trim()
          .toLowerCase();
        const ext = ALLOWED_MEDIA_EXT[contentType];
        if (
          !ext ||
          !Buffer.isBuffer(req.body) ||
          req.body.length === 0 ||
          !matchesMagicBytes(req.body, contentType)
        ) {
          res.status(400).json({
            error:
              'Format non pris en charge. Utilisez MP4, WebM, MOV, JPG, PNG, WebP ou MP3/WAV/M4A (max 25 Mo).',
          });
          return;
        }

        const filename = `media_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
        const filePath = path.join(uploadsDir, filename);
        fs.writeFileSync(filePath, req.body, { mode: 0o644 });

        const mediaType = contentType.startsWith('audio/')
          ? 'audio'
          : contentType.startsWith('video/')
            ? 'video'
            : 'image';

        res.json({
          url: `/uploads/${filename}`,
          mediaType,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur lors du téléversement.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/stylist/chat', aiLimiter, async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        messages?: ChatMessageInput[];
        activeLook?: ActiveLookContext | null;
        workspaceContext?: { category?: string; studioName?: string } | null;
        lang?: 'fr' | 'en';
      };

      const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
      if (rawMessages.length === 0) {
        res.status(400).json({ error: 'Veuillez saisir un message pour démarrer.' });
        return;
      }

      const cleanMessages = rawMessages
        .slice(-12)
        .filter((m) => (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
        .map((m) => ({
          role: m.role,
          parts: [{ text: m.text.trim().slice(0, 1200) }],
        }));

      if (cleanMessages.length === 0) {
        res.status(400).json({ error: 'Message invalide.' });
        return;
      }

      const lang = body?.lang === 'en' ? 'en' : 'fr';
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
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
        contents: cleanMessages,
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: 'Réponse vide reçue.' });
        return;
      }

      res.json({ reply: replyText });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur IA.';
      console.error('FASHART IA error:', message);
      res.status(500).json({
        error:
          (req.body as { lang?: string } | undefined)?.lang === 'en'
            ? 'The AI assistant is temporarily unavailable. Please try again.'
            : 'L’assistant IA est momentanément indisponible. Réessayez dans un instant.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), { maxAge: '1y', immutable: true }),
    );
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FASHART BUSINESS server running on http://0.0.0.0:${port}`);
  });
}

void startServer();
