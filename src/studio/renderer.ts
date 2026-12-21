import { getCardSizeDef } from './data';
import {
  CardEffectId,
  CardLayer,
  CollageLayoutId,
  FrameStyleId,
  PhotoFilters,
  StudioProject,
} from './types';

export interface SlotRect {
  x: number; // normalized 0..1
  y: number;
  w: number;
  h: number;
  rotDeg?: number;
  polaroid?: boolean;
}

export function getCollageSlotRects(layout: CollageLayoutId): SlotRect[] {
  switch (layout) {
    case 'single':
      return [{ x: 0.14, y: 0.24, w: 0.72, h: 0.52 }];
    case 'duo_side':
      return [
        { x: 0.08, y: 0.26, w: 0.41, h: 0.54 },
        { x: 0.51, y: 0.26, w: 0.41, h: 0.54 },
      ];
    case 'duo_split':
      return [
        { x: 0.12, y: 0.24, w: 0.76, h: 0.27 },
        { x: 0.12, y: 0.53, w: 0.76, h: 0.27 },
      ];
    case 'trio':
      return [
        { x: 0.08, y: 0.25, w: 0.43, h: 0.55 },
        { x: 0.53, y: 0.25, w: 0.39, h: 0.265 },
        { x: 0.53, y: 0.535, w: 0.39, h: 0.265 },
      ];
    case 'quad_grid':
      return [
        { x: 0.09, y: 0.25, w: 0.4, h: 0.265 },
        { x: 0.51, y: 0.25, w: 0.4, h: 0.265 },
        { x: 0.09, y: 0.535, w: 0.4, h: 0.265 },
        { x: 0.51, y: 0.535, w: 0.4, h: 0.265 },
      ];
    case 'polaroid_stack':
      return [
        { x: 0.11, y: 0.27, w: 0.42, h: 0.49, rotDeg: -6, polaroid: true },
        { x: 0.47, y: 0.29, w: 0.42, h: 0.49, rotDeg: 6, polaroid: true },
      ];
  }
}

