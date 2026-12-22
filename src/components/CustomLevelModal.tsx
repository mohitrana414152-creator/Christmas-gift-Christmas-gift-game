import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CloudUpload, Play, Sparkles } from 'lucide-react';
import { createCustomLevel } from '../game/rules';
import { CustomLevelDef, PlayerProgress } from '../game/types';

interface CustomLevelModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onUpdateProgress: (next: PlayerProgress) => void;
  onPlayCustomLevel: (level: CustomLevelDef) => void;
  onShowToast: (msg: string) => void;
}

type Step = 'upload' | 'generating' | 'preview';

export function CustomLevelModal({
  progress,
  onClose,
  onUpdateProgress,
  onPlayCustomLevel,
  onShowToast,
}: CustomLevelModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState<Step>('upload');
  const [imageSrc, setImageSrc] = useState<string>('');
  const [levelName, setLevelName] = useState('Magic Snow Realm');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [genPct, setGenPct] = useState(0);
  const [createdLevel, setCreatedLevel] = useState<CustomLevelDef | null>(null);

  useEffect(() => {
    if (step !== 'generating') return;
    setGenPct(12);
    const id = window.setInterval(() => {
      setGenPct((prev) => {
        if (prev >= 100) {
          window.clearInterval(id);
          return 100;
        }
        return Math.min(100, prev + 16);
      });
    }, 260);
    return () => window.clearInterval(id);
  }, [step]);

  useEffect(() => {
    if (step === 'generating' && genPct >= 100) {
      const doneTimer = window.setTimeout(() => {
        const src = imageSrc || '/assets/aistudio/08_level_preview_658f71f4.png';
        const res = createCustomLevel(progress, levelName, src, difficulty);
        onUpdateProgress(res.progress);
        setCreatedLevel(res.level);
        setStep('preview');
        onShowToast(`Custom level "${res.level.name}" is ready to play!`);
      }, 350);
      return () => window.clearTimeout(doneTimer);
    }
  }, [step, genPct, imageSrc, levelName, difficulty, onUpdateProgress, onShowToast, progress]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    if (baseName) setLevelName(baseName.slice(0, 26));
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = () => {
    setStep('generating');
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#040a16]/90 p-3 sm:p-5 backdrop-blur-sm select-none">
      <div
        className="relative flex flex-col w-full max-w-md max-h-[92vh] rounded-3xl border-2 border-purple-400/40 bg-[#071124] shadow-2xl overflow-hidden text-white"
        role="dialog"
        aria-modal="true"
        aria-label="Custom Photo Level Generator"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-[#060e1e]/95 border-b border-white/10">
          <button
            type="button"
            onClick={step === 'preview' ? () => setStep('upload') : onClose}
            aria-label="Back"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-lg font-black">
            {step === 'upload' && 'Upload Image'}
            {step === 'generating' && 'Generating Level'}
            {step === 'preview' && 'Level Preview'}
          </h2>
          <div className="w-9" />
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {step === 'upload' && (
            <>
              {/* Dashed Upload Box matching Screenshot 06 */}
              <div
                onClick={() => fileRef.current?.click()}
                className="cursor-pointer flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-400/45 bg-[#0a1833]/80 p-6 text-center hover:border-amber-300/70 transition"
              >
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt="Selected level background"
                    className="h-36 w-full object-cover rounded-xl mb-3 border border-white/15"
                  />
                ) : (
                  <CloudUpload className="h-12 w-12 text-sky-300/80 mb-2" />
                )}
                <div className="font-bold text-sm text-white">
                  {imageSrc ? 'Photo Ready!' : 'Upload an Image'}
                </div>
                <div className="text-xs text-frost/65 mb-4">(JPG, PNG)</div>
                <span className="inline-flex items-center rounded-xl bg-gradient-to-b from-red-500 to-red-700 px-6 py-2.5 text-sm font-black uppercase tracking-wide text-white shadow-lg">
                  Choose Image
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="hidden"
                />
              </div>

              {/* Name & Difficulty */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-frost/80 block mb-1">
                    Level Name
                  </label>
                  <input
                    type="text"
                    value={levelName}
                    onChange={(e) => setLevelName(e.target.value)}
                    placeholder="My Snowy Realm"
                    className="w-full rounded-xl bg-[#0d1c38] border border-white/15 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-frost/80 block mb-1">
                    Difficulty
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`rounded-xl py-2 text-xs font-black border transition ${
                          difficulty === d
                            ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                            : 'border-white/10 bg-black/25 text-frost/75 hover:border-white/30'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-xs text-frost/75 space-y-1 px-1">
                <div className="font-bold text-white">Tips:</div>
                <div>• Image should be clear</div>
                <div>• Better results with high quality</div>
              </div>

              <button
                type="button"
                data-generate-level="true"
                onClick={handleGenerate}
                className="mt-auto w-full rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 py-3.5 text-base font-black uppercase tracking-wider text-white shadow-[0_6px_0_#047857] hover:brightness-110 active:translate-y-0.5 transition"
              >
                Generate Level
              </button>
            </>
          )}

          {step === 'generating' && (
            /* Cosmic Santa Portal matching Screenshot 07 */
            <div className="flex flex-col items-center justify-center py-4 gap-4 text-center">
              <div className="relative h-56 w-56 rounded-full overflow-hidden border-2 border-purple-300/60 shadow-[0_0_45px_rgba(168,85,247,0.55)]">
                <img
                  src="/assets/aistudio/07_generating_level_9f618cc1.png"
                  alt="Generating custom level portal"
                  className="h-full w-full object-cover object-center scale-[1.28]"
                />
              </div>

              <div>
                <div className="font-display text-lg font-black text-white">
                  Analyzing Image...
                </div>
                <div className="text-xs text-frost/75 mt-0.5">Please wait</div>
              </div>

              <div className="w-full h-4 rounded-full bg-black/50 border border-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 via-lime-400 to-emerald-500 transition-[width] duration-200 rounded-full"
                  style={{ width: `${genPct}%` }}
                />
              </div>
              <div className="font-display text-xl font-black text-white tabular-nums">
                {genPct}%
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3.5 py-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Almost ready! Your level is being built.</span>
              </div>
            </div>
          )}

          {step === 'preview' && createdLevel && (
            /* Level Preview matching Screenshot 08 */
            <div className="flex flex-col gap-4">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-amber-400/45 shadow-xl">
                <img
                  src={createdLevel.imageSrc}
                  alt={createdLevel.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3">
                  <div className="font-display text-lg font-black text-white">
                    {createdLevel.name}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl bg-[#0d1c38] border border-white/10 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-frost/65">
                    Difficulty
                  </div>
                  <div className="font-display text-base font-black text-amber-300 mt-0.5">
                    {createdLevel.difficulty}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0d1c38] border border-white/10 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-frost/65">
                    Objects Placed
                  </div>
                  <div className="font-display text-base font-black text-cyan-300 mt-0.5">
                    {createdLevel.objectCount} Gifts & Gems
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPlayCustomLevel(createdLevel)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-yellow-600 py-3.5 text-base font-black uppercase tracking-wider text-slate-950 shadow-lg hover:scale-[1.02] active:scale-95 transition"
              >
                <Play className="h-5 w-5 fill-current" />
                Play Level
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
