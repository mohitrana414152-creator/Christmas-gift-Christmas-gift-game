import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  MessageCircle,
  QrCode,
  RefreshCw,
  Share2,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { buildUpiPaymentLink } from '../game/rules';
import { OWNER_UPI_ID, OWNER_UPI_NAME, OWNER_UPI_QR_URL } from '../game/socialData';
import { PlayerProgress } from '../game/types';

interface UpiQrInviteModalProps {
  progress: PlayerProgress;
  onUpdateUpi: (patch: { upiId?: string; upiQrDataUrl?: string | null }) => { ok: boolean; message: string };
  onNotify: (msg: string) => void;
  onClose: () => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function UpiQrInviteModal({ progress, onUpdateUpi, onNotify, onClose }: UpiQrInviteModalProps) {
  const savedUpiId = progress.profile.upiId ?? '';
  const savedQrUrl = progress.profile.upiQrDataUrl ?? null;

  const [upiInput, setUpiInput] = useState(savedUpiId);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [playerQrMode, setPlayerQrMode] = useState<'generated' | 'uploaded'>(
    savedUpiId ? 'generated' : savedQrUrl ? 'uploaded' : 'generated'
  );
  const [ownerQrMode, setOwnerQrMode] = useState<'screenshot' | 'generated'>('screenshot');

  const [playerGenQr, setPlayerGenQr] = useState<string | null>(null);
  const [ownerGenQr, setOwnerGenQr] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterBusy, setPosterBusy] = useState(false);

