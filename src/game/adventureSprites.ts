import { BossKind, ObstacleKind, WorldChildDef, WorldTheme } from './types';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawCandyBlast(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 12);

  // Outer golden glow halo
  ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Spinning star projectile
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#c82333';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawChildCage(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  freed: boolean,
  child: WorldChildDef,
  time: number
): void {
  ctx.save();
  ctx.translate(x, groundY);

  const bob = freed ? Math.abs(Math.sin(time * 8)) * 12 : Math.sin(time * 3.5) * 1.5;
  // Shadow
  ctx.fillStyle = 'rgba(10, 20, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 32, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -bob);
  // Boots
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-10, -8, 8, 8);
  ctx.fillRect(2, -8, 8, 8);
  // Body coat (unique per child!)
  ctx.fillStyle = child.coatColor;
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 2;
  rr(ctx, -13, -34, 26, 28, 7);
  ctx.fill();
  ctx.stroke();
  // Scarf (unique per child!)
  ctx.fillStyle = child.scarfColor;
  rr(ctx, -13, -35, 26, 6, 3);
  ctx.fill();
  ctx.fillRect(4, -30, 5, 11);
  // Waving arms!
  const wave = Math.sin(time * (freed ? 12 : 6)) * 0.45;
  ctx.save();
  ctx.translate(-12, -26);
  ctx.rotate(-0.8 + wave);
  ctx.fillStyle = child.coatColor;
  rr(ctx, -4, -14, 8, 16, 4);
  ctx.fill();
  ctx.fillStyle = child.skinTone;
  ctx.beginPath();
  ctx.arc(0, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(12, -26);
  ctx.rotate(0.8 - wave);
  ctx.fillStyle = child.coatColor;
  rr(ctx, -4, -14, 8, 16, 4);
  ctx.fill();
  ctx.fillStyle = child.skinTone;
  ctx.beginPath();
  ctx.arc(0, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head (unique skin tone & hair)
  ctx.fillStyle = child.skinTone;
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -45, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Side hair tufts
  ctx.fillStyle = child.hairColor;
  ctx.beginPath();
  ctx.arc(-9.5, -46, 3.5, 0, Math.PI * 2);
  ctx.arc(9.5, -46, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-4, -46, 1.8, 0, Math.PI * 2);
  ctx.arc(4, -46, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
  ctx.beginPath();
  ctx.arc(-6.5, -43, 2.2, 0, Math.PI * 2);
  ctx.arc(6.5, -43, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Smile
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -43, 4, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // Cozy bobble hat (unique per child!)
  ctx.fillStyle = child.hatColor;
  ctx.beginPath();
  ctx.arc(0, -48, 11.5, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  rr(ctx, -12, -52, 24, 5, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -61, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (!freed) {
    // Glowing rescue beacon beam rising gently behind cage so player never misses it
    ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.fillRect(-20, -160, 40, 160);

    // Ice-crystal cage bars around the child
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    rr(ctx, -28, -76, 56, 76, 8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.18)';
    ctx.fill();

    for (const bx of [-15, 0, 15]) {
      ctx.beginPath();
      ctx.moveTo(bx, -76);
      ctx.lineTo(bx, 0);
      ctx.stroke();
    }
    // Golden lock pulse inviting player to Touch or Blast!
    const pulse = 0.85 + Math.sin(time * 7) * 0.15;
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -34, 8.5 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floating named rescue callout badge
    const callY = -92 - Math.sin(time * 6) * 3;
    ctx.font = '800 13px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    const label = `SAVE ${child.name.toUpperCase()}!`;
    const pillW = Math.max(82, ctx.measureText(label).width + 18);
    ctx.fillStyle = 'rgba(12, 24, 48, 0.9)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    rr(ctx, -pillW / 2, callY - 14, pillW, 20, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillText(label, 0, callY + 1);
  } else {
    // Freed celebration name badge floating up
    const floatY = -88 - ((time * 22) % 24);
    ctx.font = '800 13px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#86efac';
    ctx.strokeStyle = '#0c1830';
    ctx.lineWidth = 3.5;
    ctx.strokeText(`♥ ${child.name.toUpperCase()} SAVED!`, 0, floatY);
    ctx.fillText(`♥ ${child.name.toUpperCase()} SAVED!`, 0, floatY);
  }

  ctx.restore();
}

export function drawCheckpointFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  lit: boolean,
  time: number
): void {
  ctx.save();
  ctx.translate(x, groundY);
  // Pole
  ctx.fillStyle = '#334155';
  ctx.fillRect(-4, -108, 8, 108);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-4, -108, 3, 108);

  // Pennant flag waving
  const wave = Math.sin(time * 6) * 4;
  ctx.fillStyle = lit ? '#22c55e' : '#64748b';
  ctx.strokeStyle = lit ? '#fde047' : '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -104);
  ctx.lineTo(54, -92 + wave);
  ctx.lineTo(4, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lantern globe on top
  if (lit) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.beginPath();
    ctx.arc(0, -114, 24 + Math.sin(time * 5) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#fde047' : '#94a3b8';
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -114, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 10px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = lit ? '#fde047' : '#e2e8f0';
  ctx.fillText(lit ? 'SAVED' : 'CHECK', 26, -86 + wave * 0.4);
  ctx.restore();
}

export function drawSecretPortal(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, groundY);
  const pulse = 0.85 + Math.sin(time * 5) * 0.15;

  // Mystic golden-emerald aura
  ctx.fillStyle = `rgba(167, 139, 250, ${0.22 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(0, -52, 46 * pulse, 64 * pulse, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stone/candy arch
  ctx.fillStyle = '#3b1d5e';
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -48, 30, Math.PI, 0);
  ctx.lineTo(30, 0);
  ctx.lineTo(-30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Swirling inner portal vortex
  ctx.fillStyle = '#a78bfa';
  ctx.beginPath();
  ctx.arc(0, -44, 21, Math.PI, 0);
  ctx.lineTo(21, 0);
  ctx.lineTo(-21, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -42, 11 + Math.sin(time * 7) * 2.5, time * 2, time * 2 + Math.PI * 1.4);
  ctx.stroke();

  ctx.font = '800 11px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = 3;
  ctx.strokeText('SECRET?', 0, -90);
  ctx.fillText('SECRET?', 0, -90);
  ctx.restore();
}

export function drawNewEnemy(
  ctx: CanvasRenderingContext2D,
  kind: Extract<ObstacleKind, 'frost_goblin' | 'ice_bat' | 'candy_knight'>,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
  groundY: number
): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();

  if (kind === 'frost_goblin') {
    const hop = Math.abs(Math.sin(time * 7 + x * 0.05)) * 5;
    ctx.fillStyle = 'rgba(10, 20, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, groundY - hop);
    // Spiky frost goblin body
    ctx.fillStyle = '#22c1dc';
    ctx.strokeStyle = '#083344';
    ctx.lineWidth = 2.2;
    rr(ctx, -18, -42, 36, 36, 12);
    ctx.fill();
    ctx.stroke();
    // Pointy ears
    ctx.beginPath();
    ctx.moveTo(-16, -34);
    ctx.lineTo(-28, -44);
    ctx.lineTo(-10, -40);
    ctx.moveTo(16, -34);
    ctx.lineTo(28, -44);
    ctx.lineTo(10, -40);
    ctx.fill();
    ctx.stroke();
    // Mischievous glowing eyes
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-6, -28, 4.5, 0, Math.PI * 2);
    ctx.arc(6, -28, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-7, -28, 2, 0, Math.PI * 2);
    ctx.arc(5, -28, 2, 0, Math.PI * 2);
    ctx.fill();
    // Grumpy toothy grin
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, -18, 14, 4);
    // Boots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-13, -7, 10, 7);
    ctx.fillRect(3, -7, 10, 7);
  } else if (kind === 'ice_bat') {
    const flap = Math.sin(time * 14 + x * 0.06) * 14;
    ctx.translate(cx, cy);
    // Wings
    ctx.fillStyle = '#60a5fa';
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-24, -18 + flap, -34, -2 + flap * 0.6);
    ctx.quadraticCurveTo(-20, 8, -6, 6);
    ctx.moveTo(6, 0);
    ctx.quadraticCurveTo(24, -18 + flap, 34, -2 + flap * 0.6);
    ctx.quadraticCurveTo(20, 8, 6, 6);
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glowing eyes
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-5, 0, 2.8, 0, Math.PI * 2);
    ctx.arc(4, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'candy_knight') {
    ctx.fillStyle = 'rgba(10, 20, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(cx, groundY);
    // Armored gingerbread body
    ctx.fillStyle = '#a16207';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.4;
    rr(ctx, -18, -50, 36, 44, 10);
    ctx.fill();
    ctx.stroke();
    // White icing chest stripe
    ctx.strokeStyle = '#fff1f2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -30);
    ctx.lineTo(12, -30);
    ctx.stroke();
    // Peppermint shield
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-16, -24, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head + candy crown
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -56, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-9, -66);
    ctx.lineTo(0, -76);
    ctx.lineTo(9, -66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-4, -56, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -56, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBoss(
  ctx: CanvasRenderingContext2D,
  kind: BossKind,
  x: number,
  groundY: number,
  hitFlash: number,
  telegraph: number,
  time: number
): void {
  const bob = Math.sin(time * 3.5) * 8;
  ctx.save();
  ctx.translate(x, groundY + bob);

  // Boss shadow on ground
  ctx.fillStyle = 'rgba(8, 16, 36, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 4 - bob, 56, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Telegraph aura when boss is about to fire!
  if (telegraph > 0.05) {
    ctx.fillStyle = `rgba(125, 211, 252, ${0.18 + telegraph * 0.3})`;
    ctx.beginPath();
    ctx.arc(0, -78, 72 + telegraph * 16, 0, Math.PI * 2);
    ctx.fill();
  }

  const palette: Record<BossKind, { body: string; trim: string; accent: string; crown: string }> = {
    snow_golem: { body: '#e2eef8', trim: '#94b8d8', accent: '#38bdf8', crown: '#64748b' },
    frost_stag: { body: '#3b82f6', trim: '#bfdbfe', accent: '#34d399', crown: '#e0f2fe' },
    crystal_yeti: { body: '#67e8f9', trim: '#0e7490', accent: '#ffffff', crown: '#22d3ee' },
    gingerbread_knight: { body: '#b45309', trim: '#fef3c7', accent: '#e11d48', crown: '#facc15' },
    blizzard_dragon: { body: '#4f46e5', trim: '#a5b4fc', accent: '#38bdf8', crown: '#fde047' },
    ice_king: { body: '#1e3a8a', trim: '#bae6fd', accent: '#a78bfa', crown: '#fde047' },
  };
  const p = palette[kind];

  // Cape for Ice King & Dragon wings for Blizzard Dragon
  if (kind === 'ice_king') {
    const wave = Math.sin(time * 5) * 10;
    ctx.fillStyle = '#581c87';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -108);
    ctx.quadraticCurveTo(56, -68 + wave, 64, -10);
    ctx.lineTo(14, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'blizzard_dragon') {
    const flap = Math.sin(time * 6) * 20;
    ctx.fillStyle = '#312e81';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(8, -88);
    ctx.quadraticCurveTo(66, -155 + flap, 78, -94 + flap * 0.6);
    ctx.quadraticCurveTo(46, -68, 12, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Main imposing boss torso
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : p.body;
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 3.2;
  rr(ctx, -40, -112, 80, 96, 28);
  ctx.fill();
  ctx.stroke();

  // Trim armor plate
  ctx.fillStyle = hitFlash > 0 ? '#fef08a' : p.trim;
  rr(ctx, -26, -86, 52, 46, 12);
  ctx.fill();

  // Head
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : p.body;
  ctx.beginPath();
  ctx.arc(0, -132, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing stern eyes
  ctx.fillStyle = kind === 'ice_king' ? '#67e8f9' : '#fde047';
  ctx.beginPath();
  ctx.arc(-11, -134, 5.5, 0, Math.PI * 2);
  ctx.arc(9, -134, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0c1830';
  ctx.beginPath();
  ctx.arc(-13, -134, 2.5, 0, Math.PI * 2);
  ctx.arc(7, -134, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Ice King beard & tall crown / Boss antlers / crown
  if (kind === 'ice_king' || kind === 'frost_stag') {
    ctx.fillStyle = kind === 'ice_king' ? '#e0f2fe' : '#bfdbfe';
    ctx.beginPath();
    ctx.moveTo(-22, -120);
    ctx.lineTo(0, -82);
    ctx.lineTo(22, -120);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = p.crown;
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, -154);
  ctx.lineTo(-14, -182);
  ctx.lineTo(-2, -162);
  ctx.lineTo(6, -188);
  ctx.lineTo(14, -162);
  ctx.lineTo(24, -180);
  ctx.lineTo(22, -154);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boss frost scepter
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-40, -68);
  ctx.lineTo(-68, -112);
  ctx.stroke();
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(-70, -118, 12 + telegraph * 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawWorldLandmark(
  ctx: CanvasRenderingContext2D,
  theme: WorldTheme,
  x: number,
  baseY: number,
  styleIdx: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, baseY);

  if (theme === 'forest') {
    // Tall enchanted glowing pine with floating fairy orbs
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(-10, -34, 20, 34);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0f5c43' : '#187857';
      ctx.beginPath();
      ctx.moveTo(0, -190 + i * 32);
      ctx.lineTo(-58 + i * 9, -118 + i * 28);
      ctx.lineTo(58 - i * 9, -118 + i * 28);
      ctx.closePath();
      ctx.fill();
    }
    const orbY = -90 + Math.sin(time * 3 + styleIdx) * 8;
    ctx.fillStyle = 'rgba(110, 231, 183, 0.32)';
    ctx.beginPath();
    ctx.arc(36, orbY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(36, orbY, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === 'ice_cave') {
    // Glowing sapphire crystal spires
    const grad = ctx.createLinearGradient(0, -170, 0, 0);
    grad.addColorStop(0, '#e0f7ff');
    grad.addColorStop(0.5, '#38bdf8');
    grad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(-8, -165 - (styleIdx % 2) * 28);
    ctx.lineTo(24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(36, -108);
    ctx.lineTo(54, 0);
    ctx.closePath();
    ctx.fill();
  } else if (theme === 'candy_land') {
    // Giant candy cane arch + gumdrop hill
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(-28, -90);
    ctx.arc(0, -90, 28, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 14;
    ctx.setLineDash([12, 12]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lollipop gumdrop beside it
    ctx.fillStyle = '#fde047';
    ctx.fillRect(34, -64, 5, 64);
    ctx.fillStyle = styleIdx % 2 === 0 ? '#f43f5e' : '#34d399';
    ctx.beginPath();
    ctx.arc(36.5, -74, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(36.5, -74, 12, 0, Math.PI * 1.3);
    ctx.stroke();
  } else if (theme === 'mountain') {
    // Steep alpine ridge peak with fluttering summit flag
    ctx.fillStyle = '#334e70';
    ctx.beginPath();
    ctx.moveTo(-78, 0);
    ctx.lineTo(0, -172);
    ctx.lineTo(78, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8f3ff';
    ctx.beginPath();
    ctx.moveTo(-26, -114);
    ctx.lineTo(0, -172);
    ctx.lineTo(26, -114);
    ctx.lineTo(0, -100);
    ctx.closePath();
    ctx.fill();
    // Red summit flag
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-1.5, -206, 3, 36);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(1.5, -206);
    ctx.lineTo(24, -198 + Math.sin(time * 6) * 2);
    ctx.lineTo(1.5, -190);
    ctx.closePath();
    ctx.fill();
  } else if (theme === 'castle') {
    // Towering gothic Ice King Castle turret with purple banner
    ctx.fillStyle = '#2d3a6e';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.fillRect(-34, -178, 68, 178);
    ctx.strokeRect(-34, -178, 68, 178);
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(-42, -178);
    ctx.lineTo(0, -242);
    ctx.lineTo(42, -178);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing frost window & banner
    ctx.fillStyle = '#67e8f9';
    rr(ctx, -10, -138, 20, 38, 8);
    ctx.fill();
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.lineTo(14, -76);
    ctx.lineTo(14, -30);
    ctx.lineTo(0, -44);
    ctx.lineTo(-14, -30);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}
