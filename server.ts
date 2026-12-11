import 'dotenv/config';
import compression from 'compression';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateStylistReply, type StylistChatBody } from './server/stylist.ts';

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
    const result = await generateStylistReply(req.body as StylistChatBody | undefined);
    res.status(result.status).json(result.json);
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
