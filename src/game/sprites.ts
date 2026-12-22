import { CharacterId, ObstacleKind, PickupKind } from './types';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export interface PlayerDrawOptions {
  id: CharacterId;
  x: number; // center x
  groundY: number; // feet baseline
  runPhase: number;
  vy: number;
  grounded: boolean;
  sliding: boolean;
  scaleX: number;
  scaleY: number;
  hitFlash: number;
  shieldActive: boolean;
  boostActive: boolean;
  magnetActive: boolean;
  time: number;
}

export function drawPlayerCharacter(ctx: CanvasRenderingContext2D, opts: PlayerDrawOptions): void {
  const {
    id,
    x,
    groundY,
    runPhase,
    vy,
    grounded,
    sliding,
    scaleX,
    scaleY,
    hitFlash,
    shieldActive,
    boostActive,
    magnetActive,
    time,
  } = opts;

  ctx.save();
  ctx.translate(x, groundY);

  // Soft contact shadow on the snow road
  if (grounded) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 31, 61, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2, sliding ? 34 : 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Magnet golden pulse ring behind character
  if (magnetActive) {
    const pulse = (Math.sin(time * 8) + 1) * 0.5;
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.42 + pulse * 0.35})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -34, 48 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Cocoa speed boost golden aura
  if (boostActive) {
    ctx.save();
    const grad = ctx.createRadialGradient(-8, -32, 6, -8, -32, 60);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    grad.addColorStop(0.6, 'rgba(249, 115, 22, 0.25)');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(-6, -32, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Squash & stretch anchored at feet
  ctx.scale(scaleX, scaleY);

  // Dynamic tilt during run/jump/slide
  let bodyTilt = 0.08;
  if (sliding) {
    bodyTilt = -0.35;
    ctx.translate(0, 18);
  } else if (!grounded) {
    bodyTilt = Math.max(-0.22, Math.min(0.28, vy * 0.00045));
  } else {
    bodyTilt = 0.08 + Math.sin(runPhase * 2) * 0.04;
  }

  const bounceY = grounded && !sliding ? -Math.abs(Math.sin(runPhase)) * 5 : 0;
  ctx.translate(0, bounceY);
  ctx.rotate(bodyTilt);

  if (id === 'reindeer') {
    drawReindeerBody(ctx, runPhase, grounded, sliding, time);
  } else if (id === 'snowman') {
    drawSnowmanPlayerBody(ctx, runPhase, grounded, sliding, time);
  } else {
    drawHumanoidSantaBody(ctx, id, runPhase, grounded, sliding, time);
  }

  // Hit white emissive flash overlay
  if (hitFlash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, hitFlash * 5)})`;
    ctx.fillRect(-60, -96, 120, 110);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();

  // Starlight shield bubble drawn cleanly outside tilt/squash
  if (shieldActive) {
    ctx.save();
    ctx.translate(x, groundY - (sliding ? 22 : 38));
    const shimmer = 0.72 + Math.sin(time * 6) * 0.2;
    const shieldGrad = ctx.createRadialGradient(-10, -14, 4, 0, 0, 48);
    shieldGrad.addColorStop(0, 'rgba(224, 242, 254, 0.35)');
    shieldGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.14)');
    shieldGrad.addColorStop(1, `rgba(125, 211, 252, ${0.55 * shimmer})`);
    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.85 * shimmer})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, sliding ? 42 : 36, sliding ? 30 : 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawHumanoidSantaBody(
  ctx: CanvasRenderingContext2D,
  id: Exclude<CharacterId, 'reindeer' | 'snowman'>,
  runPhase: number,
  grounded: boolean,
  sliding: boolean,
  time: number
): void {
  const palette =
    id === 'midnight'
      ? { coat: '#1e4ea1', coatDark: '#12316b', trim: '#e8f4ff', belt: '#0f172a', buckle: '#c5e2ff', scarf: '#60a5fa', pants: '#172554', hat: '#1e4ea1', boot: '#0c1528' }
      : id === 'elf'
      ? { coat: '#1e7b4c', coatDark: '#125232', trim: '#f8d269', belt: '#5c2d16', buckle: '#facc15', scarf: '#dc2626', pants: '#b91c1c', hat: '#1e7b4c', boot: '#4a2210' }
      : id === 'golden'
      ? { coat: '#d49a24', coatDark: '#9e6b0c', trim: '#fff7e0', belt: '#7c1721', buckle: '#fde047', scarf: '#c82333', pants: '#fef3c7', hat: '#d49a24', boot: '#5c121b' }
      : { coat: '#c82333', coatDark: '#8f1522', trim: '#f8fbff', belt: '#1b1d24', buckle: '#f5c04e', scarf: '#1e7b4c', pants: '#a51c29', hat: '#c82333', boot: '#191a20' };

  const swing = sliding ? 0.9 : grounded ? Math.sin(runPhase) * 0.78 : 0.45;

  // Flowing scarf behind
  ctx.save();
  ctx.strokeStyle = palette.scarf;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const wave1 = Math.sin(time * 12 + runPhase) * 5;
  const wave2 = Math.cos(time * 10 + runPhase) * 6;
  ctx.beginPath();
  ctx.moveTo(-4, -46);
  ctx.bezierCurveTo(-22, -45 + wave1, -34, -38 - wave2, -46, -42 + wave1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-10, -45);
  ctx.bezierCurveTo(-24, -43 + wave1, -34, -37 - wave2, -44, -41 + wave1);
  ctx.stroke();
  ctx.restore();

  // Golden Santa cape flutter
  if (id === 'golden') {
    ctx.save();
    ctx.fillStyle = '#a81c2b';
    ctx.beginPath();
    ctx.moveTo(-8, -46);
    ctx.quadraticCurveTo(-34, -34 + wave1, -44, -14 + wave2);
    ctx.lineTo(-10, -20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Toy sack slung on back
  if (id !== 'elf') {
    ctx.save();
    ctx.fillStyle = id === 'midnight' ? '#2c4170' : '#7a4424';
    ctx.strokeStyle = '#101828';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-18, -32, 13, 16, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little gold cord + peeking candy cane tip
    ctx.strokeStyle = '#e5a93c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, -46);
    ctx.lineTo(-19, -40);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-22, -46);
    ctx.lineTo(-27, -56);
    ctx.stroke();
    ctx.restore();
  }

  // Back leg
  drawLeg(ctx, -4, -20, -swing, palette.pants, palette.boot, id === 'elf');
  // Front leg
  drawLeg(ctx, 5, -20, swing, palette.pants, palette.boot, id === 'elf');

  // Back arm
  ctx.save();
  ctx.translate(-2, -42);
  ctx.rotate(-swing * 0.65);
  ctx.strokeStyle = palette.coatDark;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, 14);
  ctx.stroke();
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.arc(10, 14, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Jolly round torso / coat
  ctx.save();
  const coatGrad = ctx.createLinearGradient(-16, -50, 18, -14);
  coatGrad.addColorStop(0, palette.coat);
  coatGrad.addColorStop(1, palette.coatDark);
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(2, -32, id === 'elf' ? 14 : 18, id === 'elf' ? 18 : 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Vertical fur center strip
  ctx.fillStyle = palette.trim;
  roundRectPath(ctx, 1, -48, 7, 32, 3);
  ctx.fill();

  // Fluffy coat hem trim
  ctx.fillStyle = palette.trim;
  roundRectPath(ctx, -16, -18, 36, 9, 4.5);
  ctx.fill();
  ctx.stroke();

  // Belt & brass buckle
  ctx.fillStyle = palette.belt;
  roundRectPath(ctx, -16, -32, 36, 7, 2);
  ctx.fill();
  ctx.fillStyle = palette.buckle;
  roundRectPath(ctx, 3, -34, 10, 11, 2);
  ctx.fill();
  ctx.fillStyle = palette.belt;
  ctx.fillRect(6, -31, 4, 5);
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(4, -55);
  ctx.fillStyle = '#fde2c8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, id === 'elf' ? 12 : 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Elf pointed ear
  if (id === 'elf') {
    ctx.fillStyle = '#fde2c8';
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(-19, -8);
    ctx.lineTo(-9, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rosy cheek & nose
  ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
  ctx.beginPath();
  ctx.arc(4, 3, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e87a6b';
  ctx.beginPath();
  ctx.arc(10, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Cheerful dark eye with sparkle
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(6.5, -3.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(7.3, -4.3, 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy Santa beard / Elf grin
  if (id !== 'elf') {
    ctx.fillStyle = id === 'midnight' ? '#eef7ff' : '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.quadraticCurveTo(-8, 18, 5, 20);
    ctx.quadraticCurveTo(16, 16, 14, 4);
    ctx.quadraticCurveTo(8, 2, 2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Mustache swirl
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(9, 4, 6.5, 3, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(4, 3, 4, 0.15, Math.PI * 0.72);
    ctx.stroke();
  }

  // Festive pointed hat curving backward
  ctx.fillStyle = palette.hat;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, -7);
  ctx.quadraticCurveTo(-4, -26, 8, -21);
  ctx.quadraticCurveTo(-8, -22, -24 - Math.sin(time * 9) * 3, -10);
  ctx.quadraticCurveTo(-18, -4, -12, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat fur brim
  ctx.fillStyle = palette.trim;
  roundRectPath(ctx, -14, -12, 29, 8.5, 4);
  ctx.fill();
  ctx.stroke();

  // Pom-pom / bell tip
  ctx.fillStyle = id === 'elf' ? '#facc15' : palette.trim;
  ctx.beginPath();
  ctx.arc(-24 - Math.sin(time * 9) * 3, -9, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Front arm swinging forward
  ctx.save();
  ctx.translate(4, -42);
  ctx.rotate(swing * 0.75);
  ctx.strokeStyle = palette.coat;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(12, 13);
  ctx.stroke();
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.arc(10, 12, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = id === 'elf' ? '#c82333' : '#1b1d24';
  ctx.beginPath();
  ctx.arc(14, 15, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number,
  pantColor: string,
  bootColor: string,
  curledToe: boolean
): void {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  ctx.strokeStyle = pantColor;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 14);
  ctx.stroke();

  ctx.fillStyle = bootColor;
  ctx.strokeStyle = '#0a0f1d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (curledToe) {
    ctx.moveTo(-5, 11);
    ctx.lineTo(11, 14);
    ctx.quadraticCurveTo(15, 10, 10, 7);
    ctx.lineTo(10, 19);
    ctx.lineTo(-5, 19);
  } else {
    ctx.moveTo(-5, 11);
    ctx.lineTo(10, 11);
    ctx.quadraticCurveTo(14, 15, 10, 19);
    ctx.lineTo(-5, 19);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawReindeerBody(
  ctx: CanvasRenderingContext2D,
  runPhase: number,
  grounded: boolean,
  sliding: boolean,
  time: number
): void {
  const swing = sliding ? 0.9 : grounded ? Math.sin(runPhase) * 0.85 : 0.55;

  // Red scarf trailing
  const wave = Math.sin(time * 12) * 5;
  ctx.save();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -38);
  ctx.quadraticCurveTo(-18, -36 + wave, -36, -40 - wave);
  ctx.stroke();
  ctx.restore();

  // Legs
  drawReindeerLeg(ctx, -10, -22, -swing);
  drawReindeerLeg(ctx, 10, -22, swing);

  // Tail
  ctx.fillStyle = '#f4dcc0';
  ctx.beginPath();
  ctx.ellipse(-22, -30, 6, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Rounded agile body
  ctx.fillStyle = '#9c5a31';
  ctx.strokeStyle = '#2b160a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -28, 22, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft cream belly
  ctx.fillStyle = '#e7c39d';
  ctx.beginPath();
  ctx.ellipse(2, -23, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Collar with brass sleigh bells
  ctx.strokeStyle = '#c82333';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -38);
  ctx.lineTo(18, -28);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(16, -29, 4, 0, Math.PI * 2);
  ctx.fill();

  // Neck & head
  ctx.save();
  ctx.translate(16, -48);
  ctx.fillStyle = '#9c5a31';
  ctx.strokeStyle = '#2b160a';
  ctx.lineWidth = 2;
  // Antlers
  ctx.strokeStyle = '#5c3114';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(-10, -26);
  ctx.moveTo(-6, -18);
  ctx.lineTo(-1, -24);
  ctx.moveTo(3, -10);
  ctx.lineTo(9, -27);
  ctx.moveTo(6, -18);
  ctx.lineTo(14, -22);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#a86336';
  ctx.strokeStyle = '#2b160a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(4, 0, 14, 10, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(5, -3, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(5.8, -3.8, 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Glowing red Rudolph nose!
  const glow = 0.7 + Math.sin(time * 9) * 0.3;
  ctx.fillStyle = `rgba(239, 68, 68, ${0.42 * glow})`;
  ctx.beginPath();
  ctx.arc(18, 1, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(18, 1, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fecaca';
  ctx.beginPath();
  ctx.arc(16.5, -0.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReindeerLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  ctx.strokeStyle = '#874c27';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 19);
  ctx.stroke();
  ctx.fillStyle = '#26170e';
  roundRectPath(ctx, -4, 16, 10, 6, 2);
  ctx.fill();
  ctx.restore();
}

function drawSnowmanPlayerBody(
  ctx: CanvasRenderingContext2D,
  runPhase: number,
  grounded: boolean,
  sliding: boolean,
  time: number
): void {
  const wobble = grounded && !sliding ? Math.sin(runPhase * 2) * 0.08 : 0;
  ctx.rotate(wobble);

  // Scarf waving
  const wave = Math.sin(time * 12) * 5;
  ctx.strokeStyle = '#c82333';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -46);
  ctx.quadraticCurveTo(-22, -44 + wave, -38, -38 - wave);
  ctx.stroke();

  // Lower snowball
  ctx.fillStyle = '#f2f7fc';
  ctx.strokeStyle = '#9bb5cf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -18, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Middle snowball
  ctx.beginPath();
  ctx.arc(2, -38, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Coal buttons
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(10, -40, 2.4, 0, Math.PI * 2);
  ctx.arc(12, -33, 2.4, 0, Math.PI * 2);
  ctx.arc(13, -21, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Stick arm
  ctx.strokeStyle = '#6b3e26';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -38);
  ctx.lineTo(25, -45 + Math.sin(runPhase) * 6);
  ctx.stroke();

  // Head snowball
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(3, -57, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & carrot nose
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(7, -60, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(10, -56);
  ctx.lineTo(24, -54);
  ctx.lineTo(10, -52);
  ctx.closePath();
  ctx.fill();

  // Dapper top hat with red ribbon
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, -12, -69, 30, 5, 2);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, -6, -86, 18, 18, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c82333';
  ctx.fillRect(-6, -73, 18, 4.5);
}

export function drawGift(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  variant: number,
  time: number
): void {
  const palettes = [
    { box: '#c82333', lid: '#e03545', ribbon: '#f8cc5c' },
    { box: '#1b6d49', lid: '#24895d', ribbon: '#fde047' },
    { box: '#2355a6', lid: '#2f6bc9', ribbon: '#f8fafc' },
  ];
  const p = palettes[variant % palettes.length];
  const bob = Math.sin(time * 4.5 + x * 0.03) * 4;
  ctx.save();
  ctx.translate(x, y + bob);

  // Soft golden aura
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 1.15);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.35)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.15, 0, Math.PI * 2);
  ctx.fill();

  const s = size * 0.5;
  // Box body
  ctx.fillStyle = p.box;
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -s, -s + 4, size, size - 4, 4);
  ctx.fill();
  ctx.stroke();

  // Vertical ribbon
  ctx.fillStyle = p.ribbon;
  ctx.fillRect(-4, -s + 4, 8, size - 4);
  // Horizontal ribbon
  ctx.fillRect(-s, -1, size, 6);

  // Lid
  ctx.fillStyle = p.lid;
  roundRectPath(ctx, -s - 3, -s - 3, size + 6, 11, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = p.ribbon;
  ctx.fillRect(-4, -s - 3, 8, 11);

  // Festive bow loops
  ctx.strokeStyle = p.ribbon;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-6, -s - 6, 6, 4.5, -0.4, 0, Math.PI * 2);
  ctx.ellipse(6, -s - 6, 6, 4.5, 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(0, -s - 4, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawGoldCoin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
): void {
  const spin = Math.max(0.28, Math.abs(Math.cos(time * 4.5 + x * 0.04)));
  const bob = Math.sin(time * 5 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(spin, 1);

  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2);
  ctx.fill();

  // Inner embossed star
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius * 0.46 : radius * 0.2;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCandyCane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
): void {
  const sway = Math.sin(time * 4 + x * 0.02) * 0.14;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.24 + sway);

  // Subtle glow
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(0, -10);
  ctx.arc(-8, -10, 8, 0, Math.PI, true);
  ctx.stroke();

  // White peppermint base
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(0, -10);
  ctx.arc(-8, -10, 8, 0, Math.PI, true);
  ctx.stroke();

  // Red stripes
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 9;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(0, -10);
  ctx.arc(-8, -10, 8, 0, Math.PI, true);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp outline glint
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4.5, 18);
  ctx.lineTo(4.5, -10);
  ctx.stroke();
  ctx.restore();
}

export function drawPowerUp(
  ctx: CanvasRenderingContext2D,
  kind: Exclude<PickupKind, 'gift' | 'coin' | 'candy_cane'>,
  x: number,
  y: number,
  time: number
): void {
  const bob = Math.sin(time * 5 + x * 0.03) * 5;
  ctx.save();
  ctx.translate(x, y + bob);

  const ringColor =
    kind === 'magnet'
      ? '#facc15'
      : kind === 'shield'
      ? '#38bdf8'
      : kind === 'boost'
      ? '#fb923c'
      : '#fb7185';

  // Glowing orb badge
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
  grad.addColorStop(0, `${ringColor}66`);
  grad.addColorStop(1, `${ringColor}00`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#122240';
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (kind === 'magnet') {
    // Golden sleigh bell magnet
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-8, 7);
    ctx.quadraticCurveTo(-8, -7, 0, -9);
    ctx.quadraticCurveTo(8, -7, 8, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff8c5';
    ctx.beginPath();
    ctx.arc(0, 8, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'shield') {
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(9, -6);
    ctx.lineTo(7, 4);
    ctx.lineTo(0, 10);
    ctx.lineTo(-7, 4);
    ctx.lineTo(-9, -6);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'boost') {
    // Star surge
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 10 : 4.5;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'heart') {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.bezierCurveTo(-12, 1, -12, -9, -4, -9);
    ctx.bezierCurveTo(-1, -9, 0, -6, 0, -5);
    ctx.bezierCurveTo(0, -6, 1, -9, 4, -9);
    ctx.bezierCurveTo(12, -9, 12, 1, 0, 9);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
): void {
  const bob = Math.sin(time * 5 + x * 0.04) * 4;
  const glint = (Math.sin(time * 6 + y * 0.05) + 1) * 0.5;
  ctx.save();
  ctx.translate(x, y + bob);

  // Soft cyan glow
  ctx.fillStyle = `rgba(56, 189, 248, ${0.35 + glint * 0.25})`;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Diamond geometry (top table, crown, pavilion)
  const w = radius * 1.25;
  const h = radius * 1.45;
  const topH = -h * 0.5;
  const midH = -h * 0.15;
  const botH = h * 0.55;
  const shoulderW = w * 0.85;
  const tableW = w * 0.45;

  // Background body gradient
  const grad = ctx.createLinearGradient(0, topH, 0, botH);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.35, '#38bdf8');
  grad.addColorStop(0.8, '#0284c7');
  grad.addColorStop(1, '#0369a1');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#075985';
  ctx.lineWidth = 2.2;

  ctx.beginPath();
  ctx.moveTo(-tableW, topH);
  ctx.lineTo(tableW, topH);
  ctx.lineTo(shoulderW, midH);
  ctx.lineTo(0, botH);
  ctx.lineTo(-shoulderW, midH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Facet lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.2;
  // Center table to point
  ctx.beginPath();
  ctx.moveTo(0, topH);
  ctx.lineTo(0, botH);
  ctx.moveTo(-tableW, topH);
  ctx.lineTo(0, botH);
  ctx.moveTo(tableW, topH);
  ctx.lineTo(0, botH);
  ctx.moveTo(-tableW, topH);
  ctx.lineTo(-shoulderW, midH);
  ctx.moveTo(tableW, topH);
  ctx.lineTo(shoulderW, midH);
  ctx.stroke();

  // Glint sparkle on top corner
  if (glint > 0.4) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-tableW * 0.6, topH + 3, 2.5 * glint, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export interface ObstacleDrawParams {
  kind: ObstacleKind;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  telegraph: number; // 0..1 when winding up or warning
  time: number;
  groundY: number;
}

export function drawObstacle(ctx: CanvasRenderingContext2D, obs: ObstacleDrawParams): void {
  const { kind, x, y, w, h, rotation, telegraph, time, groundY } = obs;
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.save();
  if (kind === 'snowball' || kind === 'thrown_snowball') {
    // Contact shadow
    ctx.fillStyle = 'rgba(15, 31, 61, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, w * 0.44, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    const r = w / 2;
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.65, '#dce8f5');
    g.addColorStop(1, '#9ab5d1');
    ctx.fillStyle = g;
    ctx.strokeStyle = kind === 'thrown_snowball' ? '#2c5a8a' : '#4a6b8c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Swirling snow clumps inside
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(-r * 0.35, r * 0.22, r * 0.2, 0, Math.PI * 2);
    ctx.arc(r * 0.32, -r * 0.26, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ice_spike') {
    // Shadow
    ctx.fillStyle = 'rgba(15, 31, 61, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, w * 0.52, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Three jagged glacier spikes
    const spikes = [
      { ox: x + 2, peakX: x + w * 0.22, peakY: y + h * 0.34, rw: w * 0.34 },
      { ox: x + w * 0.26, peakX: x + w * 0.52, peakY: y, rw: w * 0.48 },
      { ox: x + w * 0.6, peakX: x + w * 0.82, peakY: y + h * 0.42, rw: w * 0.38 },
    ];
    for (const s of spikes) {
      const grad = ctx.createLinearGradient(s.ox, s.peakY, s.ox + s.rw, y + h);
      grad.addColorStop(0, '#e0f7ff');
      grad.addColorStop(0.5, '#67c8f2');
      grad.addColorStop(1, '#1d6f9e');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0e3c5c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.ox, y + h);
      ctx.lineTo(s.peakX, s.peakY);
      ctx.lineTo(s.ox + s.rw, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Facet highlight
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(s.ox + 5, y + h - 4);
      ctx.lineTo(s.peakX, s.peakY + 4);
      ctx.lineTo(s.peakX, y + h - 4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'hanging_icicle') {
    // Festive timber beam suspended above slide height with icicles hanging down
    // Thin vertical lantern chains reaching skyward
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 12, 0);
    ctx.lineTo(x + 12, y + 6);
    ctx.moveTo(x + w - 12, 0);
    ctx.lineTo(x + w - 12, y + 6);
    ctx.stroke();

    // Red/gold warning ribbon beam
    ctx.fillStyle = '#5c3118';
    ctx.strokeStyle = '#261308';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x - 4, y, w + 8, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing garland dots along beam
    const dots = 4;
    for (let i = 0; i < dots; i++) {
      const dx = x + 10 + (i * (w - 20)) / Math.max(1, dots - 1);
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#ef4444';
      ctx.beginPath();
      ctx.arc(dx, y + 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hanging sharp crystal icicles
    const count = 4;
    const step = w / count;
    for (let i = 0; i < count; i++) {
      const ix = x + i * step + 2;
      const iw = step - 4;
      const ih = h - 14 - (i % 2 === 0 ? 0 : 12);
      const grad = ctx.createLinearGradient(ix, y + 14, ix + iw, y + 14 + ih);
      grad.addColorStop(0, '#dcf4ff');
      grad.addColorStop(0.5, '#59bdef');
      grad.addColorStop(1, '#1a6591');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0e3c5c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(ix, y + 14);
      ctx.lineTo(ix + iw, y + 14);
      ctx.lineTo(ix + iw * 0.5, y + 14 + ih);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Clear slide hint chevron below obstacle on low glow
    ctx.strokeStyle = `rgba(253, 224, 71, ${0.45 + Math.sin(time * 7) * 0.25})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, y + h + 8);
    ctx.lineTo(cx, y + h + 15);
    ctx.lineTo(cx + 8, y + h + 8);
    ctx.stroke();
  } else if (kind === 'snowman_tosser') {
    // Ground shadow
    ctx.fillStyle = 'rgba(15, 31, 61, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const wind = telegraph; // 0..1 before throwing
    ctx.translate(cx, groundY);
    // Base & torso
    ctx.fillStyle = '#edf5fc';
    ctx.strokeStyle = '#47698a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -18, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -42, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Plaid scarf
    ctx.fillStyle = '#1e7b4c';
    roundRectPath(ctx, -15, -55, 30, 8, 3);
    ctx.fill();
    // Head
    ctx.fillStyle = '#f8fbff';
    ctx.beginPath();
    ctx.arc(0, -63, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Grumpy eyebrows & carrot nose facing left toward player
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-6, -63);
    ctx.lineTo(-22, -61);
    ctx.lineTo(-6, -59);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4, -67, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Bucket hat
    ctx.fillStyle = '#334155';
    roundRectPath(ctx, -10, -86, 20, 14, 2);
    ctx.fill();
    ctx.fillRect(-13, -74, 26, 4);

    // Telegraphing arm raising glowing snowball!
    ctx.save();
    ctx.translate(-8, -42);
    ctx.rotate(wind * 1.15 - 0.35);
    ctx.strokeStyle = '#6b3e26';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -16);
    ctx.stroke();
    if (wind > 0.05) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.85})`;
      ctx.strokeStyle = `rgba(56, 189, 248, ${wind})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-24, -18, 9 + wind * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (kind === 'falling_icicle') {
    // Ground frost telegraph ring
    if (telegraph > 0) {
      ctx.fillStyle = `rgba(125, 211, 252, ${0.22 + telegraph * 0.38})`;
      ctx.strokeStyle = `rgba(224, 242, 254, ${0.65 * telegraph})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 2, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#ecfeff');
    g.addColorStop(0.5, '#38bdf8');
    g.addColorStop(1, '#075985');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#082f49';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(cx, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'giant_gift') {
    // Screenshot 09: Giant wrapped festive red gift box with gold ribbon
    ctx.fillStyle = 'rgba(15, 31, 61, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, w * 0.48, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const boxGrad = ctx.createLinearGradient(x, y, x, y + h);
    boxGrad.addColorStop(0, '#ef4444');
    boxGrad.addColorStop(0.5, '#dc2626');
    boxGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = boxGrad;
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Golden vertical & horizontal ribbon
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - 5, y, 10, h);
    ctx.fillRect(x, cy - 5, w, 10);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 5, y, 10, h);
    ctx.strokeRect(x, cy - 5, w, 10);

    // Fluffy gold bow on top
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(cx - 9, y - 4, 10, 6, -0.28, 0, Math.PI * 2);
    ctx.ellipse(cx + 9, y - 4, 10, 6, 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'spring_pad') {
    // Incredible Jack: Bouncy peppermint jump springboard
    ctx.fillStyle = 'rgba(15, 31, 61, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, w * 0.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Metal base
    ctx.fillStyle = '#334155';
    roundRectPath(ctx, x + 4, groundY - 6, w - 8, 6, 2);
    ctx.fill();

    // Peppermint coiled spring
    const coils = 3;
    const springH = h - 14;
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let c = 0; c < coils; c++) {
      const sy = groundY - 6 - (c + 0.5) * (springH / coils);
      ctx.moveTo(cx - 10, sy);
      ctx.lineTo(cx + 10, sy - 4);
    }
    ctx.stroke();

    // Golden bounce cap
    const capGrad = ctx.createLinearGradient(x, y, x, y + 10);
    capGrad.addColorStop(0, '#fde047');
    capGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = capGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x, y, w, 10, 4);
    ctx.fill();
    ctx.stroke();

    // Upward arrow on bounce pad
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, y + 2);
    ctx.lineTo(cx - 5, y + 7);
    ctx.lineTo(cx + 5, y + 7);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'wooden_crate') {
    // Incredible Jack: Breakable wooden treasure block
    ctx.fillStyle = 'rgba(15, 31, 61, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, w * 0.48, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const crateGrad = ctx.createLinearGradient(x, y, x, y + h);
    crateGrad.addColorStop(0, '#b45309');
    crateGrad.addColorStop(0.5, '#92400e');
    crateGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = crateGrad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.stroke();

    // Cross planks
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 4);
    ctx.lineTo(x + w - 4, y + h - 4);
    ctx.moveTo(x + w - 4, y + 4);
    ctx.lineTo(x + 4, y + h - 4);
    ctx.stroke();

    // Metallic corner braces
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 2, y + 2, 6, 6);
    ctx.fillRect(x + w - 8, y + 2, 6, 6);
    ctx.fillRect(x + 2, y + h - 8, 6, 6);
    ctx.fillRect(x + w - 8, y + h - 8, 6, 6);
  }
  ctx.restore();
}

export function drawVillageCottage(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  styleIdx: number,
  time: number
): void {
  const wallColors = ['#5b3929', '#3f4f6b', '#6d3538', '#42594a'];
  const roofColors = ['#2e2022', '#26334a', '#3b2025', '#1d3328'];
  const wall = wallColors[styleIdx % wallColors.length];
  const roof = roofColors[styleIdx % roofColors.length];

  ctx.save();
  // Chimney with soft rising smoke puff
  const chX = x + w * 0.72;
  ctx.fillStyle = '#47302e';
  ctx.fillRect(chX, baseY - h - 26, 16, 26);
  ctx.fillStyle = '#f2f7fc';
  roundRectPath(ctx, chX - 3, baseY - h - 29, 22, 6, 3);
  ctx.fill();
  for (let s = 0; s < 3; s++) {
    const p = ((time * 0.35 + s * 0.33 + styleIdx * 0.17) % 1);
    ctx.fillStyle = `rgba(226, 236, 248, ${(1 - p) * 0.25})`;
    ctx.beginPath();
    ctx.arc(chX + 8 + p * 18, baseY - h - 34 - p * 34, 6 + p * 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timber walls
  ctx.fillStyle = wall;
  ctx.strokeStyle = 'rgba(10, 18, 36, 0.55)';
  ctx.lineWidth = 2;
  ctx.fillRect(x, baseY - h, w, h);
  ctx.strokeRect(x, baseY - h, w, h);

  // Wooden door with wreath
  const dw = 24;
  const dh = 36;
  ctx.fillStyle = '#381e12';
  roundRectPath(ctx, x + w * 0.5 - dw / 2, baseY - dh, dw, dh, 4);
  ctx.fill();
  ctx.strokeStyle = '#1b5e3f';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, baseY - dh + 14, 5.5, 0, Math.PI * 2);
  ctx.stroke();

  // Warm glowing amber windows (layered bloom avoids per-frame gradient allocation)
  const winPositions = [
    { wx: x + 16, wy: baseY - h + 26 },
    { wx: x + w - 42, wy: baseY - h + 26 },
  ];
  for (const wp of winPositions) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.beginPath();
    ctx.arc(wp.wx + 13, wp.wy + 13, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.beginPath();
    ctx.arc(wp.wx + 13, wp.wy + 13, 19, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, wp.wx, wp.wy, 26, 26, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wp.wx + 13, wp.wy);
    ctx.lineTo(wp.wx + 13, wp.wy + 26);
    ctx.moveTo(wp.wx, wp.wy + 13);
    ctx.lineTo(wp.wx + 26, wp.wy + 13);
    ctx.stroke();

    // Soft warm glow puddle on snow beneath each cottage window
    ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.beginPath();
    ctx.ellipse(wp.wx + 13, baseY + 5, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Steep pitched roof
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - h + 4);
  ctx.lineTo(x + w / 2, baseY - h - 42);
  ctx.lineTo(x + w + 16, baseY - h + 4);
  ctx.closePath();
  ctx.fill();

  // Thick cozy snow blanket on roof
  ctx.fillStyle = '#eef6fc';
  ctx.beginPath();
  ctx.moveTo(x - 18, baseY - h + 5);
  ctx.lineTo(x + w / 2, baseY - h - 45);
  ctx.lineTo(x + w + 18, baseY - h + 5);
  ctx.quadraticCurveTo(x + w * 0.75, baseY - h + 13, x + w * 0.5, baseY - h - 30);
  ctx.quadraticCurveTo(x + w * 0.25, baseY - h + 13, x - 18, baseY - h + 5);
  ctx.closePath();
  ctx.fill();

  // Twinkling string lights along eaves
  const lightColors = ['#fde047', '#ef4444', '#34d399', '#60a5fa'];
  const bulbs = 7;
  for (let i = 0; i < bulbs; i++) {
    const lx = x - 8 + (i * (w + 16)) / (bulbs - 1);
    const ly = baseY - h + 9 + Math.sin((i / (bulbs - 1)) * Math.PI) * 6;
    const twinkle = 0.65 + 0.35 * Math.sin(time * 5 + i * 1.4 + styleIdx);
    const col = lightColors[(i + styleIdx) % lightColors.length];
    ctx.fillStyle = col;
    ctx.globalAlpha = twinkle;
    ctx.beginPath();
    ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawChristmasTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  decorated: boolean,
  time: number
): void {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = '#4a2c1c';
  ctx.fillRect(-8, -22, 16, 22);

  // Layered pine boughs
  const tiers = [
    { w: 58, y: -18, h: 46 },
    { w: 46, y: -48, h: 44 },
    { w: 34, y: -76, h: 40 },
    { w: 22, y: -100, h: 32 },
  ];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    ctx.fillStyle = i % 2 === 0 ? '#145338' : '#1b6a47';
    ctx.beginPath();
    ctx.moveTo(0, t.y - t.h);
    ctx.lineTo(-t.w, t.y);
    ctx.lineTo(t.w, t.y);
    ctx.closePath();
    ctx.fill();

    // Soft snow dusting on bough tips
    ctx.fillStyle = '#eaf3fc';
    ctx.beginPath();
    ctx.moveTo(0, t.y - t.h);
    ctx.lineTo(-t.w * 0.48, t.y - t.h * 0.42);
    ctx.lineTo(t.w * 0.48, t.y - t.h * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  if (decorated) {
    // Glowing ornaments & star finial
    const orbs = [
      { ox: -18, oy: -28, c: '#ef4444' },
      { ox: 14, oy: -34, c: '#facc15' },
      { ox: -8, oy: -58, c: '#60a5fa' },
      { ox: 16, oy: -60, c: '#ef4444' },
      { ox: -10, oy: -82, c: '#facc15' },
      { ox: 6, oy: -92, c: '#34d399' },
    ];
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      const glow = 0.65 + 0.35 * Math.sin(time * 4.5 + i * 1.2 + x * 0.05);
      ctx.fillStyle = o.c;
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(o.ox, o.oy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Golden topper star with gentle pulsing glow halo
    const starPulse = 0.72 + Math.sin(time * 4 + x * 0.04) * 0.28;
    ctx.fillStyle = `rgba(253, 224, 71, ${0.22 * starPulse})`;
    ctx.beginPath();
    ctx.arc(0, -134, 22 * starPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 11 : 4.5;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, -134 + Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, -134 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawLamppost(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  time: number
): void {
  ctx.save();
  // Warm glow pool (layered circles for smooth 60fps mobile/CPU performance)
  const pulse = 0.92 + Math.sin(time * 3 + x * 0.04) * 0.08;
  ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
  ctx.beginPath();
  ctx.arc(x, baseY - 122, 58 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
  ctx.beginPath();
  ctx.arc(x, baseY - 122, 34 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Cast iron pole + red candy bow
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 4, baseY - 114, 8, 114);
  ctx.fillRect(x - 9, baseY - 12, 18, 12);
  ctx.fillStyle = '#c82333';
  roundRectPath(ctx, x - 6, baseY - 82, 12, 6, 2);
  ctx.fill();

  // Lantern head
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 9, baseY - 112);
  ctx.lineTo(x + 9, baseY - 112);
  ctx.lineTo(x + 12, baseY - 130);
  ctx.lineTo(x - 12, baseY - 130);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cap & snow
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(x - 15, baseY - 130);
  ctx.lineTo(x, baseY - 142);
  ctx.lineTo(x + 15, baseY - 130);
  ctx.closePath();
  ctx.fill();
  // Warm snow reflection puddle below lamppost
  ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
  ctx.beginPath();
  ctx.ellipse(x, baseY + 6, 46 * pulse, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f2f7fc';
  ctx.beginPath();
  ctx.moveTo(x - 13, baseY - 130);
  ctx.lineTo(x, baseY - 143);
  ctx.lineTo(x + 13, baseY - 130);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawWorkshopTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, baseY);

  // Main wooden workshop hall with deep evergreen gable
  ctx.fillStyle = '#4e2d24';
  ctx.strokeStyle = 'rgba(10, 18, 36, 0.65)';
  ctx.lineWidth = 2;
  ctx.fillRect(-52, -138, 104, 138);
  ctx.strokeRect(-52, -138, 104, 138);

  // Candy-striped corner pillars
  for (const px of [-54, 46]) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px, -138, 8, 138);
    ctx.strokeStyle = '#c82333';
    ctx.lineWidth = 5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(px + 4, -136);
    ctx.lineTo(px + 4, -2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Tall glowing spire roof
  ctx.fillStyle = '#184e38';
  ctx.beginPath();
  ctx.moveTo(-64, -136);
  ctx.lineTo(0, -214);
  ctx.lineTo(64, -136);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0c1830';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Snow blanket on spire eaves
  ctx.fillStyle = '#eef6fc';
  ctx.beginPath();
  ctx.moveTo(-66, -136);
  ctx.lineTo(0, -216);
  ctx.lineTo(66, -136);
  ctx.quadraticCurveTo(32, -128, 0, -196);
  ctx.quadraticCurveTo(-32, -128, -66, -136);
  ctx.closePath();
  ctx.fill();

  // Glowing clock / star rose window near top
  const glow = 0.78 + Math.sin(time * 3.2) * 0.22;
  ctx.fillStyle = `rgba(253, 224, 71, ${0.22 * glow})`;
  ctx.beginPath();
  ctx.arc(0, -106, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#4a2614';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -106, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Clock hands slowly turning
  ctx.strokeStyle = '#2d160a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -106);
  ctx.lineTo(Math.sin(time * 0.3) * 10, -106 - Math.cos(time * 0.3) * 10);
  ctx.moveTo(0, -106);
  ctx.lineTo(0, -114);
  ctx.stroke();

  // Two arched lower warm windows
  for (const wx of [-32, 12]) {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 2;
    roundRectPath(ctx, wx, -64, 20, 32, 8);
    ctx.fill();
    ctx.stroke();
  }

  // Warm snow pool reflection in front of workshop
  ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 62, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Spinning golden North Pole topper star
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 12 : 5;
    const a = (i * Math.PI) / 4 + time * 0.6;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, -226 + Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, -226 + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();

  // Marquee garland lights across facade
  const cols = ['#fde047', '#ef4444', '#34d399', '#7dd3fc'];
  for (let i = 0; i < 9; i++) {
    const bx = -44 + i * 11;
    ctx.fillStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 5 + i * 0.9);
    ctx.beginPath();
    ctx.arc(bx, -133 + Math.sin((i / 8) * Math.PI) * 5, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawBgSnowman(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, baseY);
  const wave = Math.sin(time * 3.5 + x * 0.03) * 0.28;

  // Soft shadow
  ctx.fillStyle = 'rgba(15, 31, 61, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Snowballs
  ctx.fillStyle = '#edf5fc';
  ctx.strokeStyle = '#9bb5cf';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -32, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Scarf
  ctx.fillStyle = '#c82333';
  roundRectPath(ctx, -10, -42, 20, 5.5, 2.5);
  ctx.fill();
  ctx.fillRect(4, -39, 5, 11);
  // Head
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.arc(0, -47, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Eyes & carrot nose
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-3, -49, 1.4, 0, Math.PI * 2);
  ctx.arc(3, -49, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(0, -47);
  ctx.lineTo(9, -45.5);
  ctx.lineTo(0, -44);
  ctx.closePath();
  ctx.fill();
  // Top hat
  ctx.fillStyle = '#1e293b';
  roundRectPath(ctx, -9, -56, 18, 3.5, 1);
  ctx.fill();
  roundRectPath(ctx, -5.5, -67, 11, 12, 1.5);
  ctx.fill();
  ctx.fillStyle = '#c82333';
  ctx.fillRect(-5.5, -58, 11, 2.5);
  // Waving stick arm
  ctx.save();
  ctx.translate(9, -33);
  ctx.rotate(-0.4 + wave);
  ctx.strokeStyle = '#6b3e26';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(13, -10);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawFinishGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  time: number
): void {
  ctx.save();
  // Candy-cane striped arch pillars
  for (const offset of [-18, 52]) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x + offset, groundY - 185, 16, 185, 5);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#c82333';
    ctx.lineWidth = 8;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(x + offset + 8, groundY - 180);
    ctx.lineTo(x + offset + 8, groundY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Festive evergreen top banner
  ctx.fillStyle = '#164a35';
  ctx.strokeStyle = '#f7ca65';
  ctx.lineWidth = 3;
  roundRectPath(ctx, x - 34, groundY - 216, 118, 42, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.font = '800 18px "Fraunces", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINISH', x + 25, groundY - 195);

  // Twinkling lights along arch
  for (let i = 0; i < 6; i++) {
    const lx = x - 20 + i * 18;
    const glow = 0.65 + 0.35 * Math.sin(time * 7 + i);
    ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb7185';
    ctx.globalAlpha = glow;
    ctx.beginPath();
    ctx.arc(lx, groundY - 172, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSleighSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(15, 29, 58, 0.72)';
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
  ctx.lineWidth = 1.4;

  // Sleigh runner
  ctx.beginPath();
  ctx.moveTo(-24, 10);
  ctx.lineTo(14, 10);
  ctx.quadraticCurveTo(22, 10, 22, 2);
  ctx.stroke();

  // Sleigh body
  ctx.beginPath();
  ctx.moveTo(-20, 6);
  ctx.lineTo(12, 6);
  ctx.quadraticCurveTo(18, -2, 8, -4);
  ctx.lineTo(-10, -4);
  ctx.quadraticCurveTo(-18, -14, -24, -8);
  ctx.closePath();
  ctx.fill();

  // Santa silhouette
  ctx.beginPath();
  ctx.arc(-8, -12, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Reins + two tiny reindeer silhouettes ahead
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(10, -1);
  ctx.lineTo(54, -4);
  ctx.stroke();
  for (const rx of [34, 54]) {
    ctx.beginPath();
    ctx.ellipse(rx, -2, 7, 3.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx + 6, -6, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiny Rudolph dot on front reindeer
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(62.5, -6, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
