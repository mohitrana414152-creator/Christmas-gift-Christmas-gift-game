import {
  BONUS_GIFT_THRESHOLD,
  CHARACTERS,
  DAILY_MISSIONS,
  DAILY_REWARDS,
  DEFAULT_PROGRESS,
  LEVELS,
  PROMO_CODES,
  STORAGE_KEY,
  TRAILS,
} from './data';
import {
  ACHIEVEMENTS,
  AVATAR_FRAMES,
  GIFT_CARDS,
  OWNER_UPI_ID,
  OWNER_UPI_NAME,
  SHOP_ITEMS,
  STICKERS,
  WORLD_CHILDREN,
} from './socialData';
import {
  AchievementDef,
  AvatarFrameId,
  BossKind,
  CharacterDef,
  CharacterId,
  ChestTier,
  CustomLevelDef,
  HolidayMessage,
  InventoryItem,
  LevelDef,
  PickupKind,
  PlayerProfile,
  PlayerProgress,
  PromoCodeDef,
  Rect,
  ReferralEntry,
  SessionRecord,
  TrailDef,
  TrailId,
  WalletTransaction,
  WithdrawalRequest,
  WorldChildDef,
} from './types';

export function getChildrenForLevel(levelId: number): WorldChildDef[] {
  return WORLD_CHILDREN.filter((c) => c.levelId === levelId);
}

export function getRescuedCountForLevel(rescuedChildIds: string[], levelId: number): number {
  const levelKids = getChildrenForLevel(levelId);
  return levelKids.filter((c) => rescuedChildIds.includes(c.id)).length;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function nowLabel(): string {
  const d = new Date();
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function appendTransaction(
  progress: PlayerProgress,
  tx: Omit<WalletTransaction, 'id' | 'timestamp'> & { timestamp?: string }
): WalletTransaction[] {
  const entry: WalletTransaction = {
    id: makeId('tx'),
    type: tx.type,
    title: tx.title,
    coinsDelta: tx.coinsDelta,
    pointsDelta: tx.pointsDelta,
    timestamp: tx.timestamp ?? nowLabel(),
    status: tx.status ?? 'completed',
  };
  return [entry, ...progress.transactions].slice(0, 40);
}

export function getLevelById(levelId: number): LevelDef {
  return LEVELS.find((lvl) => lvl.id === levelId) ?? LEVELS[0];
}

export function getCharacterById(id: CharacterId): CharacterDef {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export function getTrailById(id: TrailId): TrailDef {
  return TRAILS.find((t) => t.id === id) ?? TRAILS[0];
}

export function rectIntersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function shrinkRect(r: Rect, padX: number, padY: number): Rect {
  return {
    x: r.x + padX,
    y: r.y + padY,
    w: Math.max(0, r.w - padX * 2),
    h: Math.max(0, r.h - padY * 2),
  };
}

export function getPickupBasePoints(kind: PickupKind): number {
  switch (kind) {
    case 'gift':
      return 120;
    case 'coin':
      return 25;
    case 'candy_cane':
      return 75;
    case 'gem':
      return 180;
    case 'magnet':
    case 'shield':
    case 'boost':
    case 'heart':
      return 60;
    default:
      return 0;
  }
}

export function calculatePickupScore(kind: PickupKind, combo: number): number {
  const base = getPickupBasePoints(kind);
  const multiplier = Math.min(5, 1 + Math.floor(Math.max(0, combo - 1) / 2));
  return base * multiplier;
}

export function calculateComboMultiplier(combo: number): number {
  return Math.min(5, 1 + Math.floor(Math.max(0, combo - 1) / 2));
}

export function checkLevelComplete(
  level: LevelDef,
  giftsCollected: number,
  distance: number
): boolean {
  if (level.endless) return false;
  return giftsCollected >= level.targetGifts && distance >= level.targetDistance * 0.5
    ? true
    : distance >= level.targetDistance;
}

export function calculateStars(
  giftsCollected: number,
  targetGifts: number,
  heartsRemaining: number,
  maxHearts: number
): number {
  if (heartsRemaining <= 0) return 0;
  let stars = 1;
  if (giftsCollected >= Math.ceil(targetGifts * 0.75)) stars += 1;
  if (giftsCollected >= targetGifts && heartsRemaining >= maxHearts) stars += 1;
  return Math.min(3, stars);
}

export function formatLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetweenDateKeys(prevKey: string, currKey: string): number {
  const [py, pm, pd] = prevKey.split('-').map(Number);
  const [cy, cm, cd] = currKey.split('-').map(Number);
  if (!py || !pm || !pd || !cy || !cm || !cd) return 999;
  const prevUtc = Date.UTC(py, pm - 1, pd);
  const currUtc = Date.UTC(cy, cm - 1, cd);
  return Math.round((currUtc - prevUtc) / 86_400_000);
}

export interface DailyStatus {
  canClaim: boolean;
  nextDayNumber: number; // 1..7
  claimedToday: boolean;
  currentStreak: number;
}

export function getDailyRewardStatus(
  progress: Pick<PlayerProgress, 'dailyStreak' | 'lastClaimDate'>,
  todayKey: string = formatLocalDateKey()
): DailyStatus {
  if (!progress.lastClaimDate) {
    return { canClaim: true, nextDayNumber: 1, claimedToday: false, currentStreak: 0 };
  }
  const diff = daysBetweenDateKeys(progress.lastClaimDate, todayKey);
  if (diff <= 0) {
    return {
      canClaim: false,
      nextDayNumber: ((Math.max(1, progress.dailyStreak) - 1) % DAILY_REWARDS.length) + 1,
      claimedToday: true,
      currentStreak: progress.dailyStreak,
    };
  }
  if (diff === 1) {
    const nextStreak = progress.dailyStreak + 1;
    const nextDay = ((nextStreak - 1) % DAILY_REWARDS.length) + 1;
    return {
      canClaim: true,
      nextDayNumber: nextDay,
      claimedToday: false,
      currentStreak: progress.dailyStreak,
    };
  }
  return { canClaim: true, nextDayNumber: 1, claimedToday: false, currentStreak: 0 };
}

export function claimDailyReward(
  progress: PlayerProgress,
  todayKey: string = formatLocalDateKey()
): { progress: PlayerProgress; reward: (typeof DAILY_REWARDS)[number] | null } {
  const status = getDailyRewardStatus(progress, todayKey);
  if (!status.canClaim) {
    return { progress, reward: null };
  }
  const reward = DAILY_REWARDS[status.nextDayNumber - 1] ?? DAILY_REWARDS[0];
  const nextStreak = status.nextDayNumber === 1 ? 1 : progress.dailyStreak + 1;
  const pts = 5 + reward.day * 2;
  return {
    reward,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins + reward.coins,
      totalCoinsEarned: progress.totalCoinsEarned + reward.coins,
      rewardPoints: progress.rewardPoints + pts,
      totalGifts: progress.totalGifts + reward.gifts,
      unopenedGiftProgress: progress.unopenedGiftProgress + reward.gifts,
      dailyStreak: nextStreak,
      lastClaimDate: todayKey,
      pendingStartShield: progress.pendingStartShield || Boolean(reward.startShield),
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: `Daily Login Day ${reward.day}`,
        coinsDelta: reward.coins,
        pointsDelta: pts,
      }),
    },
  };
}

