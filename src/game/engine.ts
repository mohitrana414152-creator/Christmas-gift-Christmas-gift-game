import {
  drawBoss,
  drawCandyBlast,
  drawCheckpointFlag,
  drawChildCage,
  drawNewEnemy,
  drawSecretPortal,
  drawWorldLandmark,
} from './adventureSprites';
import { FestiveAudio } from './audio';
import { DEFAULT_PROGRESS, MAX_HEARTS } from './data';
import { ParticlePool } from './particles';
import {
  applyRunResult,
  calculateComboMultiplier,
  calculatePickupScore,
  calculateStars,
  computeMinObstacleSpacing,
  getCharacterById,
  getChildrenForLevel,
  getLevelById,
  getTrailById,
  rectIntersects,
  shrinkRect,
} from './rules';
import { SECRET_PUZZLES } from './socialData';
import {
  drawBgSnowman,
  drawCandyCane,
  drawChristmasTree,
  drawFinishGate,
  drawGift,
  drawGoldCoin,
  drawGem,
  drawLamppost,
  drawObstacle,
  drawPlayerCharacter,
  drawPowerUp,
  drawSleighSilhouette,
  drawVillageCottage,
  drawWorkshopTower,
} from './sprites';
import {
  GamePhase,
  HudSnapshot,
  LevelDef,
  ObstacleKind,
  PickupKind,
  PlayerProgress,
  PuzzleDef,
  Rect,
  RunSummary,
  WorldChildDef,
} from './types';

interface ProjectileEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  r: number;
}

interface CageEntity {
  id: number;
  x: number;
  freed: boolean;
  child: WorldChildDef;
}

interface CheckpointEntity {
  x: number;
  lit: boolean;
}

interface PortalEntity {
  x: number;
  used: boolean;
}

interface ObstacleEntity {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rotation: number;
  telegraph: number;
  telegraphPlayed: boolean;
  thrown: boolean;
  passed: boolean;
}

interface PickupEntity {
  id: number;
  kind: PickupKind;
  x: number;
  y: number;
  size: number;
  variant: number;
  collected: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftPhase: number;
  alpha: number;
}

interface VillageProp {
  x: number;
  kind: 'cottage' | 'tree' | 'lamp' | 'snowman_bg' | 'workshop';
  w: number;
  h: number;
  styleIdx: number;
}

const GRAVITY = 1820;
const JUMP_VELOCITY = -700;
const DOUBLE_JUMP_VELOCITY = -645;
const FAST_FALL_VELOCITY = 760;
const SLIDE_DURATION = 0.72;
const COYOTE_TIME = 0.14;
const JUMP_BUFFER_TIME = 0.16;
const HURT_BEAT_DURATION = 0.55;

export const SKY_BG_URL = '/src/assets/images/village_sky_bg_1797855869638.jpg';

