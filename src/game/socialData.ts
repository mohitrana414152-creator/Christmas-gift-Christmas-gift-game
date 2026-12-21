import {
  AchievementDef,
  AvatarFrameDef,
  GiftCardDef,
  PresetAvatarDef,
  PuzzleDef,
  ShopItemDef,
  StickerDef,
  WorldChildDef,
} from './types';

export const WORLD_CHILDREN: WorldChildDef[] = [
  // World 1: Snowy Christmas Village (2 kids)
  { id: 'w1_aarav', levelId: 1, name: 'Aarav', keepsake: 'Toy Train', emoji: '👦', coatColor: '#ef4444', scarfColor: '#fde047', hatColor: '#b91c1c', hairColor: '#292524', skinTone: '#f1c7a5', spawnRatio: 0.22 },
  { id: 'w1_riya', levelId: 1, name: 'Riya', keepsake: 'Star Lantern', emoji: '👧', coatColor: '#ec4899', scarfColor: '#fff1f2', hatColor: '#be185d', hairColor: '#1f172a', skinTone: '#f5cfa8', spawnRatio: 0.72 },
  // World 2: Magical Christmas Forest (2 kids)
  { id: 'w2_kabir', levelId: 2, name: 'Kabir', keepsake: 'Pine Horn', emoji: '🧒', coatColor: '#16a34a', scarfColor: '#fde047', hatColor: '#166534', hairColor: '#3b2416', skinTone: '#e8b992', spawnRatio: 0.22 },
  { id: 'w2_ananya', levelId: 2, name: 'Ananya', keepsake: 'Fairy Jar', emoji: '👧', coatColor: '#0d9488', scarfColor: '#fef08a', hatColor: '#115e59', hairColor: '#1e1b4b', skinTone: '#f3caa6', spawnRatio: 0.72 },
  // World 3: Frozen Ice Caves (2 kids)
  { id: 'w3_vivaan', levelId: 3, name: 'Vivaan', keepsake: 'Crystal Bell', emoji: '👦', coatColor: '#0ea5e9', scarfColor: '#e0f2fe', hatColor: '#0369a1', hairColor: '#1e293b', skinTone: '#f0c4a0', spawnRatio: 0.22 },
  { id: 'w3_meera', levelId: 3, name: 'Meera', keepsake: 'Ice Compass', emoji: '👧', coatColor: '#2563eb', scarfColor: '#67e8f9', hatColor: '#1e40af', hairColor: '#27272a', skinTone: '#e6b892', spawnRatio: 0.72 },
  // World 4: Candy Land (2 kids)
  { id: 'w4_reyansh', levelId: 4, name: 'Reyansh', keepsake: 'Candy Wand', emoji: '🧒', coatColor: '#10b981', scarfColor: '#fb7185', hatColor: '#047857', hairColor: '#451a03', skinTone: '#f4caa4', spawnRatio: 0.22 },
  { id: 'w4_diya', levelId: 4, name: 'Diya', keepsake: 'Sugar Star', emoji: '👧', coatColor: '#f43f5e', scarfColor: '#fef3c7', hatColor: '#9f1239', hairColor: '#1c1917', skinTone: '#f6d2b4', spawnRatio: 0.72 },
  // World 5: Christmas Mountain (3 kids)
  { id: 'w5_arjun', levelId: 5, name: 'Arjun', keepsake: 'Alpine Scarf', emoji: '👦', coatColor: '#f59e0b', scarfColor: '#fef9c3', hatColor: '#b45309', hairColor: '#1f2937', skinTone: '#e9bc96', spawnRatio: 0.18 },
  { id: 'w5_tara', levelId: 5, name: 'Tara', keepsake: 'Snow Goggles', emoji: '👧', coatColor: '#8b5cf6', scarfColor: '#e0e7ff', hatColor: '#5b21b6', hairColor: '#292524', skinTone: '#f5cfa8', spawnRatio: 0.50 },
  { id: 'w5_dev', levelId: 5, name: 'Dev', keepsake: 'Summit Map', emoji: '🧒', coatColor: '#1d4ed8', scarfColor: '#fde047', hatColor: '#1e3a8a', hairColor: '#111827', skinTone: '#dfb08a', spawnRatio: 0.79 },
  // World 6: Ice King's Castle (3 kids)
  { id: 'w6_saanvi', levelId: 6, name: 'Saanvi', keepsake: 'Magic Key', emoji: '👧', coatColor: '#eab308', scarfColor: '#fef08a', hatColor: '#854d0e', hairColor: '#1e1b4b', skinTone: '#f2c8a2', spawnRatio: 0.18 },
  { id: 'w6_ishaan', levelId: 6, name: 'Ishaan', keepsake: 'Sleigh Bell', emoji: '👦', coatColor: '#dc2626', scarfColor: '#ffffff', hatColor: '#7f1d1d', hairColor: '#1c1917', skinTone: '#e6b690', spawnRatio: 0.50 },
  { id: 'w6_zoya', levelId: 6, name: 'Zoya', keepsake: 'North Star', emoji: '👧', coatColor: '#6366f1', scarfColor: '#a5f3fc', hatColor: '#3730a3', hairColor: '#0f172a', skinTone: '#f6d4b8', spawnRatio: 0.79 },
];

