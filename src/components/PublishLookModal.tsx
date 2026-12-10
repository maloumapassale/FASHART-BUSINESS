import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Film, Image as ImageIcon, Music, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  ART_CATEGORIES,
  BUSINESS_CATEGORIES,
  FASHION_CITIES,
  FASHION_SEASONS,
  FashionCategory,
  FIELD_LIMITS,
  OutfitPiece,
  serializeOutfitPieces,
  validateFashionTopic,
} from '../types/fashion';
import { ALL_DOMAIN_FAMILIES } from '../data/domainsDirectory';
import { CreatePostInput } from '../services/fashionService';
import { AppLang, AppTheme, AUDIO_PRESETS, getCategoryLabel, UI_COPY } from '../i18n/translations';
import { FloralCorner } from './FloralFrame';
import worldParisCoutureImg from '../assets/images/world_paris_couture_1796823224931.jpg';
import worldNewYorkFinanceImg from '../assets/images/world_newyork_finance_1796823225666.jpg';
import worldTokyoNeonArtImg from '../assets/images/world_tokyo_neon_art_1796823226291.jpg';
import worldDubaiArchitectureImg from '../assets/images/world_dubai_architecture_1796823226467.jpg';
import worldGizaPyramidsImg from '../assets/images/world_giza_pyramids_1796823227291.jpg';
import worldLouvreArtImg from '../assets/images/world_louvre_art_1796823227932.jpg';
import starGimsClassicImg from '../assets/images/star_gims_classic_1796978932252.jpg';
import starCelineVocalImg from '../assets/images/star_celine_vocal_1796978932712.jpg';
import starDadjuAfroloveImg from '../assets/images/star_dadju_afrolove_1796978932895.jpg';
import worldBusinessTycoonImg from '../assets/images/world_business_tycoon_1796978933302.jpg';
import artGalerieEtoilesImg from '../assets/images/art_galerie_etoiles_1796978932737.jpg';
import afriqueDanseImg from '../assets/images/afrique_danse_art_contemporain_1796803729637.jpg';
import afriqueTissageImg from '../assets/images/afrique_tissage_kente_atelier_1796803731580.jpg';
import bwModelisteCoutureImg from '../assets/images/bw_modeliste_couture_jour_1796740841712.jpg';
import artCeramiqueImg from '../assets/images/art_ceramique_design_1796740442494.jpg';
import afriqueCommerceShowroomImg from '../assets/images/afrique_business_commerce_showroom_1796805214618.jpg';
import worldLondonBigbenImg from '../assets/images/world_london_bigben_1796897157039.jpg';
import worldRomeColosseumImg from '../assets/images/world_rome_colosseum_1796897159074.jpg';
import worldMilanFashionImg from '../assets/images/world_milan_fashion_1796897158801.jpg';
import worldSydneyOperaImg from '../assets/images/world_sydney_opera_1796897159650.jpg';
import worldSingaporeTradeImg from '../assets/images/world_singapore_trade_1796897158047.jpg';
import worldGenevaHorologyImg from '../assets/images/world_geneva_horology_1796897157913.jpg';
import worldRioChristRealImg from '../assets/images/world_rio_christ_real_1796901388090.jpg';
import worldTajMahalRealImg from '../assets/images/world_taj_mahal_real_1796901388196.jpg';
import worldMachuPicchuRealImg from '../assets/images/world_machu_picchu_real_1796901389740.jpg';
import worldSeoulSkylineRealImg from '../assets/images/world_seoul_skyline_real_1796901388799.jpg';
import worldCapetownMountainRealImg from '../assets/images/world_capetown_mountain_real_1796901388661.jpg';

interface MediaPreset {
  label: string;
  url: string;
  type: 'image' | 'video';
}