export class GameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly audio: FestiveAudio;
  private readonly particles = new ParticlePool();
  private readonly onHudUpdate: (snapshot: HudSnapshot) => void;
  private readonly onProgressSave: (progress: PlayerProgress) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private groundY = 560;
  private playerBaseX = 240;

  private bgImage: HTMLImageElement | null = null;
  private bgReady = false;
  private skyCache: HTMLCanvasElement | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private progress: PlayerProgress = { ...DEFAULT_PROGRESS };
  private phase: GamePhase = 'title';
  private level: LevelDef = getLevelById(1);
  private inputBlocked = false;

  // Player state
  private playerY = 0; // height above groundY (0 = on ground, negative = up in air)
  private playerVy = 0;
  private grounded = true;
  private jumpsLeft = 2;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private jumpHeld = false;
  private sliding = false;
  private slideTimer = 0;
  private slideHeld = false;
  private runPhase = 0;
  private scaleX = 1;
  private scaleY = 1;
  private invulnTimer = 0;
  private hitFlash = 0;
  private trailTimer = 0;

  // Power-ups & juice
  private hearts = MAX_HEARTS;
  private magnetTime = 0;
  private shieldActive = false;
  private boostTime = 0;
  private hitstopTimer = 0;
  private shakeTrauma = 0;
  private hurtBeatTimer = 0;
  private damageFlash = 0;
  private lastHudPush = 0;
  private lastSummary: RunSummary | null = null;

  // Run counters
  private score = 0;
  private coins = 0;
  private gems = 0;
  private gameMode: 'story' | 'endless' | 'time_attack' | 'custom' = 'story';
  private timeRemaining = 90;
  private gifts = 0;
  private candyCanes = 0;
  private distance = 0;
  private combo = 0;
  private comboTimer = 0;
  private maxCombo = 0;
  private currentSpeed = 320;
  private elapsedRunTime = 0;

  // Entities & scenery
  private nextEntityId = 1;
  private obstacles: ObstacleEntity[] = [];
  private pickups: PickupEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private cages: CageEntity[] = [];
  private spawnedCageStages = 0;
  private checkpoint: CheckpointEntity | null = null;
  private checkpointReached = false;
  private checkpointRespawnUsed = false;
  private portal: PortalEntity | null = null;
  private portalSpawned = false;
  private activePuzzle: PuzzleDef | null = null;

  // Combat & Adventure stats
  private attackCooldown = 0;
  private readonly attackCooldownMax = 0.34;
  private childrenRescued = 0;
  private freedChildIdsThisRun: string[] = [];
  private lastRescuedName: string | null = null;
  private lastRescuedTimer = 0;
  private enemiesDefeated = 0;
  private secretsFound = 0;
  private bonusRewardPoints = 0;

  // Boss Fight state
  private bossActive = false;
  private bossX = 0;
  private bossHp = 0;
  private bossMaxHp = 0;
  private bossHitFlash = 0;
  private bossAttackTimer = 1.6;
  private bossTelegraph = 0;
  private bossDefeated = false;

  private spawnTimer = 1.6;
  private pickupTimer = 0.7;
  private powerUpTimer = 11;
  private snow: Snowflake[] = [];
  private villageBack: VillageProp[] = [];
  private villageMid: VillageProp[] = [];
  private roadScroll = 0;
  private sleighX = -180;
  private sleighDelay = 3;
  private shootingStars: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number }[] = [];
  private shootingStarTimer = 2.8;
  private breathTimer = 0.65;
  private titleSparkleTimer = 0;
  private fireworksTimer = 0.4;
  private titleFireworkTimer = 3.2;
  private twinkleStars: { x: number; y: number; r: number; phase: number }[] = [];

  // Touch swipe tracking
  private touchStartY = 0;
  private touchStartX = 0;
  private touchActive = false;
  private touchSwiped = false;

  // Bound event listeners
  private readonly handleKeyDownBound: (e: KeyboardEvent) => void;
  private readonly handleKeyUpBound: (e: KeyboardEvent) => void;
  private readonly handleBlurBound: () => void;
  private readonly handleVisibilityBound: () => void;
  private readonly handlePointerDownBound: (e: PointerEvent) => void;
  private readonly handlePointerMoveBound: (e: PointerEvent) => void;
  private readonly handlePointerUpBound: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    audio: FestiveAudio,
    initialProgress: PlayerProgress,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onProgressSave: (progress: PlayerProgress) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.audio = audio;
    this.progress = initialProgress;
    this.onHudUpdate = onHudUpdate;
    this.onProgressSave = onProgressSave;

    this.handleKeyDownBound = this.onKeyDown.bind(this);
    this.handleKeyUpBound = this.onKeyUp.bind(this);
    this.handleBlurBound = this.clearHeldInputs.bind(this);
    this.handleVisibilityBound = this.clearHeldInputs.bind(this);
    this.handlePointerDownBound = this.onPointerDown.bind(this);
    this.handlePointerMoveBound = this.onPointerMove.bind(this);
    this.handlePointerUpBound = this.onPointerUp.bind(this);

    this.loadSkyBackdrop();
    this.initSnow();
    this.initVillageProps();
    this.resize();
    this.attachEvents();
    this.mirrorBodyState();
    this.pushHudSnapshot(true);
    this.startLoop();
  }

  private loadSkyBackdrop(): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.bgImage = img;
      this.bgReady = true;
      this.rebuildSkyCache();
    };
    img.src = SKY_BG_URL;
  }

  private rebuildSkyCache(): void {
    const w = this.width;
    const h = Math.max(120, this.groundY + 12);
    const cache = document.createElement('canvas');
    cache.width = w;
    cache.height = h;
    const cctx = cache.getContext('2d');
    if (!cctx) return;
    if (this.level.theme === 'village' && this.bgReady && this.bgImage) {
      const img = this.bgImage;
      const sx = img.width * 0.045;
      const sy = img.height * 0.055;
      const sw = img.width * 0.91;
      const sh = img.height * 0.85;
      const scale = Math.max(w / sw, (this.height * 0.86) / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      cctx.drawImage(img, sx, sy, sw, sh, (w - dw) / 2, 0, dw, dh);
    } else {
      const skyGrad = cctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, this.level.skyTop);
      skyGrad.addColorStop(0.56, this.level.skyMid);
      skyGrad.addColorStop(1, this.level.skyBottom);
      cctx.fillStyle = skyGrad;
      cctx.fillRect(0, 0, w, h);

      // Glowing painted moon unique to each adventure world
      const moonX = w * 0.78;
      const moonY = Math.min(130, h * 0.24);
      const moonGlow = cctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 120);
      moonGlow.addColorStop(0, 'rgba(255, 248, 214, 0.45)');
      moonGlow.addColorStop(1, 'rgba(255, 248, 214, 0)');
      cctx.fillStyle = moonGlow;
      cctx.beginPath();
      cctx.arc(moonX, moonY, 120, 0, Math.PI * 2);
      cctx.fill();
      cctx.fillStyle = this.level.theme === 'candy_land' ? '#ffe4f2' : '#fff9db';
      cctx.beginPath();
      cctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
      cctx.fill();
    }
    this.skyCache = cache;
  }

  private attachEvents(): void {
    window.addEventListener('keydown', this.handleKeyDownBound);
    window.addEventListener('keyup', this.handleKeyUpBound);
    window.addEventListener('blur', this.handleBlurBound);
    document.addEventListener('visibilitychange', this.handleVisibilityBound);
    this.canvas.addEventListener('pointerdown', this.handlePointerDownBound);
    this.canvas.addEventListener('pointermove', this.handlePointerMoveBound);
    window.addEventListener('pointerup', this.handlePointerUpBound);
    window.addEventListener('pointercancel', this.handlePointerUpBound);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas.parentElement ?? this.canvas);
    } else {
      window.addEventListener('resize', () => this.resize());
    }
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    window.removeEventListener('keydown', this.handleKeyDownBound);
    window.removeEventListener('keyup', this.handleKeyUpBound);
    window.removeEventListener('blur', this.handleBlurBound);
    document.removeEventListener('visibilitychange', this.handleVisibilityBound);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDownBound);
    this.canvas.removeEventListener('pointermove', this.handlePointerMoveBound);
    window.removeEventListener('pointerup', this.handlePointerUpBound);
    window.removeEventListener('pointercancel', this.handlePointerUpBound);
    this.audio.stopMusic();
  }

  public setProgress(progress: PlayerProgress): void {
    this.progress = progress;
    this.audio.setEnabled(progress.soundEnabled);
    this.pushHudSnapshot(true);
  }

  public setSelectedLevel(levelId: number): void {
    this.level = getLevelById(levelId);
    this.rebuildSkyCache();
    this.pushHudSnapshot(true);
  }

  public startRun(
    levelId?: number,
    mode: 'story' | 'endless' | 'time_attack' | 'custom' = 'story'
  ): void {
    if (typeof levelId === 'number') {
      this.level = getLevelById(levelId);
    }
    this.gameMode = mode;
    this.timeRemaining = mode === 'time_attack' ? 90 : 0;
    this.audio.unlock();
    this.audio.startMusic();
    this.clearHeldInputs();

    this.phase = 'playing';
    this.mirrorBodyState();

    // Reset player physics & counters
    this.playerY = 0;
    this.playerVy = 0;
    this.grounded = true;
    this.jumpsLeft = 2;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.sliding = false;
    this.slideTimer = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.invulnTimer = 0;
    this.hitFlash = 0;
    this.damageFlash = 0;
    this.hurtBeatTimer = 0;
    this.hitstopTimer = 0;
    this.shakeTrauma = 0;

    this.hearts = MAX_HEARTS;
    this.magnetTime = 0;
    this.shieldActive = this.progress.pendingStartShield;
    this.boostTime = 0;
    this.score = 0;
    this.coins = 0;
    this.gems = 0;
    this.gifts = 0;
    this.candyCanes = 0;
    this.distance = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.elapsedRunTime = 0;
    this.currentSpeed = this.level.baseSpeed;
    this.lastSummary = null;

    this.obstacles = [];
    this.pickups = [];
    this.projectiles = [];
    this.cages = [];
    this.spawnedCageStages = 0;
    this.checkpoint = null;
    this.checkpointReached = false;
    this.checkpointRespawnUsed = false;
    this.portal = null;
    this.portalSpawned = false;
    this.activePuzzle = null;

    this.attackCooldown = 0;
    this.childrenRescued = 0;
    this.freedChildIdsThisRun = [];
    this.lastRescuedName = null;
    this.lastRescuedTimer = 0;
    this.enemiesDefeated = 0;
    this.secretsFound = 0;
    this.bonusRewardPoints = 0;

    this.bossActive = false;
    this.bossX = this.width + 180;
    this.bossHp = this.level.bossHp ?? 0;
    this.bossMaxHp = this.level.bossHp ?? 0;
    this.bossHitFlash = 0;
    this.bossAttackTimer = 1.8;
    this.bossTelegraph = 0;
    this.bossDefeated = false;

    this.particles.clear();
    this.rebuildSkyCache();

    // Generous welcoming opening gift line so the player eases smoothly into the run!
    this.spawnTimer = 3.0;
    this.pickupTimer = 0.85;
    this.powerUpTimer = 6.5;
    this.spawnOpeningPattern();

    if (this.shieldActive) {
      this.particles.emitText(this.playerBaseX, this.groundY - 96, 'SHIELD READY!', '#7dd3fc', 1);
    }

    (document.activeElement as HTMLElement | null)?.blur?.();
    this.pushHudSnapshot(true);
  }

  public triggerAttackInput(): void {
    if (this.phase !== 'playing' || this.attackCooldown > 0) return;
    this.audio.unlock();
    this.audio.startMusic();
    this.attackCooldown = this.attackCooldownMax;
    this.projectiles.push({
      id: this.nextEntityId++,
      x: this.playerBaseX + 26,
      y: this.groundY + this.playerY - (this.sliding ? 22 : 42),
      vx: 760,
      r: 14,
    });
    this.audio.playAttack();
    this.particles.burst(
      this.playerBaseX + 24,
      this.groundY + this.playerY - 38,
      6,
      ['#fde047', '#ffffff', '#fb7185'],
      60,
      160,
      'star',
      80
    );
  }

  public resolveSecretPuzzle(solved: boolean): void {
    if (!this.activePuzzle) return;
    const pz = this.activePuzzle;
    this.activePuzzle = null;
    this.phase = 'playing';
    this.mirrorBodyState();

    if (solved) {
      this.secretsFound += 1;
      this.coins += pz.rewardCoins;
      this.bonusRewardPoints += pz.rewardPoints;
      this.score += 250;
      this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
      this.shieldActive = true;
      this.invulnTimer = 1.6;
      this.audio.playSecretUnlock();
      this.particles.burst(this.playerBaseX, this.groundY - 60, 26, ['#fde047', '#a78bfa', '#34d399', '#ffffff'], 90, 280, 'star', 140);
      this.particles.emitText(this.playerBaseX, this.groundY - 102, `SECRET +${pz.rewardCoins}🪙`, '#fde047', 1.2);
    } else {
      this.coins += 20;
      this.particles.emitText(this.playerBaseX, this.groundY - 96, '+20 COINS', '#bae6fd', 1);
    }
    this.pushHudSnapshot(true);
  }

  public pause(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.clearHeldInputs();
    this.mirrorBodyState();
    this.pushHudSnapshot(true);
  }

  public resume(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.clearHeldInputs();
    this.audio.unlock();
    this.audio.startMusic();
    this.mirrorBodyState();
    this.pushHudSnapshot(true);
  }

  public togglePause(): void {
    if (this.phase === 'playing') this.pause();
    else if (this.phase === 'paused') this.resume();
  }

  public goToTitle(): void {
    this.phase = 'title';
    this.clearHeldInputs();
    this.obstacles = [];
    this.pickups = [];
    this.projectiles = [];
    this.cages = [];
    this.checkpoint = null;
    this.portal = null;
    this.activePuzzle = null;
    this.bossActive = false;
    this.bossDefeated = false;
    this.lastRescuedName = null;
    this.lastRescuedTimer = 0;
    this.particles.clear();
    this.playerY = 0;
    this.playerVy = 0;
    this.grounded = true;
    this.sliding = false;
    this.hurtBeatTimer = 0;
    this.mirrorBodyState();
    this.pushHudSnapshot(true);
  }

  public triggerJumpInput(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    this.audio.startMusic();
    this.jumpBufferTimer = JUMP_BUFFER_TIME;
    this.jumpHeld = true;
  }

  public releaseJumpInput(): void {
    this.jumpHeld = false;
    if (this.playerVy < -220 && !this.grounded) {
      this.playerVy *= 0.5;
    }
  }

  public triggerSlideInput(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    this.slideHeld = true;
    if (!this.grounded) {
      this.playerVy = Math.max(this.playerVy, FAST_FALL_VELOCITY);
      this.sliding = true;
      this.slideTimer = SLIDE_DURATION * 0.7;
      this.scaleX = 0.84;
      this.scaleY = 1.18;
    } else if (!this.sliding) {
      this.sliding = true;
      this.slideTimer = SLIDE_DURATION;
      this.scaleX = 1.24;
      this.scaleY = 0.76;
      this.audio.playSlide();
      this.particles.burst(this.playerBaseX - 10, this.groundY - 4, 5, ['#f2f7fc', '#cbd8e8'], 40, 120, 'dot', 140);
    }
  }

  public releaseSlideInput(): void {
    this.slideHeld = false;
  }

  public triggerLeftInput(): void {
    if (this.phase !== 'playing') return;
    this.currentSpeed = Math.max(this.level.baseSpeed * 0.72, this.currentSpeed - 65);
  }

  public triggerRightInput(): void {
    if (this.phase !== 'playing') return;
    this.currentSpeed = Math.min(this.level.maxSpeed * 1.25, this.currentSpeed + 65);
  }

  public toggleSound(): boolean {
    const next = !this.progress.soundEnabled;
    this.progress = { ...this.progress, soundEnabled: next };
    this.audio.setEnabled(next);
    if (next && this.phase === 'playing') {
      this.audio.unlock();
      this.audio.startMusic();
    }
    this.onProgressSave(this.progress);
    this.pushHudSnapshot(true);
    return next;
  }

  public setInputBlocked(blocked: boolean): void {
    this.inputBlocked = blocked;
    if (blocked) {
      this.clearHeldInputs();
    }
  }

  private mirrorBodyState(): void {
    document.body.dataset.state =
      this.phase === 'victory' ? 'gameover' : this.phase;
    document.body.dataset.phase = this.phase;
  }

  private clearHeldInputs(): void {
    this.jumpHeld = false;
    this.slideHeld = false;
    this.touchActive = false;
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.inputBlocked) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    const code = e.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown') {
      e.preventDefault();
    }
    if (e.repeat) return;

    if (this.phase === 'title' && (code === 'Enter' || code === 'Space')) {
      this.startRun();
      return;
    }

    if ((this.phase === 'victory' || this.phase === 'gameover') && (code === 'Enter' || code === 'Space')) {
      if (this.phase === 'victory' && !this.level.endless && this.level.id < 6) {
        this.startRun(this.level.id + 1);
      } else {
        this.startRun(this.level.id);
      }
      return;
    }

    if (code === 'KeyM') {
      this.toggleSound();
      return;
    }

    if (code === 'KeyN') {
      this.audio.nextTrack();
      return;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (code === 'KeyR' && (this.phase === 'playing' || this.phase === 'paused' || this.phase === 'gameover' || this.phase === 'victory')) {
      this.startRun();
      return;
    }

    if (this.phase !== 'playing') return;

    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      this.triggerJumpInput();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.triggerSlideInput();
    } else if (code === 'KeyF' || code === 'KeyJ' || code === 'KeyX' || code === 'Enter') {
      this.triggerAttackInput();
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    const code = e.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      this.releaseJumpInput();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.releaseSlideInput();
    }
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.inputBlocked || this.phase !== 'playing') return;
    this.audio.unlock();
    this.audio.startMusic();
    this.touchActive = true;
    this.touchSwiped = false;
    this.touchStartX = e.clientX;
    this.touchStartY = e.clientY;
  }

  private onPointerMove(e: PointerEvent): void {
    // Interactive stardust trail when gliding cursor across the Title village!
    if (this.phase === 'title') {
      this.titleSparkleTimer -= 0.016;
      if (this.titleSparkleTimer <= 0) {
        this.titleSparkleTimer = 0.04;
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const palette = ['#fde047', '#ffffff', '#7dd3fc', '#fda4af'];
        this.particles.emit(
          px,
          py,
          (Math.random() - 0.5) * 44,
          -18 - Math.random() * 28,
          4 + Math.random() * 3,
          0.55 + Math.random() * 0.25,
          palette[Math.floor(Math.random() * palette.length)],
          25,
          'star'
        );
      }
      return;
    }
    if (!this.touchActive || this.touchSwiped || this.phase !== 'playing') return;
    const dy = e.clientY - this.touchStartY;
    const dx = e.clientX - this.touchStartX;
    if (Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(dx) * 0.9) {
      this.touchSwiped = true;
      if (dy < 0) {
        this.triggerJumpInput();
      } else {
        this.triggerSlideInput();
      }
    }
  }

  private onPointerUp(): void {
    if (this.touchActive && !this.touchSwiped && this.phase === 'playing') {
      this.triggerJumpInput();
      this.releaseJumpInput();
    }
    this.touchActive = false;
    this.slideHeld = false;
  }

  private resize(): void {
    const parent = this.canvas.parentElement ?? document.body;
    const rect = parent.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect.width));
    this.height = Math.max(360, Math.floor(rect.height));
    this.dpr = Math.min(1.5, window.devicePixelRatio || 1);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Responsive road height and player X position
    this.groundY = Math.round(this.height * (this.height < 640 ? 0.78 : 0.81));
    this.playerBaseX = Math.round(Math.max(84, Math.min(260, this.width * 0.19)));
    this.rebuildSkyCache();
  }

  private initSnow(): void {
    this.snow = Array.from({ length: 72 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 900,
      r: 1.5 + Math.random() * 3.4,
      speedY: 28 + Math.random() * 58,
      driftPhase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.58,
    }));
  }

  private initVillageProps(): void {
    this.twinkleStars = Array.from({ length: 28 }, () => ({
      x: Math.random() * 1600,
      y: 18 + Math.random() * 250,
      r: 1 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
    }));

    this.villageBack = [];
    let bx = -60;
    for (let i = 0; i < 12; i++) {
      const isWorkshop = i === 3 || i === 9;
      const isTree = i % 3 === 1 && !isWorkshop;
      const w = isWorkshop ? 140 : isTree ? 80 : 120 + (i % 3) * 18;
      this.villageBack.push({
        x: bx,
        kind: isWorkshop ? 'workshop' : isTree ? 'tree' : 'cottage',
        w,
        h: isTree ? 120 : 88 + (i % 2) * 20,
        styleIdx: i,
      });
      bx += w + 54 + (i % 3) * 32;
    }

    this.villageMid = [];
    let mx = 0;
    for (let i = 0; i < 14; i++) {
      const r = i % 4;
      const kind: VillageProp['kind'] = r === 0 ? 'lamp' : r === 3 ? 'snowman_bg' : 'tree';
      this.villageMid.push({
        x: mx,
        kind,
        w: 60,
        h: 95 + (i % 3) * 22,
        styleIdx: i,
      });
      mx += 140 + (i % 3) * 48;
    }
  }

  private spawnOpeningPattern(): void {
    const startX = this.width * 0.66;
    for (let i = 0; i < 4; i++) {
      this.pickups.push({
        id: this.nextEntityId++,
        kind: i === 3 ? 'gift' : 'coin',
        x: startX + i * 58,
        y: this.groundY - (i === 3 ? 44 : 38),
        size: i === 3 ? 34 : 15,
        variant: i % 3,
        collected: false,
      });
    }
    this.pickups.push({
      id: this.nextEntityId++,
      kind: 'candy_cane',
      x: startX + 320,
      y: this.groundY - 46,
      size: 28,
      variant: 0,
      collected: false,
    });
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTs) / 1000;
      this.lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    this.time += dt;

    // Gentle snow & distant sleigh always animate (even on title & pause backdrops!)
    const wind = this.phase === 'title' ? 22 : this.level.snowWind;
    const speedFactor = this.phase === 'playing' ? this.currentSpeed : this.phase === 'title' ? 115 : 0;
    for (const f of this.snow) {
      f.y += f.speedY * dt;
      f.x -= (wind + speedFactor * 0.14 + Math.sin(this.time * 1.4 + f.driftPhase) * 18) * dt;
      if (f.y > this.height + 10) {
        f.y = -10;
        f.x = Math.random() * (this.width + 200);
      }
      if (f.x < -12) {
        f.x = this.width + 12;
        f.y = Math.random() * this.height;
      }
    }

    // Distant moonlit sleigh flyby
    this.sleighDelay -= dt;
    if (this.sleighDelay <= 0) {
      this.sleighX += 92 * dt;
      if (this.sleighX > this.width + 200) {
        this.sleighX = -200;
        this.sleighDelay = 12 + Math.random() * 8;
      }
    }

    // Shooting stars streaking gracefully across the northern lights sky
    this.shootingStarTimer -= dt;
    if (this.shootingStarTimer <= 0) {
      this.shootingStarTimer = 4.2 + Math.random() * 4.5;
      this.shootingStars.push({
        x: this.width * (0.25 + Math.random() * 0.68),
        y: 26 + Math.random() * (this.height * 0.22),
        vx: -340 - Math.random() * 140,
        vy: 110 + Math.random() * 65,
        life: 0.72,
        maxLife: 0.72,
      });
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.shootingStars.splice(i, 1);
    }

    if (this.phase === 'title') {
      this.roadScroll += 115 * dt;
      this.runPhase += dt * 7.5;
      this.updateVillageScroll(115, dt);
      this.titleFireworkTimer -= dt;
      if (this.titleFireworkTimer <= 0) {
        this.titleFireworkTimer = 3.6 + Math.random() * 2.8;
        this.particles.burst(
          this.width * (0.14 + Math.random() * 0.72),
          this.height * (0.12 + Math.random() * 0.2),
          14,
          ['#fde047', '#fda4af', '#7dd3fc', '#34d399'],
          48,
          135,
          'star',
          85
        );
      }
      this.particles.update(dt, 40);
      return;
    }

    if (this.phase === 'victory') {
      this.fireworksTimer -= dt;
      if (this.fireworksTimer <= 0) {
        this.fireworksTimer = 0.65 + Math.random() * 0.5;
        this.particles.burst(
          this.width * (0.18 + Math.random() * 0.64),
          this.height * (0.16 + Math.random() * 0.28),
          18,
          ['#fde047', '#fb7185', '#34d399', '#7dd3fc', '#ffffff'],
          70,
          210,
          'star',
          120
        );
      }
      this.particles.update(dt, 0);
      return;
    }

    if (this.phase === 'paused' || this.phase === 'gameover' || this.phase === 'puzzle') {
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.5);
      this.particles.update(dt, 0);
      return;
    }

    // Active play state
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.damageFlash = Math.max(0, this.damageFlash - dt * 2.4);
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.2);

    // Final defeat beat before showing Game Over modal
    if (this.hurtBeatTimer > 0) {
      this.hurtBeatTimer -= dt;
      this.particles.update(dt, 40);
      if (this.hurtBeatTimer <= 0) {
        this.finishRun(false);
      }
      return;
    }

    // Hitstop freeze frame (keeps visuals/shake alive while pausing physics!)
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.particles.update(dt * 0.25, 0);
      return;
    }

    this.elapsedRunTime += dt;

    // Power-up timers
    if (this.magnetTime > 0) this.magnetTime = Math.max(0, this.magnetTime - dt);
    if (this.boostTime > 0) this.boostTime = Math.max(0, this.boostTime - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.bossHitFlash > 0) this.bossHitFlash = Math.max(0, this.bossHitFlash - dt);
    if (this.gameMode === 'time_attack') {
      this.timeRemaining -= dt;
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this.finishRun(this.score >= 500);
        return;
      }
    }
    if (this.lastRescuedTimer > 0) {
      this.lastRescuedTimer -= dt;
      if (this.lastRescuedTimer <= 0) {
        this.lastRescuedName = null;
        this.pushHudSnapshot(true);
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.comboTimer = 0;
      }
    }

    // Speed ramp over distance / elapsed run time
    const progressRatio = this.level.endless
      ? Math.min(1, this.distance / 2800)
      : Math.min(1, this.distance / Math.max(1, this.level.targetDistance));
    const targetSpeed =
      this.level.baseSpeed + (this.level.maxSpeed - this.level.baseSpeed) * progressRatio;
    const boostMult = this.boostTime > 0 ? 1.38 : 1.0;
    this.currentSpeed = this.bossActive ? this.level.baseSpeed * 0.8 : targetSpeed * boostMult;

    this.roadScroll += this.currentSpeed * dt;
    if (!this.bossActive) {
      this.distance += (this.currentSpeed * dt) / 14;
    }
    this.score += (this.currentSpeed * dt) / 28;
    this.runPhase += dt * (this.currentSpeed / 31);

    this.updateVillageScroll(this.currentSpeed, dt);
    this.updatePlayerPhysics(dt);
    this.updateSpawners(dt);
    this.updateAdventureProps(dt);
    this.updateProjectiles(dt);
    this.updateBossFight(dt);
    this.updateObstacles(dt);
    this.updatePickups(dt);
    this.particles.update(dt, this.currentSpeed);

    // Emit crisp cold-air frost breath puff from runner
    this.breathTimer -= dt;
    if (this.breathTimer <= 0) {
      this.breathTimer = 0.62 + Math.random() * 0.25;
      this.particles.emit(
        this.playerBaseX + 18,
        this.groundY + this.playerY - (this.sliding ? 26 : 54),
        18 + Math.random() * 14,
        -24 - Math.random() * 16,
        5 + Math.random() * 3,
        0.55,
        'rgba(240, 249, 255, 0.72)',
        -20,
        'dot'
      );
    }

    // Emit character trail sparkles
    this.trailTimer -= dt;
    if (this.trailTimer <= 0) {
      this.trailTimer = this.boostTime > 0 ? 0.025 : 0.065;
      const trail = getTrailById(this.progress.equippedTrail);
      const col = trail.colors[Math.floor(Math.random() * trail.colors.length)];
      this.particles.emit(
        this.playerBaseX - 18,
        this.groundY + this.playerY - (this.sliding ? 12 : 22 + Math.random() * 16),
        -40 - Math.random() * 50,
        (Math.random() - 0.5) * 35,
        this.boostTime > 0 ? 5.5 : 3.5,
        0.35 + Math.random() * 0.25,
        col,
        30,
        trail.id === 'snow' ? 'dot' : 'star'
      );
    }

    // Enter Boss Arena at targetDistance for story worlds!
    if (!this.level.endless && !this.bossActive && !this.bossDefeated && this.distance >= this.level.targetDistance) {
      if (this.level.bossKind && this.level.bossHp) {
        this.bossActive = true;
        this.bossX = this.width + 130;
        this.bossHp = this.level.bossHp;
        this.bossMaxHp = this.level.bossHp;
        this.bossAttackTimer = 1.6;
        this.obstacles = [];
        this.audio.playTelegraph();
        this.particles.emitText(this.width * 0.5, this.groundY - 170, `${this.level.bossName}! BLAST (F)!`, '#fde047', 1.3);
        this.pushHudSnapshot(true);
      } else {
        this.finishRun(true);
        return;
      }
    }

    // Throttled HUD updates (~14Hz or discrete changes)
    if (this.time - this.lastHudPush > 0.07) {
      this.pushHudSnapshot(false);
    }
  }

  private updateVillageScroll(speed: number, dt: number): void {
    const backSpeed = speed * 0.28;
    let maxBackX = 0;
    for (const p of this.villageBack) {
      p.x -= backSpeed * dt;
      if (p.x + p.w > maxBackX) maxBackX = p.x + p.w;
    }
    for (const p of this.villageBack) {
      if (p.x + p.w < -120) {
        p.x = Math.max(this.width + 60, maxBackX + 46 + Math.random() * 48);
        maxBackX = p.x + p.w;
      }
    }

    const midSpeed = speed * 0.55;
    let maxMidX = 0;
    for (const p of this.villageMid) {
      p.x -= midSpeed * dt;
      if (p.x + p.w > maxMidX) maxMidX = p.x + p.w;
    }
    for (const p of this.villageMid) {
      if (p.x + p.w < -80) {
        p.x = Math.max(this.width + 40, maxMidX + 120 + Math.random() * 64);
        maxMidX = p.x + p.w;
      }
    }
  }

  private updatePlayerPhysics(dt: number): void {
    const char = getCharacterById(this.progress.equippedCharacter);

    if (this.grounded) {
      this.coyoteTimer = COYOTE_TIME;
      this.jumpsLeft = 2;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        // First ground jump
        this.playerVy = JUMP_VELOCITY * char.jumpBoost;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpsLeft = 1;
        this.jumpBufferTimer = 0;
        this.sliding = false;
        this.scaleX = 0.84;
        this.scaleY = 1.2;
        this.audio.playJump(false);
        this.particles.burst(
          this.playerBaseX,
          this.groundY - 4,
          6,
          ['#ffffff', '#d8e7f5'],
          45,
          120,
          'dot',
          150
        );
      } else if (this.jumpsLeft > 0) {
        // Magic double jump!
        this.playerVy = DOUBLE_JUMP_VELOCITY * char.jumpBoost;
        this.jumpsLeft = 0;
        this.jumpBufferTimer = 0;
        this.sliding = false;
        this.scaleX = 0.86;
        this.scaleY = 1.18;
        this.audio.playJump(true);
        this.particles.burst(
          this.playerBaseX,
          this.groundY + this.playerY - 6,
          9,
          ['#fde047', '#ffffff', '#7dd3fc'],
          55,
          145,
          'star',
          80
        );
      }
    }

    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0 && !this.slideHeld) {
        this.sliding = false;
      }
    }

    if (!this.grounded) {
      this.playerVy += GRAVITY * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY >= 0) {
        this.playerY = 0;
        this.playerVy = 0;
        this.grounded = true;
        this.scaleX = 1.24;
        this.scaleY = 0.78;
        this.audio.playLand();
        this.particles.burst(
          this.playerBaseX,
          this.groundY - 2,
          5,
          ['#f2f7fc', '#cbd8e8'],
          40,
          100,
          'dot',
          120
        );
      }
    }

    // Exponentially damp squash & stretch back toward 1
    const damp = 1 - Math.exp(-14 * dt);
    this.scaleX += (1 - this.scaleX) * damp;
    this.scaleY += (1 - this.scaleY) * damp;
  }

  private getPlayerHitbox(): Rect {
    const h = this.sliding ? 34 : 66;
    const w = this.sliding ? 46 : 32;
    return {
      x: this.playerBaseX - w / 2 + 2,
      y: this.groundY + this.playerY - h,
      w,
      h,
    };
  }

  private updateSpawners(dt: number): void {
    // Pause regular spawns during Boss Arena or right before approaching it
    if (this.bossActive || (!this.level.endless && this.distance > this.level.targetDistance - 42)) {
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstacleWave();
      const baseMin = this.level.spawnIntervalMin;
      const baseMax = this.level.spawnIntervalMax;
      const minSpacingPx = computeMinObstacleSpacing(this.currentSpeed, this.level.id);
      const minTime = minSpacingPx / Math.max(200, this.currentSpeed);
      this.spawnTimer = Math.max(minTime, baseMin + Math.random() * (baseMax - baseMin));
    }

    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      this.spawnPickupPattern();
      this.pickupTimer = 1.25 + Math.random() * 0.9;
    }

    this.powerUpTimer -= dt;
    if (this.powerUpTimer <= 0) {
      this.spawnPowerUp();
      this.powerUpTimer = 8.5 + Math.random() * 5.0;
    }
  }

  private spawnObstacleWave(): void {
    const allowed = this.level.unlocksObstacles;
    // Include Incredible Jack mechanics: springboards, crates, and giant gifts
    const pool: ObstacleKind[] =
      this.elapsedRunTime < 7
        ? ['snowball', 'wooden_crate']
        : [...allowed, 'giant_gift', 'spring_pad', 'wooden_crate'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const spawnX = this.width + 60;

    if (pick === 'snowball') {
      const size = 34 + (Math.random() < 0.25 ? 6 : 0);
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'snowball',
        x: spawnX,
        y: this.groundY - size,
        w: size,
        h: size,
        vx: -this.currentSpeed * 0.12,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
      // Arc of coins inviting a clean jump!
      this.spawnCoinArc(spawnX + size / 2, this.groundY - 118, 3);
    } else if (pick === 'ice_spike') {
      const w = 44;
      const h = 42;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'ice_spike',
        x: spawnX,
        y: this.groundY - h,
        w,
        h,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
      if (Math.random() < 0.72) {
        this.pickups.push({
          id: this.nextEntityId++,
          kind: 'gift',
          x: spawnX + w / 2,
          y: this.groundY - 122,
          size: 34,
          variant: Math.floor(Math.random() * 3),
          collected: false,
        });
      }
    } else if (pick === 'hanging_icicle') {
      const w = 96;
      const h = 80;
      const clearance = 56; // extra-generous clearance above sliding height (34px)
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'hanging_icicle',
        x: spawnX,
        y: this.groundY - clearance - h,
        w,
        h,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
      // Low coins rewarding sliding underneath!
      for (let i = 0; i < 3; i++) {
        this.pickups.push({
          id: this.nextEntityId++,
          kind: 'coin',
          x: spawnX + 18 + i * 34,
          y: this.groundY - 22,
          size: 14,
          variant: 0,
          collected: false,
        });
      }
    } else if (pick === 'snowman_tosser') {
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'snowman_tosser',
        x: spawnX,
        y: this.groundY - 82,
        w: 44,
        h: 82,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
    } else if (pick === 'falling_icicle') {
      const targetX = this.playerBaseX + 260 + Math.random() * 210;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'falling_icicle',
        x: targetX,
        y: -50,
        w: 28,
        h: 58,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0.05,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
      this.audio.playTelegraph();
    } else if (pick === 'frost_goblin') {
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'frost_goblin',
        x: spawnX,
        y: this.groundY - 46,
        w: 44,
        h: 46,
        vx: -28,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
    } else if (pick === 'ice_bat') {
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'ice_bat',
        x: spawnX,
        y: this.groundY - (84 + Math.random() * 34),
        w: 56,
        h: 34,
        vx: -55,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
    } else if (pick === 'candy_knight') {
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'candy_knight',
        x: spawnX,
        y: this.groundY - 68,
        w: 48,
        h: 68,
        vx: -18,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
    } else if (pick === 'giant_gift') {
      const size = 56;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'giant_gift',
        x: spawnX,
        y: this.groundY - size,
        w: size,
        h: size,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
      this.pickups.push({
        id: this.nextEntityId++,
        kind: 'gem',
        x: spawnX + size / 2,
        y: this.groundY - size - 42,
        size: 16,
        variant: 0,
        collected: false,
      });
    } else if (pick === 'spring_pad') {
      const w = 52;
      const h = 26;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'spring_pad',
        x: spawnX,
        y: this.groundY - h,
        w,
        h,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
      this.spawnCoinArc(spawnX + w / 2, this.groundY - 230, 5);
      this.pickups.push({
        id: this.nextEntityId++,
        kind: 'gem',
        x: spawnX + w / 2,
        y: this.groundY - 260,
        size: 18,
        variant: 0,
        collected: false,
      });
    } else if (pick === 'wooden_crate') {
      const size = 46;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'wooden_crate',
        x: spawnX,
        y: this.groundY - size,
        w: size,
        h: size,
        vx: 0,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: false,
        thrown: false,
        passed: false,
      });
    }
  }

  private updateAdventureProps(dt: number): void {
    const playerBox = this.getPlayerHitbox();
    const levelKids = getChildrenForLevel(this.level.id);

    // 1. Spawn each level's unique named children spaced cleanly apart across the level
    if (!this.level.endless && levelKids.length > 0 && !this.bossActive) {
      const ratio = this.distance / Math.max(1, this.level.targetDistance);
      while (
        this.spawnedCageStages < levelKids.length &&
        ratio >= levelKids[this.spawnedCageStages].spawnRatio
      ) {
        const kid = levelKids[this.spawnedCageStages];
        this.cages.push({
          id: this.nextEntityId++,
          x: this.width + 90,
          freed: false,
          child: kid,
        });
        this.spawnedCageStages += 1;
      }

      // 2. Spawn mid-level Checkpoint Lantern clearly between children (never overlapping cages)
      const checkpointRatio = levelKids.length >= 3 ? 0.36 : 0.44;
      if (!this.checkpoint && ratio >= checkpointRatio) {
        this.checkpoint = { x: this.width + 95, lit: false };
      }

      // 3. Spawn glowing Secret Room Portal clearly separated from cages
      const portalRatio = levelKids.length >= 3 ? 0.65 : 0.58;
      if (!this.portalSpawned && ratio >= portalRatio) {
        this.portalSpawned = true;
        this.portal = { x: this.width + 115, used: false };
      }
    }

    // Update cages (generous vertical rescue zone so jumping overhead still saves the child!)
    for (let i = this.cages.length - 1; i >= 0; i--) {
      const c = this.cages[i];
      c.x -= this.currentSpeed * dt;
      if (!c.freed) {
        const cBox: Rect = { x: c.x - 36, y: this.groundY - 170, w: 72, h: 170 };
        if (rectIntersects(playerBox, cBox)) {
          this.rescueCage(c);
        }
      }
      if (c.x < -140) this.cages.splice(i, 1);
    }

    // Update checkpoint flag
    if (this.checkpoint) {
      this.checkpoint.x -= this.currentSpeed * dt;
      if (!this.checkpoint.lit && this.checkpoint.x <= this.playerBaseX + 20) {
        this.checkpoint.lit = true;
        this.checkpointReached = true;
        this.audio.playCheckpoint();
        this.particles.burst(this.checkpoint.x, this.groundY - 90, 18, ['#fde047', '#22c55e', '#ffffff'], 70, 200, 'star', 120);
        this.particles.emitText(this.checkpoint.x, this.groundY - 120, 'CHECKPOINT!', '#fde047', 1.15);
      }
      if (this.checkpoint.x < -120) this.checkpoint = null;
    }

    // Update secret room portal
    if (this.portal && !this.portal.used) {
      this.portal.x -= this.currentSpeed * dt;
      const pBox: Rect = { x: this.portal.x - 30, y: this.groundY - 95, w: 60, h: 95 };
      if (rectIntersects(playerBox, pBox)) {
        this.portal.used = true;
        const pick = SECRET_PUZZLES[(this.level.id - 1) % SECRET_PUZZLES.length];
        this.activePuzzle = pick;
        this.phase = 'puzzle';
        this.clearHeldInputs();
        this.audio.playPowerUp();
        this.mirrorBodyState();
        this.pushHudSnapshot(true);
      } else if (this.portal.x < -120) {
        this.portal = null;
      }
    }
  }

  private rescueCage(c: CageEntity): void {
    if (c.freed) return;
    c.freed = true;
    const isFirstTimeRescue = !this.progress.rescuedChildIds.includes(c.child.id);
    if (!this.freedChildIdsThisRun.includes(c.child.id)) {
      this.freedChildIdsThisRun.push(c.child.id);
    }
    this.childrenRescued = this.freedChildIdsThisRun.length;
    this.lastRescuedName = `${c.child.emoji} ${c.child.name} rescued! (${this.childrenRescued}/${this.level.childrenCount})`;
    this.lastRescuedTimer = 2.6;
    const coinGain = isFirstTimeRescue ? 35 : 15;
    this.coins += coinGain;
    this.bonusRewardPoints += isFirstTimeRescue ? 8 : 3;
    this.score += isFirstTimeRescue ? 280 : 120;
    this.audio.playRescue();
    this.particles.burst(c.x, this.groundY - 46, 26, ['#38bdf8', '#fde047', '#fb7185', '#34d399', '#ffffff'], 95, 260, 'star', 140);
    this.particles.emitText(c.x, this.groundY - 106, `${c.child.name.toUpperCase()} SAVED +${coinGain}🪙`, '#fde047', 1.18);
    this.pushHudSnapshot(true);
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      if (pr.x > this.width + 80) {
        this.projectiles.splice(i, 1);
        continue;
      }
      const prBox: Rect = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };

      // 1. Check cage smash (generous hit height so blasts always break locks)
      let hit = false;
      for (const c of this.cages) {
        if (!c.freed && rectIntersects(prBox, { x: c.x - 36, y: this.groundY - 120, w: 72, h: 120 })) {
          this.rescueCage(c);
          hit = true;
          break;
        }
      }
      if (hit) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // 2. Check boss hit!
      if (this.bossActive && this.bossHp > 0) {
        const bBox: Rect = { x: this.bossX - 46, y: this.groundY - 165, w: 92, h: 165 };
        if (rectIntersects(prBox, bBox)) {
          this.bossHp -= 1;
          this.bossHitFlash = 0.16;
          this.hitstopTimer = 0.025;
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.25);
          this.score += 65;
          this.audio.playBossHit();
          this.particles.burst(pr.x, pr.y, 12, ['#fde047', '#38bdf8', '#ffffff'], 80, 220, 'star', 160);
          this.projectiles.splice(i, 1);
          if (this.bossHp <= 0) {
            this.bossActive = false;
            this.bossDefeated = true;
            this.score += 500;
            this.coins += 80;
            this.bonusRewardPoints += 15;
            this.particles.burst(this.bossX, this.groundY - 90, 44, ['#fde047', '#ef4444', '#38bdf8', '#34d399', '#ffffff'], 120, 380, 'ribbon', 200);
            this.particles.emitText(this.bossX, this.groundY - 160, 'DEFEATED!', '#fde047', 1.4);
            this.finishRun(true);
            return;
          }
          this.pushHudSnapshot(true);
          continue;
        }
      }

      // 3. Check enemy / breakable snowball hits
      for (let j = this.obstacles.length - 1; j >= 0; j--) {
        const obs = this.obstacles[j];
        if (obs.kind === 'ice_spike' || obs.kind === 'hanging_icicle' || obs.kind === 'falling_icicle') {
          continue;
        }
        const oBox: Rect = { x: obs.x, y: obs.y, w: obs.w, h: obs.h };
        if (rectIntersects(prBox, oBox)) {
          if (obs.kind === 'giant_gift') {
            this.coins += 15;
            this.gems += 1;
            this.score += 250;
            this.audio.playGift();
            this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 24, ['#ef4444', '#fde047', '#38bdf8', '#ffffff'], 95, 260, 'ribbon', 260);
            this.particles.emitText(obs.x + obs.w / 2, obs.y - 12, 'GIFT BLAST +1💎', '#fde047', 1.25);
          } else if (obs.kind === 'wooden_crate') {
            this.coins += 5;
            this.score += 120;
            this.audio.playHit(true);
            this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 18, ['#d97706', '#92400e', '#fde047', '#ffffff'], 75, 210, 'star', 200);
            this.particles.emitText(obs.x + obs.w / 2, obs.y - 10, 'CRATE SMASH +5🪙', '#fde047', 1.1);
          } else {
            const isEnemy =
              obs.kind === 'frost_goblin' ||
              obs.kind === 'ice_bat' ||
              obs.kind === 'candy_knight' ||
              obs.kind === 'snowman_tosser';
            if (isEnemy) {
              this.enemiesDefeated += 1;
              this.coins += 6;
              this.score += 90;
              this.audio.playEnemyDefeat();
              this.particles.emitText(obs.x + obs.w / 2, obs.y - 10, 'POOF +90!', '#fde047', 1);
            } else {
              this.score += 35;
              this.audio.playHit(true);
            }
            this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 14, ['#fde047', '#7dd3fc', '#ffffff'], 70, 210, 'star', 180);
          }
          this.obstacles.splice(j, 1);
          hit = true;
          break;
        }
      }
      if (hit) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateBossFight(dt: number): void {
    if (!this.bossActive || !this.level.bossKind) return;
    const targetX = Math.max(this.width * 0.72, this.playerBaseX + 340);
    this.bossX += (targetX - this.bossX) * Math.min(1, dt * 2.5);

    this.bossAttackTimer -= dt;
    if (this.bossAttackTimer < 0.75 && this.bossAttackTimer > 0) {
      this.bossTelegraph = 1 - this.bossAttackTimer / 0.75;
    } else {
      this.bossTelegraph = 0;
    }

    if (this.bossAttackTimer <= 0) {
      this.bossAttackTimer = Math.max(1.65, 2.55 - this.level.id * 0.12);
      this.audio.playTelegraph();
      const highOrb = Math.random() < 0.35;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: highOrb ? 'ice_bat' : 'snowball',
        x: this.bossX - 58,
        y: highOrb ? this.groundY - 96 : this.groundY - 38,
        w: highOrb ? 52 : 38,
        h: highOrb ? 32 : 38,
        vx: -115 - this.level.id * 10,
        vy: 0,
        rotation: 0,
        telegraph: 0,
        telegraphPlayed: true,
        thrown: true,
        passed: false,
      });
    }
  }

  private spawnCoinArc(centerX: number, peakY: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const offsetX = (t - 0.5) * 108;
      const arcLift = Math.sin(t * Math.PI) * 32;
      this.pickups.push({
        id: this.nextEntityId++,
        kind: 'coin',
        x: centerX + offsetX,
        y: peakY - arcLift,
        size: 14,
        variant: 0,
        collected: false,
      });
    }
  }

  private spawnPickupPattern(): void {
    const startX = this.width + 40;
    const roll = Math.random();
    if (roll < 0.22) {
      // Sparkling faceted 3D cyan diamond / gem
      this.pickups.push({
        id: this.nextEntityId++,
        kind: 'gem',
        x: startX,
        y: this.groundY - (Math.random() < 0.45 ? 122 : 46),
        size: 16,
        variant: 0,
        collected: false,
      });
    } else if (roll < 0.52) {
      // High or ground gift + escort coins
      const high = Math.random() < 0.45;
      const y = high ? this.groundY - 122 : this.groundY - 40;
      this.pickups.push({
        id: this.nextEntityId++,
        kind: 'gift',
        x: startX,
        y,
        size: 33,
        variant: Math.floor(Math.random() * 3),
        collected: false,
      });
    } else if (roll < 0.76) {
      // Festive candy cane
      this.pickups.push({
        id: this.nextEntityId++,
        kind: 'candy_cane',
        x: startX,
        y: this.groundY - (Math.random() < 0.5 ? 48 : 112),
        size: 28,
        variant: 0,
        collected: false,
      });
    } else {
      // Row of spinning gold coins
      const y = this.groundY - (Math.random() < 0.5 ? 36 : 92);
      for (let i = 0; i < 4; i++) {
        this.pickups.push({
          id: this.nextEntityId++,
          kind: 'coin',
          x: startX + i * 44,
          y,
          size: 14,
          variant: 0,
          collected: false,
        });
      }
    }
  }

  private spawnPowerUp(): void {
    const kinds: Exclude<PickupKind, 'gift' | 'coin' | 'candy_cane'>[] =
      this.hearts < MAX_HEARTS
        ? ['heart', 'shield', 'magnet', 'boost']
        : ['shield', 'magnet', 'boost'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    this.pickups.push({
      id: this.nextEntityId++,
      kind,
      x: this.width + 60,
      y: this.groundY - (Math.random() < 0.5 ? 64 : 122),
      size: 22,
      variant: 0,
      collected: false,
    });
  }

  private updateObstacles(dt: number): void {
    const playerBox = shrinkRect(this.getPlayerHitbox(), 4, 4);

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      if (obs.kind === 'falling_icicle') {
        if (!obs.thrown) {
          obs.telegraph += dt * 1.45;
          obs.x -= this.currentSpeed * dt * 0.25;
          if (obs.telegraph >= 1) {
            obs.thrown = true;
            obs.vy = 540;
          }
        } else {
          obs.y += obs.vy * dt;
          obs.vy += 420 * dt;
          obs.x -= this.currentSpeed * dt * 0.55;
          if (obs.y + obs.h >= this.groundY) {
            this.particles.burst(obs.x + obs.w / 2, this.groundY - 4, 10, ['#e0f2fe', '#38bdf8', '#ffffff'], 60, 180, 'star', 340);
            this.obstacles.splice(i, 1);
            continue;
          }
        }
      } else {
        obs.x += (obs.vx - this.currentSpeed) * dt;
        if (obs.kind === 'snowball' || obs.kind === 'thrown_snowball') {
          obs.rotation -= dt * 7.5;
          if (obs.kind === 'thrown_snowball') {
            obs.y += obs.vy * dt;
            obs.vy += 460 * dt;
            if (obs.y + obs.h >= this.groundY) {
              obs.y = this.groundY - obs.h;
              obs.vy *= -0.45;
            }
          }
        }

        // Snowman telegraph & toss behavior
        if (obs.kind === 'snowman_tosser' && !obs.thrown && obs.x < this.width * 0.86) {
          if (!obs.telegraphPlayed) {
            obs.telegraphPlayed = true;
            this.audio.playTelegraph();
          }
          obs.telegraph = Math.min(1, obs.telegraph + dt * 2.1);
          if (obs.telegraph >= 1) {
            obs.thrown = true;
            obs.telegraph = 0;
            this.obstacles.push({
              id: this.nextEntityId++,
              kind: 'thrown_snowball',
              x: obs.x - 16,
              y: obs.y + 18,
              w: 28,
              h: 28,
              vx: -210,
              vy: -195,
              rotation: 0,
              telegraph: 0,
              telegraphPlayed: true,
              thrown: true,
              passed: false,
            });
          }
        }
      }

      if (obs.x + obs.w < -120) {
        this.obstacles.splice(i, 1);
        continue;
      }

      // Skip active collision while falling icicle is still telegraphing high offscreen
      if (obs.kind === 'falling_icicle' && !obs.thrown) continue;

      // 1. Springboard Bounce: launches Santa high into the air!
      if (obs.kind === 'spring_pad') {
        const springBox: Rect = { x: obs.x - 4, y: obs.y - 14, w: obs.w + 8, h: obs.h + 14 };
        if (rectIntersects(playerBox, springBox)) {
          this.playerVy = -880;
          this.grounded = false;
          this.scaleX = 0.75;
          this.scaleY = 1.35;
          this.audio.playJump();
          this.particles.burst(obs.x + obs.w / 2, obs.y + 4, 16, ['#fde047', '#ef4444', '#ffffff'], 80, 220, 'star', 220);
          this.particles.emitText(this.playerBaseX, this.groundY + this.playerY - 40, 'SPRING BOUNCE!', '#fde047', 1.1);
          continue;
        }
      }

      // 2. Incredible Jack Head Stomp Mechanic!
      const playerFeetY = this.groundY + this.playerY;
      const isStompable =
        obs.kind === 'snowball' ||
        obs.kind === 'thrown_snowball' ||
        obs.kind === 'frost_goblin' ||
        obs.kind === 'ice_bat' ||
        obs.kind === 'candy_knight' ||
        obs.kind === 'wooden_crate' ||
        obs.kind === 'giant_gift';

      if (isStompable && this.playerVy > 40 && playerFeetY <= obs.y + obs.h * 0.65) {
        const stompBox: Rect = { x: obs.x - 4, y: obs.y - 16, w: obs.w + 8, h: obs.h * 0.65 + 16 };
        if (rectIntersects(playerBox, stompBox)) {
          this.playerVy = -640;
          this.grounded = false;
          this.scaleX = 1.3;
          this.scaleY = 0.7;
          this.audio.playEnemyDefeat();
          this.hitstopTimer = 0.04;

          if (obs.kind === 'giant_gift') {
            this.coins += 15;
            this.gems += 1;
            this.score += 250;
            this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 24, ['#ef4444', '#fde047', '#38bdf8', '#ffffff'], 100, 280, 'ribbon', 260);
            this.particles.emitText(obs.x + obs.w / 2, obs.y - 14, 'GIFT CRUSH +1💎 +15🪙', '#fde047', 1.25);
          } else if (obs.kind === 'wooden_crate') {
            this.coins += 5;
            this.score += 120;
            this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 18, ['#d97706', '#92400e', '#fde047', '#ffffff'], 80, 220, 'star', 220);
            this.particles.emitText(obs.x + obs.w / 2, obs.y - 10, 'SMASH +5🪙', '#fde047', 1.1);
          } else {
            this.enemiesDefeated += 1;
            this.coins += 8;
            this.score += 150;
            this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 20, ['#fde047', '#7dd3fc', '#ffffff'], 90, 240, 'star', 240);
            this.particles.emitText(obs.x + obs.w / 2, obs.y - 10, 'STOMP! POW +150', '#fde047', 1.2);
          }
          this.obstacles.splice(i, 1);
          this.pushHudSnapshot(true);
          continue;
        }
      }

      const obsBox = shrinkRect({ x: obs.x, y: obs.y, w: obs.w, h: obs.h }, 10, 10);
      if (rectIntersects(playerBox, obsBox)) {
        if (this.boostTime > 0) {
          // Cocoa speed boost shatters right through obstacles!
          this.particles.burst(obs.x + obs.w / 2, obs.y + obs.h / 2, 14, ['#ffffff', '#fde047', '#38bdf8'], 90, 240, 'star', 260);
          this.particles.emitText(obs.x + obs.w / 2, obs.y, 'SMASH!', '#fde047', 1);
          this.score += 50;
          this.hitstopTimer = 0.03;
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.25);
          this.audio.playHit(true);
          this.obstacles.splice(i, 1);
        } else if (this.invulnTimer <= 0) {
          this.handlePlayerHit(i);
        }
      } else if (!obs.passed && obs.x + obs.w < playerBox.x) {
        // Near-miss reward when cleanly clearing an obstacle right under/over the player!
        obs.passed = true;
        const nearVertical =
          (obs.kind === 'hanging_icicle' && this.sliding) ||
          (obs.kind !== 'hanging_icicle' && this.playerY < -24);
        if (nearVertical) {
          this.score += 35;
          this.particles.burst(this.playerBaseX + 10, this.groundY + this.playerY - 30, 5, ['#fde047', '#ffffff'], 40, 110, 'star', 90);
          this.particles.emitText(this.playerBaseX, this.groundY + this.playerY - 82, 'CLOSE +35!', '#fef08a', 0.92);
        }
      }
    }
  }

  private handlePlayerHit(obstacleIndex: number): void {
    const obs = this.obstacles[obstacleIndex];
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;

    if (this.shieldActive) {
      this.shieldActive = false;
      this.invulnTimer = 1.25;
      this.hitstopTimer = 0.055;
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.45);
      this.audio.playHit(true);
      this.particles.burst(cx, cy, 18, ['#e0f2fe', '#7dd3fc', '#ffffff'], 90, 260, 'star', 180);
      this.particles.emitText(this.playerBaseX, this.groundY - 96, 'SHIELD SAVED!', '#7dd3fc', 1.1);
      this.obstacles.splice(obstacleIndex, 1);
      this.pushHudSnapshot(true);
      return;
    }

    this.hearts = Math.max(0, this.hearts - 1);
    this.combo = 0;
    this.comboTimer = 0;
    this.invulnTimer = 1.95;
    this.hitFlash = 0.22;
    this.damageFlash = 0.85;
    this.hitstopTimer = 0.06;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.7);
    this.audio.playHit(false);
    this.particles.burst(cx, cy, 20, ['#ffffff', '#cbd8e8', '#ef4444'], 100, 280, 'dot', 320);
    this.obstacles.splice(obstacleIndex, 1);

    if (this.hearts <= 0) {
      // Checkpoint second-chance respawn!
      if (this.checkpointReached && !this.checkpointRespawnUsed) {
        this.checkpointRespawnUsed = true;
        this.hearts = 3;
        this.shieldActive = true;
        this.invulnTimer = 2.4;
        this.obstacles = [];
        this.audio.playCheckpoint();
        this.particles.burst(this.playerBaseX, this.groundY - 40, 24, ['#fde047', '#34d399', '#ffffff'], 90, 240, 'star', 120);
        this.particles.emitText(this.playerBaseX, this.groundY - 104, 'CHECKPOINT SAVED YOU!', '#34d399', 1.15);
        this.pushHudSnapshot(true);
        return;
      }
      this.hurtBeatTimer = HURT_BEAT_DURATION;
      this.audio.stopMusic();
      this.audio.playGameOver();
    }
    this.pushHudSnapshot(true);
  }

  private updatePickups(dt: number): void {
    const playerBox = this.getPlayerHitbox();
    const magnetCx = this.playerBaseX;
    const magnetCy = this.groundY + this.playerY - 36;
    const char = getCharacterById(this.progress.equippedCharacter);

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.x -= this.currentSpeed * dt;

      // Golden Bell Magnet smooth attraction
      if (this.magnetTime > 0 && (p.kind === 'coin' || p.kind === 'gift' || p.kind === 'candy_cane' || p.kind === 'gem')) {
        const dx = magnetCx - p.x;
        const dy = magnetCy - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 260 && dist > 1) {
          const pull = 620 * dt;
          p.x += (dx / dist) * pull;
          p.y += (dy / dist) * pull;
        }
      }

      if (p.x < -60) {
        this.pickups.splice(i, 1);
        continue;
      }

      const half = p.size * 0.65;
      const pBox: Rect = { x: p.x - half, y: p.y - half, w: half * 2, h: half * 2 };
      if (rectIntersects(playerBox, pBox)) {
        this.collectPickup(p, char.coinMultiplier);
        this.pickups.splice(i, 1);
      }
    }
  }

  private collectPickup(p: PickupEntity, coinMultiplier: number): void {
    this.combo += 1;
    this.comboTimer = 3.2;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const pts = calculatePickupScore(p.kind, this.combo);
    this.score += pts;

    if (p.kind === 'gift') {
      this.gifts += 1;
      const bonusCoins = Math.round(5 * coinMultiplier);
      this.coins += bonusCoins;
      this.audio.playGift();
      this.particles.burst(p.x, p.y, 14, ['#fde047', '#ef4444', '#34d399', '#ffffff'], 80, 210, 'ribbon', 240);
      this.particles.emitText(p.x, p.y - 16, `GIFT +${pts}`, '#fde047', 1.15);
    } else if (p.kind === 'coin') {
      const gained = Math.max(1, Math.round(1 * coinMultiplier));
      this.coins += gained;
      this.audio.playCoin(this.combo);
      this.particles.burst(p.x, p.y, 6, ['#fde047', '#f59e0b', '#ffffff'], 55, 130, 'star', 160);
      if (this.combo % 3 === 0) {
        this.particles.emitText(p.x, p.y - 12, `x${calculateComboMultiplier(this.combo)}`, '#fef08a', 0.92);
      }
    } else if (p.kind === 'candy_cane') {
      this.candyCanes += 1;
      this.coins += Math.round(3 * coinMultiplier);
      this.audio.playCandyCane();
      this.particles.burst(p.x, p.y, 10, ['#ef4444', '#ffffff', '#fb7185'], 65, 175, 'star', 180);
      this.particles.emitText(p.x, p.y - 14, `+${pts}`, '#fda4af', 1);
    } else if (p.kind === 'magnet') {
      this.magnetTime = 7.5;
      this.audio.playPowerUp();
      this.particles.burst(p.x, p.y, 14, ['#fde047', '#f59e0b', '#ffffff'], 85, 220, 'star', 100);
      this.particles.emitText(p.x, p.y - 16, 'MAGNET!', '#fde047', 1.15);
    } else if (p.kind === 'shield') {
      this.shieldActive = true;
      this.audio.playPowerUp();
      this.particles.burst(p.x, p.y, 14, ['#7dd3fc', '#e0f2fe', '#ffffff'], 85, 220, 'star', 100);
      this.particles.emitText(p.x, p.y - 16, 'SHIELD!', '#7dd3fc', 1.15);
    } else if (p.kind === 'boost') {
      this.boostTime = 5.2;
      this.audio.playPowerUp();
      this.particles.burst(p.x, p.y, 16, ['#fdba74', '#fde047', '#ffffff'], 100, 240, 'star', 120);
      this.particles.emitText(p.x, p.y - 16, 'SLEIGH RUSH!', '#fdba74', 1.15);
    } else if (p.kind === 'heart') {
      this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
      this.audio.playPowerUp();
      this.particles.burst(p.x, p.y, 12, ['#fb7185', '#fecdd3', '#ffffff'], 70, 180, 'star', 120);
      this.particles.emitText(p.x, p.y - 16, '+1 HEART', '#fda4af', 1.1);
    } else if (p.kind === 'gem') {
      this.gems += 1;
      this.audio.playGift();
      this.particles.burst(p.x, p.y, 16, ['#38bdf8', '#0ea5e9', '#ffffff', '#e0f2fe'], 85, 230, 'star', 220);
      this.particles.emitText(p.x, p.y - 16, '+1 💎 GEM!', '#38bdf8', 1.25);
    }

    this.pushHudSnapshot(true);
  }

  private finishRun(isVictory: boolean): void {
    this.phase = isVictory ? 'victory' : 'gameover';
    this.clearHeldInputs();
    this.audio.stopMusic();

    if (isVictory) {
      this.audio.playVictory();
      this.particles.burst(this.width * 0.5, this.height * 0.38, 42, ['#fde047', '#ef4444', '#34d399', '#7dd3fc', '#ffffff'], 120, 380, 'ribbon', 210);
    }

    const stars = isVictory
      ? calculateStars(this.gifts, this.level.targetGifts, this.hearts, MAX_HEARTS)
      : 0;
    const bonusCoins = isVictory ? this.level.coinBonus + stars * 15 : 0;
    const rewardPointsAwarded =
      (isVictory ? this.level.rewardPointsBonus : 0) +
      this.bonusRewardPoints +
      this.childrenRescued * 5 +
      (this.bossDefeated ? 15 : 0);
    const roundedScore = Math.round(this.score);
    const isNewBest = roundedScore > this.progress.highScore;

    const levelKids = getChildrenForLevel(this.level.id);
    const levelChildrenStatus = levelKids.map((kid) => ({
      id: kid.id,
      name: kid.name,
      emoji: kid.emoji,
      rescuedThisRun: this.freedChildIdsThisRun.includes(kid.id),
      rescuedEver:
        this.progress.rescuedChildIds.includes(kid.id) ||
        this.freedChildIdsThisRun.includes(kid.id),
    }));

    this.lastSummary = {
      levelId: this.level.id,
      levelName: this.level.name,
      isVictory,
      score: roundedScore,
      highScore: Math.max(this.progress.highScore, roundedScore),
      isNewBest,
      distance: Math.round(this.distance),
      gifts: this.gifts,
      targetGifts: this.level.targetGifts,
      coins: this.coins,
      candyCanes: this.candyCanes,
      maxCombo: this.maxCombo,
      heartsRemaining: this.hearts,
      stars,
      levelBonusCoins: bonusCoins,
      rewardPointsAwarded,
      totalCoinsAwarded: this.coins + bonusCoins,
      gems: this.gems,
      totalGemsAwarded: this.gems,
      childrenRescued: this.childrenRescued,
      childrenTarget: levelKids.length,
      levelChildrenStatus,
      enemiesDefeated: this.enemiesDefeated,
      secretsFound: this.secretsFound,
      bossDefeated: this.bossDefeated,
      bossName: this.level.bossName,
    };

    this.progress = applyRunResult(this.progress, {
      levelId: this.level.id,
      score: roundedScore,
      coins: this.coins,
      gems: this.gems,
      gifts: this.gifts,
      candyCanes: this.candyCanes,
      distance: this.distance,
      maxCombo: this.maxCombo,
      childrenRescued: this.childrenRescued,
      rescuedChildIds: this.freedChildIdsThisRun,
      enemiesDefeated: this.enemiesDefeated,
      secretsFound: this.secretsFound,
      bossDefeated: this.bossDefeated,
      bossKind: this.level.bossKind,
      rewardPointsBonus: (isVictory ? this.level.rewardPointsBonus : 0) + this.bonusRewardPoints,
      isVictory,
      stars,
      bonusCoins,
    });
    this.onProgressSave(this.progress);
    this.mirrorBodyState();
    this.pushHudSnapshot(true);
  }

  private pushHudSnapshot(force: boolean): void {
    if (!force && this.time - this.lastHudPush < 0.065) return;
    this.lastHudPush = this.time;
    const levelKids = getChildrenForLevel(this.level.id);
    this.onHudUpdate({
      phase: this.phase,
      levelId: this.level.id,
      levelName: this.level.name,
      theme: this.level.theme,
      isEndless: Boolean(this.level.endless),
      score: Math.round(this.score),
      highScore: Math.max(this.progress.highScore, Math.round(this.score)),
      coins: this.coins,
      gems: this.gems,
      timeRemaining: Math.max(0, Math.ceil(this.timeRemaining)),
      gameMode: this.gameMode,
      gifts: this.gifts,
      targetGifts: this.level.targetGifts,
      distance: Math.round(this.distance),
      targetDistance: this.level.targetDistance,
      candyCanes: this.candyCanes,
      combo: this.combo,
      comboTimerRatio: Math.max(0, Math.min(1, this.comboTimer / 3.2)),
      hearts: this.hearts,
      maxHearts: MAX_HEARTS,
      childrenRescued: this.childrenRescued,
      childrenTarget: levelKids.length,
      levelChildren: levelKids.map((kid) => ({
        id: kid.id,
        name: kid.name,
        emoji: kid.emoji,
        rescued: this.freedChildIdsThisRun.includes(kid.id),
      })),
      lastRescuedName: this.lastRescuedName,
      enemiesDefeated: this.enemiesDefeated,
      checkpointReached: this.checkpointReached,
      attackCooldownRatio: Math.max(0, Math.min(1, this.attackCooldown / this.attackCooldownMax)),
      bossActive: this.bossActive,
      bossName: this.level.bossName ?? '',
      bossHp: Math.max(0, this.bossHp),
      bossMaxHp: Math.max(1, this.bossMaxHp),
      magnetTime: this.magnetTime,
      shieldActive: this.shieldActive,
      boostTime: this.boostTime,
      damageFlash: this.damageFlash,
      summary: this.lastSummary,
      soundEnabled: this.progress.soundEnabled,
      isHurtBeat: this.hurtBeatTimer > 0,
      activePuzzle: this.activePuzzle,
    });
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();

    // Camera trauma shake (squared for crisp snappy feel)
    if (this.shakeTrauma > 0.01) {
      const mag = this.shakeTrauma * this.shakeTrauma * 14;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. Cached cropped sky backdrop (blits instantaneously at 60fps!)
    if (this.skyCache) {
      ctx.drawImage(this.skyCache, 0, 0);
    } else {
      ctx.fillStyle = '#0c1830';
      ctx.fillRect(0, 0, w, this.groundY);
    }

    // Level-specific subtle atmospheric sky tint
    ctx.fillStyle = this.level.skyTint;
    ctx.fillRect(0, 0, w, this.groundY);

    // Subtle animated aurora shimmer
    if (this.level.auroraIntensity > 0.1) {
      ctx.save();
      ctx.globalAlpha = 0.14 * this.level.auroraIntensity;
      for (let i = 0; i < 2; i++) {
        const yOff = 78 + i * 38 + Math.sin(this.time * 0.6 + i) * 14;
        const ag = ctx.createLinearGradient(0, yOff, w, yOff + 50);
        ag.addColorStop(0, 'rgba(52, 211, 153, 0)');
        ag.addColorStop(0.35, i === 0 ? 'rgba(52, 211, 153, 0.7)' : 'rgba(56, 189, 248, 0.6)');
        ag.addColorStop(0.7, 'rgba(253, 224, 71, 0.45)');
        ag.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, yOff);
        ctx.bezierCurveTo(
          w * 0.3,
          yOff - 28 + Math.sin(this.time * 0.8 + i) * 18,
          w * 0.7,
          yOff + 32 - Math.cos(this.time * 0.7 + i) * 16,
          w,
          yOff
        );
        ctx.lineTo(w, yOff + 68);
        ctx.lineTo(0, yOff + 68);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Distant flying Santa sleigh crossing moonlit sky
    if (this.sleighDelay <= 0) {
      drawSleighSilhouette(ctx, this.sleighX, this.height * 0.2 + Math.sin(this.time * 2) * 8, 1.15);
    }

    // Shimmering shooting stars streaking across twilight sky
    for (const s of this.shootingStars) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      const tx = s.x - s.vx * 0.16;
      const ty = s.y - s.vy * 0.16;
      ctx.strokeStyle = 'rgba(255, 250, 214, 0.9)';
      ctx.lineWidth = 2.6 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.8 * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft far rolling snow hills
    this.drawSnowHills(ctx, w, this.groundY, 0.14, 76, '#2b476e', 1.0);
    this.drawSnowHills(ctx, w, this.groundY, 0.22, 46, '#3b5d85', 1.6);

    // Horizon warm tint
    const hGlow = ctx.createLinearGradient(0, this.groundY - 120, 0, this.groundY);
    hGlow.addColorStop(0, 'rgba(255, 196, 130, 0)');
    hGlow.addColorStop(1, this.level.horizonTint);
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, this.groundY - 120, w, 120);

    // Twinkling alpine sky stars
    ctx.save();
    for (const s of this.twinkleStars) {
      const sx = s.x % Math.max(1, w);
      const a = 0.35 + 0.65 * ((Math.sin(this.time * 2.8 + s.phase) + 1) * 0.5);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Parallax glowing Christmas village cottages, workshop towers, or world landmarks
    for (const p of this.villageBack) {
      if (this.level.theme === 'village') {
        if (p.kind === 'workshop') {
          drawWorkshopTower(ctx, p.x + p.w / 2, this.groundY - 8, this.time);
        } else if (p.kind === 'cottage') {
          drawVillageCottage(ctx, p.x, this.groundY - 8, p.w, p.h, p.styleIdx, this.time);
        } else {
          drawChristmasTree(ctx, p.x + p.w / 2, this.groundY - 6, 0.85, p.styleIdx % 2 === 0, this.time);
        }
      } else {
        drawWorldLandmark(ctx, this.level.theme, p.x + p.w / 2, this.groundY - 6, p.styleIdx, this.time);
      }
    }

    // Mid-layer decorated pines, friendly snowmen, and warm lampposts
    const lamps: number[] = [];
    for (const p of this.villageMid) {
      if (p.kind === 'lamp') {
        drawLamppost(ctx, p.x + 20, this.groundY + 2, this.time);
        lamps.push(p.x + 20);
      } else if (p.kind === 'snowman_bg') {
        drawBgSnowman(ctx, p.x + 24, this.groundY + 2, this.time);
      } else {
        drawChristmasTree(ctx, p.x + 24, this.groundY - 2, 0.65 + (p.styleIdx % 2) * 0.18, true, this.time);
      }
    }

    // Gentle glowing overhead string lights between adjacent lampposts
    if (lamps.length >= 2) {
      const sorted = lamps.sort((a, b) => a - b);
      const colors = ['#fde047', '#fb7185', '#34d399', '#7dd3fc'];
      for (let i = 0; i < sorted.length - 1; i++) {
        const x1 = sorted[i];
        const x2 = sorted[i + 1];
        if (x2 - x1 > 900) continue;
        const y1 = this.groundY - 122;
        const midX = (x1 + x2) / 2;
        const sag = y1 + 38;
        ctx.strokeStyle = 'rgba(15, 29, 58, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(midX, sag, x2, y1);
        ctx.stroke();

        for (let b = 1; b < 8; b++) {
          const t = b / 8;
          const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
          const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * sag + t * t * y1;
          ctx.fillStyle = colors[(b + i) % colors.length];
          ctx.globalAlpha = 0.65 + 0.35 * Math.sin(this.time * 4.5 + b + i * 2);
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // 3. Snowy village road & cobble path
    this.drawSnowRoad(ctx, w, h);

    // 4. Finish gate approaching at end of level
    if (!this.level.endless && this.phase === 'playing') {
      const remainingPx = (this.level.targetDistance - this.distance) * 14;
      const gateX = this.playerBaseX + remainingPx;
      if (gateX > -120 && gateX < w + 160) {
        drawFinishGate(ctx, gateX, this.groundY, this.time);
      }
    }

    // 5. Collectibles
    for (const p of this.pickups) {
      if (p.kind === 'gift') {
        drawGift(ctx, p.x, p.y, p.size, p.variant, this.time);
      } else if (p.kind === 'coin') {
        drawGoldCoin(ctx, p.x, p.y, p.size, this.time);
      } else if (p.kind === 'gem') {
        drawGem(ctx, p.x, p.y, p.size, this.time);
      } else if (p.kind === 'candy_cane') {
        drawCandyCane(ctx, p.x, p.y, this.time);
      } else {
        drawPowerUp(ctx, p.kind, p.x, p.y, this.time);
      }
    }

    // 5b. Adventure props: Checkpoint Flag, Secret Portal, Child Rescue Cages
    if (this.checkpoint) {
      drawCheckpointFlag(ctx, this.checkpoint.x, this.groundY, this.checkpoint.lit, this.time);
    }
    if (this.portal && !this.portal.used) {
      drawSecretPortal(ctx, this.portal.x, this.groundY, this.time);
    }
    for (const c of this.cages) {
      drawChildCage(ctx, c.x, this.groundY, c.freed, c.child, this.time);
    }

    // 6. Obstacles & enemies
    for (const obs of this.obstacles) {
      if (obs.kind === 'frost_goblin' || obs.kind === 'ice_bat' || obs.kind === 'candy_knight') {
        drawNewEnemy(ctx, obs.kind, obs.x, obs.y, obs.w, obs.h, this.time, this.groundY);
      } else {
        drawObstacle(ctx, {
          kind: obs.kind,
          x: obs.x,
          y: obs.y,
          w: obs.w,
          h: obs.h,
          rotation: obs.rotation,
          telegraph: obs.telegraph,
          time: this.time,
          groundY: this.groundY,
        });
      }
    }

    // 6b. Boss Arena Villain (Evil Ice King, Yeti, Dragon, etc.)
    if (this.bossActive && this.level.bossKind) {
      drawBoss(
        ctx,
        this.level.bossKind,
        this.bossX,
        this.groundY,
        this.bossHitFlash,
        this.bossTelegraph,
        this.time
      );
    }

    // 6c. Santa's spinning Candy-Star Blasts
    for (const pr of this.projectiles) {
      drawCandyBlast(ctx, pr.x, pr.y, pr.r, this.time);
    }

    // 7. Player character (invulnerability blink on hit + Festive Fever golden aura on 6x+ combo!)
    if (this.combo >= 6 && this.phase === 'playing') {
      const feverPulse = 0.55 + Math.sin(this.time * 9) * 0.25;
      ctx.save();
      ctx.fillStyle = `rgba(253, 224, 71, ${0.18 * feverPulse})`;
      ctx.beginPath();
      ctx.arc(this.playerBaseX, this.groundY + this.playerY - 34, 48 + feverPulse * 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const blinkSkip = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0;
    if (!blinkSkip) {
      drawPlayerCharacter(ctx, {
        id: this.progress.equippedCharacter,
        x: this.playerBaseX,
        groundY: this.groundY + this.playerY,
        runPhase: this.runPhase,
        vy: this.playerVy,
        grounded: this.grounded,
        sliding: this.sliding,
        scaleX: this.scaleX,
        scaleY: this.scaleY,
        hitFlash: this.hitFlash,
        shieldActive: this.shieldActive,
        boostActive: this.boostTime > 0,
        magnetActive: this.magnetTime > 0,
        time: this.time,
      });
    }

    // 8. Pooled particles & floating score popups
    this.particles.draw(ctx);

    // 9. Foreground drifting snowflakes
    ctx.save();
    for (const f of this.snow) {
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = '#f8fbff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Dynamic golden speed lines during Sleigh Rush boost
    if (this.boostTime > 0 && this.phase === 'playing') {
      ctx.save();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.34)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const ly = ((i * 113 + this.time * 180) % h);
        const lx = w - (((this.time * 1400 + i * 240) % (w + 260)) - 120);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 92, ly);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Soft red damage vignette pulse when hit
    if (this.damageFlash > 0.02) {
      const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, 'rgba(220, 38, 38, 0)');
      vg.addColorStop(1, `rgba(220, 38, 38, ${this.damageFlash * 0.38})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  private drawSnowHills(
    ctx: CanvasRenderingContext2D,
    w: number,
    baseY: number,
    scrollFactor: number,
    amp: number,
    color: string,
    freq: number
  ): void {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, baseY + 10);
    const offset = (this.roadScroll * scrollFactor) % 1200;
    for (let x = 0; x <= w + 40; x += 40) {
      const y =
        baseY -
        amp -
        Math.sin(((x + offset) / 240) * freq) * (amp * 0.35) -
        Math.cos(((x + offset) / 360) * freq) * (amp * 0.25);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, baseY + 10);
    ctx.closePath();
    ctx.fill();
  }

  private drawSnowRoad(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // World-themed snow / candy / crystal road bank
    const g = ctx.createLinearGradient(0, this.groundY - 4, 0, h);
    g.addColorStop(0, this.level.groundTop);
    g.addColorStop(0.28, this.level.groundMid);
    g.addColorStop(1, this.level.groundDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, this.groundY - 4, w, h - this.groundY + 10);

    // Wavy sparkling snow crest line
    ctx.strokeStyle = this.level.groundTop;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, this.groundY - 3);
    ctx.lineTo(w, this.groundY - 3);
    ctx.stroke();

    // Gently scrolling cobblestone/sleigh track accents so speed feels crisp and grounded!
    const tileW = 92;
    const offset = this.roadScroll % tileW;
    ctx.fillStyle = 'rgba(130, 160, 194, 0.34)';
    for (let x = -offset; x < w + tileW; x += tileW) {
      ctx.beginPath();
      ctx.ellipse(x + 28, this.groundY + 18, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + 68, this.groundY + 34, 18, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparkly foreground snowdrift shadow band along the very bottom
    ctx.fillStyle = 'rgba(105, 138, 178, 0.25)';
    ctx.fillRect(0, this.groundY + 48, w, h - (this.groundY + 48));
  }
}