export function canClaimBonusGift(progress: Pick<PlayerProgress, 'unopenedGiftProgress'>): boolean {
  return progress.unopenedGiftProgress >= BONUS_GIFT_THRESHOLD;
}

export function claimBonusGift(
  progress: PlayerProgress
): { progress: PlayerProgress; coinsAwarded: number; grantedShield: boolean } {
  if (!canClaimBonusGift(progress)) {
    return { progress, coinsAwarded: 0, grantedShield: false };
  }
  const count = progress.bonusGiftsClaimed + 1;
  const coinsAwarded = 45 + (count % 3) * 20;
  const grantedShield = count % 2 === 0;
  return {
    coinsAwarded,
    grantedShield,
    progress: {
      ...progress,
      unopenedGiftProgress: progress.unopenedGiftProgress - BONUS_GIFT_THRESHOLD,
      bonusGiftsClaimed: count,
      totalCoins: progress.totalCoins + coinsAwarded,
      totalCoinsEarned: progress.totalCoinsEarned + coinsAwarded,
      rewardPoints: progress.rewardPoints + 10,
      pendingStartShield: progress.pendingStartShield || grantedShield,
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: 'Bonus Workshop Gift Box',
        coinsDelta: coinsAwarded,
        pointsDelta: 10,
      }),
    },
  };
}

export function unlockCharacter(
  progress: PlayerProgress,
  id: CharacterId
): { progress: PlayerProgress; ok: boolean } {
  if (progress.unlockedCharacters.includes(id)) {
    return { progress: { ...progress, equippedCharacter: id }, ok: true };
  }
  const def = getCharacterById(id);
  if (progress.totalCoins < def.cost) {
    return { progress, ok: false };
  }
  return {
    ok: true,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins - def.cost,
      unlockedCharacters: [...progress.unlockedCharacters, id],
      equippedCharacter: id,
      transactions: appendTransaction(progress, {
        type: 'spend',
        title: `Unlocked ${def.name}`,
        coinsDelta: -def.cost,
        pointsDelta: 0,
      }),
    },
  };
}

export function equipCharacter(progress: PlayerProgress, id: CharacterId): PlayerProgress {
  if (!progress.unlockedCharacters.includes(id)) return progress;
  return { ...progress, equippedCharacter: id };
}

export function unlockTrail(
  progress: PlayerProgress,
  id: TrailId
): { progress: PlayerProgress; ok: boolean } {
  if (progress.unlockedTrails.includes(id)) {
    return { progress: { ...progress, equippedTrail: id }, ok: true };
  }
  const def = getTrailById(id);
  if (progress.totalCoins < def.cost) {
    return { progress, ok: false };
  }
  return {
    ok: true,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins - def.cost,
      unlockedTrails: [...progress.unlockedTrails, id],
      equippedTrail: id,
      transactions: appendTransaction(progress, {
        type: 'spend',
        title: `Unlocked ${def.name} Trail`,
        coinsDelta: -def.cost,
        pointsDelta: 0,
      }),
    },
  };
}

export function equipTrail(progress: PlayerProgress, id: TrailId): PlayerProgress {
  if (!progress.unlockedTrails.includes(id)) return progress;
  return { ...progress, equippedTrail: id };
}

export function applyRunResult(
  progress: PlayerProgress,
  params: {
    levelId: number;
    score: number;
    coins: number;
    gifts: number;
    candyCanes?: number;
    distance?: number;
    maxCombo?: number;
    childrenRescued?: number;
    rescuedChildIds?: string[];
    enemiesDefeated?: number;
    secretsFound?: number;
    bossDefeated?: boolean;
    bossKind?: BossKind;
    rewardPointsBonus?: number;
    isVictory: boolean;
    stars: number;
    bonusCoins: number;
    gems?: number;
  }
): PlayerProgress {
  const levelStars = { ...progress.levelStars };
  if (params.isVictory && params.stars > (levelStars[params.levelId] ?? 0)) {
    levelStars[params.levelId] = params.stars;
  }
  const nextUnlocked = params.isVictory
    ? Math.min(LEVELS.length, Math.max(progress.highestUnlockedLevel, params.levelId + 1))
    : progress.highestUnlockedLevel;

  const kids = params.childrenRescued ?? 0;
  const mergedRescuedChildIds = Array.from(
    new Set<string>([...progress.rescuedChildIds, ...(params.rescuedChildIds ?? [])])
  );
  const enemies = params.enemiesDefeated ?? 0;
  const secrets = params.secretsFound ?? 0;
  const coinsAwarded = Math.round(params.coins + params.bonusCoins);
  const gemsAwarded = Math.round(params.gems ?? 0);
  const pointsAwarded =
    Math.round(params.rewardPointsBonus ?? 0) + kids * 5 + (params.bossDefeated ? 15 : 0);

  const bossesDefeated: BossKind[] =
    params.bossDefeated && params.bossKind && !progress.bossesDefeated.includes(params.bossKind)
      ? [...progress.bossesDefeated, params.bossKind]
      : progress.bossesDefeated;

  const xpEarned = Math.round(coinsAwarded * 2 + gemsAwarded * 10 + (params.isVictory ? 120 : 35));
  const newXp = (progress.xp ?? 0) + xpEarned;
  const newLevel = Math.max(1, 1 + Math.floor(newXp / 300));

  const synced = syncDailyMissions({
    ...progress,
    highScore: Math.max(progress.highScore, Math.round(params.score)),
    totalCoins: progress.totalCoins + coinsAwarded,
    gems: (progress.gems ?? 0) + gemsAwarded,
    xp: newXp,
    playerLevel: newLevel,
    totalCoinsEarned: progress.totalCoinsEarned + coinsAwarded,
    rewardPoints: progress.rewardPoints + pointsAwarded,
    totalGifts: progress.totalGifts + params.gifts,
    unopenedGiftProgress: progress.unopenedGiftProgress + params.gifts,
    highestUnlockedLevel: nextUnlocked,
    levelStars,
    runsPlayed: progress.runsPlayed + 1,
    childrenRescuedTotal: Math.max(progress.childrenRescuedTotal + kids, mergedRescuedChildIds.length),
    rescuedChildIds: mergedRescuedChildIds,
    enemiesDefeatedTotal: progress.enemiesDefeatedTotal + enemies,
    bossesDefeated,
    secretsSolvedTotal: progress.secretsSolvedTotal + secrets,
    pendingStartShield: false,
  });

  const missionProgress = { ...synced.missionProgress };
  for (const m of DAILY_MISSIONS) {
    const prev = missionProgress[m.id] ?? 0;
    let delta = 0;
    if (m.metric === 'gifts') delta = params.gifts;
    else if (m.metric === 'coins') delta = Math.round(params.coins);
    else if (m.metric === 'candyCanes') delta = params.candyCanes ?? 0;
    else if (m.metric === 'distance') delta = Math.round(params.distance ?? 0);
    else if (m.metric === 'children') delta = kids;
    else if (m.metric === 'enemies') delta = enemies;
    else if (m.metric === 'runs') delta = 1;
    if (m.metric === 'maxCombo') {
      missionProgress[m.id] = Math.max(prev, params.maxCombo ?? 0);
    } else {
      missionProgress[m.id] = prev + delta;
    }
  }

  const session: SessionRecord = {
    id: makeId('run'),
    levelId: params.levelId,
    score: Math.round(params.score),
    coins: coinsAwarded,
    childrenRescued: kids,
    enemiesDefeated: enemies,
    bossDefeated: Boolean(params.bossDefeated),
    victory: params.isVictory,
    playedAt: nowLabel(),
  };

  return {
    ...synced,
    missionProgress,
    sessionHistory: [session, ...progress.sessionHistory].slice(0, 30),
    transactions: appendTransaction(progress, {
      type: 'earn',
      title: `World ${params.levelId} ${params.isVictory ? 'Victory' : 'Adventure Run'}`,
      coinsDelta: coinsAwarded,
      pointsDelta: pointsAwarded,
    }),
  };
}