const DOMAIN_VIDEO_PRESETS: Record<FashionCategory, MediaPreset[]> = {
  'Mode & Stylisme': [
    { label: 'Stylisme Paris (Vidéo)', url: '/assets/videos/video_stylisme_paris.mp4', type: 'video' },
    { label: 'Stylisme Raphia (Yaoundé)', url: '/assets/videos/video_afrique_stylisme_raphia.mp4', type: 'video' },
    { label: 'Paris Tour Eiffel Couture', url: worldParisCoutureImg, type: 'image' },
  ],
  'Danse & Arts Vivants': [
    { label: 'Rio Christ & Carnaval (Brésil)', url: worldRioChristRealImg, type: 'image' },
    { label: 'Danse de l’Art (Dakar)', url: '/assets/videos/video_afrique_danse_art.mp4', type: 'video' },
    { label: 'Photo Danse Contemporaine', url: afriqueDanseImg, type: 'image' },
  ],
  'Haute Couture': [
    { label: 'Défilé Haute Couture (Vidéo)', url: '/assets/videos/video_haute_couture.mp4', type: 'video' },
    { label: 'Milan Galleria Vittorio Emanuele II', url: worldMilanFashionImg, type: 'image' },
    { label: 'Paris Tour Eiffel Couture', url: worldParisCoutureImg, type: 'image' },
  ],
  'Tissage & Textile': [
    { label: 'Tissage Kente (Accra)', url: '/assets/videos/video_afrique_tissage_kente.mp4', type: 'video' },
    { label: 'Photo Métier Kente', url: afriqueTissageImg, type: 'image' },
  ],
  'Modélisme & Coupe': [
    { label: 'Coupe & Lin (N&B)', url: '/assets/videos/video_modelisme_coupe.mp4', type: 'video' },
    { label: 'Photo Patronage (N&B)', url: bwModelisteCoutureImg, type: 'image' },
  ],
  Peinture: [
    { label: 'Atelier Peinture (Vidéo)', url: '/assets/videos/video_peinture_atelier.mp4', type: 'video' },
    { label: 'Galerie des Étoiles', url: artGalerieEtoilesImg, type: 'image' },
    { label: 'Musée du Louvre (Paris)', url: worldLouvreArtImg, type: 'image' },
  ],
  Sculpture: [
    { label: 'Sculpture Argile (Vidéo)', url: '/assets/videos/video_sculpture_argile.mp4', type: 'video' },
    { label: 'Pyramides de Gizeh & Sphinx', url: worldGizaPyramidsImg, type: 'image' },
  ],
  Photographie: [
    { label: 'Photographie Argentique (Vidéo)', url: '/assets/videos/video_photographie_argentique.mp4', type: 'video' },
    { label: 'Portrait N&B (Abidjan)', url: '/assets/videos/video_afrique_photo_portrait.mp4', type: 'video' },
  ],
  'Céramique & Artisanat': [
    { label: 'Atelier Céramique (Vidéo)', url: '/assets/videos/video_ceramique_atelier.mp4', type: 'video' },
    { label: 'Photo Grès Lapis', url: artCeramiqueImg, type: 'image' },
  ],
  'Illustration & Dessin': [
    { label: 'Illustration Atelier (Vidéo)', url: '/assets/videos/video_illustration_atelier.mp4', type: 'video' },
    { label: 'Galerie des Étoiles', url: artGalerieEtoilesImg, type: 'image' },
  ],
  'Musique & Performance': [
    { label: 'Maître Gims · Musique Classique', url: starGimsClassicImg, type: 'image' },
    { label: 'Céline Dion · Scène Symphonique', url: starCelineVocalImg, type: 'image' },
    { label: 'Dadju · Studio Afro-Love', url: starDadjuAfroloveImg, type: 'image' },
  ],
  'Architecture & Scénographie': [
    { label: 'Taj Mahal d’Agra (Inde)', url: worldTajMahalRealImg, type: 'image' },
    { label: 'Dubaï Burj Khalifa', url: worldDubaiArchitectureImg, type: 'image' },
    { label: 'Maquette & Bureau Abidjan', url: '/assets/videos/video_afrique_business_architecture.mp4', type: 'video' },
  ],
  'Cinéma & Vidéo Art': [
    { label: 'Rome Colisée & Cinéma', url: worldRomeColosseumImg, type: 'image' },
    { label: 'Vidéo Portrait N&B', url: '/assets/videos/video_afrique_photo_portrait.mp4', type: 'video' },
    { label: 'Tokyo Digital Light Art', url: worldTokyoNeonArtImg, type: 'image' },
  ],
  'Joaillerie & Orfèvrerie': [
    { label: 'Genève Haute Horlogerie', url: worldGenevaHorologyImg, type: 'image' },
    { label: 'Paris Tour Eiffel Or', url: worldParisCoutureImg, type: 'image' },
    { label: 'Showroom Or & Cuir', url: '/assets/videos/video_afrique_business_commerce.mp4', type: 'video' },
  ],
  Streetwear: [
    { label: 'Streetwear Mouvement (Vidéo)', url: '/assets/videos/video_streetwear_mouvement.mp4', type: 'video' },
    { label: 'Tokyo Shibuya Néon', url: worldTokyoNeonArtImg, type: 'image' },
  ],
  'Design & Objets': [
    { label: 'Design & Objets (Vidéo)', url: '/assets/videos/video_design_objet.mp4', type: 'video' },
    { label: 'Pyramide du Louvre', url: worldLouvreArtImg, type: 'image' },
  ],
  'Commerce & E-commerce': [
    { label: 'Business Mondial Summit', url: worldBusinessTycoonImg, type: 'image' },
    { label: 'Showroom Commerce Dakar', url: '/assets/videos/video_afrique_business_commerce.mp4', type: 'video' },
  ],
  'Finance & Investissement': [
    { label: 'Londres Big Ben & City Finance', url: worldLondonBigbenImg, type: 'image' },
    { label: 'Manhattan Wall Street (NY)', url: worldNewYorkFinanceImg, type: 'image' },
    { label: 'Business Mondial Summit', url: worldBusinessTycoonImg, type: 'image' },
  ],
  'Technologie & IA': [
    { label: 'Tokyo Shibuya Digital IA', url: worldTokyoNeonArtImg, type: 'image' },
    { label: 'Lagos Innovation Hub', url: '/assets/videos/video_afrique_business_tech.mp4', type: 'video' },
  ],
  'Immobilier & Construction': [
    { label: 'Dubaï Burj Khalifa Skyline', url: worldDubaiArchitectureImg, type: 'image' },
    { label: 'Maquette Immo Abidjan', url: '/assets/videos/video_afrique_business_architecture.mp4', type: 'video' },
  ],
  'Agroalimentaire & Agriculture': [
    { label: 'Terrasses du Machu Picchu (Pérou)', url: worldMachuPicchuRealImg, type: 'image' },
    { label: 'Commerce & Produits', url: '/assets/videos/video_afrique_business_commerce.mp4', type: 'video' },
    { label: 'Photo Showroom Dakar', url: afriqueCommerceShowroomImg, type: 'image' },
  ],
  'Marketing & Publicité': [
    { label: 'Tokyo Shibuya Écrans', url: worldTokyoNeonArtImg, type: 'image' },
    { label: 'Studio Création & Pub', url: '/assets/videos/video_afrique_business_tech.mp4', type: 'video' },
  ],
  'Industrie & Logistique': [
    { label: 'Singapour Port & Commerce', url: worldSingaporeTradeImg, type: 'image' },
    { label: 'New York Global Trade', url: worldNewYorkFinanceImg, type: 'image' },
    { label: 'Bureau Projets & Plans', url: '/assets/videos/video_afrique_business_architecture.mp4', type: 'video' },
  ],
  'Tourisme & Hôtellerie': [
    { label: 'Machu Picchu (Pérou UNESCO)', url: worldMachuPicchuRealImg, type: 'image' },
    { label: 'Taj Mahal (Agra Inde)', url: worldTajMahalRealImg, type: 'image' },
    { label: 'Rio Christ Rédempteur (Brésil)', url: worldRioChristRealImg, type: 'image' },
    { label: 'Opéra de Sydney (Australie)', url: worldSydneyOperaImg, type: 'image' },
    { label: 'Pyramides de Gizeh (Égypte)', url: worldGizaPyramidsImg, type: 'image' },
  ],
  'Santé & Bien-être': [
    { label: 'Équipe Innovation', url: '/assets/videos/video_afrique_business_tech.mp4', type: 'video' },
    { label: 'Mouvement & Bien-être', url: '/assets/videos/video_afrique_danse_art.mp4', type: 'video' },
  ],
  'Éducation & Formation': [
    { label: 'Musée du Louvre (Paris)', url: worldLouvreArtImg, type: 'image' },
    { label: 'Atelier Formation', url: '/assets/videos/video_afrique_business_tech.mp4', type: 'video' },
  ],
  'Énergie & Environnement': [
    { label: 'Le Cap Table Mountain (Hydrogène Vert)', url: worldCapetownMountainRealImg, type: 'image' },
    { label: 'Dubaï Architecture Future', url: worldDubaiArchitectureImg, type: 'image' },
    { label: 'Éco-Construction', url: '/assets/videos/video_afrique_business_architecture.mp4', type: 'video' },
  ],
  'Médias & Communication': [
    { label: 'Séoul Skyline & Culture Mondiale', url: worldSeoulSkylineRealImg, type: 'image' },
    { label: 'Manhattan Skyline (NY)', url: worldNewYorkFinanceImg, type: 'image' },
    { label: 'Portrait Studio N&B', url: '/assets/videos/video_afrique_photo_portrait.mp4', type: 'video' },
  ],
  'Conseil & Management': [
    { label: 'Londres Big Ben Advisory', url: worldLondonBigbenImg, type: 'image' },
    { label: 'New York Corporate', url: worldNewYorkFinanceImg, type: 'image' },
    { label: 'Direction & Projets', url: '/assets/videos/video_afrique_business_architecture.mp4', type: 'video' },
  ],
  'Artisanat Commercial & Export': [
    { label: 'Showroom Export Dakar', url: '/assets/videos/video_afrique_business_commerce.mp4', type: 'video' },
    { label: 'Paris Tour Eiffel Couture', url: worldParisCoutureImg, type: 'image' },
  ],
};

