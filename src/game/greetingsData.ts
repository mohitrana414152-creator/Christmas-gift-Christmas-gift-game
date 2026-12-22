export type GreetingLang = 'en' | 'hi' | 'hinglish' | 'es';

export type GreetingCategory =
  | 'all'
  | 'christmas'
  | 'festival'
  | 'birthday'
  | 'anniversary'
  | 'love'
  | 'video';

export type GreetingPrivacyLevel = 'everyone' | 'friends' | 'nobody';

export type CardEffect = 'snow' | 'sparkles' | 'confetti' | 'hearts' | 'diyas';

export interface CardTemplateDef {
  id: string;
  category: Exclude<GreetingCategory, 'all'>;
  title: Record<GreetingLang, string>;
  defaultMessage: Record<GreetingLang, string>;
  emoji: string;
  gradient: string;
  accent: string;
  effect: CardEffect;
  premium: boolean;
  costCoins: number;
  costGems: number;
  isVideoStyle?: boolean;
}

export interface DigitalGiftDef {
  id: string;
  name: Record<GreetingLang, string>;
  emoji: string;
  coinCost: number;
  coinGiftValue: number;
}

export interface SentReceivedCard {
  id: string;
  direction: 'sent' | 'received';
  templateId: string;
  category: Exclude<GreetingCategory, 'all'>;
  title: string;
  message: string;
  fromName: string;
  toName: string;
  emoji: string;
  gradient: string;
  effect: CardEffect;
  stickerEmoji: string;
  photoDataUrl: string | null;
  voiceDataUrl: string | null;
  musicTrackId: string | null;
  giftId: string | null;
  giftEmoji: string | null;
  giftName: string | null;
  giftCoinsValue: number;
  giftClaimed: boolean;
  isVideoStyle: boolean;
  language: GreetingLang;
  createdAt: string;
  upiId?: string | null;
  upiAmountInr?: number | null;
  upiQrDataUrl?: string | null;
  purpose?: 'wishes' | 'poster' | 'invitation' | 'business';
  businessName?: string | null;
  businessPhone?: string | null;
  businessOffer?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventVenue?: string | null;
  isSharedLink?: boolean;
}

export interface GreetingPrivacySettings {
  whoCanSendCards: GreetingPrivacyLevel;
  whoCanSendGifts: GreetingPrivacyLevel;
  autoMuteVoice: boolean;
}

export interface GreetingsCenterState {
  language: GreetingLang;
  unlockedPremiumIds: string[];
  sentCards: SentReceivedCard[];
  receivedCards: SentReceivedCard[];
  privacy: GreetingPrivacySettings;
}

export const GREETINGS_STORAGE_KEY = 'santa_greetings_center_v1';

export const GREETING_LANG_OPTIONS: { id: GreetingLang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'es', label: 'Español' },
];

export const GREETING_UI_COPY: Record<
  GreetingLang,
  {
    headerTitle: string;
    tabCreate: string;
    tabReceived: string;
    tabSent: string;
    tabPrivacy: string;
    fullStudioBtn: string;
    freeBadge: string;
    premiumBadge: string;
    unlockBtn: string;
    toLabel: string;
    messageLabel: string;
    photoLabel: string;
    stickerLabel: string;
    musicLabel: string;
    voiceLabel: string;
    giftLabel: string;
    noGift: string;
    sendCardBtn: string;
    whatsappBtn: string;
    shareBtn: string;
    recordStart: string;
    recordStop: string;
    claimGift: string;
    claimed: string;
    reply: string;
    reshare: string;
    privacyCardsTitle: string;
    privacyGiftsTitle: string;
    privacyEveryone: string;
    privacyFriends: string;
    privacyNobody: string;
    autoMuteVoice: string;
    emptySent: string;
    emptyReceived: string;
    blockedNotice: string;
    sendGiftMoneyBtn: string;
    attachUpiTitle: string;
    upiIdLabel: string;
    upiAmountLabel: string;
    uploadQrBtn: string;
    tapToOpenScanner: string;
    copyUpiBtn: string;
    payViaUpiBtn: string;
  }