export interface ChristmasCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isChristmasDay: boolean;
}

export function getChristmasCountdown(now: Date = new Date()): ChristmasCountdown {
  const year = now.getFullYear();
  if (now.getMonth() === 11 && now.getDate() === 25) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmasDay: true };
  }
  const targetYear = now.getMonth() === 11 && now.getDate() > 25 ? year + 1 : year;
  const target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, isChristmasDay: false };
}

export function syncDailyMissions(
  progress: PlayerProgress,
  todayKey: string = formatLocalDateKey()
): PlayerProgress {
  if (progress.missionDate === todayKey) return progress;
  return {
    ...progress,
    missionDate: todayKey,
    missionProgress: {},
    claimedMissions: [],
  };
}

export function countClaimableMissions(progress: PlayerProgress): number {
  const synced = syncDailyMissions(progress);
  return DAILY_MISSIONS.filter((m) => {
    const val = synced.missionProgress[m.id] ?? 0;
    return val >= m.target && !synced.claimedMissions.includes(m.id);
  }).length;
}

export function claimMissionReward(
  progress: PlayerProgress,
  missionId: string
): { progress: PlayerProgress; ok: boolean; coinsAwarded: number; giftsAwarded: number } {
  const synced = syncDailyMissions(progress);
  const def = DAILY_MISSIONS.find((m) => m.id === missionId);
  if (!def) return { progress: synced, ok: false, coinsAwarded: 0, giftsAwarded: 0 };
  const val = synced.missionProgress[def.id] ?? 0;
  if (val < def.target || synced.claimedMissions.includes(def.id)) {
    return { progress: synced, ok: false, coinsAwarded: 0, giftsAwarded: 0 };
  }
  const giftsAwarded = def.rewardGifts ?? 0;
  return {
    ok: true,
    coinsAwarded: def.rewardCoins,
    giftsAwarded,
    progress: {
      ...synced,
      totalCoins: synced.totalCoins + def.rewardCoins,
      totalCoinsEarned: synced.totalCoinsEarned + def.rewardCoins,
      rewardPoints: synced.rewardPoints + 10,
      totalGifts: synced.totalGifts + giftsAwarded,
      unopenedGiftProgress: synced.unopenedGiftProgress + giftsAwarded,
      claimedMissions: [...synced.claimedMissions, def.id],
      transactions: appendTransaction(synced, {
        type: 'reward',
        title: `Mission: ${def.title}`,
        coinsDelta: def.rewardCoins,
        pointsDelta: 10,
      }),
    },
  };
}

export function redeemPromoCode(
  progress: PlayerProgress,
  rawCode: string
): { progress: PlayerProgress; ok: boolean; reason?: 'empty' | 'invalid' | 'already'; reward?: PromoCodeDef } {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return { progress, ok: false, reason: 'empty' };
  const def = PROMO_CODES.find((p) => p.code === normalized);
  if (!def) return { progress, ok: false, reason: 'invalid' };
  if (progress.redeemedCodes.includes(normalized)) {
    return { progress, ok: false, reason: 'already', reward: def };
  }
  return {
    ok: true,
    reward: def,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins + def.coins,
      totalCoinsEarned: progress.totalCoinsEarned + def.coins,
      rewardPoints: progress.rewardPoints + 15,
      totalGifts: progress.totalGifts + def.gifts,
      unopenedGiftProgress: progress.unopenedGiftProgress + def.gifts,
      pendingStartShield: progress.pendingStartShield || Boolean(def.startShield),
      redeemedCodes: [...progress.redeemedCodes, normalized],
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: `Gift Code: ${normalized}`,
        coinsDelta: def.coins,
        pointsDelta: 15,
      }),
    },
  };
}

export function validateAlertContact(contact: string, channel: 'sms' | 'email'): boolean {
  const trimmed = contact.trim();
  if (!trimmed) return false;
  if (channel === 'email') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function subscribeHolidayAlerts(
  progress: PlayerProgress,
  contact: string,
  channel: 'sms' | 'email'
): { progress: PlayerProgress; ok: boolean; message?: HolidayMessage } {
  if (!validateAlertContact(contact, channel)) {
    return { progress, ok: false };
  }
  const clean = contact.trim();
  const welcomeMsg: HolidayMessage = {
    id: `welcome_${Date.now()}`,
    sender: channel === 'sms' ? 'North Pole SMS' : 'Santa Express Mail',
    title: 'Welcome to Holiday Alerts!',
    body: `You're connected (${clean})! Here's your exclusive welcome gift code XMAS2026 for +100 Coins, +3 Gifts & a Starting Shield.`,
    promoCode: 'XMAS2026',
    tag: 'offer',
    timestamp: 'Just now',
  };
  const alreadyHasWelcome = progress.customMessages.some((m) => m.promoCode === 'XMAS2026');
  return {
    ok: true,
    message: welcomeMsg,
    progress: {
      ...progress,
      alertContact: clean,
      alertChannel: channel,
      customMessages: alreadyHasWelcome
        ? progress.customMessages
        : [welcomeMsg, ...progress.customMessages].slice(0, 6),
    },
  };
}

// --- Profile, Frames & Stickers ---

export function updatePlayerProfile(
  progress: PlayerProgress,
  patch: Partial<Pick<PlayerProfile, 'nickname' | 'avatarId' | 'customPhotoDataUrl' | 'frameId' | 'favoriteStickerId' | 'bio'>>
): PlayerProgress {
  const safeNick =
    patch.nickname !== undefined
      ? patch.nickname.trim().slice(0, 22) || progress.profile.nickname
      : progress.profile.nickname;
  const safeBio =
    patch.bio !== undefined ? patch.bio.trim().slice(0, 90) : progress.profile.bio;
  const safePhoto =
    patch.customPhotoDataUrl === null
      ? null
      : patch.customPhotoDataUrl && patch.customPhotoDataUrl.startsWith('data:image/')
      ? patch.customPhotoDataUrl
      : progress.profile.customPhotoDataUrl;
  const safeFrame =
    patch.frameId && progress.profile.unlockedFrames.includes(patch.frameId)
      ? patch.frameId
      : progress.profile.frameId;
  const safeSticker =
    patch.favoriteStickerId && progress.profile.unlockedStickers.includes(patch.favoriteStickerId)
      ? patch.favoriteStickerId
      : progress.profile.favoriteStickerId;

  return {
    ...progress,
    profile: {
      ...progress.profile,
      nickname: safeNick,
      bio: safeBio,
      avatarId: patch.avatarId ?? progress.profile.avatarId,
      customPhotoDataUrl: safePhoto,
      frameId: safeFrame,
      favoriteStickerId: safeSticker,
    },
  };
}

export function updatePlayerUpi(
  progress: PlayerProgress,
  patch: { upiId?: string; upiQrDataUrl?: string | null }
): { progress: PlayerProgress; ok: boolean; message: string } {
  let nextUpiId = progress.profile.upiId ?? '';
  if (patch.upiId !== undefined) {
    const trimmed = patch.upiId.trim();
    if (trimmed === '') {
      nextUpiId = '';
    } else if (!validateUpiId(trimmed)) {
      return {
        progress,
        ok: false,
        message: 'Enter a valid UPI ID (e.g. name@fam or name@okaxis).',
      };
    } else {
      nextUpiId = trimmed;
    }
  }

  let nextQr = progress.profile.upiQrDataUrl ?? null;
  if (patch.upiQrDataUrl !== undefined) {
    if (patch.upiQrDataUrl === null || patch.upiQrDataUrl === '') {
      nextQr = null;
    } else if (patch.upiQrDataUrl.startsWith('data:image/')) {
      nextQr = patch.upiQrDataUrl;
    } else {
      return {
        progress,
        ok: false,
        message: 'Please choose a valid image file for your QR code.',
      };
    }
  }

  return {
    ok: true,
    message: nextUpiId
      ? `Saved your UPI details (${nextUpiId}) on this device.`
      : nextQr
      ? 'Saved your custom UPI QR screenshot on this device.'
      : 'Cleared your saved UPI details.',
    progress: {
      ...progress,
      profile: {
        ...progress.profile,
        upiId: nextUpiId,
        upiQrDataUrl: nextQr,
      },
    },
  };
}

export function unlockAvatarFrame(
  progress: PlayerProgress,
  frameId: AvatarFrameId
): { progress: PlayerProgress; ok: boolean } {
  if (progress.profile.unlockedFrames.includes(frameId)) {
    return {
      ok: true,
      progress: { ...progress, profile: { ...progress.profile, frameId } },
    };
  }
  const def = AVATAR_FRAMES.find((f) => f.id === frameId);
  if (!def || progress.totalCoins < def.cost) return { progress, ok: false };
  return {
    ok: true,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins - def.cost,
      profile: {
        ...progress.profile,
        frameId,
        unlockedFrames: [...progress.profile.unlockedFrames, frameId],
      },
      transactions: appendTransaction(progress, {
        type: 'spend',
        title: `Unlocked ${def.name} Frame`,
        coinsDelta: -def.cost,
        pointsDelta: 0,
      }),
    },
  };
}

