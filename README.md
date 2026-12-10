# FASHART BUSINESS (Passale)

Plateforme d'arts africains et de business mondial — React 19 + Vite + Tailwind 4, Express, Firebase (Auth + Firestore), Gemini.

## Démarrage

```bash
bun install            # (npm install : utiliser --legacy-peer-deps si conflit)
cp .env.example .env   # renseigner GEMINI_API_KEY
bun run dev            # http://localhost:3000
```

## Production

```bash
bun run build
bun run start          # NODE_ENV=production, sert dist/ + API
```

- `GET /healthz` : sonde de santé.
- En-têtes de sécurité, compression gzip, cache long sur `/assets`, limitation de débit sur `/api/stylist/chat` (20/min) et `/api/media/upload` (15/min), vérification des signatures binaires des fichiers téléversés.

## Langues

L'interface démarre en français pour les navigateurs francophones, en anglais sinon (choix mémorisé). `<html lang>`, le titre et la meta description suivent la langue.

## À faire ensuite (recommandé)

1. Domaine final : ajouter `<link rel="canonical">`, une image Open Graph 1200×630 en URL absolue et un `sitemap.xml`.
2. Authentifier `/api/media/upload` et `/api/stylist/chat` (vérification du jeton Firebase) et stocker les médias sur Firebase Storage / un CDN plutôt que sur le disque du serveur.
3. Ajouter d'autres langues (es, pt, ar avec RTL) en convertissant les textes `lang === 'en' ? … : …` de `App.tsx` vers `translations.ts`.
4. Compresser/convertir les vidéos (`public/assets/videos`, 7,7 Mo) en HLS/WebM et les images en WebP/AVIF.
5. Restreindre la clé Firebase par domaine dans la console Google Cloud.
