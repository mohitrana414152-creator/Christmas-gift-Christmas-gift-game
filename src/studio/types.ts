export type OccasionId =
  | 'christmas'
  | 'new_year'
  | 'birthday'
  | 'anniversary'
  | 'wedding'
  | 'love'
  | 'friendship'
  | 'diwali'
  | 'holi'
  | 'eid'
  | 'business';

export type CardSizeId =
  | 'instagram_post'
  | 'whatsapp_status'
  | 'instagram_story'
  | 'facebook_post'
  | 'print_portrait'
  | 'print_landscape';

export type CollageLayoutId =
  | 'single'
  | 'duo_split'
  | 'duo_side'
  | 'trio'
  | 'quad_grid'
  | 'polaroid_stack';

export type CardEffectId =
  | 'none'
  | 'snow'
  | 'sparkles'
  | 'confetti'
  | 'hearts'
  | 'diyas'
  | 'petals';

export type FrameStyleId =
  | 'none'
  | 'gold_royal'
  | 'frost_crystal'
  | 'festive_ribbon'
  | 'polaroid_white'
  | 'floral_arch'
  | 'modern_sleek';

export type VideoTransitionId = 'fade' | 'zoom' | 'slide' | 'sparkle';

export type StudioFontId =
  | 'Fraunces'
  | 'Playfair Display'
  | 'Pacifico'
  | 'Cinzel'
  | 'Noto Sans Devanagari'
  | 'DM Sans';

export interface PhotoFilters {
  brightness: number; // 50..150 (100 default)
  contrast: number; // 50..160 (100 default)
  saturation: number; // 0..200 (100 default)
  blur: number; // 0..10 px
  sepia: number; // 0..100
  grayscale: number; // 0..100
}

export interface CardSizeDef {
  id: CardSizeId;
  label: string;
  platform: string;
  width: number;
  height: number;
  ratioLabel: string;
  isPrint?: boolean;
}

export interface OccasionDef {
  id: OccasionId;
  label: string;
  hindiLabel: string;
  emoji: string;
  palette: [string, string, string]; // top, mid, accent
  textColor: string;
  defaultEffect: CardEffectId;
  defaultFrame: FrameStyleId;
  defaultFont: StudioFontId;
  ornamentEmoji: string;
  messagesEn: string[];
  messagesHi: string[];
}

export type LayerKind = 'text' | 'sticker' | 'photo' | 'qr' | 'signature';

export interface CardLayer {
  id: string;
  kind: LayerKind;
  x: number; // normalized 0..1 center
  y: number; // normalized 0..1 center
  w: number; // normalized 0..1 width
  h: number; // normalized 0..1 height
  rotation: number; // degrees -180..180
  opacity: number; // 0.1..1
  // text properties
  text?: string;
  font?: StudioFontId;
  fontSize?: number; // px relative to 1080 base width
  color?: string;
  bgColor?: string;
  shadow?: boolean;
  align?: 'left' | 'center' | 'right';
  fontWeight?: '600' | '700' | '800';
  // sticker / image / qr / signature
  content?: string; // emoji or data URL or QR payload
  qrDataUrl?: string;
  filters?: PhotoFilters;
  borderRadius?: number;
}

export interface CollageSlot {
  id: string;
  imageDataUrl: string | null;
  caption?: string;
  offsetX: number; // -0.5..0.5
  offsetY: number; // -0.5..0.5
  zoom: number; // 1..2.5
}

export interface StudioProject {
  id: string;
  title: string;
  occasion: OccasionId;
  sizeId: CardSizeId;
  bgGradient: [string, string];
  bgImageDataUrl: string | null;
  bgDim: number; // 0..0.75
  frameStyle: FrameStyleId;
  effect: CardEffectId;
  collageLayout: CollageLayoutId;
  collageSlots: CollageSlot[];
  photoFilters: PhotoFilters;
  layers: CardLayer[];
  collectionId: string;
  isDraft: boolean;
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudioCollection {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
}

export interface StudioTemplate {
  id: string;
  name: string;
  occasion: OccasionId;
  sizeId: CardSizeId;
  bgGradient: [string, string];
  frameStyle: FrameStyleId;
  effect: CardEffectId;
  collageLayout: CollageLayoutId;
  headline: string;
  subline: string;
  body: string;
  font: StudioFontId;
  textColor: string;
  accentColor: string;
  stickers: { emoji: string; x: number; y: number; size: number }[];
  tags: string[];
}

export interface AiDesignVariation {
  id: string;
  label: string;
  styleTag: string;
  occasion: OccasionId;
  sizeId: CardSizeId;
  bgGradient: [string, string];
  frameStyle: FrameStyleId;
  effect: CardEffectId;
  collageLayout: CollageLayoutId;
  font: StudioFontId;
  textColor: string;
  accentColor: string;
  headline: string;
  subline: string;
  body: string;
  stickers: string[];
}

export interface VideoSlide {
  id: string;
  imageDataUrl: string | null;
  caption: string;
  durationSec: number;
  bgGradient: [string, string];
}

export interface StudioLibraryState {
  projects: StudioProject[];
  favoriteTemplateIds: string[];
  collections: StudioCollection[];
}
