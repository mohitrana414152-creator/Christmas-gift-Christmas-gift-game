import { useState, useEffect } from 'react';
import {
  Bell,
  Camera,
  Compass,
  Gift,
  HelpCircle,
  Home,
  Music,
  Package,
  Palette,
  Play,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { LEVELS } from '../game/data';
import { getChristmasCountdown } from '../game/rules';
import { AVATAR_FRAMES, PRESET_AVATARS } from '../game/socialData';
import { PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

interface HomeDashboardProps {
  progress: PlayerProgress;
  selectedLevelId: number;
  dailyReady: boolean;
  hubReadyCount: number;
  currentSongTitle: string;
  isMusicPlaying: boolean;
  onSelectLevel: (levelId: number) => void;
  onStartRun: (levelId: number, mode?: 'story' | 'endless' | 'time_attack' | 'custom') => void;
  onOpenWardrobe: () => void;
  onOpenDaily: () => void;
  onOpenHub: () => void;
  onOpenProfile: () => void;
  onOpenSocial: () => void;
  onOpenShop: () => void;
  onOpenStory: () => void;
  onOpenAdmin: () => void;
  onOpenUpiShare: () => void;
  onOpenStudio: () => void;
  onOpenRewardsInventory: () => void;
  onOpenScanner: () => void;
  onOpenCustomLevel: () => void;
  onOpenLuckySpin: () => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
}

export function HomeDashboard({
  progress,
  selectedLevelId,
  dailyReady,
  hubReadyCount,
  currentSongTitle,
  isMusicPlaying,
  onSelectLevel,
  onStartRun,
  onOpenWardrobe,
  onOpenDaily,
  onOpenHub,
  onOpenProfile,
  onOpenSocial,
  onOpenShop,
  onOpenStory,
  onOpenAdmin,
  onOpenUpiShare,
  onOpenStudio,
  onOpenRewardsInventory,
  onOpenScanner,
  onOpenCustomLevel,
  onOpenLuckySpin,
  onToggleMusic,
  onToggleSound,
}: HomeDashboardProps) {
  const [countdown, setCountdown] = useState(() => getChristmasCountdown());
  const [selectedMode, setSelectedMode] = useState<'story' | 'endless' | 'time_attack' | 'custom'>('story');

  const avatar = PRESET_AVATARS.find((a) => a.id === progress.profile.avatarId) ?? PRESET_AVATARS[0];
  const frame = AVATAR_FRAMES.find((f) => f.id === progress.profile.frameId) ?? AVATAR_FRAMES[0];

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getChristmasCountdown()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const playerLevel = progress.playerLevel ?? 1;
  const currentXp = progress.xp ?? 0;
  const nextLevelXp = playerLevel * 300;
  const xpRatio = Math.min(100, Math.round(((currentXp % 300) / 300) * 100));

  const handlePlayClicked = () => {
    if (selectedMode === 'custom') {
      onOpenCustomLevel();
    } else {
      onStartRun(selectedLevelId, selectedMode);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#060e20]/80 via-[#0a1836]/60 to-[#040a18]/90 p-3 sm:p-5 backdrop-blur-xs text-white select-none">
      {/* 1. TOP HEADER (Matching Screenshot 03) */}
      <header className="flex items-center justify-between gap-2 max-w-4xl mx-auto w-full pt-1">
        {/* Left Profile Chip */}
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex items-center gap-2.5 rounded-full bg-[#0d1e3d]/90 border border-amber-400/30 p-1.5 pr-3 shadow-lg hover:border-amber-300 transition-all text-left group"
        >
          <div
            className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-slate-900"
            style={{ boxShadow: `0 0 0 2px ${frame.ringColor}` }}
          >
            {progress.profile.customPhotoDataUrl ? (
              <img src={progress.profile.customPhotoDataUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className={`flex h-full w-full items-center justify-center text-lg bg-gradient-to-br ${avatar.bg}`}>
                {avatar.emoji}
              </span>
            )}
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-black">
              ★
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-black text-amber-200 group-hover:text-amber-100 transition truncate max-w-[100px] sm:max-w-[130px]">
                {progress.profile.nickname || 'Santa Runner'}
              </span>
              <span className="rounded bg-amber-400/20 px-1.5 py-0.2 text-[10px] font-black text-amber-300 border border-amber-400/40">
                Lv.{playerLevel}
              </span>
            </div>
            {/* XP mini bar */}
            <div className="mt-1 h-1.5 w-20 sm:w-28 rounded-full bg-black/50 overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                style={{ width: `${xpRatio}%` }}
              />
            </div>
          </div>
        </button>

        {/* Right Currency & Action Chips */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Gold Coins Chip */}
          <button
            type="button"
            onClick={onOpenShop}
            className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#0d1e3d]/90 border border-amber-400/40 px-2.5 sm:px-3 py-1 shadow-md hover:border-amber-300 transition"
          >
            <CoinIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="font-extrabold text-amber-300 text-xs sm:text-sm tabular-nums">
              {progress.totalCoins.toLocaleString()}
            </span>
            <span className="hidden sm:inline text-amber-400/80 font-black text-xs">+</span>
          </button>

          {/* Diamonds / Gems Chip (Screenshot 03) */}
          <button
            type="button"
            onClick={onOpenShop}
            className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#0d1e3d]/90 border border-cyan-400/40 px-2.5 sm:px-3 py-1 shadow-md hover:border-cyan-300 transition"
          >
            <span className="text-sm sm:text-base">💎</span>
            <span className="font-extrabold text-cyan-300 text-xs sm:text-sm tabular-nums">
              {(progress.gems ?? 35).toLocaleString()}
            </span>
            <span className="hidden sm:inline text-cyan-400/80 font-black text-xs">+</span>
          </button>

          {/* Bell / Holiday Hub */}
          <button
            type="button"
            onClick={onOpenHub}
            className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#0d1e3d]/90 border border-white/20 text-amber-300 hover:border-amber-400 transition"
            aria-label="Holiday Hub"
          >
            <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
            {hubReadyCount > 0 && (
              <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-[#0d1e3d] animate-pulse" />
            )}
          </button>
        </div>
      </header>

      {/* 2. MAIN CENTER CONTENT */}
      <main className="my-auto py-2 sm:py-3 max-w-4xl mx-auto w-full flex flex-col items-center">
        {/* Top Priority: Create & Share Poster with Photo */}
        <button
          type="button"
          data-top-poster-banner="true"
          onClick={onOpenStudio}
          className="w-full mb-3 flex items-center justify-between gap-3 rounded-2xl sm:rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r from-[#7f1d1d]/95 via-[#9f1239]/90 to-[#14532d]/95 px-4 py-3 text-left shadow-xl hover:scale-[1.01] active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-2xl shadow">
              🖼️
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-amber-200 leading-tight">
                Create & Share Poster with Photo
              </div>
              <div className="text-[11px] text-white/90 leading-snug mt-0.5">
                Add photo, AI text, invite, business offer or your own UPI QR & send anywhere!
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-xl bg-amber-300 px-3 py-1.5 text-[11px] font-black text-slate-950 shadow">
            Open →
          </span>
        </button>

        {/* Featured Event Card (Screenshot 03 style) */}
        <div className="w-full relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-amber-400/30 bg-gradient-to-r from-[#1a1444]/90 via-[#0d2a4a]/90 to-[#0e3b2e]/90 p-4 sm:p-5 shadow-2xl mb-3">
          <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/30 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-rose-300 border border-rose-500/40">
                <Sparkles className="h-3 w-3" />
                Special Christmas Event
              </div>
              <h2 className="font-display mt-1 text-xl sm:text-2xl font-black text-white drop-shadow-md">
                Save the Frozen Village
              </h2>
              <p className="mt-0.5 text-xs text-amber-200/90 max-w-md">
                Head stomp ice monsters, bounce on peppermint springs, rescue 18 children and defeat the Ice King!
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenLuckySpin}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-3 py-2 text-xs font-black text-slate-950 shadow-md hover:scale-105 active:scale-95 transition"
              >
                <span>🎡 Lucky Spin</span>
              </button>
              <button
                type="button"
                onClick={onOpenRewardsInventory}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 px-3 py-2 text-xs font-black text-white border border-emerald-400/50 shadow-md hover:scale-105 active:scale-95 transition"
              >
                <span>🎁 Rewards</span>
              </button>
            </div>
          </div>
        </div>

        {/* Game Mode Selector (Screenshot 04) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full mb-3">
          {[
            { id: 'story', label: 'Story Mode', icon: '🏰', desc: '6 Worlds & Bosses' },
            { id: 'time_attack', label: 'Time Attack', icon: '⚡', desc: '90s Gem Rush' },
            { id: 'endless', label: 'Endless Run', icon: '❄️', desc: 'Survival Challenge' },
            { id: 'custom', label: 'Photo Level', icon: '✨', desc: 'Generate with AI' },
          ].map((m) => {
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMode(m.id as any)}
                className={`relative flex flex-col items-center justify-center rounded-xl p-2.5 sm:p-3 border transition-all text-center ${
                  active
                    ? 'border-amber-400 bg-amber-400/20 shadow-[0_0_15px_rgba(251,191,36,0.3)] scale-[1.02]'
                    : 'border-white/10 bg-[#0a1835]/60 hover:border-white/30 hover:bg-[#0a1835]/80'
                }`}
              >
                <span className="text-2xl sm:text-3xl mb-1">{m.icon}</span>
                <span className="text-xs sm:text-sm font-black text-white">{m.label}</span>
                <span className="text-[10px] text-amber-200/70">{m.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Level Quick Chooser Strip for Story Mode */}
        {selectedMode === 'story' && (
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-3.5 flex-wrap">
            {LEVELS.slice(0, 6).map((lvl) => {
              const active = lvl.id === selectedLevelId;
              const unlocked = lvl.id <= progress.highestUnlockedLevel;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-[0_2px_8px_rgba(251,191,36,0.5)] scale-105'
                      : unlocked
                      ? 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                      : 'bg-black/30 text-white/40 border border-white/5'
                  }`}
                >
                  <span>Lv.{lvl.id}</span>
                  <span className="hidden sm:inline max-w-[80px] truncate">{lvl.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* GIANT GOLDEN PLAY NOW BUTTON */}
        <div className="w-full flex justify-center mb-3">
          <button
            type="button"
            data-start="true"
            onClick={handlePlayClicked}
            className="group relative inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-yellow-600 px-8 sm:px-14 py-4 sm:py-5 font-display text-xl sm:text-2xl font-black text-slate-950 shadow-[0_10px_30px_rgba(245,158,11,0.5)] border-4 border-yellow-200 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-slate-950 text-amber-300 shadow-inner group-hover:rotate-12 transition-transform">
              <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-current ml-0.5" />
            </span>
            <span className="tracking-wider uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
              {selectedMode === 'custom' ? 'CUSTOM LEVEL' : 'PLAY NOW'}
            </span>
          </button>
        </div>

        {/* QUICK ACTION GRID (8 Rich Cartoon App Features) */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 w-full">
          <button
            type="button"
            onClick={onOpenLuckySpin}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🎡</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">Lucky Spin</span>
          </button>

          <button
            type="button"
            onClick={onOpenRewardsInventory}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🎁</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">Rewards</span>
          </button>

          <button
            type="button"
            onClick={onOpenScanner}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">📷</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">Scanner</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomLevel}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🖼️</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">AI Level</span>
          </button>

          <button
            type="button"
            onClick={onOpenWardrobe}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🦸</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">Heroes</span>
          </button>

          <button
            type="button"
            data-open-greetings="true"
            onClick={onOpenStudio}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">💌</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">Cards</span>
          </button>

          <button
            type="button"
            data-open-upi-share="true"
            onClick={onOpenUpiShare}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">💳</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">UPI Share</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="flex flex-col items-center justify-center rounded-xl bg-[#0c1c3d]/80 border border-amber-400/25 p-2 hover:border-amber-400 hover:bg-[#0c1c3d] transition group text-center"
          >
            <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🛒</span>
            <span className="mt-1 text-[11px] font-bold text-amber-200">Shop</span>
          </button>
        </div>
      </main>

      {/* 3. BOTTOM NAVIGATION BAR (Matching Screenshot 03 / 5 tabs) */}
      <footer className="max-w-4xl mx-auto w-full pt-2">
        <div className="flex items-center justify-around rounded-2xl bg-[#08142c]/95 border border-white/15 p-1.5 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => {}}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-amber-400"
          >
            <Home className="h-5 w-5" />
            <span className="text-[10px] font-black">Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenRewardsInventory}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-frost/70 hover:text-white transition"
          >
            <Package className="h-5 w-5" />
            <span className="text-[10px] font-black">Inventory</span>
          </button>

          <button
            type="button"
            onClick={onOpenScanner}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-frost/70 hover:text-white transition"
          >
            <Camera className="h-5 w-5" />
            <span className="text-[10px] font-black">Scanner</span>
          </button>

          <button
            type="button"
            onClick={onOpenStory}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-frost/70 hover:text-white transition"
          >
            <Trophy className="h-5 w-5" />
            <span className="text-[10px] font-black">Worlds</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-frost/70 hover:text-white transition"
          >
            <Palette className="h-5 w-5" />
            <span className="text-[10px] font-black">Cards</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
