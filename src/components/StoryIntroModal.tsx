import { ArrowRight, CheckCircle2, Lock, Play, Shield, Sparkles, X } from 'lucide-react';
import { LEVELS } from '../game/data';
import { getChildrenForLevel } from '../game/rules';
import { WORLD_CHILDREN } from '../game/socialData';

interface StoryIntroModalProps {
  highestUnlockedLevel: number;
  rescuedChildIds: string[];
  onStartWorld: (levelId: number) => void;
  onStartAdventure: () => void;
  onClose: () => void;
}

export function StoryIntroModal({
  highestUnlockedLevel,
  rescuedChildIds,
  onStartWorld,
  onStartAdventure,
  onClose,
}: StoryIntroModalProps) {
  const storyWorlds = LEVELS.filter((l) => !l.endless);
  const totalKids = WORLD_CHILDREN.length;
  const savedTotal = WORLD_CHILDREN.filter((c) => rescuedChildIds.includes(c.id)).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050c1b]/82 p-3 sm:p-6">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-intro-title"
      >
        <div className="relative flex items-start justify-between border-b border-white/10 bg-gradient-to-r from-[#192b4d] via-[#261f47] to-[#13384c] px-5 py-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              World Rescue Map · {savedTotal}/{totalKids} Children Safe
            </div>
            <h2 id="story-intro-title" className="font-display mt-0.5 text-2xl sm:text-3xl font-extrabold text-white">
              Save the Village Children
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-snow hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {/* Clear step-by-step explanation */}
          <div className="rounded-xl border border-amber-300/35 bg-gradient-to-br from-[#0e203d] via-[#1c234d] to-[#123c54] p-4">
            <div className="flex items-center justify-center gap-4 text-3xl sm:text-4xl">
              <span className="stk-float" aria-hidden="true">🎅</span>
              <span className="text-lg text-amber-300" aria-hidden="true">→</span>
              <span className="stk-bounce" aria-hidden="true">👦👧</span>
              <span className="text-lg text-sky-300" aria-hidden="true">→</span>
              <span className="stk-wiggle" aria-hidden="true">👑</span>
            </div>
            <p className="mt-2.5 text-center text-xs sm:text-sm font-medium leading-relaxed text-snow/95">
              Each of the <strong className="text-amber-300">6 levels</strong> holds its own <strong className="text-emerald-300">different kidnapped children</strong> spread apart inside frost cages. Touch a cage, jump through its golden beam, or shoot it with <strong className="text-amber-300">Blast (F)</strong> to rescue that child, then defeat the world boss to unlock the next level!
            </p>
          </div>

          {/* 6-World map showing EVERY unique child per level */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Children Trapped in Each Level
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {storyWorlds.map((lvl) => {
                const unlocked = lvl.id <= highestUnlockedLevel;
                const kids = getChildrenForLevel(lvl.id);
                const savedInWorld = kids.filter((k) => rescuedChildIds.includes(k.id)).length;
                return (
                  <div
                    key={lvl.id}
                    className={`flex flex-col justify-between rounded-xl border p-3 text-left ${
                      unlocked
                        ? 'border-amber-300/40 bg-[#0e1d38]/90'
                        : 'border-white/10 bg-[#0a1428]/65 opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-200">
                          {!unlocked && <Lock className="h-3 w-3 text-frost/60" aria-hidden="true" />}
                          Lv {lvl.id} · {lvl.name}
                        </span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                            savedInWorld === kids.length
                              ? 'bg-emerald-800/80 text-emerald-100'
                              : 'bg-sky-900/80 text-sky-200'
                          }`}
                        >
                          {savedInWorld}/{kids.length} saved
                        </span>
                      </div>

                      {/* Exact unique children for this level */}
                      <div className="mt-2 space-y-1.5">
                        {kids.map((kid) => {
                          const saved = rescuedChildIds.includes(kid.id);
                          return (
                            <div
                              key={kid.id}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1 text-[11px] ${
                                saved
                                  ? 'border-emerald-400/40 bg-emerald-950/55 text-emerald-100'
                                  : 'border-white/10 bg-[#081224]/75 text-snow'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs"
                                  style={{ backgroundColor: kid.coatColor }}
                                  aria-hidden="true"
                                >
                                  {kid.emoji}
                                </span>
                                <span className="font-bold truncate">{kid.name}</span>
                                <span className="text-[10px] text-frost/70 truncate">({kid.keepsake})</span>
                              </div>
                              {saved ? (
                                <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-extrabold text-emerald-300">
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  Saved
                                </span>
                              ) : (
                                <span className="shrink-0 text-[10px] font-bold text-amber-300">
                                  Locked
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 pt-1">
                      {lvl.bossName ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 truncate">
                          <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                          Boss: {lvl.bossName}
                        </span>
                      ) : (
                        <span />
                      )}
                      {unlocked && (
                        <button
                          type="button"
                          onClick={() => onStartWorld(lvl.id)}
                          className="festive-btn-secondary inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold text-white"
                        >
                          <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                          Play Lv {lvl.id}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2.5 border-t border-white/10 bg-[#0d1930]/90 px-5 py-3.5">
          <div className="text-[11px] font-semibold text-frost/85">
            Beat each level&apos;s boss to unlock the next world!
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="festive-btn-secondary rounded-xl px-4 py-2 text-sm font-semibold text-snow"
            >
              Back
            </button>
            <button
              type="button"
              onClick={onStartAdventure}
              className="festive-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-white"
            >
              Begin Rescue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
