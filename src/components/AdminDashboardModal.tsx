import { useState } from 'react';
import { BarChart3, CheckCircle2, Lock, ShieldCheck, X, XCircle } from 'lucide-react';
import { LEVELS } from '../game/data';
import { CREATOR_DEMO_PIN, GIFT_CARDS } from '../game/socialData';
import { PlayerProgress, WithdrawalRequest } from '../game/types';

interface AdminDashboardModalProps {
  progress: PlayerProgress;
  onUpdateWithdrawalStatus: (requestId: string, status: WithdrawalRequest['status']) => void;
  onToggleGiftCardStock: (cardId: string) => void;
  onClose: () => void;
}

export function AdminDashboardModal({
  progress,
  onUpdateWithdrawalStatus,
  onToggleGiftCardStock,
  onClose,
}: AdminDashboardModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);

  const handleUnlock = () => {
    if (pinInput.trim() === CREATOR_DEMO_PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const verifiedRefs = progress.referralHistory.filter((r) => r.status === 'verified_local').length;
  const blockedRefs = progress.referralHistory.filter((r) => r.status !== 'verified_local').length;
  const totalRewardCoinsDistributed = progress.transactions
    .filter((t) => t.coinsDelta > 0)
    .reduce((sum, t) => sum + t.coinsDelta, 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040a18]/85 p-3 sm:p-5">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="creator-dash-title"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <div>
              <h2 id="creator-dash-title" className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Creator Dashboard
              </h2>
              <div className="text-[11px] text-frost/80">
                Local owner preview · Connect server auth & payment API for production
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close creator dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-snow hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!unlocked ? (
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/15 border border-amber-300/40">
              <Lock className="h-7 w-7 text-amber-300" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-xl font-extrabold text-white">Owner Access Gate</h3>
              <p className="mt-1 text-xs text-frost/85">
                Enter the local preview PIN to inspect analytics & gift card inventory. (Demo PIN: <strong className="text-amber-300">{CREATOR_DEMO_PIN}</strong>)
              </p>
            </div>
            <div className="mx-auto flex max-w-xs gap-2">
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleUnlock();
                }}
                placeholder="Enter PIN"
                aria-label="Creator PIN"
                className="flex-1 rounded-lg border border-white/15 bg-[#0c1830] px-3 py-2 text-center text-sm font-bold tracking-widest text-white focus:border-amber-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleUnlock}
                className="festive-btn-primary rounded-lg px-4 py-2 text-xs font-bold text-white"
              >
                Unlock
              </button>
            </div>
            {pinError && <div className="text-xs font-bold text-rose-300">Incorrect PIN. Try {CREATOR_DEMO_PIN}.</div>}
          </div>
        ) : (
          <div className="overflow-y-auto p-5 space-y-4">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/85 p-3">
                <div className="text-[10px] font-bold uppercase text-frost/75">Players (Device)</div>
                <div className="font-display mt-1 text-2xl font-extrabold text-white tabular-nums">1</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/85 p-3">
                <div className="text-[10px] font-bold uppercase text-frost/75">Game Sessions</div>
                <div className="font-display mt-1 text-2xl font-extrabold text-sky-300 tabular-nums">
                  {progress.runsPlayed}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/85 p-3">
                <div className="text-[10px] font-bold uppercase text-frost/75">Referrals (Valid)</div>
                <div className="font-display mt-1 text-2xl font-extrabold text-emerald-300 tabular-nums">
                  {verifiedRefs}
                </div>
              </div>
              <div className="rounded-xl border border-amber-300/35 bg-[#2a1f10]/70 p-3">
                <div className="text-[10px] font-bold uppercase text-amber-200">Verified Revenue</div>
                <div className="font-display mt-1 text-lg font-extrabold text-white tabular-nums">
                  $0.00
                </div>
                <div className="text-[10px] text-amber-200/80">Connect payment API</div>
              </div>
            </div>

            {/* Reward & Fraud Summary */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-3">
                <div className="text-frost/75">Coins Distributed</div>
                <div className="mt-0.5 text-lg font-extrabold text-amber-300 tabular-nums">
                  {totalRewardCoinsDistributed.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-3">
                <div className="text-frost/75">Children Rescued</div>
                <div className="mt-0.5 text-lg font-extrabold text-emerald-300 tabular-nums">
                  {progress.childrenRescuedTotal}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-3">
                <div className="text-frost/75">Fraud Attempts Blocked</div>
                <div className="mt-0.5 text-lg font-extrabold text-rose-300 tabular-nums">
                  {blockedRefs}
                </div>
              </div>
            </div>

            {/* Gift Card Stock Management */}
            <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                Gift Card Stock Management
              </div>
              <div className="space-y-2">
                {GIFT_CARDS.map((card) => {
                  const inStock = progress.giftCardStock[card.id] ?? card.inStock;
                  return (
                    <div
                      key={card.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">{card.brand}</div>
                        <div className="text-[10px] text-frost/75">{card.costPoints} pts</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleGiftCardStock(card.id)}
                        className={`rounded-lg px-3 py-1 text-[11px] font-bold ${
                          inStock
                            ? 'bg-emerald-800/80 text-emerald-200 hover:bg-emerald-700'
                            : 'bg-rose-900/80 text-rose-200 hover:bg-rose-800'
                        }`}
                      >
                        {inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* UPI Payments & Money Requests Queue */}
            <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                UPI Payments &amp; Requests ({progress.withdrawalRequests.length})
              </div>
              {progress.withdrawalRequests.length === 0 ? (
                <div className="text-xs text-frost/75">
                  No UPI payment claims or money requests logged yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {progress.withdrawalRequests.map((req) => {
                    const kindLabel =
                      req.kind === 'payment_sent'
                        ? 'Payment Claim'
                        : req.kind === 'request'
                        ? 'Money Request'
                        : 'Points Request';
                    const kindClass =
                      req.kind === 'payment_sent'
                        ? 'bg-emerald-900/70 text-emerald-200 border-emerald-400/40'
                        : 'bg-sky-900/70 text-sky-200 border-sky-400/40';
                    return (
                      <div
                        key={req.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${kindClass}`}>
                              {kindLabel}
                            </span>
                            <span className="font-bold text-white break-all">{req.upiId}</span>
                            <span className="font-extrabold text-amber-300 tabular-nums">
                              ₹{req.estimatedInr}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10px] text-frost/75">
                            {req.requestedAt}
                            {req.pointsRequested > 0 ? ` · ${req.pointsRequested} pts` : ''}
                            {` · ${req.status.replace(/_/g, ' ')}`}
                          </div>
                          {req.userNote && (
                            <div className="mt-0.5 text-[11px] text-amber-100/90 break-words">
                              Note: {req.userNote}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateWithdrawalStatus(req.id, 'approved_demo')}
                            className="inline-flex items-center gap-1 rounded bg-emerald-800/80 px-2.5 py-1 text-[10px] font-bold text-emerald-100 hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Approve (Manual)
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateWithdrawalStatus(req.id, 'rejected')}
                            className="inline-flex items-center gap-1 rounded bg-rose-900/80 px-2.5 py-1 text-[10px] font-bold text-rose-100 hover:bg-rose-800"
                          >
                            <XCircle className="h-3 w-3" />
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Per-World Player Stats */}
            <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                Recent World Performance
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 text-xs">
                {LEVELS.filter((l) => !l.endless).map((lvl) => {
                  const sessions = progress.sessionHistory.filter((s) => s.levelId === lvl.id);
                  const wins = sessions.filter((s) => s.victory).length;
                  return (
                    <div key={lvl.id} className="rounded-lg bg-white/5 px-2.5 py-2">
                      <div className="font-bold text-white truncate">Lv {lvl.id} · {lvl.theme.replace('_', ' ')}</div>
                      <div className="text-[10px] text-frost/80 tabular-nums">
                        {sessions.length} plays · {wins} wins · {progress.levelStars[lvl.id] ?? 0}★
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