export function unlockSticker(
  progress: PlayerProgress,
  stickerId: string
): { progress: PlayerProgress; ok: boolean } {
  if (progress.profile.unlockedStickers.includes(stickerId)) {
    return {
      ok: true,
      progress: { ...progress, profile: { ...progress.profile, favoriteStickerId: stickerId } },
    };
  }
  const def = STICKERS.find((s) => s.id === stickerId);
  if (!def || progress.totalCoins < def.unlockCost) return { progress, ok: false };
  return {
    ok: true,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins - def.unlockCost,
      profile: {
        ...progress.profile,
        favoriteStickerId: stickerId,
        unlockedStickers: [...progress.profile.unlockedStickers, stickerId],
      },
      transactions: appendTransaction(progress, {
        type: 'spend',
        title: `Sticker: ${def.name}`,
        coinsDelta: -def.unlockCost,
        pointsDelta: 0,
      }),
    },
  };
}

// --- Referral & Anti-Fraud System ---

export function generateUniqueReferralCode(seedName: string): string {
  const clean = seedName.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'SANTA';
  const rand = Math.floor(1000 + Math.random() * 8999);
  return `${clean}-${rand}`;
}

export function applyReferralCode(
  progress: PlayerProgress,
  rawCode: string,
  friendName: string
): {
  progress: PlayerProgress;
  ok: boolean;
  reason?: 'empty' | 'invalid' | 'self' | 'duplicate' | 'limit';
  coinsAwarded: number;
  pointsAwarded: number;
} {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { progress, ok: false, reason: 'empty', coinsAwarded: 0, pointsAwarded: 0 };
  if (!/^[A-Z0-9]{3,10}-[A-Z0-9]{3,8}$/.test(code)) {
    return { progress, ok: false, reason: 'invalid', coinsAwarded: 0, pointsAwarded: 0 };
  }
  // Anti-fraud 1: block self referral
  if (code === progress.referralCode.toUpperCase()) {
    const blocked: ReferralEntry = {
      id: makeId('ref'),
      code,
      friendName: friendName.trim() || 'Self',
      date: nowLabel(),
      rewardCoins: 0,
      rewardPoints: 0,
      status: 'blocked_self',
    };
    return {
      ok: false,
      reason: 'self',
      coinsAwarded: 0,
      pointsAwarded: 0,
      progress: { ...progress, referralHistory: [blocked, ...progress.referralHistory].slice(0, 25) },
    };
  }
  // Anti-fraud 2: block duplicate code redemption
  if (progress.claimedReferralCodes.includes(code)) {
    const blocked: ReferralEntry = {
      id: makeId('ref'),
      code,
      friendName: friendName.trim() || 'Friend',
      date: nowLabel(),
      rewardCoins: 0,
      rewardPoints: 0,
      status: 'blocked_duplicate',
    };
    return {
      ok: false,
      reason: 'duplicate',
      coinsAwarded: 0,
      pointsAwarded: 0,
      progress: { ...progress, referralHistory: [blocked, ...progress.referralHistory].slice(0, 25) },
    };
  }
  // Anti-fraud 3: soft cap on guest referrals (requires verified backend for real rewards)
  const verifiedCount = progress.referralHistory.filter((r) => r.status === 'verified_local').length;
  if (verifiedCount >= 10) {
    return { progress, ok: false, reason: 'limit', coinsAwarded: 0, pointsAwarded: 0 };
  }

  const coinsAwarded = 80;
  const pointsAwarded = 25;
  const entry: ReferralEntry = {
    id: makeId('ref'),
    code,
    friendName: friendName.trim().slice(0, 20) || 'Holiday Friend',
    date: nowLabel(),
    rewardCoins: coinsAwarded,
    rewardPoints: pointsAwarded,
    status: 'verified_local',
  };
  return {
    ok: true,
    coinsAwarded,
    pointsAwarded,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins + coinsAwarded,
      totalCoinsEarned: progress.totalCoinsEarned + coinsAwarded,
      rewardPoints: progress.rewardPoints + pointsAwarded,
      claimedReferralCodes: [...progress.claimedReferralCodes, code],
      referralHistory: [entry, ...progress.referralHistory].slice(0, 25),
      transactions: appendTransaction(progress, {
        type: 'referral',
        title: `Referral Bonus (${entry.friendName})`,
        coinsDelta: coinsAwarded,
        pointsDelta: pointsAwarded,
      }),
    },
  };
}

