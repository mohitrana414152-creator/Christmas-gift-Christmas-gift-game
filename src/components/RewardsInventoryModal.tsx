import { useState } from 'react';
import { X, Gift, Sparkles, Clock, Check, ChevronRight, Package, Shield, Star } from 'lucide-react';
import { openChest } from '../game/rules';
import { ChestTier, PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

interface RewardsInventoryModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onUpdateProgress: (next: PlayerProgress) => void;
  onShowToast: (msg: string) => void;
}

export function RewardsInventoryModal({
  progress,
  onClose,
  onUpdateProgress,
  onShowToast,
}: RewardsInventoryModalProps) {
  const [activeTab, setActiveTab] = useState<'rewards' | 'inventory'>('rewards');
  const [openingTier, setOpeningTier] = useState<ChestTier | null>(null);
  const [chestReward, setChestReward] = useState<{
    coins: number;
    gems: number;
    equipment?: string;
  } | null>(null);

  const streakDays = [
    { day: 1, label: 'Day 1', reward: '100 Coins', icon: '🪙', color: 'from-amber-500 to-yellow-400' },
    { day: 2, label: 'Day 2', reward: '150 Gems', icon: '💎', color: 'from-emerald-500 to-green-400' },
    { day: 3, label: 'Day 3', reward: '200 Star XP', icon: '⭐', color: 'from-purple-500 to-indigo-400' },
    { day: 4, label: 'Day 4', reward: 'Epic Pack', icon: '📦', color: 'from-orange-500 to-red-400' },
    { day: 5, label: 'Day 5', reward: 'Boss Chest', icon: '🎁', color: 'from-rose-500 to-pink-500' },
  ];

  const chestCounts = progress.chests ?? { common: 2, rare: 1, epic: 0, legendary: 0 };
  const equipment = progress.equipment ?? {
    hat: 'Santa Hat',
    pet: 'Reindeer',
    vehicle: 'Snowboard',
    weapon: 'Candy Cane',
  };

  const handleOpenChest = (tier: ChestTier) => {
    if ((chestCounts[tier] ?? 0) <= 0) {
      onShowToast(`No ${tier} chests available! Complete levels to earn more.`);
      return;
    }
    setOpeningTier(tier);
    setChestReward(null);
    setTimeout(() => {
      const result = openChest(progress, tier);
      if (result.ok) {
        onUpdateProgress(result.progress);
        setChestReward({
          coins: result.prize.coins,
          gems: result.prize.gems,
          equipment: result.prize.item,
        });
      }
      setOpeningTier(null);
      onShowToast(result.message);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050c1e]/80 p-3 sm:p-5 backdrop-blur-sm select-none">
      <div
        className="game-panel relative flex flex-col w-full max-w-lg max-h-[90vh] rounded-3xl border-2 border-amber-400/40 bg-[#0c1833] shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header with Coins & Gems */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-[#081226]">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎁</span>
            <h2 className="font-display text-lg font-black text-white">Rewards & Inventory</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-black text-amber-300 border border-amber-400/30">
              <CoinIcon className="h-4 w-4" />
              <span>{progress.totalCoins.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-black text-cyan-300 border border-cyan-400/30">
              <span>💎</span>
              <span>{(progress.gems ?? 0).toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-snow transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher (Matching Screenshot 10) */}
        <div className="flex border-b border-white/10 bg-[#0a152b] px-5 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('rewards')}
            className={`pb-2.5 px-4 text-xs font-black transition relative ${
              activeTab === 'rewards'
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-frost/60 hover:text-white'
            }`}
          >
            Daily Rewards
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`pb-2.5 px-4 text-xs font-black transition relative ${
              activeTab === 'inventory'
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-frost/60 hover:text-white'
            }`}
          >
            Chests & Inventory
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === 'rewards' ? (
            <>
              {/* Daily Reward Streak (Screenshot 10) */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Daily Login Reward
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-cyan-300">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Next: 23:59:59</span>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {streakDays.map((s, idx) => {
                    const claimed = idx === 0;
                    const ready = idx === 1;
                    return (
                      <div
                        key={s.day}
                        className={`flex flex-col items-center justify-between rounded-2xl p-2 text-center border transition-all ${
                          ready
                            ? 'border-amber-400 bg-amber-400/20 shadow-[0_0_12px_rgba(251,191,36,0.3)] scale-105'
                            : claimed
                            ? 'border-emerald-500/40 bg-emerald-950/40 opacity-80'
                            : 'border-white/10 bg-black/30'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-frost/80">{s.label}</span>
                        <span className="text-2xl my-1">{s.icon}</span>
                        <span className="text-[10px] font-black text-amber-200 leading-tight">
                          {s.reward}
                        </span>
                        {claimed ? (
                          <span className="mt-1 flex items-center gap-0.5 text-[9px] font-black text-emerald-400">
                            <Check className="h-3 w-3" /> Done
                          </span>
                        ) : ready ? (
                          <button
                            type="button"
                            onClick={() => onShowToast('Claimed Day 2: +150 Gems 💎!')}
                            className="mt-1 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black text-black shadow"
                          >
                            Claim
                          </button>
                        ) : (
                          <span className="mt-1 text-[9px] font-bold text-frost/40">Lock</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Equipment Mini Strip (Screenshot 10) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Equipped Gear
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inventory')}
                    className="text-[11px] font-bold text-frost/70 hover:text-white"
                  >
                    See All
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Santa Hat', icon: '🎅', count: 1 },
                    { label: 'Reindeer', icon: '🦌', count: 1 },
                    { label: 'Snowboard', icon: '🏂', count: 1 },
                    { label: 'Candy Stick', icon: '🍭', count: 1 },
                  ].map((eq) => (
                    <div
                      key={eq.label}
                      className="flex flex-col items-center rounded-2xl border border-white/10 bg-black/30 p-2.5 text-center"
                    >
                      <span className="text-3xl my-1">{eq.icon}</span>
                      <span className="text-xs font-black text-white truncate w-full">{eq.label}</span>
                      <span className="text-[10px] font-bold text-amber-300">x{eq.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chests Strip (Screenshot 10) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Mystery Chests
                  </span>
                  <span className="text-[11px] font-bold text-frost/70">Tap to unlock</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { tier: 'common' as ChestTier, label: 'Common', icon: '📦', color: 'border-slate-400 bg-slate-900/50' },
                    { tier: 'rare' as ChestTier, label: 'Rare', icon: '🔷', color: 'border-cyan-400 bg-cyan-950/50' },
                    { tier: 'epic' as ChestTier, label: 'Epic', icon: '🔮', color: 'border-purple-400 bg-purple-950/50' },
                    { tier: 'legendary' as ChestTier, label: 'Legendary', icon: '👑', color: 'border-amber-400 bg-amber-950/50' },
                  ].map((c) => {
                    const count = chestCounts[c.tier] ?? 0;
                    return (
                      <button
                        key={c.tier}
                        type="button"
                        onClick={() => handleOpenChest(c.tier)}
                        className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition hover:scale-105 active:scale-95 ${c.color}`}
                      >
                        <span className="text-3xl my-1">{c.icon}</span>
                        <span className="text-xs font-black text-white">{c.label}</span>
                        <span className="text-[10px] font-bold text-amber-300">x{count}</span>
                        <span className="mt-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black text-snow">
                          {count > 0 ? 'Open' : 'Get'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {openingTier && (
                  <div className="mt-3 rounded-2xl border border-amber-400/50 bg-amber-500/15 p-3 text-center text-xs font-black text-amber-200 animate-pulse">
                    Opening {openingTier.toUpperCase()} Chest...
                  </div>
                )}
                {chestReward && !openingTier && (
                  <div className="mt-3 rounded-2xl border-2 border-emerald-400/60 bg-emerald-950/60 p-3 text-center">
                    <div className="text-xs font-black text-emerald-300">Treasure Unlocked!</div>
                    <div className="mt-1 flex items-center justify-center gap-3 text-xs font-extrabold">
                      <span className="text-amber-300">+{chestReward.coins} Coins</span>
                      <span className="text-cyan-300">+{chestReward.gems} Gems</span>
                      {chestReward.equipment && (
                        <span className="text-purple-200">+{chestReward.equipment}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Inventory Tab */
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 mb-2">
                  Your Christmas Wardrobe & Pets
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-white/5 p-3 flex items-center gap-2">
                    <span className="text-2xl">🎅</span>
                    <div>
                      <div className="font-bold text-white">{equipment.hat}</div>
                      <div className="text-[10px] text-amber-300">+10% Jump Height</div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3 flex items-center gap-2">
                    <span className="text-2xl">🦌</span>
                    <div>
                      <div className="font-bold text-white">{equipment.pet}</div>
                      <div className="text-[10px] text-amber-300">Auto Magnet Ring</div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3 flex items-center gap-2">
                    <span className="text-2xl">🏂</span>
                    <div>
                      <div className="font-bold text-white">{equipment.vehicle}</div>
                      <div className="text-[10px] text-amber-300">+15% Speed Rush</div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3 flex items-center gap-2">
                    <span className="text-2xl">🍭</span>
                    <div>
                      <div className="font-bold text-white">{equipment.weapon}</div>
                      <div className="text-[10px] text-amber-300">Smash Wood & Ice</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chests opening showcase */}
              <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/10 to-emerald-500/10 p-4 text-center">
                <span className="text-3xl">✨</span>
                <h4 className="font-display font-black text-white text-sm mt-1">Unlock More Treasures</h4>
                <p className="text-[11px] text-frost/80 mt-0.5">
                  Play Incredible Jack levels, stomp snowmen, or scan gifts to earn Legendary Chests!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
