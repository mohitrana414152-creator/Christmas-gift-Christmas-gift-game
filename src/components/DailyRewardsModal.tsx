import { Check, Gift, Sparkles, X } from 'lucide-react';
import { BONUS_GIFT_THRESHOLD, DAILY_REWARDS } from '../game/data';
import { canClaimBonusGift, getDailyRewardStatus } from '../game/rules';
import { PlayerProgress } from '../game/types';
import { CoinIcon, GiftIcon, ShieldIcon } from './GameIcons';

interface DailyRewardsModalProps {
  progress: PlayerProgress;
  lastClaimBanner: string | null;
  onClaimDaily: () => void;
  onClaimBonusGift: () => void;
  onClose: () => void;
}

export function DailyRewardsModal({
  progress,
  lastClaimBanner,
  onClaimDaily,
  onClaimBonusGift,
  onClose,
}: DailyRewardsModalProps) {
  const status = getDailyRewardStatus(progress);
  const bonusReady = canClaimBonusGift(progress);
  const giftFill = Math.min(100, Math.round((progress.unopenedGiftProgress / BONUS_GIFT_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/75 p-4">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-xl flex-col rounded-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="daily-title" className="font-display text-2xl font-extrabold text-white">
              Daily Rewards &amp; Bonus Gifts
            </h2>
            <div className="mt-0.5 text-xs font-semibold text-frost tabular-nums">
              Streak: {status.currentStreak} day{status.currentStreak === 1 ? '' : 's'} · Total coins: {progress.totalCoins}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily rewards"
            className="festive-btn-secondary flex h-10 w-10 items-center justify-center rounded-lg text-snow"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-5">
          {lastClaimBanner && (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-[#1b6d49]/90 border border-[#fde047]/60 px-4 py-2.5 text-sm font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
              {lastClaimBanner}
            </div>
          )}

          {/* 7-Day Advent Calendar Strip */}
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DAILY_REWARDS.map((r) => {
                const isToday = status.canClaim && r.day === status.nextDayNumber;
                const isClaimed = status.claimedToday
                  ? r.day <= status.nextDayNumber
                  : r.day < status.nextDayNumber;

                return (
                  <div
                    key={r.day}
                    className={`rounded-xl border p-3 text-center transition ${
                      r.day === 7 ? 'sm:col-span-2' : ''
                    } ${
                      isToday
                        ? 'bg-[#2a436e] border-[#fde047] shadow-[0_0_0_1px_rgba(253,224,71,0.45)]'
                        : isClaimed
                        ? 'bg-[#122a2a]/85 border-emerald-400/35'
                        : 'bg-[#0c1830]/70 border-white/10'
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-brass">
                      Day {r.day}
                    </div>
                    <div className="mt-1.5 flex items-center justify-center gap-1.5 text-sm font-bold text-white tabular-nums">
                      <CoinIcon className="h-4 w-4" />
                      +{r.coins}
                    </div>
                    <div className="mt-1 flex items-center justify-center gap-2 text-[11px] text-frost/90 tabular-nums">
                      <span className="inline-flex items-center gap-0.5">
                        <GiftIcon className="h-3.5 w-3.5" />
                        +{r.gifts}
                      </span>
                      {r.startShield && (
                        <span className="inline-flex items-center gap-0.5 text-sky-200">
                          <ShieldIcon className="h-3.5 w-3.5" />
                          Shield
                        </span>
                      )}
                    </div>
                    <div className="mt-2 text-[11px] font-bold">
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Claimed
                        </span>
                      ) : isToday ? (
                        <span className="text-amber-300">Ready!</span>
                      ) : (
                        <span className="text-frost/55">Upcoming</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!status.canClaim}
              onClick={onClaimDaily}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-bold transition ${
                status.canClaim
                  ? 'festive-btn-primary text-white'
                  : 'bg-[#0c1830] text-frost/60 border border-white/10 cursor-not-allowed'
              }`}
            >
              <Gift className="h-5 w-5" aria-hidden="true" />
              {status.canClaim
                ? `Claim Day ${status.nextDayNumber} Gift`
                : 'Claimed Today — Come Back Tomorrow'}
            </button>
          </div>

          {/* Bonus Gift Workshop Meter */}
          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center justify-between text-sm font-bold text-white">
              <span className="inline-flex items-center gap-1.5">
                <GiftIcon className="h-5 w-5" />
                Bonus Surprise Gift
              </span>
              <span className="text-amber-300 tabular-nums">
                {Math.min(progress.unopenedGiftProgress, BONUS_GIFT_THRESHOLD)} / {BONUS_GIFT_THRESHOLD} gifts
              </span>
            </div>
            <div className="mt-2 h-3 w-full rounded-full bg-[#0c1830] border border-[#e5a93c]/40 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#c82333] via-[#f59e0b] to-[#fde047] transition-[width] duration-200"
                style={{ width: `${giftFill}%` }}
              />
            </div>
            <button
              type="button"
              disabled={!bonusReady}
              onClick={onClaimBonusGift}
              className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                bonusReady
                  ? 'festive-btn-primary text-white'
                  : 'festive-btn-secondary text-frost/60 opacity-70 cursor-not-allowed'
              }`}
            >
              {bonusReady ? 'Open Bonus Gift!' : `Collect ${BONUS_GIFT_THRESHOLD - progress.unopenedGiftProgress} more gifts to unwrap`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
