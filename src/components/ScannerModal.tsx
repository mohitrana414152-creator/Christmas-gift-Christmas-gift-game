import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flashlight, HelpCircle, ImagePlus, Sparkles, X } from 'lucide-react';
import { scanGiftOrQrCode } from '../game/rules';
import { PlayerProgress } from '../game/types';

interface ScannerModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onUpdateProgress: (next: PlayerProgress) => void;
  onShowToast: (msg: string) => void;
}

export function ScannerModal({
  progress,
  onClose,
  onUpdateProgress,
  onShowToast,
}: ScannerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [flashOn, setFlashOn] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showTips, setShowTips] = useState(false);
  const [rewardResult, setRewardResult] = useState<{
    coins: number;
    gems: number;
    chest?: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function tryStartCamera() {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setCameraActive(true);
        }
      } catch {
        // Gracefully fall back to gift target preview if camera permission is denied
      }
    }
    tryStartCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const triggerScan = (label: string) => {
    if (scanning) return;
    setScanning(true);
    setRewardResult(null);
    window.setTimeout(() => {
      const res = scanGiftOrQrCode(progress, label);
      onUpdateProgress(res.progress);
      setRewardResult({
        coins: res.prize.coins,
        gems: res.prize.gems,
        chest: res.prize.chest,
        message: res.message,
      });
      setScanning(false);
      onShowToast(res.message);
    }, 1100);
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        triggerScan(file.name || 'santa_gift_image');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#040a16]/90 p-3 sm:p-5 backdrop-blur-sm select-none">
      <div
        className="relative flex flex-col w-full max-w-md max-h-[92vh] rounded-3xl border-2 border-cyan-400/35 bg-[#071124] shadow-2xl overflow-hidden text-white"
        role="dialog"
        aria-modal="true"
        aria-label="Gift Scanner"
      >
        {/* Top Bar matching Screenshot 05 */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-[#060e1e]/95 border-b border-white/10">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-lg font-black tracking-wide">Scanner</h2>
          <button
            type="button"
            onClick={() => setShowTips((v) => !v)}
            aria-label="Scanner help"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-cyan-200 transition"
          >
            <HelpCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-between p-5 gap-4 overflow-y-auto">
          <p className="text-sm font-semibold text-frost/90 text-center">
            Point the camera on target image
          </p>

          {/* Viewfinder Frame */}
          <div className="relative w-full max-w-[300px] aspect-square rounded-3xl overflow-hidden bg-[#040a14] border border-cyan-400/20 shadow-inner">
            {cameraActive && !previewUrl ? (
              <video
                ref={videoRef}
                muted
                playsInline
                className={`h-full w-full object-cover transition ${flashOn ? 'brightness-125 contrast-110' : ''}`}
              />
            ) : (
              <img
                src={previewUrl ?? '/assets/aistudio/05_scanner_screen_efbe6e27.png'}
                alt="Gift scanner target"
                className={`h-full w-full object-cover transition ${
                  previewUrl ? '' : 'object-center scale-[1.35]'
                } ${flashOn ? 'brightness-125 contrast-110' : ''}`}
              />
            )}

            {/* Flash Glow Overlay */}
            {flashOn && (
              <div className="pointer-events-none absolute inset-0 bg-amber-200/15 mix-blend-screen" />
            )}

            {/* Corner Reticle Brackets */}
            <div className="pointer-events-none absolute inset-3">
              <span className="absolute top-0 left-0 h-8 w-8 border-t-4 border-l-4 border-cyan-200 rounded-tl-xl" />
              <span className="absolute top-0 right-0 h-8 w-8 border-t-4 border-r-4 border-cyan-200 rounded-tr-xl" />
              <span className="absolute bottom-0 left-0 h-8 w-8 border-b-4 border-l-4 border-cyan-200 rounded-bl-xl" />
              <span className="absolute bottom-0 right-0 h-8 w-8 border-b-4 border-r-4 border-cyan-200 rounded-br-xl" />
            </div>

            {/* Animated Scan Line */}
            {scanning && (
              <div className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_20px_#34d399] animate-pulse" />
            )}
          </div>

          {showTips && (
            <div className="w-full rounded-2xl border border-cyan-400/30 bg-cyan-950/40 p-3 text-xs text-cyan-100">
              Scan any Christmas gift box, tree ornament, or upload a photo from your gallery to unlock bonus coins, gems, and mystery chests!
            </div>
          )}

          {rewardResult ? (
            <div className="w-full rounded-2xl border-2 border-emerald-400/60 bg-emerald-950/60 p-3.5 text-center shadow-lg">
              <div className="flex items-center justify-center gap-1.5 text-emerald-300 font-black text-sm">
                <Sparkles className="h-4 w-4" />
                <span>Reward Unlocked!</span>
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-3 text-xs font-extrabold">
                <span className="text-amber-300">+{rewardResult.coins} 🪙</span>
                <span className="text-cyan-300">+{rewardResult.gems} 💎</span>
                {rewardResult.chest && (
                  <span className="uppercase text-purple-200">+1 {rewardResult.chest} Chest</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setRewardResult(null)}
                className="mt-2.5 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-black text-slate-950 hover:bg-emerald-400"
              >
                Scan Again
              </button>
            </div>
          ) : (
            <p className="text-xs font-semibold text-frost/80 text-center">
              {scanning ? 'Scanning target & unlocking treasure...' : 'Scanning will unlock special rewards!'}
            </p>
          )}

          {/* Bottom Camera Controls matching Screenshot 05 */}
          <div className="flex items-center justify-center gap-10 pb-2 w-full">
            <button
              type="button"
              onClick={() => setFlashOn((f) => !f)}
              aria-label="Toggle flash"
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition ${
                flashOn
                  ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.6)]'
                  : 'border-white/25 bg-[#0d1d3a] text-white hover:border-cyan-300'
              }`}
            >
              <Flashlight className="h-5 w-5" />
            </button>

            <button
              type="button"
              data-scan-shutter="true"
              disabled={scanning}
              onClick={() => triggerScan('santa_christmas_gift_box')}
              aria-label="Scan gift"
              className={`relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-emerald-400 bg-white shadow-[0_0_25px_rgba(52,211,153,0.45)] transition active:scale-95 ${
                scanning ? 'animate-pulse opacity-80' : 'hover:scale-105'
              }`}
            >
              <span className="h-14 w-14 rounded-full border-2 border-slate-200 bg-gradient-to-b from-white to-slate-100" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload photo from gallery"
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/25 bg-[#0d1d3a] text-white hover:border-cyan-300 transition"
            >
              <ImagePlus className="h-5 w-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleGalleryUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
