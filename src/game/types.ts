export type GamePhase = 'title' | 'playing' | 'paused' | 'puzzle' | 'victory' | 'gameover';

export type CharacterId = 'santa' | 'midnight' | 'elf' | 'reindeer' | 'snowman' | 'golden';
export type TrailId = 'snow' | 'candy' | 'aurora' | 'gold';

export type WorldTheme =
  | 'village'
  | 'forest'
  | 'ice_cave'
  | 'candy_land'
  | 'mountain'
  | 'castle';

export type BossKind =
  | 'snow_golem'
  | 'frost_stag'
  | 'crystal_yeti'
  | 'gingerbread_knight'
  | 'blizzard_dragon'
  | 'ice_king';

export type ObstacleKind =
  | 'snowball'
  | 'ice_spike'
  | 'hanging_icicle'
  | 'snowman_tosser'
  | 'thrown_snowball'
  | 'falling_icicle'
  | 'frost_goblin'
  | 'ice_bat'
  | 'candy_knight'
  | 'giant_gift'
  | 'spring_pad'
  | 'wooden_crate';

export type PickupKind =
  | 'gift'
  | 'coin'
  | 'candy_cane'
  | 'gem'
  | 'magnet'
  | 'shield'
  | 'boost'
  | 'heart';

export type ChestTier = 'common' | 'rare' | 'epic' | 'legendary';

export interface CustomLevelDef {
  id: string;
  name: string;
  imageSrc: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  objectCount: number;
  createdAt: string;
}

export type AvatarFrameId = 'none' | 'holly' | 'gold_star' | 'frost' | 'candy' | 'royal_crown';
export type StickerAnim = 'bounce' | 'wiggle' | 'pulse' | 'float';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  theme: WorldTheme;
  storyLead: string;
  bossKind?: BossKind;
  bossName?: string;
  bossHp?: number;
  childrenCount: number;
  targetGifts: number;
  targetDistance: number;
  baseSpeed: number;
  maxSpeed: number;
  spawnIntervalMin: number;
  spawnIntervalMax: number;
  snowWind: number;
  auroraIntensity: number;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  skyTint: string;
  horizonTint: string;
  groundTop: string;
  groundMid: string;
  groundDeep: string;
  coinBonus: number;
  rewardPointsBonus: number;
  unlocksObstacles: ObstacleKind[];
  endless?: boolean;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  tagline: string;
  cost: number;
  coatColor: string;
  trimColor: string;
  accentColor: string;
  coinMultiplier: number;
  jumpBoost: number;
}

export interface TrailDef {
  id: TrailId;
  name: string;
  tagline: string;
  cost: number;
  colors: string[];
}

export interface DailyRewardDef {
  day: number;
  label: string;
  coins: number;
  gifts: number;
  startShield?: boolean;
}

export interface MissionDef {
  id: string;
  title: string;
  metric: 'gifts' | 'coins' | 'candyCanes' | 'distance' | 'maxCombo' | 'runs' | 'children' | 'enemies';
  target: number;
  rewardCoins: number;
  rewardGifts?: number;
}

export interface HolidayMessage {
  id: string;
  sender: string;
  title: string;
  body: string;
  promoCode?: string;
  tag: 'wish' | 'offer' | 'mission' | 'event';
  timestamp: string;
}

export interface PromoCodeDef {
  code: string;
  label: string;
  coins: number;
  gifts: number;
  startShield?: boolean;
}

export interface StickerDef {
  id: string;
  name: string;
  category: 'santa' | 'reindeer' | 'snowman' | 'funny' | 'festive';
  emoji: string;
  anim: StickerAnim;
  bg: string;
  border: string;
  unlockCost: number;
  tagline: string;
}

export interface AvatarFrameDef {
  id: AvatarFrameId;
  name: string;
  ringColor: string;
  accentColor: string;
  cost: number;
}

export interface PresetAvatarDef {
  id: string;
  name: string;
  emoji: string;
  bg: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  metric: 'runs' | 'children' | 'bosses' | 'enemies' | 'secrets' | 'coinsEarned' | 'referrals' | 'highScore';
  target: number;
  rewardCoins: number;
  rewardPoints: number;
}

export interface ShopItemDef {
  id: string;
  name: string;
  desc: string;
  category: 'box' | 'gift' | 'booster' | 'cosmetic';
  emoji: string;
  costCoins: number;
  costPoints?: number;
  minCoinsOut?: number;
  maxCoinsOut?: number;
  grantsShield?: boolean;
  grantsSticker?: boolean;
}

export interface GiftCardDef {
  id: string;
  brand: string;
  valueLabel: string;
  costPoints: number;
  inStock: boolean;
  requiresVerification: boolean;
  badgeColor: string;
}

export interface WalletTransaction {
  id: string;
  type: 'earn' | 'spend' | 'reward' | 'referral' | 'redeem' | 'withdrawal' | 'sell' | 'upi_payment';
  title: string;
  coinsDelta: number;
  pointsDelta: number;
  timestamp: string;
  status?: 'completed' | 'pending_verification' | 'rejected';
}

export interface InventoryItem {
  id: string;
  itemId: string;
  name: string;
  emoji: string;
  acquiredAt: string;
  giftedTo?: string;
}

export interface ReferralEntry {
  id: string;
  code: string;
  friendName: string;
  date: string;
  rewardCoins: number;
  rewardPoints: number;
  status: 'verified_local' | 'blocked_duplicate' | 'blocked_self';
}

