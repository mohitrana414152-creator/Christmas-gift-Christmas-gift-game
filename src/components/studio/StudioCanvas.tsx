import React, { useEffect, useRef, useState } from 'react';
import { getCardSizeDef } from '../../studio/data';
import { renderStudioProjectToCanvas } from '../../studio/renderer';
import { CardLayer, StudioProject } from '../../studio/types';

interface StudioCanvasProps {
  project: StudioProject;
  selectedLayerId: string | null;
  tilt3d: boolean;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<CardLayer>) => void;
}

export function StudioCanvas({
  project,
  selectedLayerId,
  tilt3d,
  onSelectLayer,
  onUpdateLayer,
}: StudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dragRef = useRef<{
    mode: 'move' | 'resize';
    layerId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origFontSize: number;
  } | null>(null);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const size = getCardSizeDef(project.sizeId);
  const aspect = size.width / size.height;

  // Render preview at crisp capped resolution (max 720px on longest side for snappy mobile & desktop performance)
  const previewScale = Math.min(1, 680 / Math.max(size.width, size.height));
  const pw = Math.round(size.width * previewScale);
  const ph = Math.round(size.height * previewScale);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    const start = performance.now();

    const drawFrame = async (tSec: number) => {
      if (cancelled) return;
      await renderStudioProjectToCanvas(ctx, project, pw, ph, {
        timeSec: tSec,
        selectedLayerId,
        imageCache: imageCacheRef.current,
      });
    };

    void drawFrame(0);

    // Light 12fps ambient loop only when animated effect is enabled
    if (project.effect !== 'none') {
      let last = 0;
      const tick = (now: number) => {
        if (cancelled) return;
        if (now - last > 85) {
          last = now;
          void drawFrame((now - start) / 1000);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [project, selectedLayerId, pw, ph]);

  const hitTest = (nx: number, ny: number): { layer: CardLayer; mode: 'move' | 'resize' } | null => {
    // Top-most layer first
    for (let i = project.layers.length - 1; i >= 0; i--) {
      const l = project.layers[i];
      const halfW = Math.max(0.06, l.w / 2);
      const halfH = Math.max(0.05, l.h / 2);
      // Resize handle near bottom-right corner of selected layer
      if (l.id === selectedLayerId) {
        const hx = l.x + halfW;
        const hy = l.y + halfH;
        if (Math.hypot(nx - hx, ny - hy) < 0.06) {
          return { layer: l, mode: 'resize' };
        }
      }
      if (Math.abs(nx - l.x) <= halfW && Math.abs(ny - l.y) <= halfH) {
        return { layer: l, mode: 'move' };
      }
    }
    return null;
  };

  const getNormCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      nx: (e.clientX - rect.left) / Math.max(1, rect.width),
      ny: (e.clientY - rect.top) / Math.max(1, rect.height),
      rect,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny } = getNormCoords(e);
    const hit = hitTest(nx, ny);
    if (!hit) {
      onSelectLayer(null);
      return;
    }
    onSelectLayer(hit.layer.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: hit.mode,
      layerId: hit.layer.id,
      startX: nx,
      startY: ny,
      origX: hit.layer.x,
      origY: hit.layer.y,
      origW: hit.layer.w,
      origH: hit.layer.h,
      origFontSize: hit.layer.fontSize ?? 48,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny } = getNormCoords(e);
    if (tilt3d && !dragRef.current) {
      setTilt({
        rx: (0.5 - ny) * 14,
        ry: (nx - 0.5) * 14,
      });
    }
    const drag = dragRef.current;
    if (!drag) return;
    const dx = nx - drag.startX;
    const dy = ny - drag.startY;
    if (drag.mode === 'move') {
      const nextX = Math.max(0.05, Math.min(0.95, drag.origX + dx));
      const nextY = Math.max(0.05, Math.min(0.95, drag.origY + dy));
      // Gentle snap-to-center guide
      const snappedX = Math.abs(nextX - 0.5) < 0.025 ? 0.5 : nextX;
      onUpdateLayer(drag.layerId, { x: snappedX, y: nextY });
    } else {
      const scale = Math.max(0.4, Math.min(2.2, (drag.origW + dx * 2) / Math.max(0.08, drag.origW)));
      onUpdateLayer(drag.layerId, {
        w: Math.max(0.1, Math.min(0.95, drag.origW * scale)),
        h: Math.max(0.06, Math.min(0.85, drag.origH * scale)),
        fontSize: Math.max(16, Math.min(140, Math.round(drag.origFontSize * scale))),
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      className="relative flex w-full items-center justify-center p-2"
      style={{ perspective: '1100px' }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        className="relative overflow-hidden rounded-xl border border-amber-300/45 shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out"
        style={{
          maxWidth: '100%',
          maxHeight: '58vh',
          aspectRatio: `${aspect}`,
          transform: tilt3d ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` : 'none',
          transformStyle: 'preserve-3d',
        }}
      >
        <canvas
          ref={canvasRef}
          width={pw}
          height={ph}
          data-testid="studio-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
          style={{
            width: '100%',
            height: '100%',
            maxHeight: '58vh',
            objectFit: 'contain',
          }}
        />
        {tilt3d && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-amber-200/20"
          />
        )}
      </div>
    </div>
  );
}