export function sendStickerToFriend(
  progress: PlayerProgress,
  params: { friendName: string; stickerId?: string; inventoryItemId?: string; reaction: string }
): { progress: PlayerProgress; ok: boolean } {
  if (!params.friendName.trim()) return { progress, ok: false };
  let giftName: string | undefined;
  let inventory = progress.inventory;
  if (params.inventoryItemId) {
    const idx = inventory.findIndex((i) => i.id === params.inventoryItemId && !i.giftedTo);
    if (idx === -1) return { progress, ok: false };
    giftName = inventory[idx].name;
    inventory = inventory.map((item, i) =>
      i === idx ? { ...item, giftedTo: params.friendName.trim() } : item
    );
  }
  const log = {
    id: makeId('giftlog'),
    friendName: params.friendName.trim(),
    stickerId: params.stickerId,
    giftName,
    reaction: params.reaction,
    timestamp: nowLabel(),
  };
  return {
    ok: true,
    progress: {
      ...progress,
      inventory,
      friendGiftLogs: [log, ...progress.friendGiftLogs].slice(0, 30),
    },
  };
}

// --- Achievements ---

export function getAchievementValue(progress: PlayerProgress, metric: AchievementDef['metric']): number {
  switch (metric) {
    case 'runs':
      return progress.runsPlayed;
    case 'children':
      return progress.childrenRescuedTotal;
    case 'bosses':
      return progress.bossesDefeated.length;
    case 'enemies':
      return progress.enemiesDefeatedTotal;
    case 'secrets':
      return progress.secretsSolvedTotal;
    case 'coinsEarned':
      return progress.totalCoinsEarned;
    case 'referrals':
      return progress.referralHistory.filter((r) => r.status === 'verified_local').length;
    case 'highScore':
      return progress.highScore;
  }
}

export function claimAchievement(
  progress: PlayerProgress,
  achId: string
): { progress: PlayerProgress; ok: boolean; coinsAwarded: number; pointsAwarded: number } {
  const def = ACHIEVEMENTS.find((a) => a.id === achId);
  if (!def || progress.claimedAchievements.includes(achId)) {
    return { progress, ok: false, coinsAwarded: 0, pointsAwarded: 0 };
  }
  if (getAchievementValue(progress, def.metric) < def.target) {
    return { progress, ok: false, coinsAwarded: 0, pointsAwarded: 0 };
  }
  return {
    ok: true,
    coinsAwarded: def.rewardCoins,
    pointsAwarded: def.rewardPoints,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins + def.rewardCoins,
      totalCoinsEarned: progress.totalCoinsEarned + def.rewardCoins,
      rewardPoints: progress.rewardPoints + def.rewardPoints,
      claimedAchievements: [...progress.claimedAchievements, achId],
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: `Achievement: ${def.title}`,
        coinsDelta: def.rewardCoins,
        pointsDelta: def.rewardPoints,
      }),
    },
  };
}

// --- Virtual Shop, Wallet, Gift Cards & Optional UPI Request ---

export function purchaseShopItem(
  progress: PlayerProgress,
  itemId: string,
  randRatio: number = Math.random()
): { progress: PlayerProgress; ok: boolean; message: string } {
  const def = SHOP_ITEMS.find((s) => s.id === itemId);
  if (!def) return { progress, ok: false, message: 'Item not found.' };
  if (progress.totalCoins < def.costCoins) {
    return { progress, ok: false, message: 'Not enough coins yet!' };
  }

  let totalCoins = progress.totalCoins - def.costCoins;
  let totalCoinsEarned = progress.totalCoinsEarned;
  let pendingStartShield = progress.pendingStartShield;
  let unlockedStickers = progress.profile.unlockedStickers;
  let inventory = progress.inventory;
  let rewardLabel = `Purchased ${def.name}!`;
  let netCoinDelta = -def.costCoins;

  if (def.category === 'box' && def.minCoinsOut !== undefined && def.maxCoinsOut !== undefined) {
    const rolled = Math.round(def.minCoinsOut + randRatio * (def.maxCoinsOut - def.minCoinsOut));
    totalCoins += rolled;
    totalCoinsEarned += rolled;
    netCoinDelta += rolled;
    const extras: string[] = [`+${rolled} coins`];
    if (def.grantsShield) {
      pendingStartShield = true;
      extras.push('Starting Shield');
    }
    if (def.grantsSticker) {
      const locked = STICKERS.filter((s) => !unlockedStickers.includes(s.id));
      if (locked.length > 0) {
        const pick = locked[Math.floor(randRatio * locked.length) % locked.length];
        unlockedStickers = [...unlockedStickers, pick.id];
        extras.push(`Sticker: ${pick.name}`);
      }
    }
    rewardLabel = `Opened ${def.name}! Got ${extras.join(' + ')}!`;
  } else if (def.category === 'booster' && def.grantsShield) {
    pendingStartShield = true;
    rewardLabel = 'Guardian Frost Shield equipped for your next run!';
  } else if (def.category === 'gift') {
    inventory = [
      {
        id: makeId('inv'),
        itemId: def.id,
        name: def.name,
        emoji: def.emoji,
        acquiredAt: nowLabel(),
      },
      ...inventory,
    ].slice(0, 40);
    rewardLabel = `Added ${def.name} to your Gift Inventory!`;
  }

  return {
    ok: true,
    message: rewardLabel,
    progress: {
      ...progress,
      totalCoins,
      totalCoinsEarned,
      pendingStartShield,
      inventory,
      profile: { ...progress.profile, unlockedStickers },
      transactions: appendTransaction(progress, {
        type: def.category === 'box' ? 'reward' : 'spend',
        title: def.category === 'box' ? `Opened ${def.name}` : `Bought ${def.name}`,
        coinsDelta: netCoinDelta,
        pointsDelta: 0,
      }),
    },
  };
}

export function redeemGiftCard(
  progress: PlayerProgress,
  giftCardId: string
): { progress: PlayerProgress; ok: boolean; message: string } {
  const card = GIFT_CARDS.find((g) => g.id === giftCardId);
  if (!card) return { progress, ok: false, message: 'Gift card not found.' };
  const inStock = progress.giftCardStock[card.id] ?? card.inStock;
  if (!inStock) return { progress, ok: false, message: 'Currently out of stock.' };
  if (progress.rewardPoints < card.costPoints) {
    return { progress, ok: false, message: `Need ${card.costPoints} Reward Points.` };
  }

  if (!card.requiresVerification) {
    // Instant in-game pack
    return {
      ok: true,
      message: 'Redeemed Santa VIP Star Pack! +500 Coins & Shield ready!',
      progress: {
        ...progress,
        rewardPoints: progress.rewardPoints - card.costPoints,
        totalCoins: progress.totalCoins + 500,
        totalCoinsEarned: progress.totalCoinsEarned + 500,
        pendingStartShield: true,
        transactions: appendTransaction(progress, {
          type: 'redeem',
          title: `Redeemed ${card.brand}`,
          coinsDelta: 500,
          pointsDelta: -card.costPoints,
          status: 'completed',
        }),
      },
    };
  }

  // External gift card requires real provider integration & owner verification
  return {
    ok: true,
    message: 'Request saved locally (pending real provider verification). No real voucher issued in guest mode.',
    progress: {
      ...progress,
      rewardPoints: progress.rewardPoints - card.costPoints,
      inventory: [
        {
          id: makeId('gc'),
          itemId: card.id,
          name: `${card.brand} (Pending Verification)`,
          emoji: '🎟️',
          acquiredAt: nowLabel(),
        },
        ...progress.inventory,
      ],
      transactions: appendTransaction(progress, {
        type: 'redeem',
        title: `Request: ${card.brand}`,
        coinsDelta: 0,
        pointsDelta: -card.costPoints,
        status: 'pending_verification',
      }),
    },
  };
}