export interface FriendGiftLog {
  id: string;
  friendName: string;
  stickerId?: string;
  giftName?: string;
  reaction: string;
  timestamp: string;
}

export interface WithdrawalRequest {
  id: string;
  upiId: string;
  pointsRequested: number;
  estimatedInr: number;
  status: 'pending_verification' | 'approved_demo' | 'rejected';
  requestedAt: string;
  note: string;
  kind?: 'request' | 'payment_sent' | 'withdrawal';
  userNote?: string;
}

export interface SessionRecord {
  id: string;
  levelId: number;
  score: number;
  coins: number;
  childrenRescued: number;
  enemiesDefeated: number;
  bossDefeated: boolean;
  victory: boolean;
  playedAt: string;
}

export interface PuzzleDef {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  options: { id: string; label: string; emoji: string }[];
  correctId: string;
  rewardCoins: number;
  rewardPoints: number;
}

export interface WorldChildDef {
  id: string;
  levelId: number;
  name: string;
  keepsake: string;
  emoji: string;
  coatColor: string;
  scarfColor: string;
  hatColor: string;
  hairColor: string;
  skinTone: string;
  spawnRatio: number;
}

export interface PlayerProfile {
  nickname: string;
  avatarId: string;
  customPhotoDataUrl: string | null;
  frameId: AvatarFrameId;
  favoriteStickerId: string;
  bio: string;
  unlockedFrames: AvatarFrameId[];
  unlockedStickers: string[];
  upiId?: string;
  upiQrDataUrl?: string | null;
}

export interface PlayerProgress {
  highScore: number;
  totalCoins: number;
  gems: number;
  playerLevel: number;
  xp: number;
  chests: Record<ChestTier, number>;
  equipment: {
    hat: string;
    pet: string;
    vehicle: string;
    weapon: string;
  };
  luckySpinLastDate: string | null;
  customLevels: CustomLevelDef[];
  rewardPoints: number;
  totalCoinsEarned: number;
  totalGifts: number;
  unopenedGiftProgress: number;
  bonusGiftsClaimed: number;
  unlockedCharacters: CharacterId[];
  equippedCharacter: CharacterId;
  unlockedTrails: TrailId[];
  equippedTrail: TrailId;
  highestUnlockedLevel: number;
  levelStars: Record<number, number>;
  dailyStreak: number;
  lastClaimDate: string | null;
  pendingStartShield: boolean;
  soundEnabled: boolean;
  runsPlayed: number;
  // Story adventure progress
  storySeen: boolean;
  childrenRescuedTotal: number;
  rescuedChildIds: string[];
  enemiesDefeatedTotal: number;
  bossesDefeated: BossKind[];
  secretsSolvedTotal: number;
  claimedAchievements: string[];
  // Retention & seasonal service fields
  missionProgress: Record<string, number>;
  claimedMissions: string[];
  missionDate: string | null;
  redeemedCodes: string[];
  alertContact: string | null;
  alertChannel: 'sms' | 'email';
  customMessages: HolidayMessage[];
  // Profile, Social, Referral, Wallet & Admin local data
  profile: PlayerProfile;
  referralCode: string;
  claimedReferralCodes: string[];
  referralHistory: ReferralEntry[];
  friendGiftLogs: FriendGiftLog[];
  inventory: InventoryItem[];
  transactions: WalletTransaction[];
  withdrawalRequests: WithdrawalRequest[];
  sessionHistory: SessionRecord[];
  giftCardStock: Record<string, boolean>;
  adminRevenueUsd: number;
}

export interface RunSummary {
  levelId: number;
  levelName: string;
  isVictory: boolean;
  score: number;
  highScore: number;
  isNewBest: boolean;
  distance: number;
  gifts: number;
  targetGifts: number;
  coins: number;
  gems: number;
  candyCanes: number;
  maxCombo: number;
  heartsRemaining: number;
  stars: number;
  levelBonusCoins: number;
  rewardPointsAwarded: number;
  totalCoinsAwarded: number;
  totalGemsAwarded: number;
  childrenRescued: number;
  childrenTarget: number;
  levelChildrenStatus: { id: string; name: string; emoji: string; rescuedThisRun: boolean; rescuedEver: boolean }[];
  enemiesDefeated: number;
  secretsFound: number;
  bossDefeated: boolean;
  bossName?: string;
}

export interface HudSnapshot {
  phase: GamePhase;
  gameMode: 'story' | 'endless' | 'time_attack' | 'custom';
  levelId: number;
  levelName: string;
  theme: WorldTheme;
  isEndless: boolean;
  score: number;
  highScore: number;
  coins: number;
  gems: number;
  timeRemaining: number;
  gifts: number;
  targetGifts: number;
  distance: number;
  targetDistance: number;
  candyCanes: number;
  combo: number;
  comboTimerRatio: number;
  hearts: number;
  maxHearts: number;
  childrenRescued: number;
  childrenTarget: number;
  levelChildren: { id: string; name: string; emoji: string; rescued: boolean }[];
  lastRescuedName: string | null;
  enemiesDefeated: number;
  checkpointReached: boolean;
  attackCooldownRatio: number; // 0 = ready, 1 = cooling down
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  magnetTime: number;
  shieldActive: boolean;
  boostTime: number;
  damageFlash: number;
  summary: RunSummary | null;
  soundEnabled: boolean;
  isHurtBeat: boolean;
  activePuzzle: PuzzleDef | null;
}
