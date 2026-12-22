import { ArrowDown, ArrowUp, Flag, Music, Pause, RotateCcw, SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { BellIcon, BoostIcon, CandyCaneIcon, CoinIcon, GiftIcon, HeartIcon, ShieldIcon } from './GameIcons';

interface GameHudProps {
  hud: HudSnapshot;
  currentSongTitle: string;
  onToggleSound: () => void;
  onNextSong: () => void;
  onPause: () => void;
  onRestart: () => void;
  onJumpPress: () => void;
  onJumpRelease: () => void;
  onSlidePress: () => void;
  onSlideRelease: () => void;
  onAttackPress: () => void;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  onNextLevel?: (nextLevelId: number) => void;
}

export function GameHud({
  hud,
  currentSongTitle,
  onToggleSound,
  onNextSong,
  onPause,
  onRestart,
  onJumpPress,
  onJumpRelease,
  onSlidePress,
  onSlideRelease,
  onAttackPress,
  onLeftPress,
  onRightPress,
  onNextLevel,
}: GameHudProps) {
  const progressPct = hud.isEndless
    ? 100
    : Math.min(100, Math.round((hud.distance / Math.max(1, hud.targetDistance)) * 100));

  const comboMult = Math.min(5, 1 + Math.floor(Math.max(0, hud.combo - 1) / 2));

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top perimeter clusters */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        {/* Top-left: Vitality Hearts + Level Progress + Active Power-ups */}
        <div className="flex flex-col gap-1.5 min-w-0 shrink">
          <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Hearts: ${hud.hearts} of ${hud.maxHearts}`}>
            {Array.from({ length: hud.maxHearts }, (_, i) => (
              <HeartIcon key={i} filled={i < hud.hearts} />
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <div className="text-[11px] font-bold tracking-wider uppercase text-snow hud-text-shadow whitespace-nowrap">
              {hud.isEndless ? (
                'Endless'
              ) : (
                <>
                  <span>Lv {hud.levelId}</span>
                  <span className="hidden sm:inline"> · {hud.levelName}</span>
                </>
              )}
            </div>
            {!hud.isEndless && (
              <div className="w-28 sm:w-48 h-2.5 rounded-full bg-[#0c1830]/85 border border-[#e5a93c]/55 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#22c55e] to-[#fde047] transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-snow hud-text-shadow tabular-nums">
              {!hud.isEndless && hud.levelChildren.length > 0 && (
                <div
                  className="flex flex-wrap items-center gap-1"
                  aria-label={`Children rescued: ${hud.childrenRescued} of ${hud.childrenTarget}`}
                >
                  {hud.levelChildren.map((kid) => (
                    <span
                      key={kid.id}
                      className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold ${
                        kid.rescued
                          ? 'border-emerald-300/80 bg-emerald-900/85 text-emerald-100'
                          : 'border-amber-300/55 bg-[#0c1830]/85 text-amber-100'
                      }`}
                    >
                      <span aria-hidden="true">{kid.emoji}</span>
                      <span>{kid.name}</span>
                      <span aria-hidden="true">{kid.rescued ? '✓' : '🔒'}</span>
                    </span>
                  ))}
                </div>
              )}
              {hud.checkpointReached && (
                <span className="inline-flex items-center gap-0.5 text-amber-300" aria-label="Checkpoint reached">
                  <Flag className="h-3 w-3" aria-hidden="true" />
                  Saved
                </span>
              )}
              {hud.enemiesDefeated > 0 && (
                <span className="hidden sm:inline text-sky-200">
                  ⭐ {hud.enemiesDefeated} KOs
                </span>
              )}
            </div>
          </div>

          {hud.lastRescuedName && (
            <div
              role="status"
              aria-live="polite"
              className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg border-2 border-emerald-300 bg-emerald-800/95 px-3 py-1 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(4,12,24,0.55)]"
            >
              {hud.lastRescuedName}
            </div>
          )}

          {/* Active power-up timers */}
          {(hud.shieldActive || hud.magnetTime > 0 || hud.boostTime > 0) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              {hud.shieldActive && (
                <div className="inline-flex items-center gap-1 rounded-md bg-[#0e3252]/90 border border-sky-300/60 px-2 py-0.5 text-[11px] font-bold text-sky-100">
                  <ShieldIcon className="h-3.5 w-3.5" />
                  Shield
                </div>
              )}
              {hud.magnetTime > 0 && (
                <div className="inline-flex items-center gap-1 rounded-md bg-[#3e2a0c]/90 border border-amber-300/60 px-2 py-0.5 text-[11px] font-bold text-amber-100 tabular-nums">
                  <BellIcon className="h-3.5 w-3.5" />
                  {hud.magnetTime.toFixed(1)}s
                </div>
              )}
              {hud.boostTime > 0 && (
                <div className="inline-flex items-center gap-1 rounded-md bg-[#4a1e0b]/90 border border-orange-300/60 px-2 py-0.5 text-[11px] font-bold text-orange-100 tabular-nums">
                  <BoostIcon className="h-3.5 w-3.5" />
                  {hud.boostTime.toFixed(1)}s
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center Boss HP Bar + instant Next Level option */}
        {hud.bossActive && hud.bossMaxHp > 0 && (
          <div className="hidden sm:flex flex-col items-center gap-1 min-w-[200px] max-w-[300px] flex-1 px-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-200 hud-text-shadow">
              👑 {hud.bossName}
            </div>
            <div className="h-3.5 w-full rounded-full bg-[#0c1830]/90 border-2 border-rose-300/70 overflow-hidden shadow-[0_3px_12px_rgba(0,0,0,0.6)]">
              <div
                className="h-full bg-gradient-to-r from-[#e11d48] via-[#fb7185] to-[#fde047] transition-[width] duration-150"
                style={{ width: `${Math.max(0, Math.round((hud.bossHp / hud.bossMaxHp) * 100))}%` }}
              />
            </div>
            {!hud.isEndless && onNextLevel && (
              <button
                type="button"
                data-hud-next-level="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onNextLevel(hud.levelId < 6 ? hud.levelId + 1 : 1);
                }}
                className="pointer-events-auto mt-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-3 py-1 text-[11px] font-black text-slate-950 shadow-lg hover:scale-105 active:scale-95 transition"
              >
                Next Level: Lv {hud.levelId < 6 ? hud.levelId + 1 : 1} →
              </button>
            )}
          </div>
        )}

        {/* Top-right: Hero Score + Collectibles + Square Utility Buttons */}
        <div className="flex flex-col-reverse items-end gap-2 sm:flex-row sm:items-start sm:gap-5 shrink-0">
          <div className="text-right">
            <div className="hidden sm:block text-[10px] font-bold tracking-widest uppercase text-frost/90 hud-text-shadow">
              Score
            </div>
            <div className="font-display text-2xl sm:text-4xl font-extrabold leading-none text-white hud-text-shadow tabular-nums">
              {hud.score.toLocaleString()}
            </div>
            <div className="mt-1 flex items-center justify-end gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-snow hud-text-shadow tabular-nums">
              {hud.gameMode === 'time_attack' && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/25 border border-amber-300/60 px-2 py-0.5 text-amber-200" aria-label={`Time remaining: ${hud.timeRemaining} seconds`}>
                  ⏱ {String(Math.floor(hud.timeRemaining / 60)).padStart(2, '0')}:{String(hud.timeRemaining % 60).padStart(2, '0')}
                </span>
              )}
              <span className="inline-flex items-center gap-1" aria-label={`Gifts collected: ${hud.gifts}`}>
                <GiftIcon className="h-4 w-4" />
                {hud.isEndless ? hud.gifts : `${hud.gifts}/${hud.targetGifts}`}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-200" aria-label={`Coins collected: ${hud.coins}`}>
                <CoinIcon className="h-4 w-4" />
                {hud.coins}
              </span>
              <span className="inline-flex items-center gap-1 text-cyan-200" aria-label={`Gems collected: ${hud.gems}`}>
                <span aria-hidden="true">💎</span>
                {hud.gems ?? 0}
              </span>
              {hud.candyCanes > 0 && (
                <span className="hidden sm:inline-flex items-center gap-1" aria-label={`Candy canes: ${hud.candyCanes}`}>
                  <CandyCaneIcon className="h-4 w-4" />
                  {hud.candyCanes}
                </span>
              )}
            </div>
            {hud.combo >= 2 && (
              <div className="mt-0.5 text-[11px] sm:text-xs font-extrabold text-amber-300 hud-text-shadow tabular-nums">
                Combo x{comboMult}
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label={hud.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              title="Sound (M)"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSound();
              }}
              className="festive-btn-secondary flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-snow"
            >
              {hud.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-rose-300" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Next Christmas song"
              title={`Next song: ${currentSongTitle} (N)`}
              onClick={(e) => {
                e.currentTarget.blur();
                onNextSong();
              }}
              className="festive-btn-secondary hidden sm:flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-amber-200"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Pause game"
              title="Pause (P)"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="festive-btn-secondary flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-snow"
            >
              <Pause className="h-4 w-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Restart run"
              title="Restart (R)"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="festive-btn-secondary flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-snow"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Boss HP Bar */}
      {hud.bossActive && hud.bossMaxHp > 0 && (
        <div className="flex sm:hidden flex-col items-center gap-1 px-4 -mt-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-200 hud-text-shadow">
            👑 {hud.bossName} ({hud.bossHp}/{hud.bossMaxHp})
          </div>
          <div className="h-3 w-full max-w-[240px] rounded-full bg-[#0c1830]/90 border border-rose-300/70 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#e11d48] to-[#fde047] transition-[width] duration-150"
              style={{ width: `${Math.max(0, Math.round((hud.bossHp / hud.bossMaxHp) * 100))}%` }}
            />
          </div>
          {!hud.isEndless && onNextLevel && (
            <button
              type="button"
              data-hud-next-level-mobile="true"
              onClick={(e) => {
                e.stopPropagation();
                onNextLevel(hud.levelId < 6 ? hud.levelId + 1 : 1);
              }}
              className="pointer-events-auto mt-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-3 py-1 text-[11px] font-black text-slate-950 shadow-lg active:scale-95 transition"
            >
              Next Level: Lv {hud.levelId < 6 ? hud.levelId + 1 : 1} →
            </button>
          )}
        </div>
      )}

      {/* Bottom mobile-friendly tactile controls (always handy on touch / compact screens) */}
      <div className="flex items-end justify-between pb-1">
        {/* Circular virtual D-Pad (matching Screenshot 09) */}
        <div className="pointer-events-auto relative flex md:hidden h-24 w-24 items-center justify-center rounded-full bg-[#0a1833]/75 border-2 border-cyan-300/40 backdrop-blur-xs shadow-xl select-none">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Up / Jump"
            onPointerDown={(e) => {
              e.stopPropagation();
              onJumpPress();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              onJumpRelease();
            }}
            className="absolute top-1 left-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full text-amber-200 active:bg-white/20"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Down / Slide"
            onPointerDown={(e) => {
              e.stopPropagation();
              onSlidePress();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              onSlideRelease();
            }}
            onPointerLeave={onSlideRelease}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full text-amber-200 active:bg-white/20"
          >
            <ArrowDown className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Slow / Left"
            onPointerDown={(e) => {
              e.stopPropagation();
              onLeftPress?.();
            }}
            className="absolute left-1 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-snow/85 active:bg-white/20 text-sm font-black"
          >
            ‹
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Dash / Right"
            onPointerDown={(e) => {
              e.stopPropagation();
              onRightPress?.();
            }}
            className="absolute right-1 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-snow/85 active:bg-white/20 text-sm font-black"
          >
            ›
          </button>
          <div className="h-6 w-6 rounded-full bg-white/15 border border-white/25" />
        </div>

        <div className="hidden md:flex items-center gap-3 text-xs font-bold text-[#10213d] tabular-nums [text-shadow:0_1px_0_rgba(255,255,255,0.85)]">
          <span>
            {hud.isEndless ? `${hud.distance}m` : `${Math.min(hud.distance, hud.targetDistance)}m / ${hud.targetDistance}m`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Music className="h-3.5 w-3.5 text-[#a11622]" aria-hidden="true" />
            {currentSongTitle}
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.stopPropagation();
              onAttackPress();
            }}
            className={`pointer-events-auto inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
              hud.bossActive
                ? 'bg-[#c82333] border-amber-300 text-white animate-pulse shadow-[0_0_12px_rgba(253,224,71,0.75)]'
                : 'bg-[#0c1830]/85 border-amber-300/70 text-amber-200 hover:bg-[#162a52]'
            }`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {hud.bossActive ? 'BLAST BOSS! (F)' : 'Blast (F)'}
          </button>
        </div>

        <div className="flex md:hidden items-end gap-2.5">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Attack"
            onPointerDown={(e) => {
              e.stopPropagation();
              onAttackPress();
            }}
            className={`pointer-events-auto relative flex h-14 w-14 flex-col items-center justify-center rounded-2xl border-2 text-white active:scale-95 transition select-none ${
              hud.bossActive
                ? 'bg-[#c82333] border-amber-300 animate-pulse shadow-[0_0_14px_rgba(253,224,71,0.8)]'
                : hud.attackCooldownRatio > 0.05
                ? 'bg-[#1f2937]/80 border-amber-300/40 opacity-80'
                : 'bg-[#1e3a8a]/90 border-amber-300'
            }`}
          >
            <Sparkles className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <span className="text-[9px] font-bold uppercase tracking-wide">Blast</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Jump"
            onPointerDown={(e) => {
              e.stopPropagation();
              onJumpPress();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              onJumpRelease();
            }}
            onPointerLeave={onJumpRelease}
            className="pointer-events-auto flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-[#c82333]/85 border-2 border-[#f8cc5c] text-white active:scale-95 transition select-none"
          >
            <ArrowUp className="h-6 w-6" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-wide">Jump</span>
          </button>
        </div>
      </div>
    </div>
  );
}
