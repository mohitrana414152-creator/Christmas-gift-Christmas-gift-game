import QRCode from 'qrcode';
import { CardEffect, GreetingCategory, GreetingLang, SentReceivedCard } from './greetingsData';
import { buildUpiPaymentLink } from './rules';

export const PUBLIC_SITE_URL = 'https://christmas-earn-0.onrender.com';
export const USER_OWN_UPI_STORAGE_KEY = 'santa_user_own_upi_v1';

export type CardPurpose = 'wishes' | 'poster' | 'invitation' | 'business';
export type AiTone = 'festive' | 'warm' | 'formal' | 'promo';

export interface ShareableCardPayload {
  purpose: CardPurpose;
  category: Exclude<GreetingCategory, 'all'>;
  title: string;
  message: string;
  fromName: string;
  toName: string;
  emoji: string;
  stickerEmoji: string;
  gradient: string;
  effect: CardEffect;
  language: GreetingLang;
  upiId?: string | null;
  upiAmountInr?: number | null;
  businessName?: string | null;
  businessPhone?: string | null;
  businessOffer?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventVenue?: string | null;
}

const VALID_PURPOSES: CardPurpose[] = ['wishes', 'poster', 'invitation', 'business'];
const VALID_EFFECTS: CardEffect[] = ['snow', 'sparkles', 'confetti', 'hearts', 'diyas'];
const VALID_LANGS: GreetingLang[] = ['en', 'hi', 'hinglish', 'es'];

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
    const binary =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('binary');
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function encodeSharedCardToParam(payload: ShareableCardPayload): string {
  const compact: Record<string, string | number> = {
    p: payload.purpose,
    c: payload.category,
    t: payload.title.slice(0, 120),
    m: payload.message.slice(0, 480),
    f: payload.fromName.slice(0, 60),
    o: payload.toName.slice(0, 60),
    e: payload.emoji.slice(0, 10),
    s: payload.stickerEmoji.slice(0, 10),
    g: payload.gradient,
    fx: payload.effect,
    l: payload.language,
  };
  if (payload.upiId?.trim()) compact.u = payload.upiId.trim().slice(0, 80);
  if (payload.upiAmountInr && payload.upiAmountInr >= 1) compact.a = Math.round(payload.upiAmountInr);
  if (payload.businessName?.trim()) compact.bn = payload.businessName.trim().slice(0, 80);
  if (payload.businessPhone?.trim()) compact.bp = payload.businessPhone.trim().slice(0, 30);
  if (payload.businessOffer?.trim()) compact.bo = payload.businessOffer.trim().slice(0, 120);
  if (payload.eventDate?.trim()) compact.ed = payload.eventDate.trim().slice(0, 40);
  if (payload.eventTime?.trim()) compact.et = payload.eventTime.trim().slice(0, 40);
  if (payload.eventVenue?.trim()) compact.ev = payload.eventVenue.trim().slice(0, 120);

  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

export function decodeSharedCardFromParam(param: string | null | undefined): ShareableCardPayload | null {
  if (!param || param.length > 6000) return null;
  const bytes = fromBase64Url(param);
  if (!bytes) return null;
  try {
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json) as Record<string, unknown>;
    if (!data || typeof data !== 'object' || typeof data.t !== 'string' || typeof data.m !== 'string') {
      return null;
    }
    const purpose = VALID_PURPOSES.includes(data.p as CardPurpose) ? (data.p as CardPurpose) : 'wishes';
    const effect = VALID_EFFECTS.includes(data.fx as CardEffect) ? (data.fx as CardEffect) : 'snow';
    const language = VALID_LANGS.includes(data.l as GreetingLang) ? (data.l as GreetingLang) : 'en';
    return {
      purpose,
      category: (typeof data.c === 'string' ? data.c : 'christmas') as Exclude<GreetingCategory, 'all'>,
      title: data.t.slice(0, 120),
      message: data.m.slice(0, 480),
      fromName: typeof data.f === 'string' ? data.f.slice(0, 60) : 'Friend',
      toName: typeof data.o === 'string' ? data.o.slice(0, 60) : 'You',
      emoji: typeof data.e === 'string' ? data.e.slice(0, 10) : '🎄',
      stickerEmoji: typeof data.s === 'string' ? data.s.slice(0, 10) : '✨',
      gradient: typeof data.g === 'string' && data.g.startsWith('from-')
        ? data.g
        : 'from-[#7f1d1d] via-[#14532d] to-[#0c1830]',
      effect,
      language,
      upiId: typeof data.u === 'string' && data.u.trim() ? data.u.trim().slice(0, 80) : null,
      upiAmountInr: typeof data.a === 'number' && data.a >= 1 ? Math.round(data.a) : null,
      businessName: typeof data.bn === 'string' && data.bn.trim() ? data.bn.trim().slice(0, 80) : null,
      businessPhone: typeof data.bp === 'string' && data.bp.trim() ? data.bp.trim().slice(0, 30) : null,
      businessOffer: typeof data.bo === 'string' && data.bo.trim() ? data.bo.trim().slice(0, 120) : null,
      eventDate: typeof data.ed === 'string' && data.ed.trim() ? data.ed.trim().slice(0, 40) : null,
      eventTime: typeof data.et === 'string' && data.et.trim() ? data.et.trim().slice(0, 40) : null,
      eventVenue: typeof data.ev === 'string' && data.ev.trim() ? data.ev.trim().slice(0, 120) : null,
    };
  } catch {
    return null;
  }
}

