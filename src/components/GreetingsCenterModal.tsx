import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Globe,
  Inbox,
  Lock,
  Mic,
  MicOff,
  Music,
  Palette,
  Play,
  QrCode,
  Send,
  Share2,
  Shield,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { CHRISTMAS_SONGS } from '../game/audio';
import {
  buildWhatsAppCardShareUrl,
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
import { buildUpiPaymentLink } from '../game/rules';
import { DEMO_FRIENDS, OWNER_UPI_ID } from '../game/socialData';
import { PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

type CenterTab = 'create' | 'received' | 'sent' | 'privacy';

interface GreetingsCenterModalProps {
  progress: PlayerProgress;
  onUpdateProgress: (next: PlayerProgress) => void;
  onOpenFullStudio: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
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
  onNotify,
  onClose,
}: GreetingsCenterModalProps) {
  const [state, setState] = useState<GreetingsCenterState>(() => loadGreetingsState());
  const [tab, setTab] = useState<CenterTab>('create');
  const [category, setCategory] = useState<GreetingCategory>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(CARD_TEMPLATES[0].id);
  const [toName, setToName] = useState<string>(DEMO_FRIENDS[0]?.name ?? 'Friend');
  const [message, setMessage] = useState<string>(CARD_TEMPLATES[0].defaultMessage[loadGreetingsState().language]);
  const [stickerEmoji, setStickerEmoji] = useState<string>('🎄');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [selectedMusicId, setSelectedMusicId] = useState<string>(CHRISTMAS_SONGS[0]?.id ?? 'jingle_bells');
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);

  // UPI Gift Money attachment state
  const [attachUpi, setAttachUpi] = useState<boolean>(true);
  const [upiId, setUpiId] = useState<string>(progress.profile.upiId?.trim() || OWNER_UPI_ID);
  const [upiAmount, setUpiAmount] = useState<string>('');
  const [customQrDataUrl, setCustomQrDataUrl] = useState<string | null>(progress.profile.upiQrDataUrl || null);

  // Interactive Card Viewer modal (tap any card -> see "Send Gift Money" -> open UPI QR scanner!)
  const [openedCard, setOpenedCard] = useState<SentReceivedCard | null>(null);
  const [showScannerInViewer, setShowScannerInViewer] = useState<boolean>(false);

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
    setMessage(activeTemplate.defaultMessage[nextLang]);
  };

  const handleSelectTemplate = (tpl: CardTemplateDef) => {
    setSelectedTemplateId(tpl.id);
    setMessage(tpl.defaultMessage[lang]);
    setStickerEmoji(tpl.emoji);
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
    const updated = recordSentCard(state, {
      templateId: activeTemplate.id,
      category: activeTemplate.category,
      title: activeTemplate.title[lang],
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
      isVideoStyle: Boolean(activeTemplate.isVideoStyle),
      language: lang,
      upiId: cleanUpi,
      upiAmountInr: cleanUpi ? parsedUpiAmount : null,
      upiQrDataUrl: cleanUpi ? customQrDataUrl : null,
    });
    syncState(updated);

    if (activeGift) {
      onUpdateProgress({
        ...progress,
        totalCoins: progress.totalCoins - activeGift.coinCost,
      });
    }

    onNotify(`Card sent to ${toName || 'Friend'}${cleanUpi ? ' with Send Gift Money (UPI)!' : '!'}`);
    setTab('sent');
  };

  const handleShareWhatsApp = (cardData: {
    title: string;
    toName: string;
    message: string;
    giftName?: string | null;
    emoji: string;
    upiId?: string | null;
    upiAmountInr?: number | null;
  }) => {
    const url = buildWhatsAppCardShareUrl(cardData);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
    onNotify('Opening WhatsApp share!');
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
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {tab === 'create' && (
            <>
              <button
                type="button"
                onClick={onOpenFullStudio}
                className="flex w-full items-center justify-between rounded-2xl border border-purple-400/40 bg-gradient-to-r from-purple-900/50 via-indigo-900/50 to-sky-900/50 px-4 py-2.5 text-left hover:border-amber-300 transition"
              >
                <div className="flex items-center gap-2.5">
                  <Palette className="h-5 w-5 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-black text-white">{copy.fullStudioBtn}</div>
                    <div className="text-[10px] text-sky-200/80">
                      Collage, Filters, Signatures, QR & Video Export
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

              {/* LIVE TAP-TO-OPEN CARD PREVIEW with "Send Gift Money" badge */}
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
                      title: activeTemplate.title[lang],
                      message,
                      fromName: progress.profile.nickname || 'Santa Hero',
                      toName: toName || 'Friend',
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
                      isVideoStyle: Boolean(activeTemplate.isVideoStyle),
                      language: lang,
                      createdAt: 'Preview',
                      upiId: attachUpi && upiId.trim() ? upiId.trim() : null,
                      upiAmountInr: parsedUpiAmount,
                      upiQrDataUrl: customQrDataUrl,
                    },
                    true
                  )
                }
                className={`relative w-full rounded-3xl border-2 border-amber-300/70 bg-gradient-to-br ${activeTemplate.gradient} p-5 text-center shadow-2xl overflow-hidden hover:scale-[1.01] transition cursor-pointer`}
              >
                {renderCardEffects(activeTemplate.effect)}
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-200/90">
                    {activeTemplate.isVideoStyle ? '🎬 Animated Video Card' : '✨ Animated Greeting Card'}
                  </div>
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Card preview"
                      className="h-24 w-24 rounded-2xl object-cover border-2 border-amber-300 shadow-lg"
                    />
                  ) : (
                    <div className="text-5xl">{stickerEmoji}</div>
                  )}
                  <h3 className="font-display text-xl font-black text-white drop-shadow">
                    {activeTemplate.title[lang]}
                  </h3>
                  <div className="text-xs font-bold text-amber-200">To: {toName || 'Friend'}</div>
                  <p className="max-w-md text-xs sm:text-sm text-white/95 leading-relaxed">{message}</p>

                  {attachUpi && upiId.trim() && (
                    <div className="mt-2 flex items-center gap-2.5 rounded-2xl bg-black/45 border border-amber-300/60 px-3 py-2">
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

              {/* ATTACH UPI ID & SCANNER SECTION */}
              <div className="rounded-2xl border-2 border-emerald-400/40 bg-emerald-950/30 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-200">
                    <QrCode className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>{copy.attachUpiTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachUpi((v) => !v)}
                    className={`rounded-full px-3 py-1 text-[10px] font-black transition ${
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
                        {copy.upiIdLabel}
                      </label>
                      <input
                        type="text"
                        data-card-upi-input="true"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="7018288434@fam"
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
                    <div className="sm:col-span-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => qrInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-black/35 px-3 py-1.5 text-[11px] font-bold text-amber-200 hover:border-amber-300"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{customQrDataUrl ? 'Change QR Scanner' : copy.uploadQrBtn}</span>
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
                      <input ref={qrInputRef} type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
                    </div>
                  </div>
                )}
              </div>

              {/* Friend & Message */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-frost/85 block mb-1">{copy.toLabel}</label>
                  <input
                    type="text"
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    placeholder="Friend name"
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
                    className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400 resize-none"
                  />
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

              {/* PROMINENT SEND ACTION BUTTONS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  data-send-card-btn="true"
                  onClick={handleSendInGame}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-yellow-600 py-3.5 px-3 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
                >
                  {isUnlocked ? <Send className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  <span>{isUnlocked ? copy.sendCardBtn : `${copy.unlockBtn} (${activeTemplate.costCoins}🪙)`}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleShareWhatsApp({
                      title: activeTemplate.title[lang],
                      toName,
                      message,
                      giftName: activeGift?.name[lang],
                      emoji: activeTemplate.emoji,
                      upiId: attachUpi ? upiId.trim() : null,
                      upiAmountInr: attachUpi ? parsedUpiAmount : null,
                    })
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3.5 px-3 text-xs sm:text-sm font-black text-white shadow-md active:scale-95 transition"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{copy.whatsappBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      `${activeTemplate.emoji} ${activeTemplate.title[lang]}\nTo: ${toName}\n\n${message}${
                        attachUpi && upiId.trim() ? `\n\n💸 Send Gift Money (UPI): ${upiId.trim()}` : ''
                      }`,
                      'Card message & UPI'
                    )
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 py-3.5 px-3 text-xs sm:text-sm font-bold text-white active:scale-95 transition"
                >
                  <Copy className="h-4 w-4" />
                  <span>{copy.shareBtn}</span>
                </button>
              </div>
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
                          handleShareWhatsApp(card);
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
              }}
              aria-label="Close card viewer"
              className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 hover:bg-black/70 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 flex flex-col items-center gap-2.5 pt-2">
              {openedCard.photoDataUrl ? (
                <img src={openedCard.photoDataUrl} alt="" className="h-28 w-28 rounded-2xl object-cover border-2 border-amber-300 shadow-xl" />
              ) : (
                <div className="text-6xl">{openedCard.stickerEmoji || openedCard.emoji}</div>
              )}
              <h3 className="font-display text-2xl font-black drop-shadow">{openedCard.title}</h3>
              <div className="text-xs font-bold text-amber-200">
                From: {openedCard.fromName} → To: {openedCard.toName}
              </div>
              <p className="text-sm text-white/95 leading-relaxed px-2">{openedCard.message}</p>

              {openedCard.voiceDataUrl && !state.privacy.autoMuteVoice && (
                <audio controls src={openedCard.voiceDataUrl} className="w-full max-w-xs h-8 mt-1" />
              )}

              {/* SEND GIFT MONEY + SCANNABLE UPI QR CODE */}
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

              <button
                type="button"
                onClick={() => handleShareWhatsApp(openedCard)}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-black text-white"
              >
                <Share2 className="h-4 w-4" />
                {copy.whatsappBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
