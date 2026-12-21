import { useState } from 'react';
import { Check, Copy, Gift, Lock, Send, Share2, ShieldAlert, Smile, Users, X } from 'lucide-react';
import { DEMO_FRIENDS, PRESET_REACTIONS, STICKERS } from '../game/socialData';
import { PlayerProgress, StickerDef } from '../game/types';
import { CoinIcon } from './GameIcons';

interface SocialModalProps {
  progress: PlayerProgress;
  onUnlockSticker: (stickerId: string) => void;
  onSendSticker: (params: {
    friendName: string;
    stickerId?: string;
    inventoryItemId?: string;
    reaction: string;
  }) => { ok: boolean; message: string };
  onApplyReferral: (code: string, friendName: string) => { ok: boolean; message: string };
  onNotify: (msg: string) => void;
  onClose: () => void;
}

const CATEGORIES: { id: 'all' | StickerDef['category']; label: string }[] = [
  { id: 'all', label: 'All (24)' },
  { id: 'santa', label: 'Santa' },
  { id: 'reindeer', label: 'Reindeer' },
  { id: 'snowman', label: 'Snowman' },
  { id: 'funny', label: 'Funny' },
  { id: 'festive', label: 'Festive' },
];

export function SocialModal({
  progress,
  onUnlockSticker,
  onSendSticker,
  onApplyReferral,
  onNotify,
  onClose,
}: SocialModalProps) {
  const [tab, setTab] = useState<'stickers' | 'send' | 'refer'>('stickers');
  const [category, setCategory] = useState<'all' | StickerDef['category']>('all');
  const [selectedFriend, setSelectedFriend] = useState(DEMO_FRIENDS[0].name);
  const [selectedStickerId, setSelectedStickerId] = useState(progress.profile.unlockedStickers[0] ?? 'stk_santa_wave');
  const [selectedGiftId, setSelectedGiftId] = useState<string>('');
  const [reaction, setReaction] = useState(PRESET_REACTIONS[0]);
  const [sendFeedback, setSendFeedback] = useState<string | null>(null);

  const [refCodeInput, setRefCodeInput] = useState('');
  const [refFriendInput, setRefFriendInput] = useState('');
  const [refFeedback, setRefFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showCodeForm, setShowCodeForm] = useState(false);

  const filteredStickers =
    category === 'all' ? STICKERS : STICKERS.filter((s) => s.category === category);

  const sendableGifts = progress.inventory.filter((item) => !item.giftedTo);
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const inviteText = `Join me in Santa's Christmas Adventure! Rescue the village kids from the Ice King & claim +80 Coins using my referral code: ${progress.referralCode} ${shareUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopiedCode(true);
      onNotify('Referral invite copied!');
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      onNotify(`Copy code: ${progress.referralCode}`);
    }
  };

  const handleSend = () => {
    const res = onSendSticker({
      friendName: selectedFriend,
      stickerId: selectedStickerId,
      inventoryItemId: selectedGiftId || undefined,
      reaction,
    });
    setSendFeedback(res.message);
    if (res.ok && selectedGiftId) setSelectedGiftId('');
  };

  const handleClaimReferral = () => {
    const res = onApplyReferral(refCodeInput, refFriendInput);
    setRefFeedback(res);
    if (res.ok) {
      setRefCodeInput('');
      setRefFriendInput('');
    }
  };

  const verifiedReferrals = progress.referralHistory.filter((r) => r.status === 'verified_local').length;
  const blockedReferrals = progress.referralHistory.filter((r) => r.status !== 'verified_local').length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/75 p-3 sm:p-5">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="social-modal-title"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="social-modal-title" className="font-display text-2xl font-extrabold text-white">
              Stickers & Invite Friends
            </h2>
            <div className="flex items-center gap-2 text-xs text-frost/85">
              <span>Safe Preset Reactions · Guest Preview</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-300 tabular-nums">
                <CoinIcon className="h-3.5 w-3.5" />
                {progress.totalCoins}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stickers and social"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-snow hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1.5 border-b border-white/10 bg-[#0b162b]/60 px-4 py-2.5 overflow-x-auto">
          {[
            { id: 'stickers' as const, label: 'Stickers', icon: Smile },
            { id: 'send' as const, label: 'Send Gifts', icon: Gift },
            { id: 'refer' as const, label: `Invite (${verifiedReferrals})`, icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                  tab === t.id ? 'bg-[#e5a93c] text-[#0c1830]' : 'bg-white/5 text-frost hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {tab === 'stickers' && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      category === c.id
                        ? 'bg-emerald-700 text-white border border-emerald-300/60'
                        : 'bg-[#0c1830]/80 text-frost border border-white/10 hover:border-amber-300/40'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {filteredStickers.map((stk) => {
                  const unlocked = progress.profile.unlockedStickers.includes(stk.id);
                  const isFav = progress.profile.favoriteStickerId === stk.id;
                  return (
                    <button
                      key={stk.id}
                      type="button"
                      onClick={() => {
                        if (unlocked) {
                          setSelectedStickerId(stk.id);
                          setTab('send');
                        } else {
                          onUnlockSticker(stk.id);
                        }
                      }}
                      style={{ backgroundColor: stk.bg, borderColor: isFav ? '#fde047' : stk.border }}
                      className="flex flex-col items-center rounded-xl border-2 p-3 text-center transition hover:brightness-110"
                    >
                      <span className={`text-3xl stk-${stk.anim}`} aria-hidden="true">{stk.emoji}</span>
                      <div className="mt-1.5 text-xs font-extrabold text-white">{stk.name}</div>
                      <div className="text-[10px] text-white/80">{stk.tagline}</div>
                      <div className="mt-1.5 rounded-md bg-black/35 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                        {unlocked ? (
                          isFav ? 'Favorite · Send' : 'Owned · Send'
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Lock className="h-2.5 w-2.5" /> {stk.unlockCost} Coins
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'send' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-300/30 bg-[#0b1f3b]/70 px-3 py-2 text-[11px] text-sky-200">
                Child-safe social design: no unrestricted public chat. Choose a preset greeting, animated sticker, or virtual gift from your inventory. Friend profiles below are sample local friends until cloud accounts are connected.
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-bold text-amber-300">
                  Choose Friend (Sample List)
                  <select
                    value={selectedFriend}
                    onChange={(e) => setSelectedFriend(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c1830] px-3 py-2 text-sm text-white"
                  >
                    {DEMO_FRIENDS.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.emoji} {f.name} ({f.tag})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-bold text-amber-300">
                  Attach Virtual Gift (Optional)
                  <select
                    value={selectedGiftId}
                    onChange={(e) => setSelectedGiftId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c1830] px-3 py-2 text-sm text-white"
                  >
                    <option value="">No gift item (sticker only)</option>
                    {sendableGifts.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.emoji} {g.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold text-amber-300">Pick Animated Sticker</div>
                <div className="flex flex-wrap gap-2">
                  {STICKERS.filter((s) => progress.profile.unlockedStickers.includes(s.id)).map((stk) => (
                    <button
                      key={stk.id}
                      type="button"
                      onClick={() => setSelectedStickerId(stk.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                        selectedStickerId === stk.id
                          ? 'border-amber-300 bg-amber-400/20 text-white'
                          : 'border-white/10 bg-[#0c1830] text-frost'
                      }`}
                    >
                      <span aria-hidden="true">{stk.emoji}</span>
                      {stk.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold text-amber-300">Safe Preset Reaction</div>
                <div className="flex flex-wrap gap-2">
                  {PRESET_REACTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReaction(r)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        reaction === r
                          ? 'border-emerald-300 bg-emerald-700/70 text-white'
                          : 'border-white/10 bg-[#0c1830] text-frost'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSend}
                  className="festive-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Cheer to {selectedFriend}
                </button>
                {sendFeedback && <span className="text-xs font-bold text-emerald-300">{sendFeedback}</span>}
              </div>

              {progress.friendGiftLogs.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-3">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Recent Cheer Log
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {progress.friendGiftLogs.map((log) => {
                      const stk = STICKERS.find((s) => s.id === log.stickerId);
                      return (
                        <div key={log.id} className="flex items-center justify-between text-xs text-snow/90">
                          <span>
                            {stk?.emoji ?? '🎁'} To <strong>{log.friendName}</strong>: {log.reaction}
                            {log.giftName ? ` · Gift: ${log.giftName}` : ''}
                          </span>
                          <span className="text-[10px] text-frost/60">{log.timestamp}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'refer' && (
            <div className="space-y-3">
              {/* Simple 1-tap Share / Copy card */}
              <div className="rounded-xl border border-amber-300/45 bg-gradient-to-br from-[#192f54] to-[#0e203d] p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Invite Friends (+80 Coins each)
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-wider text-white">
                    {progress.referralCode}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="festive-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-snow"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5 text-amber-300" />}
                      {copiedCode ? 'Copied' : 'Copy Link'}
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/60 bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </div>
                <div className="mt-2 text-xs text-frost/80">
                  One tap to share your code. No signup needed.
                </div>
              </div>

              {/* Optional collapsible friend code entry */}
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-3">
                <button
                  type="button"
                  onClick={() => setShowCodeForm((prev) => !prev)}
                  className="flex w-full items-center justify-between text-left text-xs font-bold text-amber-300"
                >
                  <span>Have a friend&apos;s code? (Optional)</span>
                  <span className="text-[11px] text-frost/80">{showCodeForm ? 'Hide' : 'Enter code'}</span>
                </button>
                {showCodeForm && (
                  <div className="mt-3 space-y-2.5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={refCodeInput}
                        onChange={(e) => setRefCodeInput(e.target.value.toUpperCase())}
                        placeholder="e.g. AARAV-4821"
                        aria-label="Friend referral code"
                        className="rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white uppercase focus:border-amber-300 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={refFriendInput}
                        onChange={(e) => setRefFriendInput(e.target.value)}
                        placeholder="Friend name (optional)"
                        aria-label="Friend name"
                        className="rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleClaimReferral}
                        className="festive-btn-primary rounded-lg px-4 py-2 text-xs font-bold text-white"
                      >
                        Apply Code
                      </button>
                      {refFeedback && (
                        <span className={`text-xs font-bold ${refFeedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {refFeedback.message}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Compact history only when entries exist */}
              {progress.referralHistory.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-3.5">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-300">
                    <span>Invite History ({progress.referralHistory.length})</span>
                    {blockedReferrals > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-rose-300 normal-case">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        {blockedReferrals} blocked
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {progress.referralHistory.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-white">{r.code}</span>
                          <span className="text-frost/75"> · {r.friendName}</span>
                        </div>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${
                            r.status === 'verified_local'
                              ? 'bg-emerald-800/70 text-emerald-200'
                              : 'bg-rose-900/70 text-rose-200'
                          }`}
                        >
                          {r.status === 'verified_local'
                            ? `+${r.rewardCoins}c`
                            : r.status === 'blocked_self'
                            ? 'Blocked'
                            : 'Duplicate'}
                        </span>
                      </div>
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