  const [copiedOwner, setCopiedOwner] = useState(false);
  const [copiedPlayer, setCopiedPlayer] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUpiInput(savedUpiId);
  }, [savedUpiId]);

  // Generate clean scannable QR for Owner FamApp UPI
  useEffect(() => {
    let active = true;
    const ownerLink = buildUpiPaymentLink(OWNER_UPI_ID, OWNER_UPI_NAME);
    QRCode.toDataURL(ownerLink, {
      width: 480,
      margin: 2,
      color: { dark: '#0c1830', light: '#fff9e6' },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setOwnerGenQr(url);
      })
      .catch(() => {
        if (active) setOwnerGenQr(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Generate clean scannable QR for Player UPI ID
  useEffect(() => {
    let active = true;
    if (!savedUpiId) {
      setPlayerGenQr(null);
      return;
    }
    const link = buildUpiPaymentLink(savedUpiId, progress.profile.nickname || 'Player');
    QRCode.toDataURL(link, {
      width: 480,
      margin: 2,
      color: { dark: '#0c1830', light: '#f4fbff' },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setPlayerGenQr(url);
      })
      .catch(() => {
        if (active) setPlayerGenQr(null);
      });
    return () => {
      active = false;
    };
  }, [savedUpiId, progress.profile.nickname]);

  const ownerUpiLink = useMemo(
    () => buildUpiPaymentLink(OWNER_UPI_ID, OWNER_UPI_NAME),
    []
  );

  const playerUpiLink = useMemo(
    () => (savedUpiId ? buildUpiPaymentLink(savedUpiId, progress.profile.nickname || 'Player') : ''),
    [savedUpiId, progress.profile.nickname]
  );

  const activePlayerQrSrc = useMemo(() => {
    if (playerQrMode === 'uploaded' && savedQrUrl) return savedQrUrl;
    if (playerGenQr) return playerGenQr;
    if (savedQrUrl) return savedQrUrl;
    return null;
  }, [playerQrMode, playerGenQr, savedQrUrl]);

  const inviteText = useMemo(() => {
    const shareUrl = window.location.origin;
    const lines = [
      `Play Santa's Christmas Adventure with me!`,
      `Use my Referral Code: ${progress.referralCode}`,
      savedUpiId ? `My UPI ID: ${savedUpiId}` : '',
      `Official Game FamApp UPI: ${OWNER_UPI_ID}`,
      shareUrl,
    ].filter(Boolean);
    return lines.join('\n');
  }, [progress.referralCode, savedUpiId]);

  const buildPoster = useCallback(async () => {
    setPosterBusy(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1320;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep festive sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bg.addColorStop(0, '#07142a');
      bg.addColorStop(0.55, '#122c54');
      bg.addColorStop(1, '#091830');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle glowing stars
      ctx.fillStyle = 'rgba(255, 244, 196, 0.55)';
      for (let i = 0; i < 65; i++) {
        const sx = ((i * 173 + 91) % 1020) + 30;
        const sy = ((i * 97 + 43) % 1240) + 30;
        const sr = (i % 3) + 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer gold double frame
      drawRoundedRect(ctx, 36, 36, canvas.width - 72, canvas.height - 72, 34);
      ctx.strokeStyle = '#f5c451';
      ctx.lineWidth = 6;
      ctx.stroke();
      drawRoundedRect(ctx, 54, 54, canvas.width - 108, canvas.height - 108, 24);
      ctx.strokeStyle = 'rgba(255, 232, 163, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Header
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 56px Georgia, serif';
      ctx.fillText("Santa's Christmas Adventure", canvas.width / 2, 148);

      ctx.fillStyle = '#d9ecff';
      ctx.font = '600 28px "DM Sans", sans-serif';
      ctx.fillText('Invite Friends · Share Your UPI QR & Official FamApp QR', canvas.width / 2, 202);

      // Referral Code Banner
      drawRoundedRect(ctx, 180, 242, 720, 128, 24);
      const refGrad = ctx.createLinearGradient(180, 242, 900, 370);
      refGrad.addColorStop(0, '#991b1b');
      refGrad.addColorStop(1, '#c82333');
      ctx.fillStyle = refGrad;
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 22px "DM Sans", sans-serif';
      ctx.fillText(
        `${(progress.profile.nickname || 'PLAYER').toUpperCase()}'S REFERRAL CODE`,
        canvas.width / 2,
        286
      );
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 52px monospace';
      ctx.fillText(progress.referralCode, canvas.width / 2, 344);

      // Dual QR Cards
      const cardY = 420;
      const cardW = 440;
      const cardH = 620;
      const leftX = 82;
      const rightX = canvas.width - 82 - cardW;

      // Left Card: Player UPI QR
      drawRoundedRect(ctx, leftX, cardY, cardW, cardH, 28);
      ctx.fillStyle = 'rgba(13, 35, 66, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 24px "DM Sans", sans-serif';
      ctx.fillText('PLAYER UPI QR', leftX + cardW / 2, cardY + 52);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px "DM Sans", sans-serif';
      ctx.fillText((progress.profile.nickname || 'Santa Hero').slice(0, 18), leftX + cardW / 2, cardY + 92);

      // QR frame
      const qrSize = 330;
      const pQrX = leftX + (cardW - qrSize) / 2;
      const pQrY = cardY + 124;
      drawRoundedRect(ctx, pQrX - 12, pQrY - 12, qrSize + 24, qrSize + 24, 22);
      ctx.fillStyle = activePlayerQrSrc ? '#f4fbff' : 'rgba(255,255,255,0.08)';
      ctx.fill();

      if (activePlayerQrSrc) {
        try {
          const pImg = await loadImage(activePlayerQrSrc);
          ctx.save();
          drawRoundedRect(ctx, pQrX, pQrY, qrSize, qrSize, 14);
          ctx.clip();
          // Contain uploaded image cleanly without stretching
          const scale = Math.min(qrSize / pImg.width, qrSize / pImg.height);
          const dw = pImg.width * scale;
          const dh = pImg.height * scale;
          ctx.drawImage(pImg, pQrX + (qrSize - dw) / 2, pQrY + (qrSize - dh) / 2, dw, dh);
          ctx.restore();
        } catch {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '600 22px "DM Sans", sans-serif';
          ctx.fillText('QR preview unavailable', leftX + cardW / 2, pQrY + qrSize / 2);
        }
      } else {
        ctx.fillStyle = '#bae6fd';
        ctx.font = '600 24px "DM Sans", sans-serif';
        ctx.fillText('No personal UPI QR', leftX + cardW / 2, pQrY + qrSize / 2 - 14);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 19px "DM Sans", sans-serif';
        ctx.fillText('Add your UPI ID or upload', leftX + cardW / 2, pQrY + qrSize / 2 + 22);
        ctx.fillText('your QR image above', leftX + cardW / 2, pQrY + qrSize / 2 + 48);
      }

      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(savedUpiId || 'Optional · Not Added', leftX + cardW / 2, cardY + 518);
      ctx.fillStyle = '#93c5fd';
      ctx.font = '500 19px "DM Sans", sans-serif';
      ctx.fillText('Scan with any UPI app', leftX + cardW / 2, cardY + 560);

      // Right Card: Owner Official FamApp QR
      drawRoundedRect(ctx, rightX, cardY, cardW, cardH, 28);
      ctx.fillStyle = 'rgba(34, 24, 12, 0.94)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 24px "DM Sans", sans-serif';
      ctx.fillText('OFFICIAL FAMAPP QR', rightX + cardW / 2, cardY + 52);

      ctx.fillStyle = '#fff9e6';
      ctx.font = 'bold 26px "DM Sans", sans-serif';
      ctx.fillText('Game Owner', rightX + cardW / 2, cardY + 92);

      const oQrX = rightX + (cardW - qrSize) / 2;
      const oQrY = cardY + 124;
      drawRoundedRect(ctx, oQrX - 12, oQrY - 12, qrSize + 24, qrSize + 24, 22);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();

      if (ownerGenQr) {
        try {
          const oImg = await loadImage(ownerGenQr);
          ctx.drawImage(oImg, oQrX, oQrY, qrSize, qrSize);
        } catch {
          ctx.fillStyle = '#1f2937';
          ctx.font = '600 22px "DM Sans", sans-serif';
          ctx.fillText(OWNER_UPI_ID, rightX + cardW / 2, oQrY + qrSize / 2);
        }
      }

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(OWNER_UPI_ID, rightX + cardW / 2, cardY + 518);
      ctx.fillStyle = '#fcd34d';
      ctx.font = '500 19px "DM Sans", sans-serif';
      ctx.fillText('FamApp / GPay / PhonePe / Paytm', rightX + cardW / 2, cardY + 560);

      // Footer notice
      drawRoundedRect(ctx, 82, 1086, canvas.width - 164, 128, 22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 24px "DM Sans", sans-serif';
      ctx.fillText('Direct UPI Transfer Notice', canvas.width / 2, 1134);
      ctx.fillStyle = '#dbeafe';
      ctx.font = '500 21px "DM Sans", sans-serif';
      ctx.fillText('Payments happen directly in your own UPI app. This game does not', canvas.width / 2, 1170);
      ctx.fillText('auto-verify payments. Uploaded player QR images stay private on-device.', canvas.width / 2, 1198);

      setPosterUrl(canvas.toDataURL('image/png'));
    } finally {
      setPosterBusy(false);
    }
  }, [activePlayerQrSrc, ownerGenQr, progress.profile.nickname, progress.referralCode, savedUpiId]);

  useEffect(() => {
    void buildPoster();
  }, [buildPoster]);

  const handleSaveUpi = () => {
    const res = onUpdateUpi({ upiId: upiInput });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok && upiInput.trim()) {
      setPlayerQrMode('generated');
    }
  };

  const handleClearPlayerUpi = () => {
    const res = onUpdateUpi({ upiId: '', upiQrDataUrl: null });
    setUpiInput('');
    setFeedback({ ok: res.ok, text: res.message });
    setPlayerQrMode('generated');
  };

  const handleUploadPlayerQr = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ ok: false, text: 'Please select an image file (PNG, JPG, or WebP).' });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl.startsWith('data:image/')) {
        setFeedback({ ok: false, text: 'Could not read that image file.' });
        return;
      }
      // Resize large screenshots so localStorage quota stays healthy
      try {
        const img = await loadImage(rawUrl);
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, c.width, c.height);
          const optimized = c.toDataURL('image/jpeg', 0.88);
          const res = onUpdateUpi({ upiQrDataUrl: optimized });
          setFeedback({ ok: res.ok, text: res.message });
          if (res.ok) setPlayerQrMode('uploaded');
          return;
        }
      } catch {
        // Fallback to raw data URL
      }
      const res = onUpdateUpi({ upiQrDataUrl: rawUrl });
      setFeedback({ ok: res.ok, text: res.message });
      if (res.ok) setPlayerQrMode('uploaded');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const copyText = async (text: string, onSuccess: () => void, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess();
      onNotify(`${label} copied!`);
    } catch {
      onNotify(`Copy manually: ${text}`);
    }
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    const link = document.createElement('a');
    link.href = posterUrl;
    link.download = `santas-adventure-upi-invite-${progress.referralCode.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify('Combined Invite & UPI QR Poster downloaded!');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        if (posterUrl && navigator.canShare) {
          const blob = await (await fetch(posterUrl)).blob();
          const file = new File([blob], `santa-invite-${progress.referralCode.toLowerCase()}.png`, {
            type: 'image/png',
          });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "Santa's Christmas Adventure",
              text: inviteText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: "Santa's Christmas Adventure",
          text: inviteText,
        });
        return;
      } catch {
        // User cancelled or browser blocked; fall back to copy
      }
    }
    await copyText(inviteText, () => {
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 1800);
    }, 'Invite & UPI text');
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/82 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="UPI QR Share and Invite Poster"
    >
      <div className="festive-panel relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl text-snow">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 border border-amber-300/40">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
                UPI QR Share &amp; Invite Poster
              </h2>
              <p className="text-[11px] sm:text-xs text-frost/80 truncate">
                Add your own UPI QR alongside the official FamApp QR &amp; share with your referral code
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close UPI QR Share"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-snow hover:bg-white/15 transition"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
          {/* Honest Notice Banner */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/35 bg-[#2a1f10]/70 px-3.5 py-2.5 text-xs text-amber-100">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              Payments happen directly in external UPI apps with <strong>no automatic payment verification</strong> inside this game. Your uploaded QR screenshot stays <strong>private on this device</strong>.
            </span>
          </div>

          {/* Dual QR Panels */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Panel 1: Player UPI QR */}
            <section className="rounded-2xl border border-sky-300/35 bg-[#0c1d38]/85 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-sky-300">
                    Your UPI QR &amp; Referral
                  </h3>
                  <p className="text-[11px] text-frost/75">
                    Attach your own UPI ID or QR screenshot to invites
                  </p>
                </div>
                {(savedUpiId || savedQrUrl) && (
                  <button
                    type="button"
                    onClick={handleClearPlayerUpi}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-300/30 bg-rose-950/50 px-2 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-900/60 transition"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Clear
                  </button>
                )}
              </div>

              {/* Player Referral Code Chip */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300/30 bg-emerald-950/40 px-3 py-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    My Referral Code
                  </div>
                  <div className="font-mono text-sm font-extrabold text-white truncate">
                    {progress.referralCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(
                      progress.referralCode,
                      () => {
                        setCopiedRef(true);
                        window.setTimeout(() => setCopiedRef(false), 1600);
                      },
                      'Referral code'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700/70 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600 transition shrink-0"
                >
                  {copiedRef ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copiedRef ? 'Copied' : 'Copy'}
                </button>
              </div>

              {/* UPI ID Input */}
              <div className="space-y-1.5">
                <label htmlFor="player-upi-input" className="block text-[11px] font-bold text-sky-200">
                  My UPI ID (generates scannable QR)
                </label>
                <div className="flex gap-2">
                  <input
                    id="player-upi-input"
                    type="text"
                    value={upiInput}
                    onChange={(e) => {
                      setUpiInput(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                    placeholder="yourname@fam or @okaxis"
                    className="flex-1 min-w-0 rounded-lg border border-white/20 bg-[#071226] px-3 py-2 text-xs sm:text-sm font-semibold text-white placeholder:text-frost/45 focus:border-sky-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveUpi}
                    className="festive-btn-primary rounded-lg px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0"
                  >
                    Save UPI
                  </button>
                </div>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    feedback.ok
                      ? 'bg-emerald-900/50 text-emerald-200 border border-emerald-300/30'
                      : 'bg-rose-900/50 text-rose-200 border border-rose-300/30'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* Toggle & Upload Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlayerQrMode('generated')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    playerQrMode === 'generated'
                      ? 'border-sky-300 bg-sky-500/25 text-sky-100'
                      : 'border-white/10 bg-white/5 text-frost/80 hover:bg-white/10'
                  }`}
                >
                  Generated QR
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerQrMode('uploaded')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    playerQrMode === 'uploaded'
                      ? 'border-sky-300 bg-sky-500/25 text-sky-100'
                      : 'border-white/10 bg-white/5 text-frost/80 hover:bg-white/10'
                  }`}
                >
                  Uploaded QR
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPlayerQr}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-sky-300/40 bg-sky-900/40 px-2.5 py-1 text-[11px] font-bold text-sky-100 hover:bg-sky-800/60 transition"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  {savedQrUrl ? 'Replace QR' : 'Upload QR'}
                </button>
              </div>

              {/* Player QR Preview Box */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#071226]/90 p-3">
                {activePlayerQrSrc ? (
                  <img
                    src={activePlayerQrSrc}
                    alt={savedUpiId ? `UPI QR Code for ${savedUpiId}` : 'Your uploaded UPI QR'}
                    className="h-44 w-44 rounded-xl border-2 border-sky-300 bg-white object-contain p-1 shadow-lg"
                  />
                ) : (
                  <div className="flex h-44 w-44 flex-col items-center justify-center rounded-xl border-2 border-dashed border-sky-300/35 bg-sky-950/25 p-3 text-center">
                    <QrCode className="h-8 w-8 text-sky-300/60 mb-2" aria-hidden="true" />
                    <span className="text-xs font-bold text-sky-200">No personal QR yet</span>
                    <span className="mt-1 text-[10px] text-frost/70">
                      Save your UPI ID or upload your QR screenshot
                    </span>
                  </div>
                )}
                {savedUpiId && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-sky-200">{savedUpiId}</span>
                    <button
                      type="button"
                      onClick={() =>
                        void copyText(
                          savedUpiId,
                          () => {
                            setCopiedPlayer(true);
                            window.setTimeout(() => setCopiedPlayer(false), 1600);
                          },
                          'Your UPI ID'
                        )
                      }
                      className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/20"
                    >
                      {copiedPlayer ? 'Copied' : 'Copy'}
                    </button>
                    <a
                      href={playerUpiLink}
                      onClick={() => onNotify(`Opening UPI app for ${savedUpiId}…`)}
                      className="inline-flex items-center gap-1 rounded-md bg-sky-700/70 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-sky-600"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      Pay
                    </a>
                  </div>
                )}
              </div>
            </section>

            {/* Panel 2: Owner Official FamApp QR */}
            <section className="rounded-2xl border border-amber-300/40 bg-[#211910]/85 p-4 flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
                  Official FamApp QR (Owner)
                </h3>
                <p className="text-[11px] text-amber-100/80">
                  Included together with your QR when inviting &amp; sharing
                </p>
              </div>

              {/* Owner UPI ID Row */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/35 bg-[#120e09] px-3 py-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Official FamX UPI ID
                  </div>
                  <div className="font-mono text-sm font-extrabold text-white truncate select-all">
                    {OWNER_UPI_ID}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(
                      OWNER_UPI_ID,
                      () => {
                        setCopiedOwner(true);
                        window.setTimeout(() => setCopiedOwner(false), 1600);
                      },
                      'Official UPI ID'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500/25 border border-amber-300/40 px-2.5 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-amber-500/35 transition shrink-0"
                >
                  {copiedOwner ? <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copiedOwner ? 'Copied' : 'Copy'}
                </button>
              </div>

              {/* Toggle Screenshot vs Generated */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOwnerQrMode('screenshot')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    ownerQrMode === 'screenshot'
                      ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                      : 'border-white/10 bg-white/5 text-frost/80 hover:bg-white/10'
                  }`}
                >
                  FamApp Screenshot
                </button>
                <button
                  type="button"
                  onClick={() => setOwnerQrMode('generated')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    ownerQrMode === 'generated'
                      ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                      : 'border-white/10 bg-white/5 text-frost/80 hover:bg-white/10'
                  }`}
                >
                  Clean QR
                </button>
              </div>

              {/* Owner QR Preview Box */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-amber-300/25 bg-[#0e0b08] p-3 flex-1">
                {ownerQrMode === 'screenshot' ? (
                  <div className="relative h-44 w-44 overflow-hidden rounded-xl border-2 border-amber-300 bg-[#141414] shadow-lg">
                    <img
                      src={OWNER_UPI_QR_URL}
                      alt={`Official FamApp UPI QR Code for ${OWNER_UPI_ID}`}
                      className="max-w-none w-[178%] -ml-[39%] -mt-[232%] select-none"
                    />
                  </div>
                ) : ownerGenQr ? (
                  <img
                    src={ownerGenQr}
                    alt={`Clean UPI QR Code for ${OWNER_UPI_ID}`}
                    className="h-44 w-44 rounded-xl border-2 border-amber-300 bg-[#fff9e6] object-contain p-1 shadow-lg"
                  />
                ) : (
                  <div className="h-44 w-44 flex items-center justify-center text-xs text-amber-200">
                    Generating QR…
                  </div>
                )}

                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <a
                    href={ownerUpiLink}
                    onClick={() =>
                      onNotify(`Opening UPI app… If unavailable, scan the QR or copy ${OWNER_UPI_ID}`)
                    }
                    className="festive-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Open in UPI App
                  </a>
                </div>
              </div>
            </section>
          </div>

          {/* Combined Invite & Share Poster Section */}
          <section className="rounded-2xl border border-amber-300/35 bg-[#0b1830]/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-200">
                  Combined Invite &amp; Share Poster
                </h3>
                <p className="text-[11px] text-frost/80">
                  Includes your Referral Code, your UPI QR (when added), and the official FamApp QR in one PNG
                </p>
              </div>
              <button
                type="button"
                onClick={() => void buildPoster()}
                disabled={posterBusy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-snow hover:bg-white/15 transition disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${posterBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                Refresh Poster
              </button>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex justify-center md:w-[220px] shrink-0">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt="Combined Invite and UPI QR Poster Preview"
                    className="max-h-[260px] w-auto rounded-xl border-2 border-amber-300/60 shadow-[0_10px_28px_rgba(0,0,0,0.5)]"
                  />
                ) : (
                  <div className="flex h-[240px] w-[195px] items-center justify-center rounded-xl border border-white/15 bg-black/30 text-xs text-frost/70">
                    Building poster…
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleDownloadPoster}
                    disabled={!posterUrl}
                    className="festive-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-white disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Poster PNG
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="festive-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-snow"
                  >
                    <Share2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    Share Poster / Invite
                  </button>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-700/80 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-600 transition"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp Invite
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        inviteText,
                        () => {
                          setCopiedInvite(true);
                          window.setTimeout(() => setCopiedInvite(false), 1800);
                        },
                        'Invite & UPI text'
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-snow hover:bg-white/15 transition"
                  >
                    {copiedInvite ? (
                      <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copiedInvite ? 'Invite Text Copied' : 'Copy Invite Text'}
                  </button>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#071226] p-2.5 text-[11px] text-frost/85 font-mono whitespace-pre-line">
                  {inviteText}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
