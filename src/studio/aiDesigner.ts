import { DEFAULT_FILTERS, getOccasionDef, OCCASIONS } from './data';
import {
  AiDesignVariation,
  CardLayer,
  CardSizeId,
  CollageLayoutId,
  FrameStyleId,
  OccasionId,
  StudioFontId,
  StudioProject,
  StudioTemplate,
} from './types';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

const OCCASION_KEYWORDS: { id: OccasionId; words: string[] }[] = [
  { id: 'christmas', words: ['christmas', 'xmas', 'santa', 'snow', 'tree', 'winter', 'क्रिसमस', 'सांता'] },
  { id: 'new_year', words: ['new year', '2026', '2027', 'cheers', 'ny', 'नया साल', 'नव वर्ष'] },
  { id: 'birthday', words: ['birthday', 'bday', 'cake', 'party', 'born', 'जन्मदिन', 'केक'] },
  { id: 'anniversary', words: ['anniversary', 'years together', 'couple', 'सालगिरह', 'शादी की'] },
  { id: 'wedding', words: ['wedding', 'marriage', 'shaadi', 'bride', 'groom', 'invite', 'invitation', 'save the date', 'विवाह', 'शादी', 'निमंत्रण'] },
  { id: 'love', words: ['love', 'romantic', 'valentine', 'heart', 'sweetheart', 'miss you', 'प्यार', 'दिल'] },
  { id: 'friendship', words: ['friend', 'bestie', 'buddy', 'friendship', 'dost', 'yaari', 'दोस्त', 'दोस्ती'] },
  { id: 'diwali', words: ['diwali', 'deepavali', 'diya', 'lights', 'rangoli', 'दीपावली', 'दिवाली', 'दीया'] },
  { id: 'holi', words: ['holi', 'color', 'colour', 'gulal', 'splash', 'होली', 'रंग'] },
  { id: 'eid', words: ['eid', 'mubarak', 'crescent', 'ramadan', 'ईद', 'मुबारक'] },
  { id: 'business', words: ['business', 'corporate', 'client', 'office', 'company', 'brand', 'professional', 'team', 'ग्राहक', 'ऑफिस', 'व्यापार'] },
];

export function detectOccasionFromPrompt(prompt: string): OccasionId {
  const low = prompt.toLowerCase();
  for (const entry of OCCASION_KEYWORDS) {
    if (entry.words.some((w) => low.includes(w))) {
      return entry.id;
    }
  }
  return 'christmas';
}

export function detectLanguageFromPrompt(prompt: string): 'hi' | 'en' {
  if (/[\u0900-\u097F]/.test(prompt)) return 'hi';
  if (/\b(hindi|हिंदी|hindhi|bilingual)\b/i.test(prompt)) return 'hi';
  return 'en';
}

export function detectSizeFromPrompt(prompt: string): CardSizeId {
  const low = prompt.toLowerCase();
  if (low.includes('whatsapp') || low.includes('status') || low.includes('story') || low.includes('reel')) {
    return 'whatsapp_status';
  }
  if (low.includes('facebook') || low.includes('banner') || low.includes('cover') || low.includes('landscape')) {
    return 'facebook_post';
  }
  if (low.includes('print') || low.includes('invite') || low.includes('invitation') || low.includes('5x7')) {
    return 'print_portrait';
  }
  return 'instagram_post';
}

export function detectCollageFromPrompt(prompt: string): CollageLayoutId {
  const low = prompt.toLowerCase();
  if (low.includes('4') || low.includes('quad') || low.includes('grid') || low.includes('family collage')) {
    return 'quad_grid';
  }
  if (low.includes('3') || low.includes('trio')) {
    return 'trio';
  }
  if (low.includes('polaroid') || low.includes('couple') || low.includes('two photo') || low.includes('duo')) {
    return 'polaroid_stack';
  }
  if (low.includes('collage') || low.includes('photos')) {
    return 'duo_side';
  }
  return 'single';
}

export function extractRecipientFromPrompt(prompt: string): string | null {
  const match = prompt.match(/\bfor\s+([A-Z][a-zA-Z0-9\s]{1,22})/i);
  if (!match) return null;
  const cleaned = match[1].replace(/\b(with|in|on|style|card|greeting|video)\b.*$/i, '').trim();
  return cleaned.length >= 2 ? cleaned : null;
}

