import { FormEvent, useState } from 'react';
import {
  Check,
  Gift,
  Heart,
  MessageSquare,
  Share2,
  Sparkles,
  Tag,
  Trophy,
  X,
} from 'lucide-react';
import { DAILY_MISSIONS, DEFAULT_HOLIDAY_MESSAGES } from '../game/data';
import {
  countClaimableMissions,
  getChristmasCountdown,
  syncDailyMissions,
} from '../game/rules';
import { PlayerProgress } from '../game/types';
import { CoinIcon, GiftIcon } from './GameIcons';

interface HolidayHubModalProps {
  progress: PlayerProgress;
  initialTab?: 'missions' | 'sms' | 'codes' | 'card';
  onClaimMission: (missionId: string) => void;
  onRedeemCode: (code: string) => { ok: boolean; message: string };
  onSubscribeAlerts: (contact: string, channel: 'sms' | 'email') => { ok: boolean; message: string };
  onNotify: (msg: string) => void;
  onClose: () => void;
}

export function HolidayHubModal({
  progress,
  initialTab = 'missions',
  onClaimMission,
  onRedeemCode,
  onSubscribeAlerts,
  onNotify,
  onClose,
}: HolidayHubModalProps) {
  const [tab, setTab] = useState<'missions' | 'sms' | 'codes' | 'card'>(initialTab);
  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [channel, setChannel] = useState<'sms' | 'email'>(progress.alertChannel);
  const [contactInput, setContactInput] = useState(progress.alertContact ?? '');
  const [alertFeedback, setAlertFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Personalized Greeting Card state
  const [senderName, setSenderName] = useState('Santa Fan');
  const [cardWish, setCardWish] = useState('Wishing you warmth, joy, and a magical Christmas!');

  const synced = syncDailyMissions(progress);
  const claimableCount = countClaimableMissions(progress);
  const countdown = getChristmasCountdown();
  const messages = [...progress.customMessages, ...DEFAULT_HOLIDAY_MESSAGES];

  const handleCodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onRedeemCode(codeInput);
    setCodeFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setCodeInput('');
  };

  const handleAlertSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onSubscribeAlerts(contactInput, channel);
    setAlertFeedback({ ok: res.ok, text: res.message });
  };

  const handleShareWish = async () => {
    const cleanSender = senderName.trim() || 'A Friend';
    const cleanWish = cardWish.trim() || 'Wishing you a Merry Christmas!';
    const shareText = `🎄 Merry Christmas from ${cleanSender}!\n"${cleanWish}"\nPlay Santa's Christmas Adventure — High Score: ${progress.highScore.toLocaleString()} · Gifts Delivered: ${progress.totalGifts}! Use gift code SANTA50 for free coins!`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      onNotify('Christmas greeting card copied! Share with friends.');
    } catch {
      onNotify('Greeting card ready! Merry Christmas!');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/75 p-4">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hub-title"
      >
        {/* Header with live Christmas countdown */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="hub-title" className="font-display text-2xl font-extrabold text-white">
              Holiday Hub
            </h2>
            <div className="mt-0.5 text-xs font-semibold text-amber-300 tabular-nums">
              {countdown.isChristmasDay
                ? 'Merry Christmas! Special holiday bonuses active!'
                : `${countdown.days}d ${countdown.hours}h ${countdown.minutes}m until Christmas Day`}
              {' · '}
              <span className="text-frost">{progress.totalCoins} coins</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close holiday hub"
            className="festive-btn-secondary flex h-10 w-10 items-center justify-center rounded-lg text-snow"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex flex-wrap items-center gap-2 px-5 pt-4">
          <div className="inline-flex flex-wrap rounded-xl bg-[#0c1830]/85 p-1 border border-white/10 gap-0.5">
            <button
              type="button"
              onClick={() => setTab('missions')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                tab === 'missions'
                  ? 'bg-[#e5a93c] text-[#0c1830]'
                  : 'text-frost hover:text-white'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Missions
              {claimableCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c82333] px-1 text-[10px] font-bold text-white">
                  {claimableCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('sms')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                tab === 'sms'
                  ? 'bg-[#e5a93c] text-[#0c1830]'
                  : 'text-frost hover:text-white'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              North Pole SMS
            </button>
            <button
              type="button"
              onClick={() => setTab('card')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                tab === 'card'
                  ? 'bg-[#e5a93c] text-[#0c1830]'
                  : 'text-frost hover:text-white'
              }`}
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              Greeting Card
            </button>
            <button
              type="button"
              onClick={() => setTab('codes')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                tab === 'codes'
                  ? 'bg-[#e5a93c] text-[#0c1830]'
                  : 'text-frost hover:text-white'
              }`}
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Gift Codes
            </button>
          </div>
        </div>

        {/* Content area */}
        <div className="overflow-y-auto px-5 py-4 space-y-4">
          {tab === 'missions' && (
            <div className="space-y-2.5">
              {DAILY_MISSIONS.map((m) => {
                const current = Math.min(m.target, synced.missionProgress[m.id] ?? 0);
                const pct = Math.min(100, Math.round((current / m.target) * 100));
                const done = (synced.missionProgress[m.id] ?? 0) >= m.target;
                const claimed = synced.claimedMissions.includes(m.id);

                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-3.5 transition ${
                      done && !claimed
                        ? 'bg-[#213a63] border-[#fde047]/80'
                        : 'bg-[#0e1c36]/80 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-base font-bold text-white">
                          {m.title}
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-xs font-semibold text-amber-300 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <CoinIcon className="h-3.5 w-3.5" />
                            +{m.rewardCoins} coins
                          </span>
                          {m.rewardGifts && (
                            <span className="inline-flex items-center gap-1 text-snow">
                              <GiftIcon className="h-3.5 w-3.5" />
                              +{m.rewardGifts} gifts
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-2 flex-1 rounded-full bg-[#0c1830] overflow-hidden border border-white/10">
                            <div
                              className="h-full bg-gradient-to-r from-[#22c55e] to-[#fde047] transition-[width] duration-200"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-frost tabular-nums">
                            {current}/{m.target}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {claimed ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#1b6d49]/80 px-3 py-2 text-xs font-bold text-emerald-100">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Done
                          </span>
                        ) : done ? (
                          <button
                            type="button"
                            onClick={() => onClaimMission(m.id)}
                            className="festive-btn-primary rounded-lg px-4 py-2 text-xs font-bold text-white"
                          >
                            Claim
                          </button>
                        ) : (
                          <span className="inline-block rounded-lg bg-[#0c1830] px-3 py-2 text-xs font-semibold text-frost/60 border border-white/10">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'sms' && (
            <div className="space-y-4">
              {/* Opt-in form for local demo SMS / Email Holiday Alerts */}
              <form
                onSubmit={handleAlertSubmit}
                className="rounded-xl bg-[#0e1c36]/90 border border-[#e5a93c]/40 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-base font-bold text-white">
                      Get Festive SMS &amp; Gift Alerts
                    </div>
                    <div className="text-xs text-frost/85">
                      Saves locally and delivers an instant Welcome SMS with code{' '}
                      <strong className="text-amber-300">XMAS2026</strong>.
                    </div>
                  </div>
                  <div className="inline-flex rounded-lg bg-[#0c1830] p-0.5 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setChannel('sms')}
                      className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                        channel === 'sms' ? 'bg-[#e5a93c] text-[#0c1830]' : 'text-frost'
                      }`}
                    >
                      SMS
                    </button>
                    <button
                      type="button"
                      onClick={() => setChannel('email')}
                      className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                        channel === 'email' ? 'bg-[#e5a93c] text-[#0c1830]' : 'text-frost'
                      }`}
                    >
                      Email
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="alert-contact-input" className="sr-only">
                    {channel === 'sms' ? 'Mobile number' : 'Email address'}
                  </label>
                  <input
                    id="alert-contact-input"
                    type={channel === 'email' ? 'email' : 'tel'}
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    placeholder={
                      channel === 'sms' ? 'Enter mobile number (+91 98765 43210)' : 'Enter email address'
                    }
                    className="flex-1 rounded-lg bg-[#0c1830] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-frost/45 focus:border-[#f7ca65] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="festive-btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold text-white whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {progress.alertContact ? 'Update' : 'Join Alerts'}
                  </button>
                </div>

                {alertFeedback && (
                  <div
                    className={`text-xs font-semibold ${
                      alertFeedback.ok ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {alertFeedback.text}
                  </div>
                )}
              </form>

              {/* Festive SMS-style message feed with 1-tap code claiming */}
              <div className="space-y-2.5">
                {messages.map((msg) => {
                  const alreadyClaimed = msg.promoCode
                    ? progress.redeemedCodes.includes(msg.promoCode)
                    : false;

                  return (
                    <div
                      key={msg.id}
                      className="rounded-xl bg-[#102242] border border-white/10 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-amber-300">{msg.sender}</span>
                        <span className="text-frost/65">{msg.timestamp}</span>
                      </div>
                      <div className="mt-1 font-display text-sm font-bold text-white">
                        {msg.title}
                      </div>
                      <p className="mt-1 text-xs text-frost/90 leading-relaxed">
                        {msg.body}
                      </p>
                      {msg.promoCode && (
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="rounded-md bg-[#0c1830] border border-[#e5a93c]/45 px-2.5 py-1 text-xs font-bold tracking-wider text-amber-300">
                            {msg.promoCode}
                          </span>
                          {alreadyClaimed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Claimed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onRedeemCode(msg.promoCode!);
                                setCodeFeedback({ ok: res.ok, text: res.message });
                              }}
                              className="festive-btn-primary rounded-lg px-3 py-1 text-xs font-bold text-white"
                            >
                              Claim {msg.promoCode}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'card' && (
            <div className="space-y-4">
              {/* Live Crimson & Gold Christmas Greeting Card Preview */}
              <div className="relative rounded-2xl bg-gradient-to-b from-[#9c1c28] via-[#7c1520] to-[#4f0d15] border-2 border-[#f7ca65] p-5 text-center shadow-[0_14px_34px_rgba(4,10,24,0.65)] overflow-hidden">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200/90">
                  Santa&apos;s Christmas Adventure
                </div>
                <div className="font-display mt-2 text-3xl font-extrabold text-[#fff6d6] drop-shadow">
                  Merry Christmas!
                </div>
                <p className="mx-auto mt-2.5 max-w-md text-sm text-rose-50/95 leading-relaxed italic">
                  &ldquo;{cardWish.trim() || 'Wishing you warmth, joy, and a magical Christmas!'}&rdquo;
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-amber-200 tabular-nums">
                  <span>Best Score: {progress.highScore.toLocaleString()}</span>
                  <span aria-hidden="true">·</span>
                  <span>Gifts Delivered: {progress.totalGifts}</span>
                  <span aria-hidden="true">·</span>
                  <span>Code: SANTA50</span>
                </div>
                <div className="mt-4 text-xs font-semibold text-amber-100">
                  With warm wishes, <strong className="text-white">{senderName.trim() || 'A Friend'}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="card-sender" className="block text-xs font-bold text-frost mb-1">
                    Your Name
                  </label>
                  <input
                    id="card-sender"
                    type="text"
                    maxLength={32}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full rounded-lg bg-[#0c1830] border border-white/20 px-3 py-2 text-sm text-white focus:border-[#f7ca65] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="card-wish" className="block text-xs font-bold text-frost mb-1">
                    Holiday Wish Message
                  </label>
                  <input
                    id="card-wish"
                    type="text"
                    maxLength={90}
                    value={cardWish}
                    onChange={(e) => setCardWish(e.target.value)}
                    className="w-full rounded-lg bg-[#0c1830] border border-white/20 px-3 py-2 text-sm text-white focus:border-[#f7ca65] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleShareWish}
                className="festive-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Copy Card Message &amp; Share With Friends
              </button>
            </div>
          )}

          {tab === 'codes' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCodeSubmit}
                className="rounded-xl bg-[#0e1c36]/90 border border-[#e5a93c]/40 p-4 space-y-3"
              >
                <div className="font-display text-base font-bold text-white">
                  Redeem Festive Gift Code
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="promo-code-input" className="sr-only">
                    Gift code
                  </label>
                  <input
                    id="promo-code-input"
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Enter code (e.g. XMAS2026)"
                    className="flex-1 rounded-lg bg-[#0c1830] border border-white/20 px-3 py-2.5 text-sm font-bold uppercase tracking-wider text-white placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-frost/45 focus:border-[#f7ca65] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="festive-btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg px-5 py-2.5 text-sm font-bold text-white whitespace-nowrap"
                  >
                    <Gift className="h-4 w-4" aria-hidden="true" />
                    Redeem
                  </button>
                </div>

                {codeFeedback && (
                  <div
                    className={`text-xs font-bold ${
                      codeFeedback.ok ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {codeFeedback.text}
                  </div>
                )}
              </form>

              <div className="text-xs text-frost/85 leading-relaxed">
                Tip: Check the <strong className="text-white">North Pole SMS</strong> tab to claim codes like{' '}
                <strong className="text-amber-300">SANTA50</strong>, <strong className="text-amber-300">SNOWDAY</strong>, and welcome bonus <strong className="text-amber-300">XMAS2026</strong> with one tap!
              </div>

              {progress.redeemedCodes.length > 0 && (
                <div className="border-t border-white/10 pt-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-frost/75">
                    Redeemed Codes
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {progress.redeemedCodes.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 rounded-md bg-[#1b6d49]/75 px-2.5 py-1 text-xs font-bold text-emerald-100"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

