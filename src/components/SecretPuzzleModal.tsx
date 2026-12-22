import { useState } from 'react';
import { HelpCircle, KeyRound, Sparkles } from 'lucide-react';
import { PuzzleDef } from '../game/types';

interface SecretPuzzleModalProps {
  puzzle: PuzzleDef;
  onResolve: (solved: boolean) => void;
}

export function SecretPuzzleModal({ puzzle, onResolve }: SecretPuzzleModalProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'wrong' | 'right'>('none');

  const handlePick = (optionId: string) => {
    if (feedback === 'right') return;
    setSelected(optionId);
    if (optionId === puzzle.correctId) {
      setFeedback('right');
    } else {
      setFeedback('wrong');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040a18]/80 p-4">
      <div
        className="game-panel w-full max-w-md rounded-2xl p-5 sm:p-6 text-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="secret-puzzle-title"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Secret Room Discovered
        </div>
        <h2 id="secret-puzzle-title" className="font-display mt-2 text-2xl font-extrabold text-white">
          {puzzle.title}
        </h2>
        <p className="mt-2 text-sm text-snow/90 leading-relaxed">{puzzle.prompt}</p>

        <div className="mt-4 space-y-2">
          {puzzle.options.map((opt) => {
            const isCorrectPick = feedback === 'right' && opt.id === puzzle.correctId;
            const isWrongPick = feedback === 'wrong' && selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${
                  isCorrectPick
                    ? 'border-emerald-300 bg-emerald-700/80 text-white'
                    : isWrongPick
                    ? 'border-rose-400 bg-rose-900/70 text-rose-100'
                    : 'border-amber-300/35 bg-[#0c1830]/80 text-snow hover:border-amber-300'
                }`}
              >
                <span className="text-xl" aria-hidden="true">{opt.emoji}</span>
                <span className="flex-1">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {showHint && (
          <div className="mt-3 rounded-lg bg-[#0c1830]/80 border border-sky-300/30 px-3 py-2 text-xs text-sky-200">
            Hint: {puzzle.hint}
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="mt-3 text-xs font-bold text-rose-300">
            Not quite! Try another rune or peek at the hint.
          </div>
        )}
        {feedback === 'right' && (
          <div className="mt-3 flex flex-col items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Secret Unlocked! +{puzzle.rewardCoins} Coins & +{puzzle.rewardPoints} Pts!
            </div>
            <button
              type="button"
              data-puzzle-next="true"
              onClick={() => onResolve(true)}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 py-2.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
            >
              Next / Continue →
            </button>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Show Hint
          </button>
          <button
            type="button"
            onClick={() => onResolve(false)}
            className="text-xs font-semibold text-frost/80 hover:text-white"
          >
            Skip & Continue Run →
          </button>
        </div>
      </div>
    </div>
  );
}
