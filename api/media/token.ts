import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';

const ALLOWED_CONTENT_TYPES = [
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
];

const MAX_BYTES = 25 * 1024 * 1024;

// Clé Web Firebase : publique par conception (déjà présente dans firebase-applet-config.json).
// Surchargeable avec la variable d'environnement FIREBASE_API_KEY.
const DEFAULT_FIREBASE_API_KEY = 'AIzaSyDEI2wPSBfiGVjjHbE583asxSMFVViQijE';

/** Vérifie un jeton Firebase (ID token) via l'API publique Identity Toolkit. */
async function verifyFirebaseIdToken(idToken: string): Promise<string | null> {
  const apiKey = process.env.FIREBASE_API_KEY || DEFAULT_FIREBASE_API_KEY;
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { users?: { localId?: string }[] };
  return data.users?.[0]?.localId ?? null;
}

/**
 * Délivre un jeton d'envoi direct vers Vercel Blob (les vidéos dépassent la limite de 4,5 Mo
 * du corps de requête d'une fonction). Réservé aux utilisateurs connectés.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const json = await handleUpload({
      body: req.body as HandleUploadBody,
      request: req,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const uid = clientPayload ? await verifyFirebaseIdToken(clientPayload) : null;
        if (!uid) {
          throw new Error('Connexion requise pour envoyer un fichier.');
        }
        return {
          allowedContentTypes: ALLOWED_CONTENT_TYPES,
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ uid }),
        };
      },
      onUploadCompleted: async () => {
        // Rien à faire : l'URL publique est enregistrée côté client dans Firestore.
      },
    });
    res.status(200).json(json);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Upload refusé.' });
  }
}