export const PRESET_AVATARS: PresetAvatarDef[] = [
  { id: 'av_santa', name: 'Santa', emoji: '🎅', bg: 'from-[#c82333] to-[#7c121c]' },
  { id: 'av_mrs', name: 'Mrs. Claus', emoji: '🤶', bg: 'from-[#b91c1c] to-[#6b21a8]' },
  { id: 'av_elf', name: 'Elf Hero', emoji: '🧝', bg: 'from-[#1f7a4c] to-[#0f4228]' },
  { id: 'av_reindeer', name: 'Rudolph', emoji: '🦌', bg: 'from-[#9c5a31] to-[#593017]' },
  { id: 'av_snowman', name: 'Frosty', emoji: '⛄', bg: 'from-[#3b82f6] to-[#1e3a8a]' },
  { id: 'av_penguin', name: 'Pip', emoji: '🐧', bg: 'from-[#0ea5e9] to-[#1d4ed8]' },
  { id: 'av_ginger', name: 'Ginger', emoji: '🍪', bg: 'from-[#b45309] to-[#78350f]' },
  { id: 'av_star', name: 'Star', emoji: '🌟', bg: 'from-[#d97706] to-[#713f12]' },
];

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  { id: 'none', name: 'Classic', ringColor: '#e5a93c', accentColor: '#f8fafc', cost: 0 },
  { id: 'holly', name: 'Holly Wreath', ringColor: '#1f8a52', accentColor: '#e63946', cost: 0 },
  { id: 'frost', name: 'Crystal Frost', ringColor: '#7dd3fc', accentColor: '#e0f2fe', cost: 80 },
  { id: 'candy', name: 'Candy Swirl', ringColor: '#fb7185', accentColor: '#fff1f2', cost: 120 },
  { id: 'gold_star', name: 'Starlight Gold', ringColor: '#fde047', accentColor: '#f59e0b', cost: 180 },
  { id: 'royal_crown', name: 'Ice King Slayer', ringColor: '#a78bfa', accentColor: '#fde047', cost: 300 },
];

