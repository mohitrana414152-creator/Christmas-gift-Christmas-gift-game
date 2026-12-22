import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { LUCKY_WHEEL_SLOTS, spinLuckyWheel } from '../game/rules';
import { PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

interface LuckySpinModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onUpdateProgress: (next: PlayerProgress) => void;
  onShowToast: (msg: string) => void;
}

export function LuckySpinModal({
  progress,
  onClose,
  onUpdateProgress,
  onShowToast,
}: LuckySpinModalProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [lastWin, setLastWin] = useState<string | null>(null);

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const freeSpinReady = progress.luckySpinLastDate !== todayKey;

  const sliceAngle = 360 / LUCKY_WHEEL_SLOTS.length;

  const conicGradient = LUCKY_WHEEL_SLOTS.map((slot, i) => {
    const start = i * sliceAngle;
    const end = start + sliceAngle;
    return `${slot.color} ${start}deg ${end}deg`;
  }).join(', ');

  const handleSpin = (useFree: boolean) => {
    if (spinning) return;
    const res = spinLuckyWheel(progress, useFree);
    if (!res.ok) {
      onShowToast(res.message);
      return;
    }

    setSpinning(true);
    setLastWin(null);

    // Land the pointer (top, 0deg) squarely on res.slotIndex
    const targetSliceCenter = res.slotIndex * sliceAngle + sliceAngle / 2;
    const nextAngle = rotation + 360 * 5 + (360 - targetSliceCenter - (rotation % 360));
    setRotation(nextAngle);

    window.setTimeout(() => {
      onUpdateProgress(res.progress);
      setSpinning(false);
      setLastWin(res.prize.label);
      onShowToast(res.message);
    }, 3200);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#040a16]/85 p-4 backdrop-blur-sm select-none">
      <div
        className="relative flex flex-col w-full max-w-md rounded-3xl border-2 border-amber-400/45 bg-[#0c1833] shadow-2xl overflow-hidden text-white p-5"
        role="dialog"
        aria-modal="true"
        aria-label="Christmas Lucky Spin"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎡</span>
            <h2 className="font-display text-xl font-black">Lucky Spin</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-black text-amber-300 border border-amber-400/30">
              <CoinIcon className="h-4 w-4" />
              {progress.totalCoins.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lucky spin"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Wheel Container */}
        <div className="relative mx-auto my-2 flex h-64 w-64 items-center justify-center">
          {/* Pointer Triangle */}
          <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[22px] border-t-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]" />

          {/* Spinning Wheel */}
          <div
            className="relative h-60 w-60 rounded-full border-4 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.4)] transition-transform duration-[3200ms] ease-out overflow-hidden"
            style={{
              background: `conic-gradient(${conicGradient})`,
              transform: `rotate(${rotation}deg)`,
            }}
          >
            {LUCKY_WHEEL_SLOTS.map((slot, i) => {
              const angle = i * sliceAngle + sliceAngle / 2;
              return (
                <div
                  key={slot.label}
                  className="absolute inset-0 flex justify-center pt-4"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span className="text-[10px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] max-w-[66px] text-center leading-tight">
                    {slot.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Center Hub */}
          <div className="absolute z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-amber-300 bg-[#0d1e3d] shadow-xl text-2xl">
            🎅
          </div>
        </div>

        {lastWin && (
          <div className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-950/75 border border-emerald-400/50 py-2 px-3 text-sm font-black text-emerald-200">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>You won: {lastWin}!</span>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2">
          {freeSpinReady ? (
            <button
              type="button"
              disabled={spinning}
              onClick={() => handleSpin(true)}
              className="w-full rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-yellow-600 py-3.5 text-base font-black uppercase tracking-wider text-slate-950 shadow-lg hover:scale-[1.02] active:scale-95 transition disabled:opacity-60"
            >
              {spinning ? 'Spinning...' : 'Spin Free Today!'}
            </button>
          ) : (
            <button
              type="button"
              disabled={spinning}
              onClick={() => handleSpin(false)}
              className="w-full rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-yellow-600 py-3.5 text-base font-black uppercase tracking-wider text-slate-950 shadow-lg hover:scale-[1.02] active:scale-95 transition disabled:opacity-60"
            >
              {spinning ? 'Spinning...' : 'Spin Again (25 Coins)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
