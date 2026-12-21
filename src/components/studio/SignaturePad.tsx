import React, { useRef, useState } from 'react';
import { Check, Eraser } from 'lucide-react';

interface SignaturePadProps {
  onSaveSignature: (dataUrl: string) => void;
}

const INKS = ['#fde047', '#ffffff', '#0f172a', '#e11d48'];

export function SignaturePad({ onSaveSignature }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [ink, setInk] = useState('#fde047');
  const [hasStroke, setHasStroke] = useState(false);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * e.currentTarget.height,
    };
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const p = getPos(e);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    setHasStroke(true);
  };

  const up = () => {
    drawingRef.current = false;
  };

  const clear = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    setHasStroke(false);
  };

  const save = () => {
    if (!canvasRef.current || !hasStroke) return;
    onSaveSignature(canvasRef.current.toDataURL('image/png'));
    clear();
  };

  return (
    <div className="space-y-2 rounded-xl border border-white/15 bg-[#0c1830]/80 p-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Personal Signature
        </span>
        <div className="flex items-center gap-1.5">
          {INKS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setInk(c)}
              aria-label={`Ink color ${c}`}
              className={`h-5 w-5 rounded-full border-2 ${ink === c ? 'border-amber-300 scale-110' : 'border-white/30'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={420}
        height={130}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="w-full h-24 rounded-lg border border-dashed border-white/30 bg-[#172848] touch-none cursor-crosshair"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-frost hover:bg-white/10"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
        <button
          type="button"
          disabled={!hasStroke}
          onClick={save}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold ${
            hasStroke
              ? 'festive-btn-primary text-white'
              : 'bg-white/10 text-frost/45 cursor-not-allowed'
          }`}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Add Signature to Card
        </button>
      </div>
    </div>
  );
}