export const STICKERS: StickerDef[] = [
  // Santa
  { id: 'stk_santa_wave', name: 'Ho Ho Ho!', category: 'santa', emoji: '🎅', anim: 'bounce', bg: '#7f1d1d', border: '#f59e0b', unlockCost: 0, tagline: 'Cheerful Santa wave' },
  { id: 'stk_santa_sleigh', name: 'Sleigh Dash', category: 'santa', emoji: '🛷', anim: 'float', bg: '#1e3a5f', border: '#7dd3fc', unlockCost: 0, tagline: 'Ready for takeoff!' },
  { id: 'stk_santa_bell', name: 'Golden Bell', category: 'santa', emoji: '🔔', anim: 'wiggle', bg: '#78350f', border: '#fde047', unlockCost: 0, tagline: 'Ring the magic bell' },
  { id: 'stk_santa_letter', name: 'Wish List', category: 'santa', emoji: '📜', anim: 'pulse', bg: '#451a03', border: '#fbbf24', unlockCost: 30, tagline: 'Nice list approved!' },
  // Reindeer
  { id: 'stk_rudolph', name: 'Bright Nose', category: 'reindeer', emoji: '🦌', anim: 'bounce', bg: '#5c3118', border: '#ef4444', unlockCost: 0, tagline: 'Rudolph leads the way' },
  { id: 'stk_sparkle', name: 'Aurora Flight', category: 'reindeer', emoji: '✨', anim: 'pulse', bg: '#064e3b', border: '#34d399', unlockCost: 40, tagline: 'Sky magic!' },
  { id: 'stk_comet', name: 'Dasher Zoom', category: 'reindeer', emoji: '🌠', anim: 'float', bg: '#172554', border: '#93c5fd', unlockCost: 50, tagline: 'Zooming past clouds' },
  { id: 'stk_carrot', name: 'Reindeer Snack', category: 'reindeer', emoji: '🥕', anim: 'wiggle', bg: '#7c2d12', border: '#fdba74', unlockCost: 35, tagline: 'Crunchy treat!' },
  // Snowman
  { id: 'stk_frosty', name: 'Happy Snowman', category: 'snowman', emoji: '⛄', anim: 'wiggle', bg: '#1e3a8a', border: '#bae6fd', unlockCost: 0, tagline: 'Chill vibes only' },
  { id: 'stk_snowflake', name: 'Magic Flake', category: 'snowman', emoji: '❄️', anim: 'float', bg: '#0c4a6e', border: '#7dd3fc', unlockCost: 0, tagline: 'Pure winter magic' },
  { id: 'stk_mitten', name: 'Cozy Mittens', category: 'snowman', emoji: '🧤', anim: 'bounce', bg: '#134e4a', border: '#5eead4', unlockCost: 40, tagline: 'Stay warm!' },
  { id: 'stk_scarf', name: 'Snow Scarf', category: 'snowman', emoji: '🧣', anim: 'wiggle', bg: '#881337', border: '#fda4af', unlockCost: 45, tagline: 'Wrapped in style' },
  // Funny
  { id: 'stk_bonk', name: 'Snowball Bonk!', category: 'funny', emoji: '🤣', anim: 'bounce', bg: '#4c1d95', border: '#c4b5fd', unlockCost: 0, tagline: 'Oops! Got hit!' },
  { id: 'stk_cookies', name: 'Cookie Thief', category: 'funny', emoji: '🍪', anim: 'wiggle', bg: '#713f12', border: '#fcd34d', unlockCost: 0, tagline: 'Santa ate them all' },
  { id: 'stk_party', name: 'Xmas Party', category: 'funny', emoji: '🥳', anim: 'bounce', bg: '#831843', border: '#f9a8d4', unlockCost: 50, tagline: 'Victory dance!' },
  { id: 'stk_ice_king', name: 'Ice King Grump', category: 'funny', emoji: '🥶', anim: 'wiggle', bg: '#083344', border: '#67e8f9', unlockCost: 60, tagline: 'Too cold for me!' },
  // Festive
  { id: 'stk_tree', name: 'Magic Tree', category: 'festive', emoji: '🎄', anim: 'pulse', bg: '#14532d', border: '#fde047', unlockCost: 0, tagline: 'Glowing bright!' },
  { id: 'stk_gift', name: 'Big Surprise', category: 'festive', emoji: '🎁', anim: 'bounce', bg: '#991b1b', border: '#fef08a', unlockCost: 0, tagline: 'Open me now!' },
  { id: 'stk_candy', name: 'Sweet Cane', category: 'festive', emoji: '🍬', anim: 'wiggle', bg: '#9d174d', border: '#fecdd3', unlockCost: 35, tagline: 'Minty boost!' },
  { id: 'stk_cocoa', name: 'Hot Cocoa', category: 'festive', emoji: '☕', anim: 'float', bg: '#431407', border: '#fdba74', unlockCost: 45, tagline: 'Warm village mug' },
  { id: 'stk_crown', name: 'Hero Crown', category: 'festive', emoji: '👑', anim: 'pulse', bg: '#713f12', border: '#fde047', unlockCost: 90, tagline: 'Beat the Ice King!' },
  { id: 'stk_firework', name: 'Victory Spark', category: 'festive', emoji: '🎆', anim: 'pulse', bg: '#312e81', border: '#a5b4fc', unlockCost: 55, tagline: 'Celebrate Christmas!' },
  { id: 'stk_star', name: 'North Star', category: 'festive', emoji: '🌟', anim: 'float', bg: '#422006', border: '#fef08a', unlockCost: 65, tagline: 'Guiding light!' },
  { id: 'stk_sock', name: 'Stuffed Stocking', category: 'festive', emoji: '🧦', anim: 'wiggle', bg: '#7f1d1d', border: '#86efac', unlockCost: 40, tagline: 'Full of surprises' },
];

