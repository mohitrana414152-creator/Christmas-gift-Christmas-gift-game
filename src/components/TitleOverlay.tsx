import { useEffect, useState } from 'react';
import { Bell, BookOpen, Gift, Lock, Music, Pause, Play, QrCode, ShieldCheck, Shirt, ShoppingBag, SkipForward, Smile, Sparkles } from 'lucide-react';
import { LEVELS } from '../game/data';
import { getChildrenForLevel, getChristmasCountdown, getRescuedCountForLevel } from '../game/rules';
import { AVATAR_FRAMES, PRESET_AVATARS } from '../game/socialData';
import { PlayerProgress } from '../game/types';
import { CoinIcon, GiftIcon, StarIcon } from './GameIcons';

interface TitleOverlayProps {
  progress: PlayerProgress;
  selectedLevelId: number;
  dailyReady: boolean;
  bonusReady: boolean;
  hubReadyCount: number;
  currentSongTitle: string;
  isMusicPlaying: boolean;
  onSelectLevel: (levelId: number) => void;
  onStart: () => void;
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
  onToggleMusic: () => void;
  onNextSong: () => void;
}

export function TitleOverlay({
  progress,
  selectedLevelId,
  dailyReady,
  bonusReady,
  hubReadyCount,
  currentSongTitle,
  isMusicPlaying,
  onSelectLevel,
  onStart,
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
  onToggleMusic,
  onNextSong,
}: TitleOverlayProps) {
  const [countdown, setCountdown] = useState(() => getChristmasCountdown());
  const avatar = PRESET_AVATARS.find((a) => a.id === progress.profile.avatarId) ?? PRESET_AVATARS[0];
  const frame = AVATAR_FRAMES.find((f) => f.id === progress.profile.frameId) ?? AVATAR_FRAMES[0];

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getChristmasCountdown()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-7">
      {/* Top quiet unboxed stats row */}
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 text-sm font-semibold text-snow/95 hud-text-shadow">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open player profile"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0c1830]/80 pr-2.5 pl-0.5 py-0.5 border border-white/15 hover:border-amber-300/70 transition"
          >
            <span
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full overflow-hidden text-sm shrink-0"
              style={{ boxShadow: `0 0 0 2px ${frame.ringColor}` }}
            >
              {progress.profile.customPhotoDataUrl ? (
                <img src={progress.profile.customPhotoDataUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${avatar.bg}`}>
                  {avatar.emoji}
                </span>
              )}
            </span>
            <span className="hidden sm:inline max-w-[96px] truncate text-xs font-bold text-white">
              {progress.profile.nickname}
            </span>
          </button>

          <span className="inline-flex items-center gap-1 tabular-nums text-xs sm:text-sm">
            <CoinIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            {progress.totalCoins}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-frost/60">·</span>
          <span className="hidden sm:inline-flex items-center gap-1 tabular-nums text-xs sm:text-sm">
            <GiftIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            {progress.totalGifts}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          {/* Compact Christmas Song Jukebox chip */}
          <div
            data-music-control="true"
            className="inline-flex items-center gap-1 rounded-lg bg-[#0c1830]/82 border border-[#e5a93c]/45 px-1.5 py-1 text-xs font-bold text-snow shadow-[0_3px_10px_rgba(4,10,24,0.4)]"
            role="group"
            aria-label="Christmas song player"
          >
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicPlaying ? `Pause ${currentSongTitle}` : `Play ${currentSongTitle}`}
              title={isMusicPlaying ? 'Pause Christmas song' : 'Play Christmas song'}
              className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:bg-white/10 transition whitespace-nowrap"
            >
              {isMusicPlaying ? (
                <Pause className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              ) : (
                <Music className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              )}
              <span className="hidden md:inline max-w-[132px] truncate">{currentSongTitle}</span>
            </button>
            <button
              type="button"
              onClick={onNextSong}
              aria-label="Next Christmas song"
              title="Next Christmas song (N)"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/10 text-amber-200 transition"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="hidden sm:block text-sm font-semibold text-snow/95 hud-text-shadow tabular-nums">
            Best {progress.highScore.toLocaleString()}
          </div>
          <button
            type="button"
            onClick={onOpenHub}
            aria-label="Open Holiday Hub"
            className="festive-btn-secondary relative inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-bold text-snow whitespace-nowrap"
          >
            <Bell className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span className="hidden sm:inline">Holiday Hub</span>
            <span className="sm:hidden">Hub</span>
            {hubReadyCount > 0 && (
              <span className="ml-0.5 inline-flex h-2 w-2 rounded-full bg-amber-300 ring-2 ring-[#101f3a]" aria-label="Offers available" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Creator Dashboard"
            title="Creator Dashboard"
            className="festive-btn-secondary flex h-8 w-8 items-center justify-center rounded-lg text-frost/85 hover:text-amber-200"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Center-upper negative-space title lockup + primary CTA */}
      <div className="pointer-events-none flex flex-col items-center text-center -mt-20 sm:-mt-32">
        {/* Custom inline SVG festive crest title lockup */}
        <svg
          viewBox="0 0 640 164"
          className="w-full max-w-[540px] sm:max-w-[600px] drop-shadow-[0_10px_28px_rgba(5,12,28,0.72)] select-none"
          role="img"
          aria-label="Santa's Christmas Adventure"
        >
          <defs>
            <linearGradient id="titleGold" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff7cf" />
              <stop offset="48%" stopColor="#f8cc5c" />
              <stop offset="100%" stopColor="#d4891e" />
            </linearGradient>
            <linearGradient id="ribbonRed" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e23b4b" />
              <stop offset="100%" stopColor="#991824" />
            </linearGradient>
          </defs>

          {/* Top decorative star & holly accent */}
          <g transform="translate(320 26)">
            <path d="M-42 4 C-28 -8 -16 -6 -8 2 C-18 8 -30 10 -42 4 Z" fill="#1e7b4c" stroke="#0c1830" strokeWidth="1.8" />
            <path d="M42 4 C28 -8 16 -6 8 2 C18 8 30 10 42 4 Z" fill="#1e7b4c" stroke="#0c1830" strokeWidth="1.8" />
            <circle cx="-7" cy="4" r="4" fill="#e23b4b" stroke="#0c1830" strokeWidth="1.4" />
            <circle cx="7" cy="4" r="4" fill="#e23b4b" stroke="#0c1830" strokeWidth="1.4" />
            <path d="M0 -18 L4 -6 L16 -5 L6 3 L9 15 L0 8 L-9 15 L-6 3 L-16 -5 L-4 -6 Z" fill="url(#titleGold)" stroke="#4f2d06" strokeWidth="1.6" strokeLinejoin="round" />
          </g>

          {/* Main wordmark */}
          <text
            x="320"
            y="84"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="800"
            fontSize="54"
            fill="url(#titleGold)"
            stroke="#101f3a"
            strokeWidth="7"
            paintOrder="stroke fill"
            letterSpacing="1"
          >
            Santa&apos;s
          </text>

          {/* Crimson ribbon banner behind subtitle */}
          <path d="M84 102 L556 102 L540 124 L556 146 L84 146 L100 124 Z" fill="url(#ribbonRed)" stroke="#f8cc5c" strokeWidth="2.5" />
          <text
            x="320"
            y="132"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="700"
            fontSize="27"
            fill="#fff8e7"
            letterSpacing="1.8"
          >
            CHRISTMAS ADVENTURE
          </text>
        </svg>

        {/* Primary Play CTA + 2 secondary menu actions (<= 3 actions total) */}
        <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="festive-btn-primary inline-flex items-center gap-2.5 rounded-xl px-9 py-3.5 text-lg font-bold text-[#fff9ec] whitespace-nowrap shrink-0"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            Play
          </button>

          <button
            type="button"
            onClick={onOpenWardrobe}
            className="festive-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-snow whitespace-nowrap shrink-0"
          >
            <Shirt className="h-4 w-4 text-brass" aria-hidden="true" />
            Characters
          </button>

          <button
            type="button"
            onClick={onOpenDaily}
            className="festive-btn-secondary relative inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-snow whitespace-nowrap shrink-0"
          >
            <Gift className="h-4 w-4 text-brass" aria-hidden="true" />
            Daily Gift
            {(dailyReady || bonusReady) && (
              <span
                className="ml-0.5 inline-flex h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-[#101f3a]"
                aria-label="Reward ready"
              />
            )}
          </button>
        </div>

        {/* Compact adventure & social strip */}
        <div className="pointer-events-auto mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onOpenStory}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c1830]/80 border border-white/15 px-3 py-1.5 text-xs font-bold text-sky-200 hover:border-amber-300/60 transition"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Story
          </button>
          <button
            type="button"
            onClick={onOpenSocial}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c1830]/80 border border-white/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:border-amber-300/60 transition"
          >
            <Smile className="h-3.5 w-3.5" aria-hidden="true" />
            Stickers &amp; Invite
          </button>
          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c1830]/80 border border-white/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:border-amber-300/60 transition"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Shop, Sell &amp; UPI
          </button>
          <button
            type="button"
            data-open-upi-share="true"
            onClick={onOpenUpiShare}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c1830]/85 border border-sky-300/40 px-3 py-1.5 text-xs font-bold text-sky-200 hover:border-amber-300/70 transition"
          >
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            UPI QR Share
          </button>
          <button
            type="button"
            data-open-studio="true"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2b1432]/85 border border-amber-300/50 px-3 py-1.5 text-xs font-bold text-amber-100 hover:border-amber-300 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Card Studio
          </button>
        </div>

        {/* Compact unlocked level strip */}
        <div
          className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-1.5"
          role="group"
          aria-label="Select level"
        >
          {LEVELS.map((lvl) => {
            const unlocked = lvl.endless
              ? true
              : lvl.id <= progress.highestUnlockedLevel;
            const selected = lvl.id === selectedLevelId;
            const stars = progress.levelStars[lvl.id] ?? 0;
            const totalKidsInLevel = getChildrenForLevel(lvl.id).length;
            const savedKidsInLevel = getRescuedCountForLevel(progress.rescuedChildIds, lvl.id);

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl.id)}
                className={`inline-flex flex-col items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 min-h-[48px] min-w-[64px] ${
                  selected
                    ? 'bg-[#e5a93c] text-[#0c1830] shadow-[0_3px_0_#925f0c]'
                    : unlocked
                    ? 'bg-[#101f3a]/85 text-snow border border-[#e5a93c]/40 hover:border-[#f7ca65]'
                    : 'bg-[#0c1830]/60 text-frost/45 border border-white/10 cursor-not-allowed'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {!unlocked && <Lock className="h-3 w-3" aria-hidden="true" />}
                  {lvl.endless ? 'Endless' : `Lv ${lvl.id}`}
                </span>
                {!lvl.endless && (
                  <span
                    className={`mt-0.5 text-[9px] font-extrabold tabular-nums ${
                      selected
                        ? 'text-[#0c1830]/85'
                        : savedKidsInLevel === totalKidsInLevel && totalKidsInLevel > 0
                        ? 'text-emerald-300'
                        : unlocked
                        ? 'text-sky-200'
                        : 'text-frost/40'
                    }`}
                  >
                    🧒 {savedKidsInLevel}/{totalKidsInLevel}
                  </span>
                )}
                {!lvl.endless && unlocked && (
                  <span className="mt-0.5 flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <StarIcon key={n} filled={stars >= n} className="h-2.5 w-2.5" />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quiet Christmas Eve live countdown */}
        <div className="mt-3 rounded-md bg-[#0b162b]/70 px-3 py-1 text-xs font-semibold text-amber-200 shadow-[0_2px_10px_rgba(4,10,24,0.45)] tabular-nums">
          {countdown.isChristmasDay
            ? 'Merry Christmas! Bonus gifts unlocked today'
            : `${countdown.days}d ${countdown.hours}h to Christmas`}
        </div>
      </div>

      {/* Bottom flat borderless control hint (high-contrast dark ink over snowbank) */}
      <div className="text-center text-xs sm:text-sm font-bold text-[#10213d] [text-shadow:0_1px_0_rgba(255,255,255,0.85)]">
        Space / Up Jump · Press Twice Double Jump · Down Slide · F Attack · N Song · P Pause
      </div>
    </div>
  );
}