export function generateAiDesignVariations(rawPrompt: string): AiDesignVariation[] {
  const prompt = rawPrompt.trim() || 'Festive royal gold Christmas greeting card';
  const occasionId = detectOccasionFromPrompt(prompt);
  const occasion = getOccasionDef(occasionId);
  const lang = detectLanguageFromPrompt(prompt);
  const sizeId = detectSizeFromPrompt(prompt);
  const collageLayout = detectCollageFromPrompt(prompt);
  const recipient = extractRecipientFromPrompt(prompt);

  const isGoldMood = /\b(gold|royal|luxury|elegant|classic|gold|सुनहरा)\b/i.test(prompt);
  const isWarmMood = /\b(warm|cozy|sunset|marigold|rose|romantic|प्यार)\b/i.test(prompt);

  const headlineBase =
    lang === 'hi'
      ? occasion.hindiLabel
      : occasion.id === 'christmas'
      ? 'Merry Christmas'
      : occasion.id === 'new_year'
      ? 'Happy New Year'
      : occasion.id === 'wedding'
      ? "You're Invited"
      : occasion.id === 'business'
      ? "Season's Greetings"
      : occasion.id === 'eid'
      ? 'Eid Mubarak'
      : `Happy ${occasion.label}`;

  const subline = recipient
    ? lang === 'hi'
      ? `${recipient} के लिए खास`
      : `Specially for ${recipient}`
    : lang === 'hi'
    ? 'हार्दिक शुभकामनाएँ'
    : 'With Warmest Wishes';

  const bodyMsg = lang === 'hi' ? occasion.messagesHi[0] : occasion.messagesEn[0];
  const altBodyMsg = lang === 'hi' ? occasion.messagesHi[1] : occasion.messagesEn[1];

  const gradients: [string, string][] = [
    [occasion.palette[0], occasion.palette[1]],
    isGoldMood ? ['#1a1308', '#6b440f'] : ['#0d3b2e', '#1e5b44'],
    isWarmMood ? ['#4c0519', '#be123c'] : ['#111827', '#3b2667'],
    ['#0f172a', '#1d4ed8'],
  ];

  const frames: FrameStyleId[] = ['gold_royal', 'frost_crystal', 'polaroid_white', 'modern_sleek'];
  const fonts: StudioFontId[] =
    lang === 'hi'
      ? ['Noto Sans Devanagari', 'Noto Sans Devanagari', 'Noto Sans Devanagari', 'Noto Sans Devanagari']
      : [occasion.defaultFont, 'Playfair Display', 'Pacifico', 'Cinzel'];

  const styleLabels = [
    { label: 'Signature Classic', styleTag: 'Balanced & Festive' },
    { label: 'Royal Elegance', styleTag: 'Luxury Gold Border' },
    { label: 'Warm Keepsake', styleTag: 'Soft & Heartfelt' },
    { label: 'Modern Studio', styleTag: 'Clean Contemporary' },
  ];

  return styleLabels.map((s, idx) => ({
    id: makeId(`ai_var_${idx}`),
    label: s.label,
    styleTag: s.styleTag,
    occasion: occasionId,
    sizeId,
    bgGradient: gradients[idx],
    frameStyle: frames[idx],
    effect: idx === 3 ? 'sparkles' : occasion.defaultEffect,
    collageLayout: idx === 2 && collageLayout === 'single' ? 'polaroid_stack' : collageLayout,
    font: fonts[idx],
    textColor: occasion.textColor,
    accentColor: occasion.palette[2],
    headline: headlineBase,
    subline,
    body: idx % 2 === 0 ? bodyMsg : altBodyMsg,
    stickers: [occasion.emoji, occasion.ornamentEmoji, idx === 1 ? '✨' : '🎁'],
  }));
}