export function payloadToSentReceivedCard(payload: ShareableCardPayload): SentReceivedCard {
  return {
    id: `shared_${Date.now()}`,
    direction: 'received',
    templateId: `shared_${payload.purpose}`,
    category: payload.category,
    title: payload.title,
    message: payload.message,
    fromName: payload.fromName,
    toName: payload.toName,
    emoji: payload.emoji,
    gradient: payload.gradient,
    effect: payload.effect,
    stickerEmoji: payload.stickerEmoji,
    photoDataUrl: null,
    voiceDataUrl: null,
    musicTrackId: null,
    giftId: null,
    giftEmoji: null,
    giftName: null,
    giftCoinsValue: 0,
    giftClaimed: false,
    isVideoStyle: payload.purpose === 'poster',
    language: payload.language,
    createdAt: 'Shared Link',
    upiId: payload.upiId ?? null,
    upiAmountInr: payload.upiAmountInr ?? null,
    upiQrDataUrl: null,
    purpose: payload.purpose,
    businessName: payload.businessName ?? null,
    businessPhone: payload.businessPhone ?? null,
    businessOffer: payload.businessOffer ?? null,
    eventDate: payload.eventDate ?? null,
    eventTime: payload.eventTime ?? null,
    eventVenue: payload.eventVenue ?? null,
    isSharedLink: true,
  };
}

export function buildLiveCardShareUrl(payload: ShareableCardPayload, baseUrl: string = PUBLIC_SITE_URL): string {
  const encoded = encodeSharedCardToParam(payload);
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `${cleanBase}/?card=${encoded}`;
}