export function validateUpiId(upi: string): boolean {
  return /^[a-zA-Z0-9._-]{2,40}@[a-zA-Z]{2,20}$/.test(upi.trim());
}

export function getInventorySellPrice(item: InventoryItem): number {
  if (item.giftedTo) return 0;
  if (item.id.startsWith('gc_') || item.name.includes('Pending Verification')) return 0;
  const def = SHOP_ITEMS.find((s) => s.id === item.itemId);
  if (!def) return 0;
  return Math.max(10, Math.round(def.costCoins * 0.7));
}

export function sellInventoryItem(
  progress: PlayerProgress,
  inventoryItemId: string
): { progress: PlayerProgress; ok: boolean; coinsAwarded: number; message: string } {
  const item = progress.inventory.find((i) => i.id === inventoryItemId);
  if (!item) {
    return { progress, ok: false, coinsAwarded: 0, message: 'Item not found in your bag.' };
  }
  if (item.giftedTo) {
    return { progress, ok: false, coinsAwarded: 0, message: 'Already gifted items cannot be sold.' };
  }
  const sellPrice = getInventorySellPrice(item);
  if (sellPrice <= 0) {
    return { progress, ok: false, coinsAwarded: 0, message: 'Pending vouchers cannot be sold.' };
  }
  return {
    ok: true,
    coinsAwarded: sellPrice,
    message: `Sold ${item.name} for +${sellPrice} Coins!`,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins + sellPrice,
      totalCoinsEarned: progress.totalCoinsEarned + sellPrice,
      inventory: progress.inventory.filter((i) => i.id !== inventoryItemId),
      transactions: appendTransaction(progress, {
        type: 'sell',
        title: `Sold ${item.name}`,
        coinsDelta: sellPrice,
        pointsDelta: 0,
        status: 'completed',
      }),
    },
  };
}

export function buildUpiPaymentLink(
  upiId: string,
  payeeName: string,
  amountInr?: number,
  note?: string
): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: payeeName.trim() || 'Player',
    cu: 'INR',
  });
  if (amountInr && Number.isFinite(amountInr) && amountInr >= 1) {
    params.set('am', String(Math.round(amountInr * 100) / 100));
  }
  if (note && note.trim()) {
    params.set('tn', note.trim().slice(0, 60));
  }
  return `upi://pay?${params.toString()}`;
}

export function getUpiDeepLink(amountInr?: number, note?: string): string {
  return buildUpiPaymentLink(OWNER_UPI_ID, OWNER_UPI_NAME, amountInr, note);
}

export function logUpiPaymentOrRequest(
  progress: PlayerProgress,
  params: {
    kind: 'payment_sent' | 'request';
    upiId: string;
    amountInr: number;
    note?: string;
  }
): { progress: PlayerProgress; ok: boolean; message: string } {
  const amount = Math.round(Number(params.amountInr));
  if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
    return { progress, ok: false, message: 'Enter an amount between ₹1 and ₹1,00,000.' };
  }
  const cleanUpi = params.upiId.trim();
  if (params.kind === 'request' && !validateUpiId(cleanUpi)) {
    return { progress, ok: false, message: 'Enter a valid UPI ID (e.g. name@fam or name@upi).' };
  }
  if (params.kind === 'payment_sent' && cleanUpi && !validateUpiId(cleanUpi)) {
    return { progress, ok: false, message: 'Check your UPI ID format (or leave it blank).' };
  }

  const cleanNote = (params.note ?? '').trim().slice(0, 120);
  const displayUpi = cleanUpi || (params.kind === 'payment_sent' ? 'Scanned QR / External App' : '');
  const req: WithdrawalRequest = {
    id: makeId(params.kind === 'payment_sent' ? 'pay' : 'req'),
    kind: params.kind,
    upiId: displayUpi,
    pointsRequested: 0,
    estimatedInr: amount,
    status: 'pending_verification',
    requestedAt: nowLabel(),
    userNote: cleanNote || undefined,
    note:
      params.kind === 'payment_sent'
        ? 'Player reported UPI payment. Owner must verify in FamApp/bank before confirming.'
        : 'Player requested money/payout via UPI. Owner must review and send manually.',
  };

  return {
    ok: true,
    message:
      params.kind === 'payment_sent'
        ? `Payment claim of ₹${amount} logged as Pending Verification.`
        : `Money request of ₹${amount} to ${displayUpi} logged as Pending Verification.`,
    progress: {
      ...progress,
      withdrawalRequests: [req, ...progress.withdrawalRequests].slice(0, 40),
      transactions: appendTransaction(progress, {
        type: 'upi_payment',
        title:
          params.kind === 'payment_sent'
            ? `UPI Payment Sent (₹${amount})`
            : `UPI Request ₹${amount} (${displayUpi})`,
        coinsDelta: 0,
        pointsDelta: 0,
        status: 'pending_verification',
      }),
    },
  };
}

export function submitWithdrawalRequest(
  progress: PlayerProgress,
  upiId: string,
  points: number
): { progress: PlayerProgress; ok: boolean; message: string } {
  const cleanUpi = upiId.trim();
  if (!validateUpiId(cleanUpi)) {
    return { progress, ok: false, message: 'Enter a valid UPI ID (e.g. name@bank).' };
  }
  const pts = Math.floor(points);
  if (pts < 500) {
    return { progress, ok: false, message: 'Minimum request is 500 Reward Points (₹25 est.).' };
  }
  if (progress.rewardPoints < pts) {
    return { progress, ok: false, message: 'Not enough Reward Points.' };
  }
  const estimatedInr = Math.floor((pts / 500) * 25);
  const req: WithdrawalRequest = {
    id: makeId('wd'),
    kind: 'withdrawal',
    upiId: cleanUpi,
    pointsRequested: pts,
    estimatedInr,
    status: 'pending_verification',
    requestedAt: nowLabel(),
    note: 'Awaiting verified payment provider integration (guest preview only).',
  };
  return {
    ok: true,
    message: 'Withdrawal request logged as Pending Verification. Real UPI payouts require a verified payment gateway.',
    progress: {
      ...progress,
      rewardPoints: progress.rewardPoints - pts,
      withdrawalRequests: [req, ...progress.withdrawalRequests].slice(0, 25),
      transactions: appendTransaction(progress, {
        type: 'withdrawal',
        title: `UPI Request (${cleanUpi})`,
        coinsDelta: 0,
        pointsDelta: -pts,
        status: 'pending_verification',
      }),
    },
  };
}

export function updateWithdrawalStatus(
  progress: PlayerProgress,
  requestId: string,
  status: WithdrawalRequest['status']
): PlayerProgress {
  return {
    ...progress,
    withdrawalRequests: progress.withdrawalRequests.map((w) =>
      w.id === requestId ? { ...w, status } : w
    ),
  };
}

export function toggleGiftCardStock(progress: PlayerProgress, cardId: string): PlayerProgress {
  const current = progress.giftCardStock[cardId] ?? true;
  return {
    ...progress,
    giftCardStock: {
      ...progress.giftCardStock,
      [cardId]: !current,
    },
  };
}

export function unlockNextLevelForced(
  progress: PlayerProgress,
  targetLevelId: number
): PlayerProgress {
  const next = Math.min(LEVELS.length, Math.max(progress.highestUnlockedLevel, targetLevelId));
  return {
    ...progress,
    highestUnlockedLevel: next,
  };
}