export function createProjectFromVariation(v: AiDesignVariation, title?: string): StudioProject {
  const hasCollage = v.collageLayout !== 'single';
  const headY = hasCollage ? 0.12 : 0.3;
  const subY = hasCollage ? 0.2 : 0.41;
  const bodyY = hasCollage ? 0.88 : 0.6;

  const layers: CardLayer[] = [
    {
      id: makeId('lay_head'),
      kind: 'text',
      x: 0.5,
      y: headY,
      w: 0.86,
      h: 0.14,
      rotation: 0,
      opacity: 1,
      text: v.headline,
      font: v.font,
      fontSize: hasCollage ? 68 : 88,
      color: v.accentColor,
      shadow: true,
      align: 'center',
      fontWeight: '800',
    },
    {
      id: makeId('lay_sub'),
      kind: 'text',
      x: 0.5,
      y: subY,
      w: 0.78,
      h: 0.08,
      rotation: 0,
      opacity: 0.95,
      text: v.subline,
      font: 'DM Sans',
      fontSize: 34,
      color: v.textColor,
      shadow: true,
      align: 'center',
      fontWeight: '700',
    },
    {
      id: makeId('lay_body'),
      kind: 'text',
      x: 0.5,
      y: bodyY,
      w: 0.82,
      h: 0.18,
      rotation: 0,
      opacity: 0.95,
      text: v.body,
      font: v.font === 'Noto Sans Devanagari' ? 'Noto Sans Devanagari' : 'DM Sans',
      fontSize: hasCollage ? 28 : 34,
      color: v.textColor,
      shadow: true,
      align: 'center',
      fontWeight: '600',
    },
    {
      id: makeId('lay_stk0'),
      kind: 'sticker',
      x: 0.16,
      y: 0.14,
      w: 0.12,
      h: 0.12,
      rotation: -8,
      opacity: 1,
      content: v.stickers[0] ?? '✨',
      fontSize: 72,
    },
    {
      id: makeId('lay_stk1'),
      kind: 'sticker',
      x: 0.84,
      y: 0.14,
      w: 0.12,
      h: 0.12,
      rotation: 8,
      opacity: 1,
      content: v.stickers[1] ?? '🎁',
      fontSize: 66,
    },
  ];

  const now = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return {
    id: makeId('proj'),
    title: title ?? `${v.headline} — ${v.label}`,
    occasion: v.occasion,
    sizeId: v.sizeId,
    bgGradient: v.bgGradient,
    bgImageDataUrl: null,
    bgDim: 0.15,
    frameStyle: v.frameStyle,
    effect: v.effect,
    collageLayout: v.collageLayout,
    collageSlots: Array.from({ length: 4 }, (_, i) => ({
      id: `slot_${i}`,
      imageDataUrl: null,
      offsetX: 0,
      offsetY: 0,
      zoom: 1,
    })),
    photoFilters: { ...DEFAULT_FILTERS },
    layers,
    collectionId: v.occasion === 'business' ? 'col_business' : 'col_festivals',
    isDraft: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function createProjectFromTemplate(tpl: StudioTemplate): StudioProject {
  const hasCollage = tpl.collageLayout !== 'single';
  const layers: CardLayer[] = [
    {
      id: makeId('lay_head'),
      kind: 'text',
      x: 0.5,
      y: hasCollage ? 0.11 : 0.34,
      w: 0.86,
      h: 0.14,
      rotation: 0,
      opacity: 1,
      text: tpl.headline,
      font: tpl.font,
      fontSize: hasCollage ? 66 : 86,
      color: tpl.accentColor,
      shadow: true,
      align: 'center',
      fontWeight: '800',
    },
    {
      id: makeId('lay_sub'),
      kind: 'text',
      x: 0.5,
      y: hasCollage ? 0.19 : 0.45,
      w: 0.78,
      h: 0.08,
      rotation: 0,
      opacity: 0.95,
      text: tpl.subline,
      font: tpl.font === 'Noto Sans Devanagari' ? 'Noto Sans Devanagari' : 'DM Sans',
      fontSize: 34,
      color: tpl.textColor,
      shadow: true,
      align: 'center',
      fontWeight: '700',
    },
    {
      id: makeId('lay_body'),
      kind: 'text',
      x: 0.5,
      y: hasCollage ? 0.89 : 0.62,
      w: 0.82,
      h: 0.16,
      rotation: 0,
      opacity: 0.96,
      text: tpl.body,
      font: tpl.font === 'Noto Sans Devanagari' ? 'Noto Sans Devanagari' : 'DM Sans',
      fontSize: hasCollage ? 28 : 34,
      color: tpl.textColor,
      shadow: true,
      align: 'center',
      fontWeight: '600',
    },
    ...tpl.stickers.map((s, idx) => ({
      id: makeId(`lay_stk_${idx}`),
      kind: 'sticker' as const,
      x: s.x,
      y: s.y,
      w: 0.12,
      h: 0.12,
      rotation: idx % 2 === 0 ? -6 : 6,
      opacity: 1,
      content: s.emoji,
      fontSize: s.size,
    })),
  ];

  const now = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return {
    id: makeId('proj'),
    title: tpl.name,
    occasion: tpl.occasion,
    sizeId: tpl.sizeId,
    bgGradient: tpl.bgGradient,
    bgImageDataUrl: null,
    bgDim: 0.15,
    frameStyle: tpl.frameStyle,
    effect: tpl.effect,
    collageLayout: tpl.collageLayout,
    collageSlots: Array.from({ length: 4 }, (_, i) => ({
      id: `slot_${i}`,
      imageDataUrl: null,
      offsetX: 0,
      offsetY: 0,
      zoom: 1,
    })),
    photoFilters: { ...DEFAULT_FILTERS },
    layers,
    collectionId: tpl.occasion === 'business' ? 'col_business' : 'col_festivals',
    isDraft: true,
    createdAt: now,
    updatedAt: now,
  };
}

export const AI_PROMPT_SUGGESTIONS: string[] = [
  'Royal gold Christmas card for family',
  'Romantic couple Polaroid anniversary collage',
  'शादी का निमंत्रण कार्ड royal gold',
  'Vibrant birthday confetti card for kids',
  'Professional New Year 2027 client greeting',
  'Shubh Deepavali golden diya WhatsApp status',
  'Colorful Holi splash greeting card',
  'Eid Mubarak crescent starlight card',
];

export function listOccasionsSummary(): { id: OccasionId; label: string; emoji: string }[] {
  return OCCASIONS.map((o) => ({ id: o.id, label: o.label, emoji: o.emoji }));
}
