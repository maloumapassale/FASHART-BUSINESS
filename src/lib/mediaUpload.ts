import { auth } from './firebase';

export interface UploadedMedia {
  url: string;
  mediaType: 'image' | 'video' | 'audio';
}

function detectMediaType(contentType: string): UploadedMedia['mediaType'] {
  if (contentType.startsWith('audio/')) return 'audio';
  if (contentType.startsWith('video/')) return 'video';
  return 'image';
}

/** Hébergement sans serveur (Vercel) : envoi direct vers Vercel Blob. */
async function uploadToBlob(file: File, contentType: string): Promise<UploadedMedia> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('LOGIN_REQUIRED');
  }
  const idToken = await user.getIdToken();
  const { upload } = await import('@vercel/blob/client');
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const blob = await upload(`media/${Date.now()}.${ext}`, file, {
    access: 'public',
    handleUploadUrl: '/api/media/token',
    clientPayload: idToken,
    contentType,
  });
  return { url: blob.url, mediaType: detectMediaType(contentType) };
}

/** Serveur Express (développement local / hébergement Node) : envoi sur le disque du serveur. */
async function uploadToLocalServer(file: File, contentType: string): Promise<UploadedMedia> {
  const res = await fetch('/api/media/upload', {
    method: 'POST',
    headers: { 'Content-Type': contentType },
    body: file,
  });
  const data = (await res.json()) as { url?: string; mediaType?: UploadedMedia['mediaType']; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Échec du téléversement.');
  }
  return { url: data.url, mediaType: data.mediaType || detectMediaType(contentType) };
}

/**
 * Envoie un média (image, vidéo ou audio, 25 Mo max) et renvoie son URL publique.
 * Utilise Vercel Blob quand la fonction `/api/media/token` existe, sinon le serveur Express.
 */
export async function uploadMedia(file: File, fallbackType = 'application/octet-stream'): Promise<UploadedMedia> {
  const contentType = file.type || fallbackType;
  try {
    return await uploadToBlob(file, contentType);
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message === 'LOGIN_REQUIRED') {
      throw new Error('Connectez-vous pour envoyer un fichier. / Please sign in to upload a file.');
    }
    // Pas de fonction Blob (404) → serveur Express local.
    if (/404|not found|Failed to fetch|Unexpected token/i.test(message)) {
      return uploadToLocalServer(file, contentType);
    }
    throw err;
  }
}