export const PRESET_REACTIONS: string[] = [
  'Merry Christmas! 🎄',
  'Awesome score! ⭐',
  'You saved the kids! 🎁',
  'Happy Holidays! ❄️',
  'Good luck vs Ice King! 👑',
  'Thank you for the gift! 💛',
];

export const DEMO_FRIENDS: { id: string; name: string; emoji: string; highScore: number; childrenSaved: number; tag: string }[] = [
  { id: 'fr_aarav', name: 'Aarav', emoji: '🧝', highScore: 6840, childrenSaved: 11, tag: 'Sample Friend' },
  { id: 'fr_ananya', name: 'Ananya', emoji: '🦌', highScore: 5420, childrenSaved: 9, tag: 'Sample Friend' },
  { id: 'fr_rohan', name: 'Rohan', emoji: '⛄', highScore: 4180, childrenSaved: 7, tag: 'Sample Friend' },
  { id: 'fr_meera', name: 'Meera', emoji: '🤶', highScore: 3250, childrenSaved: 6, tag: 'Sample Friend' },
  { id: 'fr_kabir', name: 'Kabir', emoji: '🐧', highScore: 2150, childrenSaved: 4, tag: 'Sample Friend' },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'ach_first_run', title: 'First Sleigh Ride', desc: 'Complete your first adventure run', icon: '🛷', metric: 'runs', target: 1, rewardCoins: 50, rewardPoints: 10 },
  { id: 'ach_rescuer', title: 'Village Rescuer', desc: 'Rescue 3 kidnapped children from cages', icon: '🧸', metric: 'children', target: 3, rewardCoins: 100, rewardPoints: 25 },
  { id: 'ach_champion', title: 'Hero of Christmas', desc: 'Rescue 12 children across the worlds', icon: '🏅', metric: 'children', target: 12, rewardCoins: 250, rewardPoints: 60 },
  { id: 'ach_brawler', title: 'Frost Defender', desc: 'Defeat 10 monsters with Candy-Star Blasts', icon: '⭐', metric: 'enemies', target: 10, rewardCoins: 120, rewardPoints: 30 },
  { id: 'ach_puzzle', title: 'Secret Finder', desc: 'Solve 2 hidden room puzzles', icon: '🗝️', metric: 'secrets', target: 2, rewardCoins: 110, rewardPoints: 25 },
  { id: 'ach_boss', title: 'Boss Conqueror', desc: 'Defeat 3 world bosses', icon: '⚔️', metric: 'bosses', target: 3, rewardCoins: 220, rewardPoints: 50 },
  { id: 'ach_king', title: 'Ice King Slayer', desc: 'Defeat all 6 bosses including the Ice King', icon: '👑', metric: 'bosses', target: 6, rewardCoins: 500, rewardPoints: 120 },
  { id: 'ach_rich', title: 'Golden Sleigh', desc: 'Earn 1,000 total coins in adventures', icon: '🪙', metric: 'coinsEarned', target: 1000, rewardCoins: 150, rewardPoints: 35 },
];

export const SHOP_ITEMS: ShopItemDef[] = [
  {
    id: 'shop_surprise_box',
    name: 'Silver Surprise Box',
    desc: 'Open for 60–140 Coins + a chance for a Shield!',
    category: 'box',
    emoji: '🎁',
    costCoins: 70,
    minCoinsOut: 60,
    maxCoinsOut: 140,
    grantsShield: true,
  },
  {
    id: 'shop_royal_chest',
    name: 'Royal Christmas Chest',
    desc: 'Open for 150–320 Coins + Bonus Sticker unlock!',
    category: 'box',
    emoji: '🧰',
    costCoins: 180,
    minCoinsOut: 150,
    maxCoinsOut: 320,
    grantsSticker: true,
  },
  {
    id: 'shop_shield_charm',
    name: 'Guardian Frost Shield',
    desc: 'Start your next adventure run with a sparkling shield.',
    category: 'booster',
    emoji: '🛡️',
    costCoins: 55,
    grantsShield: true,
  },
  {
    id: 'shop_friend_teddy',
    name: 'Plush Reindeer Gift',
    desc: 'Virtual gift you can keep or send to a friend!',
    category: 'gift',
    emoji: '🧸',
    costCoins: 60,
  },
  {
    id: 'shop_friend_cocoa',
    name: 'Deluxe Cocoa Basket',
    desc: 'Warm festive virtual hamper for your inventory.',
    category: 'gift',
    emoji: '🧺',
    costCoins: 85,
  },
  {
    id: 'shop_friend_snowglobe',
    name: 'Magic Snow Globe',
    desc: 'Collectible glowing village snow globe.',
    category: 'gift',
    emoji: '🔮',
    costCoins: 140,
  },
];