export function openChest(
  progress: PlayerProgress,
  tier: ChestTier
): { progress: PlayerProgress; ok: boolean; prize: { coins: number; gems: number; item?: string }; message: string } {
  const currentCount = progress.chests?.[tier] ?? 0;
  if (currentCount <= 0) {
    return { progress, ok: false, prize: { coins: 0, gems: 0 }, message: `No ${tier} chests available to open!` };
  }

  let coins = 100;
  let gems = 5;
  let item: string | undefined;

  if (tier === 'common') {
    coins = 120 + Math.floor(Math.random() * 80);
    gems = 5 + Math.floor(Math.random() * 5);
  } else if (tier === 'rare') {
    coins = 280 + Math.floor(Math.random() * 150);
    gems = 15 + Math.floor(Math.random() * 10);
    item = Math.random() < 0.4 ? 'Frost Goggles' : undefined;
  } else if (tier === 'epic') {
    coins = 600 + Math.floor(Math.random() * 300);
    gems = 40 + Math.floor(Math.random() * 20);
    item = Math.random() < 0.6 ? 'Snowboard Pro' : undefined;
  } else if (tier === 'legendary') {
    coins = 1500 + Math.floor(Math.random() * 800);
    gems = 100 + Math.floor(Math.random() * 50);
    item = 'Royal Gold Sleigh Bell';
  }

  const nextChests = {
    ...progress.chests,
    [tier]: Math.max(0, currentCount - 1),
  };

  const newTotalCoins = progress.totalCoins + coins;
  const newGems = (progress.gems ?? 0) + gems;

  return {
    ok: true,
    prize: { coins, gems, item },
    message: `Opened ${tier.toUpperCase()} Chest! Got +${coins} 🪙 and +${gems} 💎!${item ? ` + Unlocked ${item}!` : ''}`,
    progress: {
      ...progress,
      totalCoins: newTotalCoins,
      totalCoinsEarned: progress.totalCoinsEarned + coins,
      gems: newGems,
      chests: nextChests,
      pendingStartShield: tier === 'epic' || tier === 'legendary' ? true : progress.pendingStartShield,
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: `Opened ${tier.toUpperCase()} Chest`,
        coinsDelta: coins,
        pointsDelta: gems * 2,
      }),
    },
  };
}

export const LUCKY_WHEEL_SLOTS = [
  { label: '100 Coins', coins: 100, gems: 0, color: '#f59e0b' },
  { label: '15 Gems', coins: 0, gems: 15, color: '#0ea5e9' },
  { label: 'Common Chest', coins: 50, gems: 5, chest: 'common' as ChestTier, color: '#64748b' },
  { label: '250 Coins', coins: 250, gems: 0, color: '#eab308' },
  { label: 'Shield Boost', coins: 50, gems: 5, shield: true, color: '#10b981' },
  { label: '35 Gems', coins: 0, gems: 35, color: '#38bdf8' },
  { label: 'Rare Chest', coins: 100, gems: 10, chest: 'rare' as ChestTier, color: '#3b82f6' },
  { label: 'Jackpot 500c!', coins: 500, gems: 25, color: '#ec4899' },
];

export function spinLuckyWheel(
  progress: PlayerProgress,
  useFreeSpin: boolean
): { progress: PlayerProgress; ok: boolean; slotIndex: number; prize: (typeof LUCKY_WHEEL_SLOTS)[number]; message: string } {
  if (!useFreeSpin && progress.totalCoins < 25) {
    return {
      progress,
      ok: false,
      slotIndex: 0,
      prize: LUCKY_WHEEL_SLOTS[0],
      message: 'Need 25 Coins for an extra spin!',
    };
  }

  const slotIndex = Math.floor(Math.random() * LUCKY_WHEEL_SLOTS.length);
  const prize = LUCKY_WHEEL_SLOTS[slotIndex];
  const coinCost = useFreeSpin ? 0 : 25;

  const nextCoins = progress.totalCoins - coinCost + (prize.coins ?? 0);
  const nextGems = (progress.gems ?? 0) + (prize.gems ?? 0);
  const nextChests = { ...(progress.chests ?? { common: 0, rare: 0, epic: 0, legendary: 0 }) };
  if (prize.chest) {
    nextChests[prize.chest] = (nextChests[prize.chest] ?? 0) + 1;
  }

  const todayKey = formatLocalDateKey();

  return {
    ok: true,
    slotIndex,
    prize,
    message: `Lucky Spin: Won ${prize.label}!`,
    progress: {
      ...progress,
      totalCoins: nextCoins,
      totalCoinsEarned: progress.totalCoinsEarned + (prize.coins ?? 0),
      gems: nextGems,
      chests: nextChests,
      pendingStartShield: prize.shield ? true : progress.pendingStartShield,
      luckySpinLastDate: useFreeSpin ? todayKey : progress.luckySpinLastDate,
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: `Lucky Spin: ${prize.label}`,
        coinsDelta: (prize.coins ?? 0) - coinCost,
        pointsDelta: (prize.gems ?? 0) * 2,
      }),
    },
  };
}

export function createCustomLevel(
  progress: PlayerProgress,
  name: string,
  imageSrc: string,
  difficulty: 'Easy' | 'Medium' | 'Hard'
): { progress: PlayerProgress; level: CustomLevelDef } {
  const level: CustomLevelDef = {
    id: makeId('lvl'),
    name: name.trim() || 'Snowy Custom Realm',
    imageSrc,
    difficulty,
    objectCount: difficulty === 'Easy' ? 12 : difficulty === 'Medium' ? 18 : 26,
    createdAt: nowLabel(),
  };

  return {
    level,
    progress: {
      ...progress,
      customLevels: [level, ...(progress.customLevels ?? [])].slice(0, 10),
    },
  };
}

export function scanGiftOrQrCode(
  progress: PlayerProgress,
  rawContent: string
): { progress: PlayerProgress; ok: boolean; prize: { coins: number; gems: number; chest?: ChestTier }; message: string } {
  const clean = rawContent.trim().toLowerCase();
  let coins = 150;
  let gems = 15;
  let chest: ChestTier = 'rare';

  if (clean.includes('gold') || clean.includes('xmas') || clean.includes('santa')) {
    coins = 300;
    gems = 30;
    chest = 'epic';
  }

  const nextChests = { ...(progress.chests ?? { common: 0, rare: 0, epic: 0, legendary: 0 }) };
  nextChests[chest] = (nextChests[chest] ?? 0) + 1;

  return {
    ok: true,
    prize: { coins, gems, chest },
    message: `Gift Target Verified! Unlocked +${coins} 🪙, +${gems} 💎 & 1 ${chest.toUpperCase()} Chest!`,
    progress: {
      ...progress,
      totalCoins: progress.totalCoins + coins,
      totalCoinsEarned: progress.totalCoinsEarned + coins,
      gems: (progress.gems ?? 0) + gems,
      chests: nextChests,
      transactions: appendTransaction(progress, {
        type: 'reward',
        title: `Scanner Reward: ${chest.toUpperCase()} Chest`,
        coinsDelta: coins,
        pointsDelta: gems * 2,
      }),
    },
  };
}