> = {
  en: {
    headerTitle: 'Cards & Greetings Center',
    tabCreate: 'Create',
    tabReceived: 'Received',
    tabSent: 'Sent',
    tabPrivacy: 'Privacy',
    fullStudioBtn: 'Full Photo & Video Studio',
    freeBadge: 'FREE',
    premiumBadge: 'PREMIUM',
    unlockBtn: 'Unlock',
    toLabel: 'Send To Friend',
    messageLabel: 'Greeting Message',
    photoLabel: 'Add Photo',
    stickerLabel: 'Sticker',
    musicLabel: 'Card Music',
    voiceLabel: 'Voice Message',
    giftLabel: 'Attach Digital Gift',
    noGift: 'No Gift',
    sendCardBtn: 'Send Card Now',
    whatsappBtn: 'Send on WhatsApp',
    shareBtn: 'Copy / Share',
    recordStart: 'Record Voice',
    recordStop: 'Stop Recording',
    claimGift: 'Claim Gift',
    claimed: 'Claimed ✓',
    reply: 'Reply',
    reshare: 'Re-share',
    privacyCardsTitle: 'Who can send me Greeting Cards?',
    privacyGiftsTitle: 'Who can send me Digital Gifts?',
    privacyEveryone: 'Everyone',
    privacyFriends: 'Friends Only',
    privacyNobody: 'Nobody (Off)',
    autoMuteVoice: 'Auto-mute voice messages when opening cards',
    emptySent: 'No cards sent yet. Design your first card and brighten a friend’s day!',
    emptyReceived: 'No received cards yet.',
    blockedNotice: 'Sending is paused because your privacy setting is set to Nobody.',
    sendGiftMoneyBtn: 'Send Gift Money',
    attachUpiTitle: 'Attach UPI ID & Scanner (Send Gift Money)',
    upiIdLabel: 'Your UPI ID',
    upiAmountLabel: 'Suggested ₹ Amount (Optional)',
    uploadQrBtn: 'Upload Own QR',
    tapToOpenScanner: 'Tap card to open UPI Scanner & Send Gift Money',
    copyUpiBtn: 'Copy UPI ID',
    payViaUpiBtn: 'Open UPI App & Pay',
  },
  hi: {
    headerTitle: 'कार्ड और शुभकामना केंद्र',
    tabCreate: 'बनाएं',
    tabReceived: 'आए हुए',
    tabSent: 'भेजे हुए',
    tabPrivacy: 'गोपनीयता',
    fullStudioBtn: 'पूरा फोटो व वीडियो स्टूडियो',
    freeBadge: 'मुफ़्त',
    premiumBadge: 'प्रीमियम',
    unlockBtn: 'अनलॉक',
    toLabel: 'दोस्त को भेजें',
    messageLabel: 'शुभकामना संदेश',
    photoLabel: 'फोटो जोड़ें',
    stickerLabel: 'स्टिकर',
    musicLabel: 'संगीत',
    voiceLabel: 'आवाज़ संदेश',
    giftLabel: 'डिजिटल गिफ्ट जोड़ें',
    noGift: 'कोई गिफ्ट नहीं',
    sendCardBtn: 'कार्ड भेजें',
    whatsappBtn: 'व्हाट्सएप पर भेजें',
    shareBtn: 'कॉपी / शेयर',
    recordStart: 'आवाज़ रिकॉर्ड करें',
    recordStop: 'रिकॉर्डिंग रोकें',
    claimGift: 'गिफ्ट लें',
    claimed: 'मिल गया ✓',
    reply: 'जवाब दें',
    reshare: 'फिर शेयर करें',
    privacyCardsTitle: 'मुझे ग्रीटिंग कार्ड कौन भेज सकता है?',
    privacyGiftsTitle: 'मुझे डिजिटल गिफ्ट कौन भेज सकता है?',
    privacyEveryone: 'सभी लोग',
    privacyFriends: 'केवल दोस्त',
    privacyNobody: 'कोई नहीं (बंद)',
    autoMuteVoice: 'कार्ड खोलते समय आवाज़ संदेश बंद रखें',
    emptySent: 'अभी तक कोई कार्ड नहीं भेजा गया है। अपना पहला कार्ड बनाएं!',
    emptyReceived: 'अभी तक कोई कार्ड नहीं आया है।',
    blockedNotice: 'आपकी गोपनीयता सेटिंग बंद है।',
    sendGiftMoneyBtn: 'गिफ्ट मनी भेजें (UPI)',
    attachUpiTitle: 'UPI ID और स्कैनर जोड़ें (गिफ्ट मनी)',
    upiIdLabel: 'आपकी UPI ID',
    upiAmountLabel: 'राशि ₹ (वैकल्पिक)',
    uploadQrBtn: 'अपना QR लगाएं',
    tapToOpenScanner: 'कार्ड पर टच करें और स्कैनर खोलें',
    copyUpiBtn: 'UPI ID कॉपी करें',
    payViaUpiBtn: 'UPI ऐप से पैसे भेजें',
  },
  hinglish: {
    headerTitle: 'Cards & Greetings Center',
    tabCreate: 'Banao',
    tabReceived: 'Aaye Hue',
    tabSent: 'Bheje Hue',
    tabPrivacy: 'Privacy',
    fullStudioBtn: 'Full Photo & Video Studio',
    freeBadge: 'FREE',
    premiumBadge: 'PREMIUM',
    unlockBtn: 'Unlock',
    toLabel: 'Dost Ko Bhejo',
    messageLabel: 'Greeting Message',
    photoLabel: 'Photo Lagao',
    stickerLabel: 'Sticker',
    musicLabel: 'Music',
    voiceLabel: 'Voice Message',
    giftLabel: 'Digital Gift Jodo',
    noGift: 'Bina Gift',
    sendCardBtn: 'Card Bhejo',
    whatsappBtn: 'WhatsApp Bhejo',
    shareBtn: 'Copy / Share',
    recordStart: 'Voice Record Karo',
    recordStop: 'Stop Recording',
    claimGift: 'Gift Claim Karo',
    claimed: 'Claimed ✓',
    reply: 'Reply',
    reshare: 'Phir Share',
    privacyCardsTitle: 'Mujhe Cards kaun bhej sakta hai?',
    privacyGiftsTitle: 'Mujhe Digital Gifts kaun bhej sakta hai?',
    privacyEveryone: 'Sabhi Log',
    privacyFriends: 'Sirf Friends',
    privacyNobody: 'Koi Nahi (Off)',
    autoMuteVoice: 'Card kholte waqt voice auto-mute rakho',
    emptySent: 'Abhi koi card nahi bheja hai. Apna pehla card banao!',
    emptyReceived: 'Abhi koi card receive nahi hua.',
    blockedNotice: 'Privacy setting abhi Off hai.',
    sendGiftMoneyBtn: 'Send Gift Money',
    attachUpiTitle: 'UPI ID & Scanner Jodo (Send Gift Money)',
    upiIdLabel: 'Aapki UPI ID',
    upiAmountLabel: 'Amount ₹ (Optional)',
    uploadQrBtn: 'Apna QR Lagao',
    tapToOpenScanner: 'Card par touch karke UPI Scanner kholo',
    copyUpiBtn: 'UPI ID Copy',
    payViaUpiBtn: 'UPI App Se Pay Karo',
  },
  es: {
    headerTitle: 'Centro de Tarjetas y Saludos',
    tabCreate: 'Crear',
    tabReceived: 'Recibidas',
    tabSent: 'Enviadas',
    tabPrivacy: 'Privacidad',
    fullStudioBtn: 'Estudio de Foto y Video',
    freeBadge: 'GRATIS',
    premiumBadge: 'PREMIUM',
    unlockBtn: 'Desbloquear',
    toLabel: 'Enviar a Amigo',
    messageLabel: 'Mensaje',
    photoLabel: 'Añadir Foto',
    stickerLabel: 'Sticker',
    musicLabel: 'Música',
    voiceLabel: 'Mensaje de Voz',
    giftLabel: 'Adjuntar Regalo Digital',
    noGift: 'Sin Regalo',
    sendCardBtn: 'Enviar Tarjeta',
    whatsappBtn: 'WhatsApp',
    shareBtn: 'Copiar / Compartir',
    recordStart: 'Grabar Voz',
    recordStop: 'Detener',
    claimGift: 'Reclamar Regalo',
    claimed: 'Reclamado ✓',
    reply: 'Responder',
    reshare: 'Reenviar',
    privacyCardsTitle: '¿Quién puede enviarme tarjetas?',
    privacyGiftsTitle: '¿Quién puede enviarme regalos?',
    privacyEveryone: 'Todos',
    privacyFriends: 'Solo Amigos',
    privacyNobody: 'Nadie (Desactivado)',
    autoMuteVoice: 'Silenciar mensajes de voz automáticamente',
    emptySent: 'Aún no has enviado tarjetas. ¡Crea la primera!',
    emptyReceived: 'Aún no has recibido tarjetas.',
    blockedNotice: 'Tu privacidad está desactivada.',
    sendGiftMoneyBtn: 'Enviar Regalo en Dinero',
    attachUpiTitle: 'Adjuntar UPI ID y Escáner',
    upiIdLabel: 'Tu UPI ID',
    upiAmountLabel: 'Monto ₹ (Opcional)',
    uploadQrBtn: 'Subir QR Propio',
    tapToOpenScanner: 'Toca la tarjeta para abrir el escáner UPI',
    copyUpiBtn: 'Copiar UPI ID',
    payViaUpiBtn: 'Abrir App UPI',
  },
};