interface PublishLookModalProps {
  isOpen: boolean;
  authorId: string;
  authorName: string;
  authorHandle: string;
  defaultCategory?: FashionCategory;
  initialMedia?: {
    mediaUrl: string;
    mediaType: 'image' | 'video';
    soundTitle?: string;
    musicUrl?: string;
  } | null;
  lang: AppLang;
  theme: AppTheme;
  onClose: () => void;
  onPublish: (input: CreatePostInput) => Promise<void>;
}

export function PublishLookModal({
  isOpen,
  authorId,
  authorName,
  authorHandle,
  defaultCategory = 'Mode & Stylisme',
  initialMedia = null,
  lang,
  theme,
  onClose,
  onPublish,
}: PublishLookModalProps) {
  const t = UI_COPY[lang];
  const isLight = theme === 'light';

  const [category, setCategory] = useState<FashionCategory>(defaultCategory);
  const [specialty, setSpecialty] = useState<string>('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('video');
  const [mediaUrl, setMediaUrl] = useState(DOMAIN_VIDEO_PRESETS[defaultCategory][0].url);
  const [musicUrl, setMusicUrl] = useState<string>(AUDIO_PRESETS[0].url);
  const [soundTitle, setSoundTitle] = useState<string>(
    lang === 'en' ? AUDIO_PRESETS[0].titleEn : AUDIO_PRESETS[0].titleFr,
  );
  const [caption, setCaption] = useState('');
  const [city, setCity] = useState<string>('Kinshasa');
  const [season, setSeason] = useState<string>('Collection 2026');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [tagsRaw, setTagsRaw] = useState('video, art, business');
  const [pieces, setPieces] = useState<OutfitPiece[]>([{ brand: '', item: '', price: '' }]);
  const [error, setError] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCategory(defaultCategory);
    if (initialMedia) {
      setMediaType(initialMedia.mediaType);
      setMediaUrl(initialMedia.mediaUrl);
      if (initialMedia.musicUrl !== undefined) setMusicUrl(initialMedia.musicUrl);
      if (initialMedia.soundTitle) setSoundTitle(initialMedia.soundTitle);
      return;
    }
    const preset = DOMAIN_VIDEO_PRESETS[defaultCategory]?.[0];
    if (preset) {
      setMediaType(preset.type);
      setMediaUrl(preset.url);
    }
  }, [isOpen, defaultCategory, initialMedia]);

  const domainPresets = useMemo<MediaPreset[]>(() => {
    return DOMAIN_VIDEO_PRESETS[category] || DOMAIN_VIDEO_PRESETS['Mode & Stylisme'];
  }, [category]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCategory: FashionCategory) => {
    setCategory(nextCategory);
    const firstPreset = DOMAIN_VIDEO_PRESETS[nextCategory]?.[0];
    if (firstPreset && !initialMedia && !mediaUrl.startsWith('/api/media/')) {
      setMediaType(firstPreset.type);
      setMediaUrl(firstPreset.url);
    }
  };

  const handleMediaFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    forcedType?: 'image' | 'video',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingFile(true);
    try {
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      const data = (await response.json()) as {
        url?: string;
        mediaType?: 'image' | 'video' | 'audio';
        error?: string;
      };
      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Échec du téléversement.');
      }
      setMediaUrl(data.url);
      setMediaType(forcedType || (data.mediaType === 'video' ? 'video' : 'image'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi du média.');
    } finally {
      setUploadingFile(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingAudio(true);
    try {
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'audio/mpeg' },
        body: file,
      });
      const data = (await response.json()) as {
        url?: string;
        mediaType?: 'image' | 'video' | 'audio';
        error?: string;
      };
      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Échec du téléversement audio.');
      }
      setMusicUrl(data.url);
      const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 60);
      if (baseName) setSoundTitle(baseName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi de la musique.');
    } finally {
      setUploadingAudio(false);
      if (audioInputRef.current) audioInputRef.current.value = '';
    }
  };

  const handleAddPiece = () => {
    if (pieces.length >= 5) return;
    setPieces((prev) => [...prev, { brand: '', item: '', price: '' }]);
  };

  const handleRemovePiece = (idx: number) => {
    setPieces((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePieceChange = (idx: number, field: keyof OutfitPiece, value: string) => {
    setPieces((prev) =>
      prev.map((piece, i) => (i === idx ? { ...piece, [field]: value } : piece)),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!caption.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter a short description for your Art or Business post.'
          : 'Ajoutez une description pour votre publication Art ou Business.',
      );
      return;
    }

    if (!mediaUrl.trim()) {
      setError(
        lang === 'en'
          ? 'Please add a video or photo URL or upload a file.'
          : 'Ajoutez une URL ou importez une vidéo ou photo.',
      );
      return;
    }

    const piecesSummary = serializeOutfitPieces(pieces);
    const topicCheck = validateFashionTopic(`${caption} ${piecesSummary} ${tagsRaw}`);
    if (!topicCheck.valid) {
      setError(topicCheck.reason || 'Contenu non autorisé.');
      return;
    }

    const tags = [
      ...(specialty.trim() ? [specialty.trim().slice(0, FIELD_LIMITS.tagMaxLen)] : []),
      ...tagsRaw
        .split(/[\s,]+/)
        .map((tag) => tag.replace(/^#/, '').trim())
        .filter(Boolean),
    ].slice(0, FIELD_LIMITS.tagsMaxCount);

    setSubmitting(true);
    try {
      await onPublish({
        authorId,
        authorName,
        authorHandle,
        caption: caption.trim(),
        category,
        season: (specialty.trim() || season).slice(0, FIELD_LIMITS.seasonMax),
        city,
        soundTitle: soundTitle.trim() || 'Ambiance Studio',
        musicUrl: musicUrl.trim(),
        mediaType,
        mediaUrl: mediaUrl.trim(),
        accentColor: '#e11d48',
        tags,
        piecesSummary,
        contactWhatsapp: contactWhatsapp.trim(),
      });
      setCaption('');
      setContactWhatsapp('');
      setPieces([{ brand: '', item: '', price: '' }]);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la publication.');
    } finally {
      setSubmitting(false);
    }
  };

  const cardSurface = isLight
    ? 'bg-white border-blue-200 ring-rose-200 text-slate-900'
    : 'bg-[#071436] border-blue-400/35 ring-rose-400/35 text-white';
  const inputSurface = isLight
    ? 'bg-slate-50 border-blue-200 text-slate-900 placeholder:text-slate-400'
    : 'bg-[#040D28] border-blue-400/25 text-white placeholder:text-sky-200/40';
  const labelText = isLight ? 'text-slate-700' : 'text-sky-200';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020716]/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-3xl max-h-[90dvh] border ring-1 ring-inset rounded-3xl overflow-hidden flex flex-col shadow-2xl ${cardSurface}`}
        onClick={(e) => e.stopPropagation()}
      >
        <FloralCorner position="top-left" />
        <FloralCorner position="top-right" />

        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isLight
              ? 'border-blue-100 bg-gradient-to-r from-blue-50 via-white to-rose-50'
              : 'border-blue-400/20 bg-gradient-to-r from-[#0A1A47] via-[#071436] to-[#260D2A]/85'
          }`}
        >
          <div>
            <p className={`text-xs font-medium ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>
              FASHART BUSINESS · {t.publishSubtitle}
            </p>
            <h2 className="font-editorial text-2xl">{t.publishTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors ${
              isLight
                ? 'text-slate-600 hover:bg-blue-100'
                : 'text-sky-200 hover:text-white hover:bg-blue-900/60'
            }`}
            aria-label={t.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-400/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left Media Preview & Presets */}
            <div className="md:col-span-5 space-y-3">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#040C24] border border-blue-400/25">
                {mediaType === 'video' ? (
                  <video
                    src={mediaUrl}
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img loading="lazy" decoding="async"
                    src={mediaUrl}
                    alt="Aperçu"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#03091B]/90 to-transparent p-3 flex flex-col justify-end">
                  <p className="text-[11px] text-rose-200 font-medium">
                    {getCategoryLabel(category, lang)} · {city}
                  </p>
                  <p className="text-xs text-white line-clamp-2">
                    {caption || (lang === 'en' ? 'Your note appears here...' : 'Votre note apparaîtra ici...')}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className={`text-[11px] ${labelText}`}>
                  {lang === 'en' ? 'Suggested media' : 'Médias suggérés'}
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {domainPresets.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setMediaType(preset.type);
                        setMediaUrl(preset.url);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] text-left truncate border transition-colors flex items-center gap-1.5 ${
                        mediaUrl === preset.url
                          ? 'bg-gradient-to-r from-blue-600/35 to-rose-500/25 border-rose-400 text-white font-medium'
                          : isLight
                            ? 'bg-slate-50 border-blue-200 text-slate-700 hover:bg-blue-50'
                            : 'bg-[#040D28] border-blue-400/20 text-sky-200/80 hover:text-white'
                      }`}
                    >
                      {preset.type === 'video' && (
                        <Film className="w-3 h-3 text-rose-400 shrink-0" />
                      )}
                      <span className="truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Form Fields */}
            <div className="md:col-span-7 space-y-4">
              {/* Prominent Photo / Video Importer */}
              <div
                className={`p-3.5 rounded-2xl border space-y-2.5 ${
                  isLight ? 'bg-blue-50/70 border-blue-200' : 'bg-[#040D28]/90 border-blue-400/25'
                }`}
              >
                <p className="text-xs font-semibold flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-rose-400" />
                  <span>
                    {lang === 'en'
                      ? '1. Import your Photo or Video'
                      : '1. Importer votre Photo ou Vidéo'}
                  </span>
                </p>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  onChange={(e) => void handleMediaFileUpload(e, 'image')}
                  className="hidden"
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  onChange={(e) => void handleMediaFileUpload(e, 'video')}
                  className="hidden"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={uploadingFile}
                    onClick={() => {
                      setMediaType('image');
                      photoInputRef.current?.click();
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all disabled:opacity-50 ${
                      mediaType === 'image'
                        ? 'bg-gradient-to-r from-blue-600 to-rose-500 border-transparent text-white shadow-sm'
                        : isLight
                          ? 'bg-white border-blue-200 text-slate-800 hover:bg-blue-50'
                          : 'bg-[#071436] border-blue-400/30 text-sky-100 hover:border-rose-400'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>
                      {uploadingFile
                        ? '...'
                        : lang === 'en'
                          ? 'Import Photo'
                          : 'Importer Photo'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={uploadingFile}
                    onClick={() => {
                      setMediaType('video');
                      videoInputRef.current?.click();
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all disabled:opacity-50 ${
                      mediaType === 'video'
                        ? 'bg-gradient-to-r from-blue-600 to-rose-500 border-transparent text-white shadow-sm'
                        : isLight
                          ? 'bg-white border-blue-200 text-slate-800 hover:bg-blue-50'
                          : 'bg-[#071436] border-blue-400/30 text-sky-100 hover:border-rose-400'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    <span>
                      {uploadingFile
                        ? '...'
                        : lang === 'en'
                          ? 'Import Video'
                          : 'Importer Vidéo'}
                    </span>
                  </button>
                </div>

                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.mediaUrlMax}
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="Ou collez une URL image / vidéo (https://...)"
                  className={`w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                />
              </div>

              {/* Prominent Music Selector + Custom Audio Upload */}
              <div
                className={`p-3.5 rounded-2xl border space-y-2.5 ${
                  isLight ? 'bg-amber-50/70 border-amber-300/70' : 'bg-[#040D28]/90 border-amber-400/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold flex items-center gap-1.5 text-amber-500 dark:text-amber-300">
                    <Music className="w-4 h-4" />
                    <span>
                      {lang === 'en' ? '2. Add your Music' : '2. Ajouter votre Musique'}
                    </span>
                  </span>

                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/webm,audio/*"
                    onChange={(e) => void handleAudioUpload(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingAudio}
                    onClick={() => audioInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-rose-500 text-[11px] font-bold text-[#05102E] flex items-center gap-1.5 shrink-0 disabled:opacity-50 shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingAudio ? '...' : t.musicUploadBtn}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {AUDIO_PRESETS.map((track) => {
                    const label = lang === 'en' ? track.titleEn : track.titleFr;
                    const active = musicUrl === track.url;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          setMusicUrl(track.url);
                          setSoundTitle(label);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] text-left truncate border transition-colors ${
                          active
                            ? 'bg-amber-400/25 border-amber-400 text-amber-600 dark:text-amber-300 font-semibold'
                            : isLight
                              ? 'bg-white border-blue-200 text-slate-700 hover:bg-blue-50'
                              : 'bg-[#071436] border-blue-400/20 text-sky-200 hover:text-white'
                        }`}
                      >
                        ♪ {label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.soundTitleMax}
                    value={soundTitle}
                    onChange={(e) => setSoundTitle(e.target.value)}
                    placeholder={t.musicTitleLabel}
                    className={`border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-amber-400 ${inputSurface}`}
                  />
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.musicUrlMax}
                    value={musicUrl}
                    onChange={(e) => setMusicUrl(e.target.value)}
                    placeholder="URL MP3 / audio (optionnel)"
                    className={`border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-amber-400 ${inputSurface}`}
                  />
                </div>

                {musicUrl && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <audio src={musicUrl} controls className="h-8 flex-1 min-w-0" />
                    <button
                      type="button"
                      onClick={() => setMusicUrl('')}
                      className="text-[11px] text-rose-400 hover:underline shrink-0"
                    >
                      {t.musicNoMusic}
                    </button>
                  </div>
                )}
              </div>

              {/* Domain, Exact Specialty (430+ Arts & Business) & City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={`space-y-1 text-xs ${labelText}`}>
                  <span>{lang === 'en' ? 'Art or Business Sector' : 'Pôle Art / Business'}</span>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as FashionCategory)}
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                  >
                    <optgroup label={t.artUniverseLabel}>
                      {ART_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {getCategoryLabel(cat, lang)}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={t.businessUniverseLabel}>
                      {BUSINESS_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {getCategoryLabel(cat, lang)}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>

                <label className={`space-y-1 text-xs ${labelText}`}>
                  <span>
                    {lang === 'en' ? 'Exact Specialty (All Arts & Business)' : 'Spécialité exacte (Tous Arts & Business)'}
                  </span>
                  <select
                    value={specialty}
                    onChange={(e) => {
                      const nextSpec = e.target.value;
                      setSpecialty(nextSpec);
                      const matchedFam = ALL_DOMAIN_FAMILIES.find((f) =>
                        f.specialties.includes(nextSpec),
                      );
                      if (matchedFam) {
                        handleCategoryChange(matchedFam.coreCategory);
                      }
                    }}
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                  >
                    <option value="">
                      {lang === 'en' ? '— Optional: pick exact specialty —' : '— Choisir une spécialité précise —'}
                    </option>
                    {ALL_DOMAIN_FAMILIES.map((fam) => (
                      <optgroup key={fam.id} label={lang === 'en' ? fam.titleEn : fam.titleFr}>
                        {fam.specialties.map((spec) => (
                          <option key={`${fam.id}_${spec}`} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={`space-y-1 text-xs ${labelText}`}>
                  <span>{lang === 'en' ? 'City' : 'Ville'}</span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                  >
                    {FASHION_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={`space-y-1 text-xs ${labelText}`}>
                  <span>{lang === 'en' ? 'Series / Launch' : 'Série / Projet'}</span>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                  >
                    {FASHION_SEASONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Description */}
              <label className={`block space-y-1 text-xs ${labelText}`}>
                <div className="flex justify-between">
                  <span>{lang === 'en' ? 'Description' : 'Description'}</span>
                  <span className="font-mono-tabular">
                    {caption.length}/{FIELD_LIMITS.captionMax}
                  </span>
                </div>
                <textarea
                  rows={2}
                  required
                  maxLength={FIELD_LIMITS.captionMax}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Present your artwork, fashion line, or business offer...'
                      : 'Présentez votre œuvre, création mode ou activité business...'
                  }
                  className={`w-full border rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-rose-400 ${inputSurface}`}
                />
              </label>

              {/* Tags + WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={`space-y-1 text-xs ${labelText}`}>
                  <span>{lang === 'en' ? 'Keywords (max 5)' : 'Mots-clés (max 5)'}</span>
                  <input
                    type="text"
                    value={tagsRaw}
                    onChange={(e) => setTagsRaw(e.target.value)}
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                  />
                </label>
                <label className={`space-y-1 text-xs ${labelText}`}>
                  <span>WhatsApp</span>
                  <input
                    type="tel"
                    maxLength={FIELD_LIMITS.whatsappMax}
                    value={contactWhatsapp}
                    onChange={(e) => setContactWhatsapp(e.target.value)}
                    placeholder="+243 81... / +221 77..."
                    className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                  />
                </label>
              </div>

              {/* Optional Details */}
              <div className="space-y-2 pt-2 border-t border-blue-400/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">
                    {lang === 'en'
                      ? 'Offers, services, or materials (optional)'
                      : 'Offres, services ou matériaux (facultatif)'}
                  </span>
                  {pieces.length < 5 && (
                    <button
                      type="button"
                      onClick={handleAddPiece}
                      className="text-xs text-rose-400 hover:text-sky-400 flex items-center gap-1 font-medium"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Add' : 'Ajouter'}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {pieces.map((piece, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={piece.brand}
                        onChange={(e) => handlePieceChange(idx, 'brand', e.target.value)}
                        placeholder={lang === 'en' ? 'Studio / Firm' : 'Atelier / Société'}
                        className={`col-span-4 border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                      />
                      <input
                        type="text"
                        value={piece.item}
                        onChange={(e) => handlePieceChange(idx, 'item', e.target.value)}
                        placeholder={lang === 'en' ? 'Item / Service' : 'Produit / Service'}
                        className={`col-span-5 border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                      />
                      <input
                        type="text"
                        value={piece.price}
                        onChange={(e) => handlePieceChange(idx, 'price', e.target.value)}
                        placeholder={lang === 'en' ? 'Price' : 'Tarif'}
                        className={`col-span-2 border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-rose-400 ${inputSurface}`}
                      />
                      {pieces.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePiece(idx)}
                          className="col-span-1 flex items-center justify-center text-sky-400/70 hover:text-rose-400"
                          aria-label="Retirer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-blue-400/20 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                isLight ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-[#0B1C4A] text-sky-100 hover:bg-blue-900'
              }`}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingFile || uploadingAudio}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-rose-500 hover:opacity-95 disabled:opacity-50 text-xs font-semibold text-white transition-opacity"
            >
              {submitting ? '...' : t.publishBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
