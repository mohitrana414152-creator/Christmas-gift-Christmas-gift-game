import { ArrowRight, BookOpen, Home, Music, Play, RotateCcw, Shirt } from 'lucide-react';
import { ChristmasSongMeta } from '../game/audio';
import { LEVELS } from '../game/data';
import { RunSummary } from '../game/types';
import { CoinIcon, GiftIcon, StarIcon } from './GameIcons';

interface PauseModalProps {
  levelName: string;
  score: number;
  songs: ChristmasSongMeta[];
  currentSongIndex: number;
  onSelectSong: (index: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenWardrobe: () => void;
  onTitle: () => void;
}

export function PauseModal({
  levelName,
  score,
  songs,
  currentSongIndex,
  onSelectSong,
  onResume,
  onRestart,
  onOpenWardrobe,
  onTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060d1c]/65 p-4">
      <div className="game-panel w-full max-w-sm rounded-2xl p-6 text-center" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <div className="text-xs font-bold uppercase tracking-widest text-brass">
          {levelName}
        </div>
        <h2 id="pause-title" className="font-display mt-1 text-3xl font-extrabold text-white">
          Paused
        </h2>
        <div className="mt-2 text-sm text-frost tabular-nums">
          Current score · <strong className="text-white">{score.toLocaleString()}</strong>
        </div>

        {/* Christmas Song Jukebox picker */}
        <div className="mt-4 rounded-xl bg-[#0c1830]/75 border border-white/10 p-3 text-left">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Music className="h-3.5 w-3.5" aria-hidden="true" />
            Christmas Songs
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {songs.map((song, idx) => {
              const active = idx === currentSongIndex;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => onSelectSong(idx)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                    active
                      ? 'bg-[#e5a93c] text-[#0c1830] shadow-[0_2px_0_#925f0c]'
                      : 'bg-white/8 text-snow border border-white/10 hover:border-amber-300/60'
                  }`}
                >
                  {song.shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="festive-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-bold text-white"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Resume
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="festive-btn-secondary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-snow"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Restart
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="festive-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-snow"
            >
              <Shirt className="h-4 w-4 text-brass" aria-hidden="true" />
              Characters
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="festive-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-snow"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Title
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OutcomeModalProps {
  summary: RunSummary;
  onPlayAgain: () => void;
  onNextLevel: (nextLevelId: number) => void;
  onOpenStory: () => void;
  onOpenWardrobe: () => void;
  onTitle: () => void;
}

export function OutcomeModal({
  summary,
  onPlayAgain,
  onNextLevel,
  onOpenStory,
  onOpenWardrobe,
  onTitle,
}: OutcomeModalProps) {
  const storyWorldCount = LEVELS.filter((l) => !l.endless).length;
  const hasNextLevel = summary.isVictory && summary.levelId < storyWorldCount;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060d1c]/70 p-4">
      <div
        className="game-panel w-full max-w-md rounded-2xl p-6 text-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="outcome-title"
      >
        <div className="text-xs font-bold uppercase tracking-widest text-brass">
          {summary.levelName}
          {summary.isNewBest && ' · New Best!'}
        </div>
        <h2 id="outcome-title" className="font-display mt-1 text-3xl sm:text-4xl font-extrabold text-white">
          {summary.isVictory
            ? summary.bossDefeated && summary.levelId === 6
              ? 'Christmas Saved!'
              : 'World Cleared!'
            : 'Game Over'}
        </h2>

        {summary.isVictory && (
          <div className="mt-3 flex items-center justify-center gap-2" aria-label={`Earned ${summary.stars} of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <StarIcon key={n} filled={summary.stars >= n} className="h-10 w-10" />
            ))}
          </div>
        )}

        {/* 3 crisp tabular stat tiles */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#0c1830]/75 border border-white/10 px-2 py-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-frost/80">Score</div>
            <div className="font-display mt-1 text-xl font-extrabold text-white tabular-nums">
              {summary.score.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl bg-[#0c1830]/75 border border-white/10 px-2 py-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-frost/80">Gifts</div>
            <div className="mt-1 inline-flex items-center justify-center gap-1 font-display text-xl font-extrabold text-white tabular-nums">
              <GiftIcon className="h-4 w-4" />
              {summary.gifts}
            </div>
          </div>
          <div className="rounded-xl bg-[#0c1830]/75 border border-white/10 px-2 py-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-frost/80">Coins</div>
            <div className="mt-1 inline-flex items-center justify-center gap-1 font-display text-xl font-extrabold text-amber-300 tabular-nums">
              <CoinIcon className="h-4 w-4" />
              +{summary.totalCoinsAwarded}
            </div>
          </div>
        </div>

        {/* Adventure stats strip */}
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px] font-bold">
          <div className="rounded-lg bg-[#0c1830]/65 border border-white/10 py-1.5 text-emerald-200 tabular-nums">
            🧒 {summary.childrenRescued}/{summary.childrenTarget}
          </div>
          <div className="rounded-lg bg-[#0c1830]/65 border border-white/10 py-1.5 text-sky-200 tabular-nums">
            ⭐ {summary.enemiesDefeated} KOs
          </div>
          <div className="rounded-lg bg-[#0c1830]/65 border border-white/10 py-1.5 text-amber-200 tabular-nums">
            +{summary.rewardPointsAwarded} pts
          </div>
        </div>

        {/* Named children status for THIS level */}
        {summary.levelChildrenStatus.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {summary.levelChildrenStatus.map((kid) => (
              <span
                key={kid.id}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                  kid.rescuedEver
                    ? 'border-emerald-300/60 bg-emerald-950/70 text-emerald-100'
                    : 'border-amber-300/40 bg-[#0c1830]/80 text-amber-200'
                }`}
              >
                <span aria-hidden="true">{kid.emoji}</span>
                {kid.name}: {kid.rescuedThisRun ? 'Saved! ✓' : kid.rescuedEver ? 'Safe ✓' : 'Locked 🔒'}
              </span>
            ))}
          </div>
        )}

        {summary.bossDefeated && summary.bossName && (
          <div className="mt-2 text-xs font-extrabold text-amber-300">
            👑 Defeated {summary.bossName}!
          </div>
        )}
        {summary.secretsFound > 0 && (
          <div className="mt-1 text-xs font-bold text-emerald-300">
            🗝️ {summary.secretsFound} Secret Room{summary.secretsFound > 1 ? 's' : ''} Solved
          </div>
        )}

        <div className="mt-2.5 text-xs text-frost/90 tabular-nums">
          Best {summary.highScore.toLocaleString()} · Distance {summary.distance}m
          {summary.isVictory && summary.levelBonusCoins > 0 && ` · Bonus +${summary.levelBonusCoins}c`}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {hasNextLevel ? (
            <button
              type="button"
              data-start="true"
              onClick={() => onNextLevel(summary.levelId + 1)}
              className="festive-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-bold text-white"
            >
              Next Level: Lv {summary.levelId + 1}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onPlayAgain}
              className="festive-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-bold text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {summary.isVictory ? 'Play Again' : 'Retry Level'}
            </button>
          )}

          <div className="grid grid-cols-3 gap-2">
            {hasNextLevel ? (
              <button
                type="button"
                onClick={onPlayAgain}
                className="festive-btn-secondary inline-flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold text-snow"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Replay
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="festive-btn-secondary inline-flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold text-snow"
              >
                <Shirt className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                Heroes
              </button>
            )}
            <button
              type="button"
              onClick={onOpenStory}
              className="festive-btn-secondary inline-flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold text-snow"
            >
              <BookOpen className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              Worlds
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="festive-btn-secondary inline-flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold text-snow"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
