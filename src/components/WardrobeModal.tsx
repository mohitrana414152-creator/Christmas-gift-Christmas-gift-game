import { useEffect, useRef, useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import { CHARACTERS, TRAILS } from '../game/data';
import { drawPlayerCharacter } from '../game/sprites';
import { CharacterId, PlayerProgress, TrailId } from '../game/types';
import { CoinIcon } from './GameIcons';

interface WardrobeModalProps {
  progress: PlayerProgress;
  onUnlockCharacter: (id: CharacterId) => void;
  onEquipCharacter: (id: CharacterId) => void;
  onUnlockTrail: (id: TrailId) => void;
  onEquipTrail: (id: TrailId) => void;
  onClose: () => void;
}

function CharacterPreviewCanvas({
  characterId,
  trailColors,
}: {
  characterId: CharacterId;
  trailColors: string[];
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      const w = 128;
      const h = 112;
      ctx.clearRect(0, 0, w, h);

      // Soft snowy pedestal glow
      const glow = ctx.createRadialGradient(w / 2, h - 18, 6, w / 2, h - 18, 48);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Subtle animated trail sparkles behind feet
      for (let i = 0; i < 4; i++) {
        const p = (t * 1.4 + i * 0.25) % 1;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.fillStyle = trailColors[i % trailColors.length];
        ctx.beginPath();
        ctx.arc(w / 2 - 14 - p * 42, h - 30 - Math.sin(p * 6 + i) * 10, 3.5 * (1 - p * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawPlayerCharacter(ctx, {
        id: characterId,
        x: w / 2 + 4,
        groundY: h - 14,
        runPhase: t * 8,
        vy: 0,
        grounded: true,
        sliding: false,
        scaleX: 1,
        scaleY: 1,
        hitFlash: 0,
        shieldActive: false,
        boostActive: false,
        magnetActive: false,
        time: t,
      });

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [characterId, trailColors]);

  return (
    <canvas
      ref={ref}
      width={128}
      height={112}
      className="mx-auto h-24 w-28"
      aria-hidden="true"
    />
  );
}

export function WardrobeModal({
  progress,
  onUnlockCharacter,
  onEquipCharacter,
  onUnlockTrail,
  onEquipTrail,
  onClose,
}: WardrobeModalProps) {
  const [tab, setTab] = useState<'characters' | 'trails'>('characters');
  const currentTrail = TRAILS.find((t) => t.id === progress.equippedTrail) ?? TRAILS[0];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/75 p-4">
      <div
        className="game-panel flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wardrobe-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="wardrobe-title" className="font-display text-2xl font-extrabold text-white">
              Characters &amp; Trails
            </h2>
            <div className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 tabular-nums">
              <CoinIcon className="h-4 w-4" />
              {progress.totalCoins} coins available
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wardrobe"
            className="festive-btn-secondary flex h-10 w-10 items-center justify-center rounded-lg text-snow"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 px-5 pt-4">
          <div className="inline-flex rounded-xl bg-[#0c1830]/80 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setTab('characters')}
              className={`rounded-lg px-4 py-1.5 text-sm font-bold transition whitespace-nowrap ${
                tab === 'characters'
                  ? 'bg-[#e5a93c] text-[#0c1830]'
                  : 'text-frost hover:text-white'
              }`}
            >
              Characters ({progress.unlockedCharacters.length}/{CHARACTERS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('trails')}
              className={`rounded-lg px-4 py-1.5 text-sm font-bold transition whitespace-nowrap ${
                tab === 'trails'
                  ? 'bg-[#e5a93c] text-[#0c1830]'
                  : 'text-frost hover:text-white'
              }`}
            >
              Sparkle Trails ({progress.unlockedTrails.length}/{TRAILS.length})
            </button>
          </div>
        </div>

        {/* Scrollable grid */}
        <div className="overflow-y-auto px-5 py-4">
          {tab === 'characters' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {CHARACTERS.map((char) => {
                const unlocked = progress.unlockedCharacters.includes(char.id);
                const equipped = progress.equippedCharacter === char.id;
                const canAfford = progress.totalCoins >= char.cost;

                return (
                  <div
                    key={char.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-center transition ${
                      equipped
                        ? 'bg-[#213a63] border-[#f7ca65]'
                        : 'bg-[#0e1c36]/80 border-white/10'
                    }`}
                  >
                    <div>
                      <CharacterPreviewCanvas
                        characterId={char.id}
                        trailColors={currentTrail.colors}
                      />
                      <div className="font-display text-base font-bold text-white">
                        {char.name}
                      </div>
                      <div className="mt-1 text-xs text-frost/90 leading-snug">
                        {char.tagline}
                      </div>
                    </div>

                    <div className="mt-3">
                      {equipped ? (
                        <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1b6d49] py-2 text-xs font-bold text-white">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Equipped
                        </div>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onEquipCharacter(char.id)}
                          className="festive-btn-secondary w-full rounded-lg py-2 text-xs font-bold text-snow"
                        >
                          Equip
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onUnlockCharacter(char.id)}
                          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition tabular-nums ${
                            canAfford
                              ? 'festive-btn-primary text-white'
                              : 'bg-[#0c1830] text-frost/50 border border-white/10 cursor-not-allowed'
                          }`}
                        >
                          {!canAfford && <Lock className="h-3 w-3" aria-hidden="true" />}
                          <CoinIcon className="h-3.5 w-3.5" />
                          Unlock · {char.cost}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TRAILS.map((trail) => {
                const unlocked = progress.unlockedTrails.includes(trail.id);
                const equipped = progress.equippedTrail === trail.id;
                const canAfford = progress.totalCoins >= trail.cost;

                return (
                  <div
                    key={trail.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                      equipped
                        ? 'bg-[#213a63] border-[#f7ca65]'
                        : 'bg-[#0e1c36]/80 border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        {trail.colors.map((c, idx) => (
                          <span
                            key={idx}
                            className="h-6 w-6 rounded-full border border-black/30"
                            style={{ backgroundColor: c }}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <div className="font-display text-lg font-bold text-white">
                        {trail.name}
                      </div>
                      <div className="mt-1 text-xs text-frost/90">
                        {trail.tagline}
                      </div>
                    </div>

                    <div className="mt-4">
                      {equipped ? (
                        <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1b6d49] py-2 text-xs font-bold text-white">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Equipped
                        </div>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onEquipTrail(trail.id)}
                          className="festive-btn-secondary w-full rounded-lg py-2 text-xs font-bold text-snow"
                        >
                          Equip
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onUnlockTrail(trail.id)}
                          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition tabular-nums ${
                            canAfford
                              ? 'festive-btn-primary text-white'
                              : 'bg-[#0c1830] text-frost/50 border border-white/10 cursor-not-allowed'
                          }`}
                        >
                          {!canAfford && <Lock className="h-3 w-3" aria-hidden="true" />}
                          <CoinIcon className="h-3.5 w-3.5" />
                          Unlock · {trail.cost}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