export const GREETING_CATEGORIES: { id: GreetingCategory; label: Record<GreetingLang, string>; emoji: string }[] = [
  { id: 'all', label: { en: 'All', hi: 'सभी', hinglish: 'All', es: 'Todas' }, emoji: '✨' },
  { id: 'christmas', label: { en: 'Christmas', hi: 'क्रिसमस', hinglish: 'Christmas', es: 'Navidad' }, emoji: '🎄' },
  { id: 'festival', label: { en: 'Festivals', hi: 'त्योहार', hinglish: 'Festivals', es: 'Festivales' }, emoji: '🪔' },
  { id: 'birthday', label: { en: 'Birthday', hi: 'जन्मदिन', hinglish: 'Birthday', es: 'Cumpleaños' }, emoji: '🎂' },
  { id: 'anniversary', label: { en: 'Anniversary', hi: 'सालगिरह', hinglish: 'Anniversary', es: 'Aniversario' }, emoji: '💍' },
  { id: 'love', label: { en: 'Love', hi: 'प्यार', hinglish: 'Love', es: 'Amor' }, emoji: '💖' },
  { id: 'video', label: { en: 'Video', hi: 'वीडियो', hinglish: 'Video', es: 'Video' }, emoji: '🎬' },
];

export const CARD_TEMPLATES: CardTemplateDef[] = [
  // FREE Christmas & Festivals
  {
    id: 'xmas_snow_magic',
    category: 'christmas',
    title: {
      en: 'Snowy Village Christmas',
      hi: 'बर्फीला क्रिसमस शुभकामना',
      hinglish: 'Snowy Christmas Wish',
      es: 'Navidad en la Aldea Nevada',
    },
    defaultMessage: {
      en: 'Merry Christmas! May your home glow with joy, laughter, and magic snow!',
      hi: 'क्रिसमस की हार्दिक शुभकामनाएँ! आपका घर खुशियों और प्यार से रोशन रहे!',
      hinglish: 'Merry Christmas! Aapka ghar khushiyon, masti aur magic se bhara rahe!',
      es: '¡Feliz Navidad! ¡Que tu hogar brille con alegría y magia!',
    },
    emoji: '🎄',
    gradient: 'from-[#7f1d1d] via-[#14532d] to-[#0c1830]',
    accent: '#fde047',
    effect: 'snow',
    premium: false,
    costCoins: 0,
    costGems: 0,
  },
  {
    id: 'fest_diwali_glow',
    category: 'festival',
    title: {
      en: 'Diwali Light & Joy',
      hi: 'शुभ दीपावली दीप',
      hinglish: 'Happy Diwali Glow',
      es: 'Luz de Diwali',
    },
    defaultMessage: {
      en: 'Happy Diwali! May every lamp bring brightness, peace, and prosperity!',
      hi: 'आपको और आपके परिवार को शुभ दीपावली! हर दिया आपके जीवन में रोशनी लाए!',
      hinglish: 'Happy Diwali! Har diya aapke ghar me khushiyan aur success laaye!',
      es: '¡Feliz Diwali! ¡Que cada luz traiga paz y alegría!',
    },
    emoji: '🪔',
    gradient: 'from-[#7c2d12] via-[#b45309] to-[#3b0764]',
    accent: '#fde047',
    effect: 'diyas',
    premium: false,
    costCoins: 0,
    costGems: 0,
  },
  {
    id: 'fest_eid_mubarak',
    category: 'festival',
    title: {
      en: 'Eid Crescent Moon',
      hi: 'ईद मुबारक चाँद',
      hinglish: 'Eid Mubarak',
      es: 'Eid Mubarak',
    },
    defaultMessage: {
      en: 'Eid Mubarak! Wishing you warmth, peace, and endless blessings!',
      hi: 'ईद मुबारक! आपको सुख, शांति और ढेर सारी खुशियाँ मिलें!',
      hinglish: 'Eid Mubarak! Dher saari khushiyan aur barkat mubarak ho!',
      es: '¡Eid Mubarak! ¡Paz y bendiciones para ti y tu familia!',
    },
    emoji: '🌙',
    gradient: 'from-[#064e3b] via-[#0f766e] to-[#0c1830]',
    accent: '#fcd34d',
    effect: 'sparkles',
    premium: false,
    costCoins: 0,
    costGems: 0,
  },
  {
    id: 'bday_party_confetti',
    category: 'birthday',
    title: {
      en: 'Birthday Bash Confetti',
      hi: 'जन्मदिन की बधाई',
      hinglish: 'Happy Birthday Party',
      es: '¡Feliz Cumpleaños!',
    },
    defaultMessage: {
      en: 'Happy Birthday! Wishing you a super fun year full of cake and surprises!',
      hi: 'जन्मदिन की बहुत-बहुत शुभकामनाएँ! आपका आने वाला साल खुशियों से भरा हो!',
      hinglish: 'Happy Birthday! Full party, cake aur surprises se bhara saal mubarak!',
      es: '¡Feliz Cumpleaños! ¡Que tengas un año lleno de sorpresas!',
    },
    emoji: '🎂',
    gradient: 'from-[#4c1d95] via-[#be185d] to-[#1e3a8a]',
    accent: '#fde047',
    effect: 'confetti',
    premium: false,
    costCoins: 0,
    costGems: 0,
  },
  {
    id: 'anniv_golden_hearts',
    category: 'anniversary',
    title: {
      en: 'Golden Anniversary',
      hi: 'सालगिरह मुबारक',
      hinglish: 'Happy Anniversary',
      es: 'Feliz Aniversario',
    },
    defaultMessage: {
      en: 'Happy Anniversary! Cheers to endless love, smiles, and sweet memories!',
      hi: 'शादी की सालगिरह मुबारक! आपका साथ यूँ ही प्यार और खुशियों से चमकता रहे!',
      hinglish: 'Happy Anniversary! Hamesha aise hi saath aur khush raho!',
      es: '¡Feliz Aniversario! ¡Por muchos años más de amor y sonrisas!',
    },
    emoji: '💍',
    gradient: 'from-[#881337] via-[#9f1239] to-[#451a03]',
    accent: '#fbcfe8',
    effect: 'hearts',
    premium: false,
    costCoins: 0,
    costGems: 0,
  },
  {
    id: 'love_sweet_starlight',
    category: 'love',
    title: {
      en: 'Warm Hugs & Love',
      hi: 'प्यार भरा संदेश',
      hinglish: 'Sweet Love Note',
      es: 'Con Mucho Cariño',
    },
    defaultMessage: {
      en: 'Sending you warm hugs, big smiles, and lots of love today!',
      hi: 'आपके लिए ढेर सारा प्यार और प्यारी सी मुस्कान!',
      hinglish: 'Aapke liye dher saara pyar, hugs aur smiles!',
      es: '¡Te envío un abrazo enorme y todo mi cariño!',
    },
    emoji: '💖',
    gradient: 'from-[#831843] via-[#db2777] to-[#312e81]',
    accent: '#fde047',
    effect: 'hearts',
    premium: false,
    costCoins: 0,
    costGems: 0,
  },
  // PREMIUM & Animated Video Styles
  {
    id: 'prem_royal_santa_gold',
    category: 'christmas',
    title: {
      en: 'Royal Gold Santa Gala',
      hi: 'रॉयल गोल्ड क्रिसमस',
      hinglish: 'Royal Gold Santa',
      es: 'Gala Dorada de Santa',
    },
    defaultMessage: {
      en: 'Wishing you a dazzling, golden Christmas filled with wonder and magic!',
      hi: 'स्वर्णिम क्रिसमस की शुभकामनाएँ! आपके जीवन में सदा खुशियों की चमक रहे!',
      hinglish: 'Golden Royal Christmas! Aapke liye pure magic aur blessings!',
      es: '¡Una Navidad dorada llena de magia y alegría!',
    },
    emoji: '👑',
    gradient: 'from-[#451a03] via-[#b45309] to-[#1e1b4b]',
    accent: '#fde047',
    effect: 'sparkles',
    premium: true,
    costCoins: 150,
    costGems: 10,
  },
  {
    id: 'prem_video_aurora_xmas',
    category: 'video',
    title: {
      en: 'Aurora Animated Video Card',
      hi: 'ऑरोरा वीडियो शुभकामना',
      hinglish: 'Aurora Video Greeting',
      es: 'Video Saludo Aurora',
    },
    defaultMessage: {
      en: 'Tap play to feel the snowy Aurora magic and warm holiday cheer!',
      hi: 'बर्फीली ऑरोरा रोशनी के साथ खास वीडियो शुभकामनाएँ!',
      hinglish: 'Snowy Aurora magic ke saath special animated video wish!',
      es: '¡Disfruta de este saludo animado con magia de aurora boreal!',
    },
    emoji: '🎬',
    gradient: 'from-[#064e3b] via-[#0ea5e9] to-[#312e81]',
    accent: '#7dd3fc',
    effect: 'snow',
    premium: false,
    costCoins: 0,
    costGems: 0,
    isVideoStyle: true,
  },
  {
    id: 'prem_video_holi_burst',
    category: 'video',
    title: {
      en: 'Color Burst Video Card',
      hi: 'रंगीन उत्सव वीडियो कार्ड',
      hinglish: 'Color Burst Video Card',
      es: 'Video Explosión de Color',
    },
    defaultMessage: {
      en: 'Celebrating colors, music, and joy with this animated video greeting!',
      hi: 'रंगों और संगीत से भरा खास वीडियो कार्ड आपके लिए!',
      hinglish: 'Colors, music aur celebration se bhara animated video card!',
      es: '¡Celebrando con color y música en esta tarjeta animada!',
    },
    emoji: '🎆',
    gradient: 'from-[#be123c] via-[#7c3aed] to-[#0284c7]',
    accent: '#fde047',
    effect: 'confetti',
    premium: true,
    costCoins: 180,
    costGems: 12,
    isVideoStyle: true,
  },
  {
    id: 'prem_anniv_diamond',
    category: 'anniversary',
    title: {
      en: 'Diamond Starlight Edition',
      hi: 'डायमंड सालगिरह कार्ड',
      hinglish: 'Diamond Starlight',
      es: 'Edición Diamante',
    },
    defaultMessage: {
      en: 'Forever shining together under the stars. Happy Anniversary!',
      hi: 'सितारों के नीचे आपका साथ यूँ ही सदा चमकता रहे!',
      hinglish: 'Stars ke neeche hamesha shining saath. Happy Anniversary!',
      es: '¡Brillando juntos para siempre! ¡Feliz Aniversario!',
    },
    emoji: '💎',
    gradient: 'from-[#0f172a] via-[#1d4ed8] to-[#581c87]',
    accent: '#67e8f9',
    effect: 'sparkles',
    premium: true,
    costCoins: 200,
    costGems: 15,
  },
];