export function buildMultiPlatformShareLinks(payload: ShareableCardPayload, baseUrl: string = PUBLIC_SITE_URL): {
  liveUrl: string;
  fullText: string;
  whatsappUrl: string;
  telegramUrl: string;
  facebookUrl: string;
  emailUrl: string;
} {
  const liveUrl = buildLiveCardShareUrl(payload, baseUrl);
  const lines = [
    `${payload.emoji} *${payload.title}*`,
    payload.businessName ? `🏪 *${payload.businessName}*` : '',
    payload.businessOffer ? `🔥 Offer: ${payload.businessOffer}` : '',
    payload.toName ? `To: ${payload.toName}` : '',
    '',
    payload.message,
    payload.eventDate || payload.eventTime || payload.eventVenue
      ? `\n📅 ${[payload.eventDate, payload.eventTime].filter(Boolean).join(' · ')}${
          payload.eventVenue ? `\n📍 ${payload.eventVenue}` : ''
        }`
      : '',
    payload.businessPhone ? `\n📞 Call/WhatsApp: ${payload.businessPhone}` : '',
    payload.upiId
      ? `\n💸 UPI ID: ${payload.upiId}${payload.upiAmountInr ? ` (₹${payload.upiAmountInr})` : ''}`
      : '',
    `\n👉 Open Live Card & QR Scanner:\n${liveUrl}`,
  ].filter(Boolean);
  const fullText = lines.join('\n');
  return {
    liveUrl,
    fullText,
    whatsappUrl: `https://wa.me/?text=${encodeURIComponent(fullText)}`,
    telegramUrl: `https://t.me/share/url?url=${encodeURIComponent(liveUrl)}&text=${encodeURIComponent(
      `${payload.emoji} ${payload.title}\n${payload.message}`
    )}`,
    facebookUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(liveUrl)}`,
    emailUrl: `mailto:?subject=${encodeURIComponent(payload.title)}&body=${encodeURIComponent(fullText)}`,
  };
}

export function loadUserOwnUpi(): string {
  try {
    return window.localStorage.getItem(USER_OWN_UPI_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveUserOwnUpi(upi: string): void {
  try {
    if (upi.trim()) {
      window.localStorage.setItem(USER_OWN_UPI_STORAGE_KEY, upi.trim());
    } else {
      window.localStorage.removeItem(USER_OWN_UPI_STORAGE_KEY);
    }
  } catch {
    // Ignore private browsing storage error
  }
}

export interface AiWriterInput {
  purpose: CardPurpose;
  lang: GreetingLang;
  tone?: AiTone;
  toName?: string;
  businessName?: string;
  businessOffer?: string;
  eventDate?: string;
  eventTime?: string;
  eventVenue?: string;
  variationIndex?: number;
}

export function generateAiPosterText(input: AiWriterInput): { title: string; message: string } {
  const idx = Math.abs(input.variationIndex ?? 0) % 3;
  const to = input.toName?.trim() || (input.lang === 'hi' ? 'प्रिय मित्र' : 'Dear Friend');
  const biz = input.businessName?.trim() || (input.lang === 'hi' ? 'हमारा परिवार व व्यापार' : 'Our Business');
  const offer = input.businessOffer?.trim() || (input.lang === 'hi' ? 'खास त्यौहार छूट!' : 'Special Festive Discount!');
  const when = [input.eventDate?.trim(), input.eventTime?.trim()].filter(Boolean).join(' · ') || '25 Dec · 7:00 PM';
  const venue = input.eventVenue?.trim() || (input.lang === 'hi' ? 'हमारा आयोजन स्थल' : 'Our Venue');

  if (input.purpose === 'business') {
    const sets: Record<GreetingLang, { title: string; message: string }[]> = {
      en: [
        {
          title: `Merry Christmas from ${biz}!`,
          message: `Thank you for trusting us! Celebrate this festive season with ${offer}. Visit us or message us today!`,
        },
        {
          title: `Festive Offer · ${biz}`,
          message: `Season’s Greetings! Enjoy ${offer} this Christmas & New Year. Wishing you success, joy, and prosperity!`,
        },
        {
          title: `Holiday Special at ${biz}`,
          message: `Warm wishes to our valued customers & partners! Don’t miss ${offer}. Book or order easily via WhatsApp or UPI.`,
        },
      ],
      hi: [
        {
          title: `${biz} की ओर से क्रिसमस की शुभकामनाएँ!`,
          message: `आपके विश्वास के लिए धन्यवाद! इस त्यौहार पर पाएं ${offer}। आज ही संपर्क करें या विज़िट करें!`,
        },
        {
          title: `त्यौहार विशेष ऑफर · ${biz}`,
          message: `क्रिसमस और नव वर्ष की हार्दिक बधाई! ${offer} का लाभ उठाएँ और परिवार संग खुशियाँ मनाएँ।`,
        },
        {
          title: `${biz} · शुभ क्रिसमस`,
          message: `हमारे सभी ग्राहकों और साथियों को ढेर सारी शुभकामनाएँ! पाएं ${offer} — WhatsApp या UPI से आसानी से जुड़ें।`,
        },
      ],
      hinglish: [
        {
          title: `Merry Christmas from ${biz}!`,
          message: `Aapke pyaar aur bharose ke liye shukriya! Is Christmas payein ${offer}. Aaj hi order ya visit karein!`,
        },
        {
          title: `Grand Festive Sale · ${biz}`,
          message: `Season’s Greetings! ${biz} par chal raha hai ${offer}. Apne doston ke saath share karein!`,
        },
        {
          title: `Special Offer at ${biz}`,
          message: `Happy Holidays! Hamare sabhi customers ko dil se wishes. Payein ${offer} — WhatsApp ya UPI se direct contact karein!`,
        },
      ],
      es: [
        {
          title: `¡Feliz Navidad de ${biz}!`,
          message: `¡Gracias por su confianza! Celebre con ${offer}. ¡Escríbanos por WhatsApp hoy!`,
        },
        {
          title: `Oferta Festiva · ${biz}`,
          message: `¡Felices Fiestas! Disfrute ${offer} en esta temporada especial.`,
        },
        {
          title: `Especial de Navidad en ${biz}`,
          message: `Nuestros mejores deseos para usted y su familia. Aproveche ${offer}.`,
        },
      ],
    };
    return sets[input.lang][idx];
  }

  if (input.purpose === 'invitation') {
    const sets: Record<GreetingLang, { title: string; message: string }[]> = {
      en: [
        {
          title: `You’re Invited, ${to}!`,
          message: `Join us for a joyful celebration filled with music, laughter, and great food on ${when} at ${venue}. We can’t wait to see you!`,
        },
        {
          title: `Special Celebration Invite`,
          message: `Dear ${to}, please grace our special occasion with your presence on ${when} at ${venue}. Your blessings mean the world to us!`,
        },
        {
          title: `Save the Date · ${when}`,
          message: `Let’s celebrate together at ${venue}! Bring your family & smiles for an unforgettable evening. Warmly invited by ${biz}.`,
        },
      ],
      hi: [
        {
          title: `सादर निमंत्रण · ${to}`,
          message: `आपको सपरिवार ${when} को ${venue} पर आयोजित हमारे खास समारोह में सादर आमंत्रित किया जाता है। आपकी उपस्थिति हमें खुशी देगी!`,
        },
        {
          title: `शुभ आमंत्रण पत्र`,
          message: `प्रिय ${to}, खुशियाँ बाँटने का समय है! कृपया ${when} को ${venue} पधारें और हमें अपना आशीर्वाद दें।`,
        },
        {
          title: `समारोह में अवश्य पधारें · ${when}`,
          message: `${venue} पर संगीत, भोजन और ढेर सारी मस्ती के साथ आप सपरिवार सादर आमंत्रित हैं!`,
        },
      ],
      hinglish: [
        {
          title: `Aapko Invite Hai, ${to}!`,
          message: `Saparivar zaroor aayein ${when} ko ${venue} par! Music, khana aur full masti ke saath celebrate karenge.`,
        },
        {
          title: `Special Invitation · ${when}`,
          message: `Dear ${to}, aapka aana hamare liye bahut khaas hai! Milte hain ${when} ko ${venue} par.`,
        },
        {
          title: `Save the Date · ${venue}`,
          message: `Party time! Apni family ke saath ${when} ko ${venue} zaroor pahunchein. Intezaar rahega!`,
        },
      ],
      es: [
        {
          title: `¡Estás Invitado, ${to}!`,
          message: `Acompáñanos a celebrar el ${when} en ${venue}. ¡Te esperamos con mucha alegría!`,
        },
        {
          title: `Invitación Especial`,
          message: `Querido ${to}, será un honor contar contigo el ${when} en ${venue}.`,
        },
        {
          title: `Reserva la Fecha · ${when}`,
          message: `¡Celebramos en ${venue}! Ven con tu familia para una noche inolvidable.`,
        },
      ],
    };
    return sets[input.lang][idx];
  }

  if (input.purpose === 'poster') {
    const sets: Record<GreetingLang, { title: string; message: string }[]> = {
      en: [
        {
          title: 'Merry Christmas & Happy New Year',
          message: `May the magic of Christmas fill your home with peace, love, and golden blessings. Warm wishes to ${to} & family!`,
        },
        {
          title: 'Season of Joy & Giving',
          message: `Celebrate kindness, togetherness, and bright new beginnings. Wishing ${to} a sparkling holiday season!`,
        },
        {
          title: 'Joyful Christmas Wishes',
          message: `Let every star shine bright for you this season. Sending heartfelt happiness, health, and success to ${to}!`,
        },
      ],
      hi: [
        {
          title: 'शुभ क्रिसमस और नव वर्ष की बधाई',
          message: `यह क्रिसमस आपके जीवन में सुख, शांति, प्यार और नई रोशनी लेकर आए। ${to} और पूरे परिवार को हार्दिक शुभकामनाएँ!`,
        },
        {
          title: 'खुशियों भरा क्रिसमस पोस्टर',
          message: `ईश्वर की कृपा और मुस्कान हमेशा आपके साथ रहे। आप सभी को क्रिसमस की ढेर सारी बधाइयाँ!`,
        },
        {
          title: 'प्यार और आशीर्वाद का त्यौहार',
          message: `आइए मिलकर प्रेम और खुशियाँ बाँटें। ${to} को स्वस्थ, सफल और खुशहाल आने वाले साल की शुभकामनाएँ!`,
        },
      ],
      hinglish: [
        {
          title: 'Merry Christmas Poster ✨',
          message: `Is Christmas aapke ghar me khushiyan, sukoon aur tarakki aaye! ${to} aur family ko dil se Merry Christmas!`,
        },
        {
          title: 'Season of Joy & Love',
          message: `Muskurate rahiye aur pyar baantte rahiye. ${to} ko Merry Christmas & Happy New Year!`,
        },
        {
          title: 'Festive Wishes & Blessings',
          message: `Har sapna poora ho aur har din bright ho! Sending warm festive wishes to ${to}!`,
        },
      ],
      es: [
        {
          title: 'Feliz Navidad y Próspero Año',
          message: `Que la magia de la Navidad llene su hogar de paz, amor y bendiciones. ¡Felicidades, ${to}!`,
        },
        {
          title: 'Temporada de Alegría',
          message: `Celebrando la amistad, la familia y los nuevos comienzos junto a ${to}.`,
        },
        {
          title: 'Felices Fiestas',
          message: `Les deseamos salud, felicidad y mucho éxito en este nuevo año.`,
        },
      ],
    };
    return sets[input.lang][idx];
  }

  // Default: wishes
  const sets: Record<GreetingLang, { title: string; message: string }[]> = {
    en: [
      {
        title: `Warm Wishes for ${to}`,
        message: 'Merry Christmas! May your heart stay happy, your home glow warm, and your year overflow with blessings!',
      },
      {
        title: `Heartfelt Christmas Note`,
        message: `Thinking of you, ${to}! Wishing you cozy moments, sweet memories, and endless smiles this season.`,
      },
      {
        title: `Blessings & Cheer`,
        message: `Sending love, laughter, and magic snow straight to ${to}. Have a truly wonderful celebration!`,
      },
    ],
    hi: [
      {
        title: `${to} के लिए हार्दिक शुभकामनाएँ`,
        message: 'क्रिसमस की ढेर सारी बधाइयाँ! आपका घर हमेशा प्यार, शांति और खुशियों से चमकता रहे!',
      },
      {
        title: 'प्यार भरा त्यौहार संदेश',
        message: `प्रिय ${to}, यह पावन पर्व आपके जीवन में नई उम्मीद और अनगिनत मुस्कानें लेकर आए।`,
      },
      {
        title: 'खुशियाँ और आशीर्वाद',
        message: `${to} और आपके पूरे परिवार को मेरी तरफ से बहुत सारा प्यार और शुभ क्रिसमस!`,
      },
    ],
    hinglish: [
      {
        title: `${to} Ke Liye Special Wishes`,
        message: 'Merry Christmas! Aapki life hamesha smiles, pyaar aur success se bhari rahe!',
      },
      {
        title: 'Dil Se Festive Wishes',
        message: `Hey ${to}, dua hai ki ye season aapke liye best memories aur khushiyan lekar aaye!`,
      },
      {
        title: 'Warm Hugs & Blessings',
        message: `Sending lots of love & festive cheer to ${to}! Enjoy karo full family time!`,
      },
    ],
    es: [
      {
        title: `Con Cariño para ${to}`,
        message: '¡Feliz Navidad! Que tu hogar brille con paz, amor y mucha alegría.',
      },
      {
        title: `Un Abrazo Festivo`,
        message: `¡Querido ${to}, te deseo momentos inolvidables y sonrisas infinitas!`,
      },
      {
        title: `Bendiciones Navideñas`,
        message: `Enviando todo mi cariño y buenos deseos a ${to} y su familia.`,
      },
    ],
  };
  return sets[input.lang][idx];
}

function extractHexStops(gradientClass: string): [string, string, string] {
  const matches = gradientClass.match(/#[0-9a-fA-F]{6}/g);
  if (matches && matches.length >= 3) return [matches[0], matches[1], matches[2]];
  if (matches && matches.length === 2) return [matches[0], matches[1], '#0c1830'];
  return ['#7f1d1d', '#14532d', '#0c1830'];
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

export async function renderPosterToPngDataUrl(opts: {
  purpose: CardPurpose;
  title: string;
  message: string;
  fromName: string;
  toName: string;
  emoji: string;
  stickerEmoji: string;
  gradient: string;
  photoDataUrl?: string | null;
  upiId?: string | null;
  upiAmountInr?: number | null;
  customQrDataUrl?: string | null;
  businessName?: string | null;
  businessPhone?: string | null;
  businessOffer?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventVenue?: string | null;
}): Promise<string> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Background gradient
  const [c1, c2, c3] = extractHexStops(opts.gradient);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, c1);
  bg.addColorStop(0.55, c2);
  bg.addColorStop(1, c3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle festive radial spotlight
  const glow = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 340, 560);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.25)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Decorative snowflakes / sparkles
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 36; i += 1) {
    const x = ((i * 197 + 43) % (W - 60)) + 30;
    const y = ((i * 271 + 89) % (H - 60)) + 30;
    const r = (i % 4) + 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Royal double frame border
  ctx.strokeStyle = 'rgba(252, 211, 77, 0.85)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(36, 36, W - 72, H - 72, 42);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(54, 54, W - 108, H - 108, 30);
  ctx.stroke();

  // Purpose badge
  const badgeText =
    opts.purpose === 'business'
      ? 'BUSINESS FESTIVE POSTER'
      : opts.purpose === 'invitation'
      ? 'OFFICIAL INVITATION'
      : opts.purpose === 'poster'
      ? 'CHRISTMAS POSTER'
      : 'FESTIVE GREETING CARD';
  ctx.fillStyle = 'rgba(252, 211, 77, 0.2)';
  ctx.strokeStyle = 'rgba(252, 211, 77, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 220, 88, 440, 52, 26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, W / 2, 115);

  // Corner stickers
  ctx.font = '64px system-ui, sans-serif';
  ctx.fillText(opts.stickerEmoji || '✨', 110, 126);
  ctx.fillText(opts.emoji || '🎄', W - 110, 126);

  let yCursor = 178;

  // Optional Photo
  if (opts.photoDataUrl) {
    const photo = await loadImg(opts.photoDataUrl);
    if (photo) {
      const boxW = 540;
      const boxH = 340;
      const px = (W - boxW) / 2;
      const py = yCursor;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, boxW, boxH, 32);
      ctx.clip();
      const ratio = Math.max(boxW / photo.width, boxH / photo.height);
      const dw = photo.width * ratio;
      const dh = photo.height * ratio;
      ctx.drawImage(photo, px + (boxW - dw) / 2, py + (boxH - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(px, py, boxW, boxH, 32);
      ctx.stroke();
      yCursor += boxH + 40;
    }
  } else {
    ctx.font = '120px system-ui, sans-serif';
    ctx.fillText(opts.emoji || '🎄', W / 2, yCursor + 70);
    yCursor += 165;
  }

  // Title
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 54px system-ui, -apple-system, "Noto Sans Devanagari", sans-serif';
  const titleLines = wrapCanvasText(ctx, opts.title, W - 180, 2);
  for (const tl of titleLines) {
    ctx.fillText(tl, W / 2, yCursor + 28);
    yCursor += 64;
  }

  // Business Name or To/From
  ctx.font = '700 30px system-ui, -apple-system, "Noto Sans Devanagari", sans-serif';
  ctx.fillStyle = '#fde68a';
  if (opts.businessName?.trim()) {
    ctx.fillText(`🏪 ${opts.businessName.trim()}`, W / 2, yCursor + 24);
    yCursor += 48;
  } else if (opts.toName?.trim()) {
    ctx.fillText(`To: ${opts.toName.trim()}  ·  From: ${opts.fromName?.trim() || 'Friend'}`, W / 2, yCursor + 24);
    yCursor += 48;
  }

  // Offer pill if present
  if (opts.businessOffer?.trim()) {
    const offerText = `🔥 ${opts.businessOffer.trim()}`;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 340, yCursor + 10, 680, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px system-ui, -apple-system, "Noto Sans Devanagari", sans-serif';
    ctx.fillText(offerText.slice(0, 46), W / 2, yCursor + 39);
    yCursor += 84;
  } else {
    yCursor += 16;
  }

  // Message
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.font = '600 32px system-ui, -apple-system, "Noto Sans Devanagari", sans-serif';
  const msgLines = wrapCanvasText(ctx, opts.message, W - 180, 5);
  for (const ml of msgLines) {
    ctx.fillText(ml, W / 2, yCursor + 26);
    yCursor += 44;
  }
  yCursor += 20;

  // Event details box
  if (opts.eventDate || opts.eventTime || opts.eventVenue) {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(140, yCursor, W - 280, 108, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.font = '700 26px system-ui, -apple-system, "Noto Sans Devanagari", sans-serif';
    const dt = [opts.eventDate, opts.eventTime].filter(Boolean).join(' · ');
    if (dt) ctx.fillText(`📅 ${dt}`, W / 2, yCursor + 38);
    if (opts.eventVenue) ctx.fillText(`📍 ${opts.eventVenue.slice(0, 48)}`, W / 2, yCursor + 76);
    yCursor += 130;
  }

  // Bottom UPI QR card (if user attached THEIR own UPI ID or QR)
  const cleanUpi = opts.upiId?.trim();
  let qrSrc: string | null = opts.customQrDataUrl ?? null;
  if (!qrSrc && cleanUpi) {
    const link = buildUpiPaymentLink(
      cleanUpi,
      opts.businessName?.trim() || opts.fromName?.trim() || 'Friend',
      opts.upiAmountInr ?? undefined,
      opts.purpose === 'business' ? `Payment to ${opts.businessName || 'Shop'}` : 'Gift Money'
    );
    try {
      qrSrc = await QRCode.toDataURL(link, {
        width: 240,
        margin: 1,
        color: { dark: '#0c1830', light: '#fff9ec' },
      });
    } catch {
      qrSrc = null;
    }
  }

  if (qrSrc || opts.businessPhone?.trim()) {
    const boxY = Math.max(yCursor, H - 300);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(100, boxY, W - 200, 195, 28);
    ctx.fill();
    ctx.stroke();

    if (qrSrc) {
      const qrImg = await loadImg(qrSrc);
      if (qrImg) {
        ctx.fillStyle = '#fff9ec';
        ctx.beginPath();
        ctx.roundRect(126, boxY + 20, 155, 155, 18);
        ctx.fill();
        ctx.drawImage(qrImg, 134, boxY + 28, 139, 139);
      }
    }

    ctx.textAlign = qrSrc ? 'left' : 'center';
    const textX = qrSrc ? 314 : W / 2;
    ctx.fillStyle = '#fde047';
    ctx.font = '900 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      opts.purpose === 'business' ? 'Scan to Pay / Contact' : '💸 Send Gift Money / UPI',
      textX,
      boxY + 62
    );
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    if (cleanUpi) {
      ctx.fillText(
        `UPI: ${cleanUpi}${opts.upiAmountInr ? ` (₹${opts.upiAmountInr})` : ''}`,
        textX,
        boxY + 108
      );
    }
    if (opts.businessPhone?.trim()) {
      ctx.fillStyle = '#86efac';
      ctx.fillText(`📞 ${opts.businessPhone.trim()}`, textX, boxY + 150);
    }
  }

  // Footer site attribution
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Create yours free · christmas-earn-0.onrender.com', W / 2, H - 64);

  return canvas.toDataURL('image/png');
}