export const GIFT_CARDS: GiftCardDef[] = [
  {
    id: 'gc_in_game_vip',
    brand: 'Santa VIP Star Pack',
    valueLabel: '500 In-Game Coins + Shield',
    costPoints: 100,
    inStock: true,
    requiresVerification: false,
    badgeColor: '#e5a93c',
  },
  {
    id: 'gc_store_50',
    brand: 'Festive Shopping Voucher',
    valueLabel: '₹50 Voucher (Partner Setup Needed)',
    costPoints: 500,
    inStock: true,
    requiresVerification: true,
    badgeColor: '#1f8a52',
  },
  {
    id: 'gc_store_100',
    brand: 'Holiday Gift Card',
    valueLabel: '₹100 Card (Partner Setup Needed)',
    costPoints: 1000,
    inStock: true,
    requiresVerification: true,
    badgeColor: '#c82333',
  },
  {
    id: 'gc_play_150',
    brand: 'Digital Store Credit',
    valueLabel: '₹150 Code (Partner Setup Needed)',
    costPoints: 1500,
    inStock: false,
    requiresVerification: true,
    badgeColor: '#3b82f6',
  },
];

export const SECRET_PUZZLES: PuzzleDef[] = [
  {
    id: 'pz_bells',
    title: 'Secret Workshop Door',
    prompt: 'Which festive item guides Rudolph through the thickest snowstorm?',
    hint: 'It glows bright crimson in the night sky!',
    options: [
      { id: 'nose', label: 'Glowing Red Nose', emoji: '🔴' },
      { id: 'cane', label: 'Mint Candy Cane', emoji: '🍬' },
      { id: 'sock', label: 'Woolen Stocking', emoji: '🧦' },
    ],
    correctId: 'nose',
    rewardCoins: 75,
    rewardPoints: 15,
  },
  {
    id: 'pz_tree',
    title: 'Hidden Pine Chamber',
    prompt: 'How many reindeer pull Santa\'s sleigh when Rudolph leads?',
    hint: 'Eight classics plus our bright-nosed hero!',
    options: [
      { id: 'six', label: '6 Reindeer', emoji: '6️⃣' },
      { id: 'nine', label: '9 Reindeer', emoji: '9️⃣' },
      { id: 'twelve', label: '12 Reindeer', emoji: '🔢' },
    ],
    correctId: 'nine',
    rewardCoins: 85,
    rewardPoints: 20,
  },
  {
    id: 'pz_ice',
    title: 'Frozen Rune Vault',
    prompt: 'Pick the warmest holiday treat to melt the Ice King\'s lock!',
    hint: 'Served hot with fluffy marshmallows!',
    options: [
      { id: 'icicle', label: 'Sharp Icicle', emoji: '🧊' },
      { id: 'cocoa', label: 'Hot Cocoa Mug', emoji: '☕' },
      { id: 'snow', label: 'Cold Snowball', emoji: '⚪' },
    ],
    correctId: 'cocoa',
    rewardCoins: 90,
    rewardPoints: 20,
  },
  {
    id: 'pz_star',
    title: 'Starlight Treasure Room',
    prompt: 'What sits right at the very top of a classic Christmas tree?',
    hint: 'It shines over the whole snowy village!',
    options: [
      { id: 'boot', label: 'Winter Boot', emoji: '🥾' },
      { id: 'star', label: 'Shining Star', emoji: '🌟' },
      { id: 'carrot', label: 'Snowman Carrot', emoji: '🥕' },
    ],
    correctId: 'star',
    rewardCoins: 100,
    rewardPoints: 25,
  },
];

export const CREATOR_DEMO_PIN = '2026';

export const OWNER_UPI_ID = '7018288434@fam';
export const OWNER_UPI_NAME = "Santa's Christmas Adventure";
export const OWNER_UPI_QR_URL =
  '/assets/aistudio/Screenshot_2026-12-21-18-31-43-641_com.fampay.in_2130870a.jpg';