export const DIGITAL_GIFTS: DigitalGiftDef[] = [
  { id: 'gift_box', name: { en: 'Surprise Box (+30c)', hi: 'सरप्राइज़ बॉक्स (+30)', hinglish: 'Surprise Box (+30c)', es: 'Caja Sorpresa (+30)' }, emoji: '🎁', coinCost: 30, coinGiftValue: 30 },
  { id: 'gift_bell', name: { en: 'Golden Bell (+50c)', hi: 'सुनहरी घंटी (+50)', hinglish: 'Golden Bell (+50c)', es: 'Campana de Oro (+50)' }, emoji: '🔔', coinCost: 50, coinGiftValue: 50 },
  { id: 'gift_teddy', name: { en: 'Winter Teddy (+80c)', hi: 'टेडी बियर (+80)', hinglish: 'Winter Teddy (+80c)', es: 'Osito Polar (+80)' }, emoji: '🧸', coinCost: 80, coinGiftValue: 80 },
  { id: 'gift_cake', name: { en: 'Festival Cake (+100c)', hi: 'उत्सव केक (+100)', hinglish: 'Party Cake (+100c)', es: 'Pastel Festivo (+100)' }, emoji: '🎂', coinCost: 100, coinGiftValue: 100 },
];

export const CARD_STICKERS = ['🎅', '🎄', '🎁', '⭐', '❄️', '🦌', '⛄', '🪔', '🎂', '💖', '🎉', '👑', '🔔', '🌹', '🍬', '✨'];

