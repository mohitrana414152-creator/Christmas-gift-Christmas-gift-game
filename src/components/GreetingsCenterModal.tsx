import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Globe,
  Inbox,
  Lock,
  Mail,
  MapPin,
  Mic,
  MicOff,
  Music,
  Palette,
  Phone,
  Play,
  QrCode,
  Send,
  Share2,
  Shield,
  Sparkles,
  Square,
  Store,
  Trash2,
  Upload,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import { CHRISTMAS_SONGS } from '../game/audio';
import {
  CARD_STICKERS,
  CARD_TEMPLATES,
  CardTemplateDef,
  claimReceivedCardGift,
  DIGITAL_GIFTS,
  GREETING_CATEGORIES,
  GREETING_LANG_OPTIONS,
  GREETING_UI_COPY,
  GreetingCategory,
  GreetingLang,
  GreetingPrivacyLevel,
  GreetingsCenterState,
  loadGreetingsState,
  recordSentCard,
  saveGreetingsState,
  SentReceivedCard,
  unlockPremiumCardTemplate,
  updateGreetingPrivacy,
} from '../game/greetingsData';
import {
  buildMultiPlatformShareLinks,
  CardPurpose,
  generateAiPosterText,
  loadUserOwnUpi,
  renderPosterToPngDataUrl,
  saveUserOwnUpi,
  ShareableCardPayload,
} from '../game/posterShare';
import { buildUpiPaymentLink } from '../game/rules';
import { DEMO_FRIENDS } from '../game/socialData';
import { PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

type CenterTab = 'create' | 'received' | 'sent' | 'privacy';

interface GreetingsCenterModalProps {
  progress: PlayerProgress;
  onUpdateProgress: (next: PlayerProgress) => void;
  onOpenFullStudio: () => void;
  onPlayGame?: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
  initialSharedCard?: SentReceivedCard | null;
  onClearSharedCard?: () => void;
}

const EFFECT_PARTICLES: Record<SentReceivedCard['effect'], string[]> = {
  snow: ['❄️', '✨', '❄️', '·'],
  sparkles: ['✨', '⭐', '🌟', '✨'],
  confetti: ['🎉', '🎊', '✨', '🎈'],
  hearts: ['💖', '💕', '✨', '💗'],
  diyas: ['🪔', '✨', '🌟', '💛'],
};

function useUpiQrImage(upiId: string | null | undefined, payeeName: string, amountInr?: number | null, customQr?: string | null) {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  useEffect(() => {
    if (customQr) {
      setQrUrl(customQr);
      return;
    }
    const clean = upiId?.trim();
    if (!clean) {
      setQrUrl(null);
      return;
    }
    let cancelled = false;
    const payLink = buildUpiPaymentLink(clean, payeeName || 'Santa Friend', amountInr ?? undefined, 'Christmas Card Gift');
    QRCode.toDataURL(payLink, { width: 220, margin: 1, color: { dark: '#0c1830', light: '#fff9ec' } })
      .then((url) => {
        if (!cancelled) setQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [upiId, payeeName, amountInr, customQr]);
  return qrUrl;
}

export function GreetingsCenterModal({
  progress,
  onUpdateProgress,
  onOpenFullStudio,
  onPlayGame,
  onNotify,
  onClose,
  initialSharedCard = null,
  onClearSharedCard,
}: GreetingsCenterModalProps) {
  const [state, setState] = useState<GreetingsCenterState>(() => loadGreetingsState());
  const [tab, setTab] = useState<CenterTab>('create');
  const [purpose, setPurpose] = useState<CardPurpose>('poster');
  const [category, setCategory] = useState<GreetingCategory>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(CARD_TEMPLATES[0].id);
  const [customTitle, setCustomTitle] = useState<string>(CARD_TEMPLATES[0].title[loadGreetingsState().language]);
  const [toName, setToName] = useState<string>(DEMO_FRIENDS[0]?.name ?? 'Friend');
  const [message, setMessage] = useState<string>(CARD_TEMPLATES[0].defaultMessage[loadGreetingsState().language]);
  const [stickerEmoji, setStickerEmoji] = useState<string>('🎄');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [selectedMusicId, setSelectedMusicId] = useState<string>(CHRISTMAS_SONGS[0]?.id ?? 'jingle_bells');
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);

  // Business / Work / Invitation optional fields
  const [businessName, setBusinessName] = useState<string>('');
  const [businessOffer, setBusinessOffer] = useState<string>('');
  const [businessPhone, setBusinessPhone] = useState<string>('');
  const [eventDate, setEventDate] = useState<string>('');
  const [eventTime, setEventTime] = useState<string>('');
  const [eventVenue, setEventVenue] = useState<string>('');
  const [aiIndex, setAiIndex] = useState<number>(0);

  // User's OWN optional UPI ID & QR (never forces owner's UPI!)
  const [attachUpi, setAttachUpi] = useState<boolean>(false);
  const [upiId, setUpiId] = useState<string>(() => loadUserOwnUpi() || progress.profile.upiId?.trim() || '');
  const [upiAmount, setUpiAmount] = useState<string>('');
  const [customQrDataUrl, setCustomQrDataUrl] = useState<string | null>(progress.profile.upiQrDataUrl || null);

  // Exporting & Share sheet state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showShareSheet, setShowShareSheet] = useState<boolean>(false);

  // Interactive Card Viewer modal (tap any card or open ?card=... link -> full poster & optional UPI QR!)
  const [openedCard, setOpenedCard] = useState<SentReceivedCard | null>(initialSharedCard);
  const [showScannerInViewer, setShowScannerInViewer] = useState<boolean>(Boolean(initialSharedCard?.upiId));

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [voiceDataUrl, setVoiceDataUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);

  const lang = state.language;
  const copy = GREETING_UI_COPY[lang];

  const parsedUpiAmount = Number(upiAmount) >= 1 ? Math.round(Number(upiAmount)) : null;
  const previewQrUrl = useUpiQrImage(attachUpi ? upiId : null, progress.profile.nickname || 'Santa Hero', parsedUpiAmount, customQrDataUrl);
  const viewerQrUrl = useUpiQrImage(
    openedCard?.upiId ?? null,
    openedCard?.fromName || 'Santa Friend',
    openedCard?.upiAmountInr ?? null,
    openedCard?.upiQrDataUrl ?? null
  );

  const syncState = (next: GreetingsCenterState) => {
    setState(next);
    saveGreetingsState(next);
  };

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const filteredTemplates = CARD_TEMPLATES.filter((t) => category === 'all' || t.category === category);
  const activeTemplate: CardTemplateDef =
    CARD_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? CARD_TEMPLATES[0];
  const isUnlocked = !activeTemplate.premium || state.unlockedPremiumIds.includes(activeTemplate.id);
  const unreadGiftCount = state.receivedCards.filter((c) => !c.giftClaimed && c.giftCoinsValue > 0).length;

  const handleLanguageChange = (nextLang: GreetingLang) => {
    const next = { ...state, language: nextLang };
    syncState(next);
    setCustomTitle(activeTemplate.title[nextLang]);
    setMessage(activeTemplate.defaultMessage[nextLang]);
  };

  const handleSelectTemplate = (tpl: CardTemplateDef) => {
    setSelectedTemplateId(tpl.id);
    setCustomTitle(tpl.title[lang]);
    setMessage(tpl.defaultMessage[lang]);
    setStickerEmoji(tpl.emoji);
  };

  const handleAiWrite = () => {
    const result = generateAiPosterText({
      purpose,
      lang,
      toName,
      businessName,
      businessOffer,
      eventDate,
      eventTime,
      eventVenue,
      variationIndex: aiIndex,
    });
    setCustomTitle(result.title);
    setMessage(result.message);
    setAiIndex((n) => n + 1);
    onNotify('✨ AI wrote fresh text! You can edit it anytime.');
  };

  const handleUpiChange = (val: string) => {
    setUpiId(val);
    saveUserOwnUpi(val);
    if (val.trim()) setAttachUpi(true);
  };

  const handleUnlockTemplate = (tpl: CardTemplateDef) => {
    const res = unlockPremiumCardTemplate(state, tpl.id, progress.totalCoins, progress.gems ?? 0);
    if (!res.ok) {
      onNotify(res.message);
      return;
    }
    syncState(res.state);
    onUpdateProgress({
      ...progress,
      totalCoins: res.remainingCoins,
      gems: res.remainingGems,
    });
    onNotify(res.message);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        onNotify('Photo added to your card!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomQrDataUrl(reader.result);
        setAttachUpi(true);
        onNotify('Custom UPI QR scanner attached to your card!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleVoiceRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('Voice recording is not supported on this device/browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setVoiceDataUrl(reader.result);
            onNotify('Voice message attached!');
          }
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      onNotify('Microphone permission needed to record a voice greeting.');
    }
  };

  const activeGift = DIGITAL_GIFTS.find((g) => g.id === selectedGiftId) ?? null;

  const openInteractiveViewer = (card: SentReceivedCard, openScannerImmediately = false) => {
    setOpenedCard(card);
    setShowScannerInViewer(openScannerImmediately);
  };

  const buildCurrentPayload = (): ShareableCardPayload => ({
    purpose,
    category: activeTemplate.category,
    title: customTitle.trim() || activeTemplate.title[lang],
    message: message.trim() || activeTemplate.defaultMessage[lang],
    fromName: progress.profile.nickname || 'Friend',
    toName: toName.trim() || 'All Friends',
    emoji: activeTemplate.emoji,
    stickerEmoji,
    gradient: activeTemplate.gradient,
    effect: activeTemplate.effect,
    language: lang,
    upiId: attachUpi && upiId.trim() ? upiId.trim() : null,
    upiAmountInr: attachUpi && upiId.trim() ? parsedUpiAmount : null,
    businessName: purpose === 'business' || purpose === 'invitation' ? businessName.trim() || null : null,
    businessPhone: purpose === 'business' ? businessPhone.trim() || null : null,
    businessOffer: purpose === 'business' ? businessOffer.trim() || null : null,
    eventDate: purpose === 'invitation' ? eventDate.trim() || null : null,
    eventTime: purpose === 'invitation' ? eventTime.trim() || null : null,
    eventVenue: purpose === 'invitation' ? eventVenue.trim() || null : null,
  });

  const payloadFromCard = (c: SentReceivedCard): ShareableCardPayload => ({
    purpose: c.purpose ?? 'wishes',
    category: c.category,
    title: c.title,
    message: c.message,
    fromName: c.fromName,
    toName: c.toName,
    emoji: c.emoji,
    stickerEmoji: c.stickerEmoji,
    gradient: c.gradient,
    effect: c.effect,
    language: c.language,
    upiId: c.upiId ?? null,
    upiAmountInr: c.upiAmountInr ?? null,
    businessName: c.businessName ?? null,
    businessPhone: c.businessPhone ?? null,
    businessOffer: c.businessOffer ?? null,
    eventDate: c.eventDate ?? null,
    eventTime: c.eventTime ?? null,
    eventVenue: c.eventVenue ?? null,
  });

  const handleSendInGame = () => {
    if (!isUnlocked) {
      handleUnlockTemplate(activeTemplate);
      return;
    }
    if (activeGift && progress.totalCoins < activeGift.coinCost) {
      onNotify(`Need ${activeGift.coinCost} Coins to attach ${activeGift.name[lang]}.`);
      return;
    }

    const cleanUpi = attachUpi && upiId.trim() ? upiId.trim() : null;
    if (cleanUpi) saveUserOwnUpi(cleanUpi);
    const updated = recordSentCard(state, {
      templateId: activeTemplate.id,
      category: activeTemplate.category,
      title: customTitle.trim() || activeTemplate.title[lang],
      message: message.trim() || activeTemplate.defaultMessage[lang],
      fromName: progress.profile.nickname || 'Santa Hero',
      toName: toName.trim() || 'Friend',
      emoji: activeTemplate.emoji,
      gradient: activeTemplate.gradient,
      effect: activeTemplate.effect,
      stickerEmoji,
      photoDataUrl,
      voiceDataUrl,
      musicTrackId: selectedMusicId,
      giftId: activeGift?.id ?? null,
      giftEmoji: activeGift?.emoji ?? null,
      giftName: activeGift ? activeGift.name[lang] : null,
      giftCoinsValue: activeGift?.coinGiftValue ?? 0,
      isVideoStyle: Boolean(activeTemplate.isVideoStyle) || purpose === 'poster',
      language: lang,
      upiId: cleanUpi,
      upiAmountInr: cleanUpi ? parsedUpiAmount : null,
      upiQrDataUrl: cleanUpi ? customQrDataUrl : null,
      purpose,
      businessName: businessName.trim() || null,
      businessPhone: businessPhone.trim() || null,
      businessOffer: businessOffer.trim() || null,
      eventDate: eventDate.trim() || null,
      eventTime: eventTime.trim() || null,
      eventVenue: eventVenue.trim() || null,
    });
    syncState(updated);

    if (activeGift) {
      onUpdateProgress({
        ...progress,
        totalCoins: progress.totalCoins - activeGift.coinCost,
      });
    }

    onNotify(`Card saved & ready to share${cleanUpi ? ' with your UPI QR!' : '!'}`);
    setTab('sent');
  };

  const handleShareWhatsApp = (payload: ShareableCardPayload) => {
    const { whatsappUrl } = buildMultiPlatformShareLinks(payload);
    const a = document.createElement('a');
    a.href = whatsappUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
    onNotify('Opening WhatsApp with your live card link!');
  };

  const handleDownloadPoster = async (customOpts?: SentReceivedCard) => {
    setIsExporting(true);
    try {
      const p = customOpts ? payloadFromCard(customOpts) : buildCurrentPayload();
      const pngUrl = await renderPosterToPngDataUrl({
        purpose: p.purpose,
        title: p.title,
        message: p.message,
        fromName: p.fromName,
        toName: p.toName,
        emoji: p.emoji,
        stickerEmoji: p.stickerEmoji,
        gradient: p.gradient,
        photoDataUrl: customOpts ? customOpts.photoDataUrl : photoDataUrl,
        upiId: p.upiId,
        upiAmountInr: p.upiAmountInr,
        customQrDataUrl: customOpts ? customOpts.upiQrDataUrl : customQrDataUrl,
        businessName: p.businessName,
        businessPhone: p.businessPhone,
        businessOffer: p.businessOffer,
        eventDate: p.eventDate,
        eventTime: p.eventTime,
        eventVenue: p.eventVenue,
      });
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${p.purpose}-${Date.now()}.png`;
      a.click();
      onNotify('HD Poster PNG downloaded! Share on WhatsApp, Instagram or anywhere.');
    } catch {
      onNotify('Could not export poster image on this browser.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeSharePoster = async () => {
    const payload = buildCurrentPayload();
    const { liveUrl, fullText } = buildMultiPlatformShareLinks(payload);
    if (typeof navigator.share === 'function') {
      try {
        setIsExporting(true);
        const pngUrl = await renderPosterToPngDataUrl({
          ...payload,
          photoDataUrl,
          customQrDataUrl,
        });
        const res = await fetch(pngUrl);
        const blob = await res.blob();
        const file = new File([blob], `${payload.purpose}-poster.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: payload.title,
            text: fullText,
            files: [file],
          });
          onNotify('Poster shared successfully!');
          return;
        }
        await navigator.share({ title: payload.title, text: fullText, url: liveUrl });
        onNotify('Live card link shared!');
        return;
      } catch {
        // User cancelled or file share unsupported — fall through cleanly
      } finally {
        setIsExporting(false);
      }
    }
    setShowShareSheet(true);
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} copied!`);
    } catch {
      onNotify(`${label}: ${text}`);
    }
  };

  const handleClaimGift = (cardId: string) => {
    const res = claimReceivedCardGift(state, cardId);
    if (!res.ok) return;
    syncState(res.state);
    onUpdateProgress({
      ...progress,
      totalCoins: progress.totalCoins + res.coinsAwarded,
      totalCoinsEarned: progress.totalCoinsEarned + res.coinsAwarded,
    });
    onNotify(`Claimed +${res.coinsAwarded} Coins from greeting gift!`);
  };

  const handlePrivacyChange = (patch: Partial<GreetingsCenterState['privacy']>) => {
    syncState(updateGreetingPrivacy(state, patch));
    onNotify('Privacy settings saved!');
  };

  const renderCardEffects = (effect: SentReceivedCard['effect']) => {
    const symbols = EFFECT_PARTICLES[effect];
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-60">
        {symbols.map((sym, i) => (
          <span
            key={i}
            className="absolute text-lg animate-pulse"
            style={{
              top: `${12 + (i * 22) % 70}%`,
              left: i % 2 === 0 ? `${8 + i * 7}%` : undefined,
              right: i % 2 === 1 ? `${8 + i * 6}%` : undefined,
              animationDelay: `${i * 0.35}s`,
            }}
          >
            {sym}
          </span>
        ))}
      </div>
    );
  };

  const privacyOptions: { id: GreetingPrivacyLevel; label: string }[] = [
    { id: 'everyone', label: copy.privacyEveryone },
    { id: 'friends', label: copy.privacyFriends },
    { id: 'nobody', label: copy.privacyNobody },
  ];

  const viewerPayLink =
    openedCard?.upiId
      ? buildUpiPaymentLink(
          openedCard.upiId,
          openedCard.fromName || 'Friend',
          openedCard.upiAmountInr ?? undefined,
          `Gift for ${openedCard.fromName}`
        )
      : '';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#040a16]/85 p-2 sm:p-4 backdrop-blur-sm select-none">
      <div
        className="relative flex flex-col w-full max-w-2xl max-h-[94vh] rounded-3xl border-2 border-amber-400/40 bg-[#0b1730] shadow-2xl overflow-hidden text-white"
        role="dialog"
        aria-modal="true"
        aria-label={copy.headerTitle}
      >
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#071022] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💌</span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-black leading-tight text-white">
                {copy.headerTitle}
              </h2>
              <div className="flex items-center gap-2 text-[11px] font-bold text-amber-300">
                <span className="inline-flex items-center gap-1">
                  <CoinIcon className="h-3.5 w-3.5" />
                  {progress.totalCoins.toLocaleString()}
                </span>
                <span className="text-cyan-300">💎 {progress.gems ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onPlayGame && (
              <button
                type="button"
                data-open-game-btn="true"
                onClick={onPlayGame}
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-emerald-200/90 bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 px-4 py-2 text-sm font-black text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.55)] hover:brightness-110 active:scale-95 transition shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>🎮 Play Game</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 border border-white/15 px-2 py-1">
              <Globe className="h-3.5 w-3.5 text-cyan-300" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as GreetingLang)}
                className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
              >
                {GREETING_LANG_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#0b1730] text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Cards Center"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* EXTRA-LARGE, UNMISTAKABLE CHRISTMAS GAMEPLAY BANNER */}
        {onPlayGame && (
          <div className="border-b-2 border-amber-300/60 bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#1e3a8a] px-3 py-3">
            <button
              type="button"
              data-big-game-banner="true"
              onClick={onPlayGame}
              className="w-full flex items-center justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-black/25 px-4 py-3.5 text-left shadow-[0_6px_24px_rgba(0,0,0,0.45)] hover:bg-black/15 active:scale-[0.99] transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 text-3xl shadow-lg">
                  🎮
                </span>
                <div className="min-w-0">
                  <div className="text-sm sm:text-lg font-black text-amber-200 leading-tight">
                    {lang === 'hi'
                      ? 'यहाँ क्रिसमस गेम भी खेलें!'
                      : lang === 'hinglish'
                      ? 'Yahan Christmas Game Bhi Khelein!'
                      : lang === 'es'
                      ? '¡Juega el Juego de Navidad!'
                      : 'Play Santa’s Christmas Game!'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-emerald-100 leading-snug mt-0.5 truncate">
                    {lang === 'hi'
                      ? '6 वर्ल्ड, बॉस बैटल, स्पिन और इनाम — मुफ़्त!'
                      : lang === 'hinglish'
                      ? '6 Worlds, Boss, Lucky Spin & Rewards!'
                      : lang === 'es'
                      ? '6 Mundos, Jefes, Ruleta y Premios!'
                      : '6 Worlds, Bosses, Spin & Free Rewards!'}
                  </div>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 px-4 sm:px-5 py-3 text-sm sm:text-base font-black text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.7)]">
                <Play className="h-4 w-4 fill-current" />
                <span>PLAY</span>
              </span>
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-[#091327]">
          {[
            { id: 'create' as CenterTab, label: copy.tabCreate, icon: Sparkles },
            { id: 'received' as CenterTab, label: copy.tabReceived, icon: Inbox, badge: unreadGiftCount },
            { id: 'sent' as CenterTab, label: copy.tabSent, icon: Send, count: state.sentCards.length },
            { id: 'privacy' as CenterTab, label: copy.tabPrivacy, icon: Shield },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex items-center justify-center gap-1.5 py-2.5 text-xs font-black transition border-b-2 ${
                  active
                    ? 'border-amber-400 text-amber-300 bg-amber-400/10'
                    : 'border-transparent text-frost/70 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
                {t.badge && t.badge > 0 ? (
                  <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-black text-white">
                    {t.badge}
                  </span>
                ) : t.count && t.count > 0 ? (
                  <span className="rounded-full bg-white/15 px-1.5 text-[10px] font-bold text-frost">
                    {t.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-3.5 pb-16 sm:p-5 sm:pb-16 space-y-4">
          {tab === 'create' && (
            <>
              {/* Purpose Picker: Wishes | Poster | Invitation | Business */}
              <div className="grid grid-cols-4 gap-1.5" data-purpose-picker="true">
                {(
                  [
                    { id: 'poster', emoji: '🖼️', label: 'Poster' },
                    { id: 'wishes', emoji: '🎉', label: 'Wishes' },
                    { id: 'invitation', emoji: '💌', label: 'Invite' },
                    { id: 'business', emoji: '🏪', label: 'Business' },
                  ] as { id: CardPurpose; emoji: string; label: string }[]
                ).map((item) => {
                  const active = purpose === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-purpose-btn={item.id}
                      onClick={() => setPurpose(item.id)}
                      className={`flex flex-col items-center justify-center rounded-2xl border py-2 px-1 text-[11px] font-black transition ${
                        active
                          ? 'border-amber-300 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow'
                          : 'border-white/15 bg-black/30 text-frost/85 hover:border-white/35'
                      }`}
                    >
                      <span className="text-base leading-none mb-0.5">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick 1-Tap Add Your Photo + Request/Send CTA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  data-top-photo-upload-btn="true"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-cyan-300/70 bg-cyan-950/35 px-3 py-2.5 text-xs font-black text-cyan-100 hover:border-cyan-200 hover:bg-cyan-900/40 transition"
                >
                  <Upload className="h-4 w-4 text-cyan-300 shrink-0" />
                  <span>{photoDataUrl ? 'Photo Added ✓ (Tap to Change)' : '📸 Add Your Photo to Poster'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAttachUpi(true);
                    setPurpose('poster');
                    setCustomTitle(lang === 'hi' ? 'प्यार भरा उपहार अनुरोध' : 'Warm Wishes & Gift Request');
                    setMessage(
                      lang === 'hi'
                        ? 'मेरी ओर से आपको क्रिसमस की ढेर सारी शुभकामनाएँ! यदि आप आशीर्वाद या उपहार भेजना चाहें तो नीचे दिए UPI / QR से भेज सकते हैं।'
                        : 'Sending you warm festive wishes! If you would like to send a blessing or gift, feel free to use the UPI / QR below.'
                    );
                    onNotify('Gift request message ready! Add your own UPI ID below.');
                  }}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-amber-300/60 bg-amber-500/20 px-3 py-2.5 text-xs font-black text-amber-200 hover:bg-amber-500/30 transition"
                >
                  <QrCode className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>💸 Poster + Gift Request</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenFullStudio}
                className="flex w-full items-center justify-between rounded-2xl border border-purple-400/40 bg-gradient-to-r from-purple-900/50 via-indigo-900/50 to-sky-900/50 px-4 py-2 text-left hover:border-amber-300 transition"
              >
                <div className="flex items-center gap-2.5">
                  <Palette className="h-4 w-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-black text-white">{copy.fullStudioBtn}</div>
                    <div className="text-[10px] text-sky-200/80">
                      Collage, Filters, Signatures & Video Export
                    </div>
                  </div>
                </div>
                <Video className="h-4 w-4 text-cyan-300 shrink-0" />
              </button>

              {/* Category Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {GREETING_CATEGORIES.map((c) => {
                  const active = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
                        active
                          ? 'border-amber-400 bg-amber-400 text-slate-950'
                          : 'border-white/15 bg-black/25 text-frost/85 hover:border-white/35'
                      }`}
                    >
                      <span>{c.emoji}</span>
                      <span>{c.label[lang]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Template Picker Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredTemplates.map((tpl) => {
                  const selected = tpl.id === activeTemplate.id;
                  const unlocked = !tpl.premium || state.unlockedPremiumIds.includes(tpl.id);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`relative rounded-2xl p-2.5 text-left border-2 transition overflow-hidden bg-gradient-to-br ${tpl.gradient} ${
                        selected ? 'border-amber-300 scale-[1.02] shadow-lg' : 'border-white/15 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xl">{tpl.emoji}</span>
                        {tpl.premium ? (
                          <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${unlocked ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400 text-slate-950'}`}>
                            {unlocked ? 'OWNED' : copy.premiumBadge}
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[9px] font-black text-white">
                            {copy.freeBadge}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 text-xs font-black text-white leading-tight line-clamp-2">
                        {tpl.title[lang]}
                      </div>
                      {tpl.isVideoStyle && (
                        <div className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-bold text-cyan-200">
                          <Play className="h-2.5 w-2.5 fill-current" /> Video Style
                        </div>
                      )}
                      {!unlocked && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-black text-amber-200">
                          <Lock className="h-2.5 w-2.5" /> {tpl.costCoins}🪙 · {tpl.costGems}💎
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* LIVE TAP-TO-OPEN POSTER / CARD PREVIEW */}
              <button
                type="button"
                data-preview-card-tap="true"
                onClick={() =>
                  openInteractiveViewer(
                    {
                      id: 'preview',
                      direction: 'sent',
                      templateId: activeTemplate.id,
                      category: activeTemplate.category,
                      title: customTitle.trim() || activeTemplate.title[lang],
                      message,
                      fromName: progress.profile.nickname || 'Friend',
                      toName: toName || 'All Friends',
                      emoji: activeTemplate.emoji,
                      gradient: activeTemplate.gradient,
                      effect: activeTemplate.effect,
                      stickerEmoji,
                      photoDataUrl,
                      voiceDataUrl,
                      musicTrackId: selectedMusicId,
                      giftId: activeGift?.id ?? null,
                      giftEmoji: activeGift?.emoji ?? null,
                      giftName: activeGift ? activeGift.name[lang] : null,
                      giftCoinsValue: activeGift?.coinGiftValue ?? 0,
                      giftClaimed: false,
                      isVideoStyle: Boolean(activeTemplate.isVideoStyle) || purpose === 'poster',
                      language: lang,
                      createdAt: 'Preview',
                      upiId: attachUpi && upiId.trim() ? upiId.trim() : null,
                      upiAmountInr: parsedUpiAmount,
                      upiQrDataUrl: customQrDataUrl,
                      purpose,
                      businessName: businessName.trim() || null,
                      businessPhone: businessPhone.trim() || null,
                      businessOffer: businessOffer.trim() || null,
                      eventDate: eventDate.trim() || null,
                      eventTime: eventTime.trim() || null,
                      eventVenue: eventVenue.trim() || null,
                    },
                    true
                  )
                }
                className={`relative w-full rounded-3xl border-2 border-amber-300/70 bg-gradient-to-br ${activeTemplate.gradient} p-5 text-center shadow-2xl overflow-hidden hover:scale-[1.01] transition cursor-pointer`}
              >
                {renderCardEffects(activeTemplate.effect)}
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-200/90">
                    {purpose === 'business'
                      ? '🏪 Business Promo Poster'
                      : purpose === 'invitation'
                      ? '💌 Official Invitation'
                      : purpose === 'poster'
                      ? '🖼️ Christmas Poster'
                      : '✨ Animated Greeting Card'}
                  </div>
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Card preview"
                      className="h-28 w-44 rounded-2xl object-cover border-2 border-amber-300 shadow-lg"
                    />
                  ) : (
                    <div className="text-5xl">{stickerEmoji}</div>
                  )}
                  <h3 className="font-display text-xl font-black text-white drop-shadow">
                    {customTitle.trim() || activeTemplate.title[lang]}
                  </h3>
                  {businessName.trim() && (
                    <div className="text-xs font-black text-amber-200">🏪 {businessName.trim()}</div>
                  )}
                  {businessOffer.trim() && (
                    <span className="rounded-full bg-rose-600 px-3 py-0.5 text-[11px] font-black text-white shadow">
                      🔥 {businessOffer.trim()}
                    </span>
                  )}
                  {!businessName.trim() && (
                    <div className="text-xs font-bold text-amber-200">To: {toName || 'Friend'}</div>
                  )}
                  <p className="max-w-md text-xs sm:text-sm text-white/95 leading-relaxed">{message}</p>

                  {(eventDate || eventTime || eventVenue) && (
                    <div className="rounded-xl bg-black/40 border border-amber-300/40 px-3 py-1.5 text-[11px] font-bold text-amber-100">
                      {(eventDate || eventTime) && <div>📅 {[eventDate, eventTime].filter(Boolean).join(' · ')}</div>}
                      {eventVenue && <div>📍 {eventVenue}</div>}
                    </div>
                  )}

                  {businessPhone.trim() && (
                    <div className="text-[11px] font-bold text-emerald-300">📞 {businessPhone.trim()}</div>
                  )}

                  {attachUpi && upiId.trim() && (
                    <div className="mt-1 flex items-center gap-2.5 rounded-2xl bg-black/45 border border-amber-300/60 px-3 py-2">
                      {previewQrUrl && (
                        <img
                          src={previewQrUrl}
                          alt="UPI QR preview"
                          className="h-12 w-12 rounded-lg bg-[#fff9ec] p-0.5 shrink-0"
                        />
                      )}
                      <div className="text-left">
                        <div className="text-xs font-black text-amber-300">
                          💸 {copy.sendGiftMoneyBtn}
                          {parsedUpiAmount ? ` · ₹${parsedUpiAmount}` : ''}
                        </div>
                        <div className="text-[11px] font-bold text-white/90 break-all">{upiId.trim()}</div>
                        <div className="text-[10px] text-emerald-300">{copy.tapToOpenScanner}</div>
                      </div>
                    </div>
                  )}
                </div>
              </button>

              {/* ATTACH YOUR OWN UPI ID & SCANNER (OPTIONAL) */}
              <div className="rounded-2xl border-2 border-emerald-400/40 bg-emerald-950/30 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-200">
                      <QrCode className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>Attach My Own UPI / QR (Optional)</span>
                    </div>
                    <div className="text-[10px] text-emerald-100/70">
                      Add your own UPI ID or QR — totally optional!
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachUpi((v) => !v)}
                    className={`rounded-full px-3 py-1 text-[10px] font-black transition shrink-0 ${
                      attachUpi ? 'bg-emerald-400 text-slate-950' : 'bg-white/15 text-white'
                    }`}
                  >
                    {attachUpi ? 'ON' : 'OFF'}
                  </button>
                </div>

                {attachUpi && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-emerald-100/80 block mb-0.5">
                        Your Own UPI ID
                      </label>
                      <input
                        type="text"
                        data-card-upi-input="true"
                        value={upiId}
                        onChange={(e) => handleUpiChange(e.target.value)}
                        placeholder="yourname@okaxis / @ybl / @paytm"
                        className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-emerald-100/80 block mb-0.5">
                        {copy.upiAmountLabel}
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={upiAmount}
                        onChange={(e) => setUpiAmount(e.target.value)}
                        placeholder="e.g. 51"
                        className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
                      />
                    </div>
                    <div className="sm:col-span-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => qrInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-black/35 px-3 py-1.5 text-[11px] font-bold text-amber-200 hover:border-amber-300"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{customQrDataUrl ? 'Change My QR' : copy.uploadQrBtn}</span>
                      </button>
                      {customQrDataUrl && (
                        <button
                          type="button"
                          onClick={() => setCustomQrDataUrl(null)}
                          className="text-[11px] font-bold text-rose-300 hover:underline"
                        >
                          Use Auto QR
                        </button>
                      )}
                      {upiId && (
                        <button
                          type="button"
                          onClick={() => {
                            setUpiId('');
                            saveUserOwnUpi('');
                          }}
                          className="text-[11px] font-bold text-frost/60 hover:text-white"
                        >
                          Clear UPI
                        </button>
                      )}
                      <input ref={qrInputRef} type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
                    </div>
                  </div>
                )}
              </div>

              {/* Business / Invitation Details Panel */}
              {purpose === 'business' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl border border-amber-400/35 bg-amber-950/25 p-3">
                  <div>
                    <label className="text-[10px] font-bold text-amber-200 flex items-center gap-1 mb-0.5">
                      <Store className="h-3 w-3" /> Business / Shop Name
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Sharma Sweets"
                      className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-amber-200 block mb-0.5">
                      Offer / Discount (Optional)
                    </label>
                    <input
                      type="text"
                      value={businessOffer}
                      onChange={(e) => setBusinessOffer(e.target.value)}
                      placeholder="e.g. 20% Festive Off"
                      className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-amber-200 flex items-center gap-1 mb-0.5">
                      <Phone className="h-3 w-3" /> Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {purpose === 'invitation' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl border border-pink-400/35 bg-pink-950/25 p-3">
                  <div>
                    <label className="text-[10px] font-bold text-pink-200 flex items-center gap-1 mb-0.5">
                      <Calendar className="h-3 w-3" /> Event Date
                    </label>
                    <input
                      type="text"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      placeholder="e.g. 25 Dec 2026"
                      className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-pink-200 block mb-0.5">Time</label>
                    <input
                      type="text"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      placeholder="e.g. 7:00 PM"
                      className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-pink-200 flex items-center gap-1 mb-0.5">
                      <MapPin className="h-3 w-3" /> Venue / Address
                    </label>
                    <input
                      type="text"
                      value={eventVenue}
                      onChange={(e) => setEventVenue(e.target.value)}
                      placeholder="e.g. Rose Garden Hall"
                      className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {/* Title + AI Write + Friend & Message */}
              <div className="space-y-2.5">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-frost/85 block mb-1">Poster / Card Headline</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Write your own headline..."
                      className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <button
                    type="button"
                    data-ai-write-btn="true"
                    onClick={handleAiWrite}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-indigo-500 px-3.5 py-2 text-xs font-black text-white shadow hover:brightness-110 active:scale-95 transition"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>✨ AI Write</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-frost/85 block mb-1">{copy.toLabel}</label>
                    <input
                      type="text"
                      value={toName}
                      onChange={(e) => setToName(e.target.value)}
                      placeholder="Friend / Family / Customers"
                      className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {DEMO_FRIENDS.slice(0, 4).map((fr) => (
                        <button
                          key={fr.id}
                          type="button"
                          onClick={() => setToName(fr.name)}
                          className="rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-bold hover:bg-white/20"
                        >
                          {fr.emoji} {fr.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-frost/85 block mb-1">{copy.messageLabel}</label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your own wish, invite or promo..."
                      className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sticker Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CARD_STICKERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStickerEmoji(s)}
                    className={`shrink-0 flex h-9 w-9 items-center justify-center rounded-xl text-lg border transition ${
                      stickerEmoji === s ? 'border-amber-400 bg-amber-400/25 scale-105' : 'border-white/10 bg-black/25'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Photo, Music, Voice Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-black/30 py-2.5 px-3 text-xs font-bold hover:border-cyan-300 transition"
                >
                  <Upload className="h-4 w-4 text-cyan-300" />
                  <span>{photoDataUrl ? 'Change Photo' : copy.photoLabel}</span>
                </button>
                <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />

                <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/30 px-2.5 py-2">
                  <Music className="h-4 w-4 text-amber-300 shrink-0" />
                  <select
                    aria-label={copy.musicLabel}
                    value={selectedMusicId}
                    onChange={(e) => setSelectedMusicId(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-white outline-none"
                  >
                    {CHRISTMAS_SONGS.map((song) => (
                      <option key={song.id} value={song.id} className="bg-[#0b1730] text-white">
                        {song.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleToggleVoiceRecord}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 text-xs font-bold transition ${
                      isRecording
                        ? 'border-rose-400 bg-rose-600/80 text-white animate-pulse'
                        : 'border-white/15 bg-black/30 text-white hover:border-emerald-300'
                    }`}
                  >
                    {isRecording ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-4 w-4 text-emerald-300" />}
                    <span>{isRecording ? copy.recordStop : copy.recordStart}</span>
                  </button>
                  {voiceDataUrl && (
                    <button
                      type="button"
                      onClick={() => setVoiceDataUrl(null)}
                      aria-label="Remove voice recording"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/30 text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Attach Digital Gift */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedGiftId(null)}
                  className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    !selectedGiftId ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'border-white/10 bg-black/25 text-frost/75'
                  }`}
                >
                  {copy.noGift}
                </button>
                {DIGITAL_GIFTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGiftId(g.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      selectedGiftId === g.id ? 'border-amber-400 bg-amber-400/25 text-white' : 'border-white/10 bg-black/25 text-frost/85'
                    }`}
                  >
                    <span>{g.emoji}</span>
                    <span>{g.name[lang]}</span>
                  </button>
                ))}
              </div>

              {/* PROMINENT SEND, EXPORT & MULTI-PLATFORM SHARE BUTTONS */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  data-send-card-btn="true"
                  onClick={handleSendInGame}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-yellow-600 py-3 px-3 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
                >
                  {isUnlocked ? <Send className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  <span>{isUnlocked ? copy.sendCardBtn : `${copy.unlockBtn} (${activeTemplate.costCoins}🪙)`}</span>
                </button>
                <button
                  type="button"
                  data-download-poster-btn="true"
                  disabled={isExporting}
                  onClick={() => handleDownloadPoster()}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 py-3 px-3 text-xs sm:text-sm font-black text-white shadow-md active:scale-95 transition disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{isExporting ? 'Creating…' : 'Download Poster PNG'}</span>
                </button>
                <button
                  type="button"
                  data-whatsapp-share-btn="true"
                  onClick={() => handleShareWhatsApp(buildCurrentPayload())}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3 px-3 text-xs sm:text-sm font-black text-white shadow-md active:scale-95 transition"
                >
                  <Share2 className="h-4 w-4" />
                  <span>WhatsApp Live Link</span>
                </button>
                <button
                  type="button"
                  data-share-anywhere-btn="true"
                  onClick={() => {
                    if (typeof navigator.share === 'function') {
                      void handleNativeSharePoster();
                    } else {
                      setShowShareSheet(true);
                    }
                  }}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 py-3 px-3 text-xs sm:text-sm font-bold text-white active:scale-95 transition"
                >
                  <Globe className="h-4 w-4 text-cyan-300" />
                  <span>Share Anywhere</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowShareSheet((v) => !v)}
                className="w-full text-center text-[11px] font-bold text-cyan-300 hover:underline pt-0.5"
              >
                {showShareSheet ? 'Hide share options' : 'Telegram, Facebook, Email & Copy Live Link →'}
              </button>

              {showShareSheet && (() => {
                const links = buildMultiPlatformShareLinks(buildCurrentPayload());
                return (
                  <div className="rounded-2xl border border-cyan-400/40 bg-slate-950/75 p-3 space-y-2" data-share-sheet="true">
                    <div className="text-[11px] font-black text-cyan-200">
                      Share live interactive card link (opens directly on christmas-earn-0.onrender.com):
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      <a
                        href={links.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-emerald-600 py-2 text-center text-[11px] font-black text-white"
                      >
                        WhatsApp
                      </a>
                      <a
                        href={links.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-sky-500 py-2 text-center text-[11px] font-black text-white"
                      >
                        Telegram
                      </a>
                      <a
                        href={links.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-blue-700 py-2 text-center text-[11px] font-black text-white"
                      >
                        Facebook
                      </a>
                      <a
                        href={links.emailUrl}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-600 py-2 text-[11px] font-black text-white"
                      >
                        <Mail className="h-3 w-3" /> Email
                      </a>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyText(links.liveUrl, 'Live card link')}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-white/15 py-2 text-[11px] font-bold text-white"
                      >
                        <Copy className="h-3 w-3" /> Copy Live Link
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyText(links.fullText, 'Full card message')}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-white/15 py-2 text-[11px] font-bold text-white"
                      >
                        <Copy className="h-3 w-3" /> Copy Text
                      </button>
                    </div>
                  </div>
                );
              })()}
            </>
          )}

          {tab === 'received' && (
            <div className="space-y-3">
              {state.privacy.whoCanSendCards === 'nobody' && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-950/40 p-3 text-xs font-bold text-amber-200">
                  {copy.blockedNotice}
                </div>
              )}
              {state.receivedCards.map((card) => (
                <div
                  key={card.id}
                  onClick={() => openInteractiveViewer(card, false)}
                  className={`relative cursor-pointer rounded-2xl border-2 border-amber-300/45 bg-gradient-to-br ${card.gradient} p-4 shadow-xl overflow-hidden hover:border-amber-300 transition`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{card.stickerEmoji || card.emoji}</span>
                      <div>
                        <div className="font-display font-black text-white text-sm">{card.title}</div>
                        <div className="text-[11px] font-bold text-amber-200">
                          From: {card.fromName} · {card.createdAt}
                        </div>
                      </div>
                    </div>
                    {card.giftCoinsValue > 0 && (
                      <button
                        type="button"
                        disabled={card.giftClaimed}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClaimGift(card.id);
                        }}
                        className={`rounded-xl px-2.5 py-1.5 text-[11px] font-black transition ${
                          card.giftClaimed
                            ? 'bg-emerald-900/60 text-emerald-200 border border-emerald-400/40'
                            : 'bg-amber-400 text-slate-950 shadow hover:scale-105'
                        }`}
                      >
                        {card.giftClaimed ? copy.claimed : `${card.giftEmoji ?? '🎁'} ${copy.claimGift}`}
                      </button>
                    )}
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm text-white/95 leading-relaxed">{card.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {card.upiId && (
                      <button
                        type="button"
                        data-open-card-upi="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          openInteractiveViewer(card, true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 px-3 py-1.5 text-xs font-black text-slate-950 shadow hover:scale-105 transition"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        <span>💸 {copy.sendGiftMoneyBtn}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setToName(card.fromName.replace(/\s*\(.*\)/, ''));
                        setTab('create');
                      }}
                      className="rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      {copy.reply}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'sent' && (
            <div className="space-y-3">
              {state.sentCards.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-black/25 p-8 text-center text-sm text-frost/70">
                  {copy.emptySent}
                </div>
              ) : (
                state.sentCards.map((card) => (
                  <div
                    key={card.id}
                    onClick={() => openInteractiveViewer(card, true)}
                    className={`cursor-pointer rounded-2xl border-2 border-white/20 bg-gradient-to-br ${card.gradient} p-4 shadow-lg hover:border-amber-300 transition`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-3xl">{card.stickerEmoji || card.emoji}</span>
                        <div>
                          <div className="font-display font-black text-white text-sm">{card.title}</div>
                          <div className="text-[11px] font-bold text-amber-200">
                            To: {card.toName} · {card.createdAt}
                          </div>
                        </div>
                      </div>
                      {card.upiId && (
                        <span className="rounded-full bg-emerald-500/30 border border-emerald-300/60 px-2.5 py-0.5 text-[10px] font-black text-emerald-100">
                          💸 UPI Linked
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-white/95">{card.message}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {card.upiId && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openInteractiveViewer(card, true);
                          }}
                          className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-black text-slate-950"
                        >
                          💸 {copy.sendGiftMoneyBtn} / QR
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShareWhatsApp(payloadFromCard(card));
                        }}
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1 text-xs font-bold text-white"
                      >
                        {copy.whatsappBtn}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/15 bg-black/30 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-black text-amber-300">
                  <Shield className="h-4 w-4" />
                  <span>{copy.privacyCardsTitle}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {privacyOptions.map((opt) => {
                    const active = state.privacy.whoCanSendCards === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handlePrivacyChange({ whoCanSendCards: opt.id })}
                        className={`rounded-xl py-2.5 px-2 text-xs font-black border transition ${
                          active ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'border-white/10 bg-black/30 text-frost/75'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 inline mr-1" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-black/30 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-black text-cyan-300">
                  <Gift className="h-4 w-4" />
                  <span>{copy.privacyGiftsTitle}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {privacyOptions.map((opt) => {
                    const active = state.privacy.whoCanSendGifts === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handlePrivacyChange({ whoCanSendGifts: opt.id })}
                        className={`rounded-xl py-2.5 px-2 text-xs font-black border transition ${
                          active ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100' : 'border-white/10 bg-black/30 text-frost/75'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 inline mr-1" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handlePrivacyChange({ autoMuteVoice: !state.privacy.autoMuteVoice })}
                className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-black/30 p-4 text-left"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                  {state.privacy.autoMuteVoice ? <MicOff className="h-4 w-4 text-rose-300" /> : <Mic className="h-4 w-4 text-emerald-300" />}
                  <span>{copy.autoMuteVoice}</span>
                </div>
                <span className={`rounded-full px-3 py-1 text-[10px] font-black ${state.privacy.autoMuteVoice ? 'bg-rose-500/80 text-white' : 'bg-emerald-500/80 text-slate-950'}`}>
                  {state.privacy.autoMuteVoice ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FULL-SCREEN INTERACTIVE CARD VIEWER + UPI SCANNER ("Send Gift Money") */}
      {openedCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive Greeting Card Viewer"
        >
          <div className={`relative w-full max-w-md rounded-3xl border-2 border-amber-300/70 bg-gradient-to-br ${openedCard.gradient} p-5 text-center text-white shadow-2xl overflow-y-auto max-h-[92vh]`}>
            <button
              type="button"
              onClick={() => {
                setOpenedCard(null);
                setShowScannerInViewer(false);
                onClearSharedCard?.();
              }}
              aria-label="Close card viewer"
              className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 hover:bg-black/70 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 flex flex-col items-center gap-2.5 pt-2">
              {openedCard.purpose && (
                <div className="rounded-full bg-amber-400/25 border border-amber-300/60 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
                  {openedCard.purpose === 'business'
                    ? '🏪 Business Poster'
                    : openedCard.purpose === 'invitation'
                    ? '💌 Invitation'
                    : openedCard.purpose === 'poster'
                    ? '🖼️ Christmas Poster'
                    : '✨ Greeting Card'}
                </div>
              )}
              {openedCard.photoDataUrl ? (
                <img src={openedCard.photoDataUrl} alt="" className="h-32 w-48 rounded-2xl object-cover border-2 border-amber-300 shadow-xl" />
              ) : (
                <div className="text-6xl">{openedCard.stickerEmoji || openedCard.emoji}</div>
              )}
              <h3 className="font-display text-2xl font-black drop-shadow">{openedCard.title}</h3>
              {openedCard.businessName && (
                <div className="text-xs font-black text-amber-200">🏪 {openedCard.businessName}</div>
              )}
              {openedCard.businessOffer && (
                <span className="rounded-full bg-rose-600 px-3 py-0.5 text-xs font-black text-white">
                  🔥 {openedCard.businessOffer}
                </span>
              )}
              <div className="text-xs font-bold text-amber-200">
                From: {openedCard.fromName} → To: {openedCard.toName}
              </div>
              <p className="text-sm text-white/95 leading-relaxed px-2">{openedCard.message}</p>

              {(openedCard.eventDate || openedCard.eventTime || openedCard.eventVenue) && (
                <div className="w-full rounded-xl bg-black/40 border border-amber-300/40 px-3 py-2 text-xs font-bold text-amber-100">
                  {(openedCard.eventDate || openedCard.eventTime) && (
                    <div>📅 {[openedCard.eventDate, openedCard.eventTime].filter(Boolean).join(' · ')}</div>
                  )}
                  {openedCard.eventVenue && <div>📍 {openedCard.eventVenue}</div>}
                </div>
              )}

              {openedCard.businessPhone && (
                <a
                  href={`tel:${openedCard.businessPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/25 border border-emerald-300/60 px-3 py-1.5 text-xs font-black text-emerald-200"
                >
                  <Phone className="h-3.5 w-3.5" /> Call / Contact: {openedCard.businessPhone}
                </a>
              )}

              {openedCard.voiceDataUrl && !state.privacy.autoMuteVoice && (
                <audio controls src={openedCard.voiceDataUrl} className="w-full max-w-xs h-8 mt-1" />
              )}

              {/* SEND GIFT MONEY / PAY VIA UPI + SCANNABLE QR CODE */}
              {openedCard.upiId && (
                <div className="mt-2 w-full rounded-2xl bg-black/55 border-2 border-amber-300/60 p-4 space-y-3">
                  <button
                    type="button"
                    data-viewer-send-money="true"
                    onClick={() => setShowScannerInViewer((v) => !v)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 py-2.5 px-4 text-sm font-black text-slate-950 shadow-lg hover:scale-[1.02] active:scale-95 transition"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>
                      💸 {copy.sendGiftMoneyBtn}
                      {openedCard.upiAmountInr ? ` (₹${openedCard.upiAmountInr})` : ''}
                    </span>
                  </button>

                  {showScannerInViewer && (
                    <div className="flex flex-col items-center gap-2.5 pt-1">
                      {viewerQrUrl && (
                        <img
                          src={viewerQrUrl}
                          alt="UPI Payment QR Scanner"
                          data-viewer-qr="true"
                          className="h-44 w-44 rounded-2xl bg-[#fff9ec] p-2 shadow-xl border-2 border-amber-300"
                        />
                      )}
                      <div className="text-xs font-black text-amber-200 break-all">
                        UPI ID: {openedCard.upiId}
                      </div>
                      <div className="grid grid-cols-2 gap-2 w-full">
                        <button
                          type="button"
                          onClick={() => handleCopyText(openedCard.upiId!, 'UPI ID')}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 py-2 text-xs font-bold text-white"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          {copy.copyUpiBtn}
                        </button>
                        <a
                          href={viewerPayLink}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-2 text-xs font-black text-slate-950"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          {copy.payViaUpiBtn}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 w-full mt-1">
                <button
                  type="button"
                  onClick={() => handleDownloadPoster(openedCard)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 py-2.5 text-xs font-black text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save PNG
                </button>
                <button
                  type="button"
                  onClick={() => handleShareWhatsApp(payloadFromCard(openedCard))}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-black text-white"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {copy.whatsappBtn}
                </button>
              </div>

              {openedCard.isSharedLink && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenedCard(null);
                    setShowScannerInViewer(false);
                    setTab('create');
                    onClearSharedCard?.();
                  }}
                  className="w-full rounded-xl border border-amber-300/60 bg-amber-400/15 py-2 text-xs font-black text-amber-200 hover:bg-amber-400/25"
                >
                  ✨ Create Your Own Free Poster / Card
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