export function buildFilterCss(f: PhotoFilters): string {
  return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) blur(${f.blur}px) sepia(${f.sepia}%) grayscale(${f.grayscale}%)`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  offsetX = 0,
  offsetY = 0,
  zoom = 1
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih) * Math.max(1, zoom);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = Math.max(0, Math.min(iw - sw, (iw - sw) * (0.5 + offsetX)));
  const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * (0.5 + offsetY)));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawFrame(ctx: CanvasRenderingContext2D, w: number, h: number, style: FrameStyleId): void {
  if (style === 'none') return;
  const pad = Math.min(w, h) * 0.036;
  ctx.save();
  if (style === 'gold_royal') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.5, '#d97706');
    g.addColorStop(1, '#fde047');
    ctx.strokeStyle = g;
    ctx.lineWidth = Math.max(6, w * 0.012);
    roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 24);
    ctx.stroke();
    ctx.lineWidth = Math.max(2, w * 0.003);
    ctx.globalAlpha = 0.72;
    roundRect(ctx, pad * 1.5, pad * 1.5, w - pad * 3, h - pad * 3, 16);
    ctx.stroke();
  } else if (style === 'frost_crystal') {
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.lineWidth = Math.max(6, w * 0.012);
    roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 28);
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 12]);
    roundRect(ctx, pad * 1.45, pad * 1.45, w - pad * 2.9, h - pad * 2.9, 20);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (style === 'festive_ribbon') {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = Math.max(10, w * 0.018);
    ctx.strokeRect(pad * 0.6, pad * 0.6, w - pad * 1.2, h - pad * 1.2);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad * 1.15, pad * 1.15, w - pad * 2.3, h - pad * 2.3);
  } else if (style === 'polaroid_white') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = Math.max(14, w * 0.025);
    ctx.strokeRect(pad * 0.5, pad * 0.5, w - pad, h - pad);
  } else if (style === 'floral_arch') {
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = Math.max(5, w * 0.009);
    roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, Math.min(w, h) * 0.14);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    for (const [cx, cy] of [
      [pad, pad],
      [w - pad, pad],
      [pad, h - pad],
      [w - pad, h - pad],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(8, w * 0.014), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'modern_sleek') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(4, w * 0.006);
    roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 20);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawEffectParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  effect: CardEffectId,
  timeSec: number
): void {
  if (effect === 'none') return;
  const count = 24;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = (i * 9301 + 49297) % 233280;
    const fx = (seed / 233280) * w;
    const baseY = ((i * 137) % 100) / 100;
    const speed = 0.08 + (i % 5) * 0.03;
    const fy = ((baseY + timeSec * speed) % 1) * h;
    const sway = Math.sin(timeSec * 1.8 + i) * 18;
    const sz = Math.max(6, (w / 1080) * (10 + (i % 4) * 5));

    if (effect === 'snow') {
      ctx.fillStyle = `rgba(255,255,255,${0.45 + (i % 3) * 0.2})`;
      ctx.beginPath();
      ctx.arc(fx + sway, fy, sz * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect === 'sparkles') {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 3.2 + i));
      ctx.globalAlpha = a;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
      ctx.font = `${sz * 1.8}px sans-serif`;
      ctx.fillText('✦', fx, ((baseY * h + Math.sin(timeSec + i) * 14) + h) % h);
    } else if (effect === 'confetti') {
      const colors = ['#fde047', '#fb7185', '#34d399', '#38bdf8', '#c084fc'];
      ctx.fillStyle = colors[i % colors.length];
      ctx.save();
      ctx.translate(fx + sway, fy);
      ctx.rotate(timeSec * 2 + i);
      ctx.fillRect(-sz * 0.5, -sz * 0.28, sz, sz * 0.56);
      ctx.restore();
    } else if (effect === 'hearts') {
      ctx.globalAlpha = 0.55 + (i % 3) * 0.14;
      ctx.font = `${sz * 1.9}px sans-serif`;
      ctx.fillText(i % 2 === 0 ? '❤️' : '💖', fx + sway, h - fy);
    } else if (effect === 'diyas') {
      const a = 0.45 + 0.5 * Math.abs(Math.sin(timeSec * 4 + i));
      const gr = ctx.createRadialGradient(fx, baseY * h, 1, fx, baseY * h, sz * 2.4);
      gr.addColorStop(0, `rgba(253, 224, 71, ${a})`);
      gr.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(fx, baseY * h, sz * 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect === 'petals') {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 113, 133, 0.72)' : 'rgba(254, 205, 211, 0.72)';
      ctx.save();
      ctx.translate(fx + sway, fy);
      ctx.rotate(timeSec * 1.6 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 0.7, sz * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${line} ${words[i]}`;
      if (ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  return lines;
}