const STARTER_RECEIVED_CARDS: SentReceivedCard[] = [
  {
    id: 'starter_santa_welcome',
    direction: 'received',
    templateId: 'xmas_snow_magic',
    category: 'christmas',
    title: 'Welcome to the Village!',
    message: 'Merry Christmas Hero! Thank you for rescuing the children and spreading joy. Enjoy this starter gift!',
    fromName: 'Santa Claus (North Pole)',
    toName: 'You',
    emoji: '🎅',
    gradient: 'from-[#7f1d1d] via-[#14532d] to-[#0c1830]',
    effect: 'snow',
    stickerEmoji: '🎁',
    photoDataUrl: null,
    voiceDataUrl: null,
    musicTrackId: 'jingle_bells',
    giftId: 'gift_box',
    giftEmoji: '🎁',
    giftName: 'Welcome Gift (+50c)',
    giftCoinsValue: 50,
    giftClaimed: false,
    isVideoStyle: false,
    language: 'en',
    createdAt: 'Today',
    upiId: '7018288434@fam',
    upiAmountInr: null,
    upiQrDataUrl: null,
  },
];

export const DEFAULT_GREETINGS_STATE: GreetingsCenterState = {
  language: 'en',
  unlockedPremiumIds: [],
  sentCards: [],
  receivedCards: STARTER_RECEIVED_CARDS,
  privacy: {
    whoCanSendCards: 'everyone',
    whoCanSendGifts: 'friends',
    autoMuteVoice: false,
  },
};

