export const ART_CATEGORIES = [
  'Mode & Stylisme',
  'Danse & Arts Vivants',
  'Haute Couture',
  'Tissage & Textile',
  'Modélisme & Coupe',
  'Peinture',
  'Sculpture',
  'Photographie',
  'Céramique & Artisanat',
  'Illustration & Dessin',
  'Musique & Performance',
  'Architecture & Scénographie',
  'Cinéma & Vidéo Art',
  'Joaillerie & Orfèvrerie',
  'Streetwear',
  'Design & Objets',
] as const;

export const BUSINESS_CATEGORIES = [
  'Commerce & E-commerce',
  'Finance & Investissement',
  'Technologie & IA',
  'Immobilier & Construction',
  'Agroalimentaire & Agriculture',
  'Marketing & Publicité',
  'Industrie & Logistique',
  'Tourisme & Hôtellerie',
  'Santé & Bien-être',
  'Éducation & Formation',
  'Énergie & Environnement',
  'Médias & Communication',
  'Conseil & Management',
  'Artisanat Commercial & Export',
] as const;

export const FASHION_CATEGORIES = [
  ...ART_CATEGORIES,
  ...BUSINESS_CATEGORIES,
] as const;

export type FashionCategory = (typeof FASHION_CATEGORIES)[number];
export type CategoryUniverse = 'all' | 'art' | 'business';

export function getCategoryUniverse(category: FashionCategory): 'art' | 'business' {
  return (BUSINESS_CATEGORIES as readonly string[]).includes(category) ? 'business' : 'art';
}

export const FASHION_CITIES = [
  'Kinshasa',
  'Dakar',
  'Abidjan',
  'Yaoundé',
  'Lagos',
  'Accra',
  'Johannesburg',
  'Le Cap',
  'Nairobi',
  'Casablanca',
  'Paris',
  'Londres',
  'Milan',
  'Rome',
  'Genève',
  'New York',
  'Rio de Janeiro',
  'Cusco',
  'Dubaï',
  'Agra',
  'Singapour',
  'Séoul',
  'Tokyo',
  'Sydney',
  'Le Caire',
] as const;

export const FASHION_SEASONS = [
  'Collection 2026',
  'Projet Business 2026',
  'Exposition 2026',
  'Atelier · Pièce Unique',
  'Lancement & Croissance',
  'Archives & Séries',
] as const;

export const FIELD_LIMITS = {
  captionMax: 280,
  handleMax: 40,
  displayNameMax: 60,
  bioMax: 240,
  styleSignatureMax: 60,
  profileStatusMax: 40,
  seasonMax: 40,
  cityMax: 40,
  soundTitleMax: 80,
  mediaUrlMax: 1500,
  musicUrlMax: 1500,
  piecesSummaryMax: 500,
  whatsappMax: 32,
  commentMax: 240,
  tagsMaxCount: 5,
  tagMaxLen: 32,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export const CREATOR_PROFILE_STATUSES = [
  { id: 'Étudiant(e)', labelFr: 'Étudiant(e)', labelEn: 'Student' },
  { id: 'Créateur Indépendant', labelFr: 'Créateur Indépendant', labelEn: 'Independent Creator' },
  { id: 'Artiste', labelFr: 'Artiste', labelEn: 'Artist' },
  { id: 'Entrepreneur / Marque', labelFr: 'Entrepreneur / Marque', labelEn: 'Entrepreneur / Brand' },
  { id: 'Formateur / Enseignant', labelFr: 'Formateur / Enseignant', labelEn: 'Educator / Mentor' },
  { id: 'Collectif / Association', labelFr: 'Collectif / Association', labelEn: 'Collective / Association' },
] as const;

export interface OutfitPiece {
  brand: string;
  item: string;
  price: string;
}

export interface FashionPost {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  caption: string;
  category: FashionCategory;
  season: string;
  city: string;
  soundTitle: string;
  musicUrl?: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  accentColor: string;
  tags: string[];
  piecesSummary: string;
  contactWhatsapp: string;
  visibility: 'public';
  likesCount: number;
  commentsCount: number;
  savesCount: number;
  createdAtMs: number;
  isCurated?: boolean;
}

export interface FashionComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  text: string;
  createdAtMs: number;
  isLocalOnly?: boolean;
}

export interface PublicCreatorProfile {
  uid: string;
  handle: string;
  displayName: string;
  bio: string;
  styleSignature: string;
  profileStatus?: string;
  preferredMusicUrl?: string;
  preferredMusicTitle?: string;
  isPublic: true;
  followersCount: number;
  followingCount: number;
  createdAtMs: number;
}

export type NavDestination = 'passale' | 'explore' | 'stylist' | 'saved' | 'profile';

/**
 * Parse compact piecesSummary string ("Atelier/Entreprise | Élément | Prix ; ...") into structured items.
 */
export function parseOutfitPieces(summary: string): OutfitPiece[] {
  if (!summary.trim()) return [];
  return summary
    .split(';')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .slice(0, 6)
    .map((entry) => {
      const [brand = 'Atelier', item = entry, price = 'Sur demande'] = entry
        .split('|')
        .map((part) => part.trim());
      return { brand, item, price };
    });
}

export function serializeOutfitPieces(pieces: OutfitPiece[]): string {
  return pieces
    .filter((p) => p.brand.trim() || p.item.trim())
    .slice(0, 6)
    .map((p) => `${p.brand.trim() || 'Atelier'} | ${p.item.trim() || 'Élément'} | ${p.price.trim() || 'Sur demande'}`)
    .join(' ; ')
    .slice(0, FIELD_LIMITS.piecesSummaryMax);
}

const BLOCKED_SPAM_TERMS = [
  'casino',
  'betting',
  'paris sportifs',
  'porn',
];

/**
 * Editorial guardrail for FASHART BUSINESS: allows all Art & Global Business topics while filtering casino/adult spam.
 */
export function validateFashionTopic(text: string): { valid: boolean; reason?: string } {
  const normalized = text.toLowerCase();
  const hit = BLOCKED_SPAM_TERMS.find((term) => normalized.includes(term));
  if (hit) {
    return {
      valid: false,
      reason: `FASHART BUSINESS est dédié aux arts, à la mode et aux entreprises professionnelles (contenu bloqué : "${hit}").`,
    };
  }
  return { valid: true };
}

export function formatCompactCount(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace('.0', '')}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace('.0', '')}K`;
  }
  return String(num);
}

export function formatWhatsappLink(phone: string, postTitle?: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  const text = encodeURIComponent(
    postTitle
      ? `Bonjour, je vous contacte via FASHART BUSINESS Passale à propos de (${postTitle}).`
      : 'Bonjour, je vous contacte via FASHART BUSINESS Passale.',
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function formatWhatsappShareLink(post: FashionPost, pageUrl: string): string {
  const lines = [
    `*FASHART BUSINESS · Passale*`,
    `📌 *${post.category}* — ${post.authorName} (${post.authorHandle})`,
    `📍 ${post.city}`,
    `📝 ${post.caption}`,
    post.soundTitle ? `🎵 ${post.soundTitle}` : '',
    post.contactWhatsapp ? `📲 Contact : ${post.contactWhatsapp}` : '',
    `🔗 ${pageUrl}`,
  ]
    .filter(Boolean)
    .join('\n');
  return `https://wa.me/?text=${encodeURIComponent(lines)}`;
}