export async function renderStudioProjectToCanvas(
  ctx: CanvasRenderingContext2D,
  project: StudioProject,
  targetW: number,
  targetH: number,
  options?: {
    timeSec?: number;
    selectedLayerId?: string | null;
    printMarks?: boolean;
    imageCache?: Map<string, HTMLImageElement>;
  }
): Promise<void> {
  const timeSec = options?.timeSec ?? 0;
  const cache = options?.imageCache ?? new Map<string, HTMLImageElement>();

  const getCached = async (src: string | null | undefined): Promise<HTMLImageElement | null> => {
    if (!src) return null;
    if (cache.has(src)) return cache.get(src)!;
    const loaded = await loadImage(src);
    if (loaded) cache.set(src, loaded);
    return loaded;
  };

  ctx.save();
  ctx.clearRect(0, 0, targetW, targetH);

  // 1. Background gradient
  const grad = ctx.createLinearGradient(0, 0, targetW, targetH);
  grad.addColorStop(0, project.bgGradient[0]);
  grad.addColorStop(1, project.bgGradient[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, targetW, targetH);

  // Subtle decorative spotlight aura
  const spot = ctx.createRadialGradient(
    targetW * 0.5,
    targetH * 0.35,
    targetW * 0.05,
    targetW * 0.5,
    targetH * 0.45,
    Math.max(targetW, targetH) * 0.65
  );
  spot.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, targetW, targetH);

  // 2. Optional background photo
  if (project.bgImageDataUrl) {
    const bgImg = await getCached(project.bgImageDataUrl);
    if (bgImg) {
      ctx.save();
      ctx.filter = buildFilterCss(project.photoFilters);
      drawCoverImage(ctx, bgImg, 0, 0, targetW, targetH);
      ctx.restore();
      if (project.bgDim > 0) {
        ctx.fillStyle = `rgba(6, 13, 28, ${project.bgDim})`;
        ctx.fillRect(0, 0, targetW, targetH);
      }
    }
  }

  // 3. Collage Slots (renders only if layout has photos OR user selected a multi-photo layout)
  const slotRects = getCollageSlotRects(project.collageLayout);
  const showEmptySlots = project.collageLayout !== 'single';
  for (let i = 0; i < slotRects.length; i++) {
    const sr = slotRects[i];
    const slot = project.collageSlots[i];
    const hasImg = Boolean(slot?.imageDataUrl);
    if (!hasImg && !showEmptySlots) continue;

    const sx = sr.x * targetW;
    const sy = sr.y * targetH;
    const sw = sr.w * targetW;
    const sh = sr.h * targetH;

    ctx.save();
    if (sr.rotDeg) {
      ctx.translate(sx + sw / 2, sy + sh / 2);
      ctx.rotate((sr.rotDeg * Math.PI) / 180);
      ctx.translate(-(sx + sw / 2), -(sy + sh / 2));
    }

    // Drop shadow behind photo card
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = Math.max(8, targetW * 0.02);
    ctx.shadowOffsetY = Math.max(4, targetH * 0.01);

    if (sr.polaroid) {
      const pPad = Math.max(8, sw * 0.055);
      const bPad = Math.max(20, sh * 0.12);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, sx - pPad, sy - pPad, sw + pPad * 2, sh + pPad + bPad, 10);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      roundRect(ctx, sx, sy, sw, sh, 16);
      ctx.fill();
    }
    ctx.shadowColor = 'transparent';

    if (hasImg && slot?.imageDataUrl) {
      const img = await getCached(slot.imageDataUrl);
      if (img) {
        ctx.save();
        roundRect(ctx, sx, sy, sw, sh, sr.polaroid ? 4 : 16);
        ctx.clip();
        ctx.filter = buildFilterCss(project.photoFilters);
        drawCoverImage(ctx, img, sx, sy, sw, sh, slot.offsetX, slot.offsetY, slot.zoom);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = Math.max(2, targetW * 0.004);
      ctx.setLineDash([12, 8]);
      roundRect(ctx, sx, sy, sw, sh, sr.polaroid ? 4 : 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.font = `700 ${Math.max(14, Math.round(targetW * 0.024))}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Photo ${i + 1}`, sx + sw / 2, sy + sh / 2);
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. Decorative frame & ambient animated effects
  drawFrame(ctx, targetW, targetH, project.frameStyle);
  drawEffectParticles(ctx, targetW, targetH, project.effect, timeSec);

  // 5. Foreground draggable layers
  const scaleFactor = targetW / 1080;
  for (const layer of project.layers) {
    await drawLayer(ctx, layer, targetW, targetH, scaleFactor, getCached, options?.selectedLayerId === layer.id);
  }

  // 6. Optional Print-Ready crop marks & safe fold lines
  if (options?.printMarks) {
    const m = Math.round(Math.min(targetW, targetH) * 0.032);
    const len = Math.round(m * 0.65);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    // 4 corner crop ticks
    for (const [cx, cy, dx, dy] of [
      [m, m, 1, 1],
      [targetW - m, m, -1, 1],
      [m, targetH - m, 1, -1],
      [targetW - m, targetH - m, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * len);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * len, cy);
      ctx.stroke();
    }
    ctx.font = '700 18px "DM Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.textAlign = 'right';
    ctx.fillText('PRINT-READY CROP GUIDE', targetW - m - 8, targetH - m + 20);
    ctx.restore();
  }

  ctx.restore();
}

async function drawLayer(
  ctx: CanvasRenderingContext2D,
  layer: CardLayer,
  targetW: number,
  targetH: number,
  scaleFactor: number,
  getCached: (src: string | null | undefined) => Promise<HTMLImageElement | null>,
  selected: boolean
): Promise<void> {
  const cx = layer.x * targetW;
  const cy = layer.y * targetH;
  const lw = layer.w * targetW;
  const lh = layer.h * targetH;

  ctx.save();
  ctx.globalAlpha = layer.opacity;
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);

  if (layer.kind === 'text' && layer.text) {
    const fSize = Math.max(12, Math.round((layer.fontSize ?? 48) * scaleFactor));
    const fontFamily = layer.font ?? 'DM Sans';
    ctx.font = `${layer.fontWeight ?? '700'} ${fSize}px "${fontFamily}", "Noto Sans Devanagari", serif`;
    ctx.textAlign = layer.align ?? 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapTextLines(ctx, layer.text, Math.max(60, lw));
    const lineH = fSize * 1.24;
    const totalH = lines.length * lineH;
    const startY = -totalH / 2 + lineH / 2;

    if (layer.bgColor) {
      ctx.fillStyle = layer.bgColor;
      roundRect(ctx, -lw / 2 - 12, -totalH / 2 - 8, lw + 24, totalH + 16, 14);
      ctx.fill();
    }

    if (layer.shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = Math.max(4, fSize * 0.16);
      ctx.shadowOffsetY = Math.max(2, fSize * 0.06);
    }
    ctx.fillStyle = layer.color ?? '#ffffff';
    const tx = layer.align === 'left' ? -lw / 2 : layer.align === 'right' ? lw / 2 : 0;
    lines.forEach((line, idx) => {
      ctx.fillText(line, tx, startY + idx * lineH);
    });
  } else if (layer.kind === 'sticker' && layer.content) {
    const sSize = Math.max(24, Math.round((layer.fontSize ?? 72) * scaleFactor));
    ctx.font = `${sSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = Math.max(4, sSize * 0.1);
    ctx.fillText(layer.content, 0, 0);
  } else if ((layer.kind === 'photo' || layer.kind === 'signature') && layer.content) {
    const img = await getCached(layer.content);
    if (img) {
      if (layer.kind === 'photo') {
        ctx.save();
        roundRect(ctx, -lw / 2, -lh / 2, lw, lh, (layer.borderRadius ?? 14) * scaleFactor);
        ctx.clip();
        if (layer.filters) ctx.filter = buildFilterCss(layer.filters);
        drawCoverImage(ctx, img, -lw / 2, -lh / 2, lw, lh);
        ctx.restore();
      } else {
        ctx.drawImage(img, -lw / 2, -lh / 2, lw, lh);
      }
    }
  } else if (layer.kind === 'qr' && layer.qrDataUrl) {
    const img = await getCached(layer.qrDataUrl);
    if (img) {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -lw / 2 - 6, -lh / 2 - 6, lw + 12, lh + 12, 12);
      ctx.fill();
      ctx.drawImage(img, -lw / 2, -lh / 2, lw, lh);
    }
  }

  if (selected) {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(2, 3 * scaleFactor);
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(-lw / 2 - 4, -lh / 2 - 4, lw + 8, lh + 8);
    ctx.setLineDash([]);
    // Corner resize handle indicator
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(lw / 2 + 4, lh / 2 + 4, Math.max(6, 9 * scaleFactor), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export async function exportProjectToBlob(
  project: StudioProject,
  options?: { printMarks?: boolean; mimeType?: 'image/png' | 'image/jpeg'; quality?: number }
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const size = getCardSizeDef(project.sizeId);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d')!;
  await renderStudioProjectToCanvas(ctx, project, size.width, size.height, {
    timeSec: 0,
    printMarks: Boolean(options?.printMarks),
  });
  const mimeType = options?.mimeType ?? 'image/png';
  const quality = options?.quality ?? 0.94;
  const dataUrl = canvas.toDataURL(mimeType, quality);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image export failed'))),
      mimeType,
      quality
    );
  });
  return { blob, dataUrl, width: size.width, height: size.height };
}