export function computeMinObstacleSpacing(currentSpeed: number, levelId: number): number {
  const reactionTime = Math.max(1.08, 1.55 - levelId * 0.06);
  return Math.max(360, Math.round(currentSpeed * reactionTime));
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const unlockedChars: CharacterId[] = Array.isArray(parsed.unlockedCharacters)
      ? Array.from(new Set<CharacterId>(['santa', ...parsed.unlockedCharacters]))
      : ['santa'];
    const unlockedTrails: TrailId[] = Array.isArray(parsed.unlockedTrails)
      ? Array.from(new Set<TrailId>(['snow', ...parsed.unlockedTrails]))
      : ['snow'];
    const equippedCharacter: CharacterId =
      parsed.equippedCharacter && unlockedChars.includes(parsed.equippedCharacter)
        ? parsed.equippedCharacter
        : 'santa';
    const equippedTrail: TrailId =
      parsed.equippedTrail && unlockedTrails.includes(parsed.equippedTrail)
        ? parsed.equippedTrail
        : 'snow';

    const rawProfileUpi = typeof parsed.profile?.upiId === 'string' ? parsed.profile.upiId.trim() : '';
    const rawProfileQr =
      typeof parsed.profile?.upiQrDataUrl === 'string' && parsed.profile.upiQrDataUrl.startsWith('data:image/')
        ? parsed.profile.upiQrDataUrl
        : null;

    const profile: PlayerProfile = {
      ...DEFAULT_PROGRESS.profile,
      ...(parsed.profile ?? {}),
      upiId: rawProfileUpi && validateUpiId(rawProfileUpi) ? rawProfileUpi : '',
      upiQrDataUrl: rawProfileQr,
      unlockedFrames: Array.isArray(parsed.profile?.unlockedFrames)
        ? Array.from(new Set<AvatarFrameId>(['none', 'holly', ...parsed.profile!.unlockedFrames]))
        : DEFAULT_PROGRESS.profile.unlockedFrames,
      unlockedStickers: Array.isArray(parsed.profile?.unlockedStickers)
        ? Array.from(new Set<string>([...DEFAULT_PROGRESS.profile.unlockedStickers, ...parsed.profile!.unlockedStickers]))
        : DEFAULT_PROGRESS.profile.unlockedStickers,
    };

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedCharacters: unlockedChars,
      equippedCharacter,
      unlockedTrails,
      equippedTrail,
      profile,
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
      highScore: Number.isFinite(parsed.highScore) ? Math.max(0, parsed.highScore!) : 0,
      totalCoins: Number.isFinite(parsed.totalCoins) ? Math.max(0, parsed.totalCoins!) : DEFAULT_PROGRESS.totalCoins,
      gems: Number.isFinite(parsed.gems) ? Math.max(0, parsed.gems!) : DEFAULT_PROGRESS.gems,
      playerLevel: Number.isFinite(parsed.playerLevel) ? Math.max(1, parsed.playerLevel!) : DEFAULT_PROGRESS.playerLevel,
      xp: Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp!) : DEFAULT_PROGRESS.xp,
      chests: parsed.chests && typeof parsed.chests === 'object' ? { ...DEFAULT_PROGRESS.chests, ...parsed.chests } : DEFAULT_PROGRESS.chests,
      equipment: parsed.equipment && typeof parsed.equipment === 'object' ? { ...DEFAULT_PROGRESS.equipment, ...parsed.equipment } : DEFAULT_PROGRESS.equipment,
      luckySpinLastDate: typeof parsed.luckySpinLastDate === 'string' ? parsed.luckySpinLastDate : null,
      customLevels: Array.isArray(parsed.customLevels) ? parsed.customLevels : [],
      totalCoinsEarned: Number.isFinite(parsed.totalCoinsEarned)
        ? Math.max(0, parsed.totalCoinsEarned!)
        : Math.max(DEFAULT_PROGRESS.totalCoinsEarned, parsed.totalCoins ?? 0),
      rewardPoints: Number.isFinite(parsed.rewardPoints) ? Math.max(0, parsed.rewardPoints!) : DEFAULT_PROGRESS.rewardPoints,
      totalGifts: Number.isFinite(parsed.totalGifts) ? Math.max(0, parsed.totalGifts!) : 0,
      unopenedGiftProgress: Number.isFinite(parsed.unopenedGiftProgress)
        ? Math.max(0, parsed.unopenedGiftProgress!)
        : 0,
      highestUnlockedLevel: Number.isFinite(parsed.highestUnlockedLevel)
        ? Math.min(LEVELS.length, Math.max(1, parsed.highestUnlockedLevel!))
        : 1,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      childrenRescuedTotal: Number.isFinite(parsed.childrenRescuedTotal) ? Math.max(0, parsed.childrenRescuedTotal!) : 0,
      rescuedChildIds: Array.isArray(parsed.rescuedChildIds)
        ? Array.from(new Set<string>(parsed.rescuedChildIds.filter((x): x is string => typeof x === 'string')))
        : [],
      enemiesDefeatedTotal: Number.isFinite(parsed.enemiesDefeatedTotal) ? Math.max(0, parsed.enemiesDefeatedTotal!) : 0,
      bossesDefeated: Array.isArray(parsed.bossesDefeated) ? parsed.bossesDefeated : [],
      secretsSolvedTotal: Number.isFinite(parsed.secretsSolvedTotal) ? Math.max(0, parsed.secretsSolvedTotal!) : 0,
      claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
      missionProgress: parsed.missionProgress && typeof parsed.missionProgress === 'object' ? parsed.missionProgress : {},
      claimedMissions: Array.isArray(parsed.claimedMissions) ? parsed.claimedMissions : [],
      missionDate: typeof parsed.missionDate === 'string' ? parsed.missionDate : null,
      redeemedCodes: Array.isArray(parsed.redeemedCodes) ? parsed.redeemedCodes : [],
      alertContact: typeof parsed.alertContact === 'string' ? parsed.alertContact : null,
      alertChannel: parsed.alertChannel === 'email' ? 'email' : 'sms',
      customMessages: Array.isArray(parsed.customMessages) ? parsed.customMessages : [],
      referralCode:
        typeof parsed.referralCode === 'string' && parsed.referralCode.trim()
          ? parsed.referralCode
          : generateUniqueReferralCode(profile.nickname),
      claimedReferralCodes: Array.isArray(parsed.claimedReferralCodes) ? parsed.claimedReferralCodes : [],
      referralHistory: Array.isArray(parsed.referralHistory) ? parsed.referralHistory : [],
      friendGiftLogs: Array.isArray(parsed.friendGiftLogs) ? parsed.friendGiftLogs : [],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
      transactions: Array.isArray(parsed.transactions) && parsed.transactions.length > 0
        ? parsed.transactions
        : DEFAULT_PROGRESS.transactions,
      withdrawalRequests: Array.isArray(parsed.withdrawalRequests) ? parsed.withdrawalRequests : [],
      sessionHistory: Array.isArray(parsed.sessionHistory) ? parsed.sessionHistory : [],
      giftCardStock: parsed.giftCardStock && typeof parsed.giftCardStock === 'object'
        ? { ...DEFAULT_PROGRESS.giftCardStock, ...parsed.giftCardStock }
        : DEFAULT_PROGRESS.giftCardStock,
      adminRevenueUsd: 0, // Strictly zero until connected to a verified payment provider
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}