export function loadGreetingsState(): GreetingsCenterState {
  try {
    const raw = window.localStorage.getItem(GREETINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_GREETINGS_STATE;
    const parsed = JSON.parse(raw) as Partial<GreetingsCenterState>;
    return {
      language:
        parsed.language === 'hi' || parsed.language === 'hinglish' || parsed.language === 'es'
          ? parsed.language
          : 'en',
      unlockedPremiumIds: Array.isArray(parsed.unlockedPremiumIds) ? parsed.unlockedPremiumIds : [],
      sentCards: Array.isArray(parsed.sentCards) ? parsed.sentCards : [],
      receivedCards:
        Array.isArray(parsed.receivedCards) && parsed.receivedCards.length > 0
          ? parsed.receivedCards.map((c) =>
              c.id === 'starter_santa_welcome' && !c.upiId
                ? { ...c, upiId: '7018288434@fam' }
                : c
            )
          : STARTER_RECEIVED_CARDS,
      privacy: {
        whoCanSendCards: parsed.privacy?.whoCanSendCards ?? 'everyone',
        whoCanSendGifts: parsed.privacy?.whoCanSendGifts ?? 'friends',
        autoMuteVoice: Boolean(parsed.privacy?.autoMuteVoice),
      },
    };
  } catch {
    return DEFAULT_GREETINGS_STATE;
  }
}

export function saveGreetingsState(state: GreetingsCenterState): void {
  try {
    window.localStorage.setItem(GREETINGS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota warnings in private browsing modes
  }
}

export function unlockPremiumCardTemplate(
  state: GreetingsCenterState,
  templateId: string,
  playerCoins: number,
  playerGems: number
): { ok: boolean; state: GreetingsCenterState; remainingCoins: number; remainingGems: number; message: string } {
  const tpl = CARD_TEMPLATES.find((t) => t.id === templateId);
  if (!tpl) return { ok: false, state, remainingCoins: playerCoins, remainingGems: playerGems, message: 'Template not found.' };
  if (!tpl.premium || state.unlockedPremiumIds.includes(templateId)) {
    return { ok: true, state, remainingCoins: playerCoins, remainingGems: playerGems, message: 'Template ready!' };
  }
  if (playerCoins < tpl.costCoins || playerGems < tpl.costGems) {
    return {
      ok: false,
      state,
      remainingCoins: playerCoins,
      remainingGems: playerGems,
      message: `Need ${tpl.costCoins} Coins & ${tpl.costGems} Gems to unlock.`,
    };
  }
  return {
    ok: true,
    remainingCoins: playerCoins - tpl.costCoins,
    remainingGems: playerGems - tpl.costGems,
    state: {
      ...state,
      unlockedPremiumIds: [...state.unlockedPremiumIds, templateId],
    },
    message: `Unlocked "${tpl.title[state.language]}"!`,
  };
}

export function claimReceivedCardGift(
  state: GreetingsCenterState,
  cardId: string
): { ok: boolean; state: GreetingsCenterState; coinsAwarded: number } {
  const target = state.receivedCards.find((c) => c.id === cardId);
  if (!target || target.giftClaimed || target.giftCoinsValue <= 0) {
    return { ok: false, state, coinsAwarded: 0 };
  }
  return {
    ok: true,
    coinsAwarded: target.giftCoinsValue,
    state: {
      ...state,
      receivedCards: state.receivedCards.map((c) =>
        c.id === cardId ? { ...c, giftClaimed: true } : c
      ),
    },
  };
}

export function updateGreetingPrivacy(
  state: GreetingsCenterState,
  patch: Partial<GreetingPrivacySettings>
): GreetingsCenterState {
  return {
    ...state,
    privacy: {
      ...state.privacy,
      ...patch,
    },
  };
}

export function recordSentCard(
  state: GreetingsCenterState,
  card: Omit<SentReceivedCard, 'id' | 'direction' | 'createdAt' | 'giftClaimed'>
): GreetingsCenterState {
  const entry: SentReceivedCard = {
    ...card,
    id: `card_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    direction: 'sent',
    giftClaimed: false,
    createdAt: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
  };
  return {
    ...state,
    sentCards: [entry, ...state.sentCards].slice(0, 50),
  };
}

export function buildWhatsAppCardShareUrl(card: {
  title: string;
  toName: string;
  message: string;
  giftName?: string | null;
  emoji: string;
  upiId?: string | null;
  upiAmountInr?: number | null;
}): string {
  const lines = [
    `${card.emoji} *${card.title}*`,
    `To: ${card.toName || 'Friend'}`,
    '',
    card.message,
    card.giftName ? `\n🎁 Digital Gift: ${card.giftName}` : '',
    card.upiId
      ? `\n💸 *Send Gift Money (UPI)*: ${card.upiId}${
          card.upiAmountInr && card.upiAmountInr >= 1 ? ` (₹${card.upiAmountInr})` : ''
        }`
      : '',
    '\nSent via Santa’s Christmas Adventure Cards & Greetings Center ✨',
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}
