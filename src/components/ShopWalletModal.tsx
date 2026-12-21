import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Coins,
  Copy,
  ExternalLink,
  Gift,
  History,
  ShieldAlert,
  ShoppingBag,
  Trophy,
  Wallet,
  X,
} from 'lucide-react';
import { getInventorySellPrice, getUpiDeepLink } from '../game/rules';
import {
  DEMO_FRIENDS,
  GIFT_CARDS,
  OWNER_UPI_ID,
  OWNER_UPI_QR_URL,
  SHOP_ITEMS,
} from '../game/socialData';
import { PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

interface ShopWalletModalProps {
  progress: PlayerProgress;
  onBuyShopItem: (itemId: string) => { ok: boolean; message: string };
  onSellInventoryItem: (inventoryItemId: string) => { ok: boolean; message: string };
  onRedeemGiftCard: (cardId: string) => { ok: boolean; message: string };
  onLogUpi: (params: {
    kind: 'payment_sent' | 'request';
    upiId: string;
    amountInr: number;
    note?: string;
  }) => { ok: boolean; message: string };
  onNotify: (msg: string) => void;
  onClose: () => void;
}

export function ShopWalletModal({
  progress,
  onBuyShopItem,
  onSellInventoryItem,
  onRedeemGiftCard,
  onLogUpi,
  onNotify,
  onClose,
}: ShopWalletModalProps) {
  const [tab, setTab] = useState<'shop' | 'wallet' | 'upi' | 'leaderboard'>('shop');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // UPI Send / Request state
  const [upiMode, setUpiMode] = useState<'payment_sent' | 'request'>('payment_sent');
  const [upiAmount, setUpiAmount] = useState('50');
  const [upiId, setUpiId] = useState('');
  const [upiNote, setUpiNote] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [qrZoom, setQrZoom] = useState(false);

  const handleBuy = (itemId: string) => {
    setFeedback(onBuyShopItem(itemId));
  };

  const handleSell = (invId: string) => {
    setFeedback(onSellInventoryItem(invId));
  };

  const handleRedeem = (cardId: string) => {
    setFeedback(onRedeemGiftCard(cardId));
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_UPI_ID);
      setCopiedUpi(true);
      onNotify(`Copied UPI ID: ${OWNER_UPI_ID}`);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      onNotify(`UPI ID: ${OWNER_UPI_ID}`);
    }
  };

  const handleUpiLogSubmit = () => {
    const res = onLogUpi({
      kind: upiMode,
      upiId,
      amountInr: Number(upiAmount),
      note: upiNote,
    });
    setFeedback(res);
    if (res.ok) {
      setUpiNote('');
      if (upiMode === 'request') setUpiId('');
    }
  };

  const amountNum = Number(upiAmount);
  const upiHref = getUpiDeepLink(
    Number.isFinite(amountNum) && amountNum >= 1 ? amountNum : undefined,
    upiNote || "Santa's Christmas Adventure"
  );

  const leaderboard = [
    ...DEMO_FRIENDS.map((f) => ({
      id: f.id,
      name: f.name,
      emoji: f.emoji,
      score: f.highScore,
      kids: f.childrenSaved,
      isYou: false,
    })),
    {
      id: 'you',
      name: `${progress.profile.nickname} (You)`,
      emoji: '🎅',
      score: progress.highScore,
      kids: progress.rescuedChildIds.length || progress.childrenRescuedTotal,
      isYou: true,
    },
  ].sort((a, b) => b.score - a.score);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/75 p-3 sm:p-5">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-wallet-title"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="shop-wallet-title" className="font-display text-2xl font-extrabold text-white">
              Shop & Wallet
            </h2>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums">
                <CoinIcon className="h-3.5 w-3.5" />
                {progress.totalCoins} Coins
              </span>
              <span className="text-sky-300 tabular-nums">{progress.rewardPoints} Pts</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shop and wallet"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-snow hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1.5 border-b border-white/10 bg-[#0b162b]/60 px-4 py-2.5 overflow-x-auto">
          {[
            { id: 'shop' as const, label: 'Gift Shop', icon: ShoppingBag },
            { id: 'wallet' as const, label: `Wallet & Sell (${progress.inventory.length})`, icon: Wallet },
            { id: 'upi' as const, label: 'Pay / Request (UPI)', icon: Gift },
            { id: 'leaderboard' as const, label: 'Leaderboard', icon: Trophy },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setFeedback(null);
                }}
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

        {feedback && (
          <div
            role="status"
            className={`mx-5 mt-3 rounded-lg border px-3 py-2 text-xs font-bold ${
              feedback.ok
                ? 'border-emerald-300/60 bg-emerald-900/50 text-emerald-100'
                : 'border-rose-300/60 bg-rose-900/50 text-rose-100'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="overflow-y-auto p-5 space-y-4">
          {/* GIFT SHOP TAB */}
          {tab === 'shop' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SHOP_ITEMS.map((item) => {
                const canAfford = progress.totalCoins >= item.costCoins;
                const resale = item.category === 'gift' ? Math.max(10, Math.round(item.costCoins * 0.7)) : 0;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-amber-300/25 bg-[#0c1830]/80 p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-3xl" aria-hidden="true">{item.emoji}</span>
                      <div>
                        <div className="text-sm font-extrabold text-white">{item.name}</div>
                        <div className="text-[11px] text-frost/80 mt-0.5">{item.desc}</div>
                        {resale > 0 && (
                          <div className="mt-1 text-[10px] font-bold text-emerald-300">
                            Resale value: {resale} Coins
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => handleBuy(item.id)}
                      className={`mt-3 w-full rounded-lg py-2 text-xs font-bold ${
                        canAfford
                          ? 'festive-btn-primary text-white'
                          : 'bg-white/10 text-frost/50 cursor-not-allowed'
                      }`}
                    >
                      {item.category === 'box' ? 'Open' : 'Buy'} · {item.costCoins} Coins
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* WALLET & SELL TAB */}
          {tab === 'wallet' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-amber-300/35 bg-[#192b4c] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-frost/80">Coins</div>
                  <div className="font-display mt-1 text-2xl font-extrabold text-amber-300 tabular-nums">
                    {progress.totalCoins}
                  </div>
                </div>
                <div className="rounded-xl border border-sky-300/35 bg-[#132c4d] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-frost/80">Reward Pts</div>
                  <div className="font-display mt-1 text-2xl font-extrabold text-sky-300 tabular-nums">
                    {progress.rewardPoints}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-300/35 bg-[#11333d] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-frost/80">My Items</div>
                  <div className="font-display mt-1 text-2xl font-extrabold text-emerald-300 tabular-nums">
                    {progress.inventory.length}
                  </div>
                </div>
              </div>

              {/* Sellable Virtual Gift Inventory */}
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    My Gift Bag (Sell for Coins)
                  </span>
                  <button
                    type="button"
                    onClick={() => setTab('shop')}
                    className="text-[11px] font-bold text-sky-300 hover:underline"
                  >
                    + Buy more
                  </button>
                </div>
                {progress.inventory.length === 0 ? (
                  <div className="text-xs text-frost/75">
                    Your bag is empty. Buy a Plush Reindeer, Cocoa Basket, or Snow Globe in Gift Shop to keep, gift, or sell for Coins!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {progress.inventory.map((item) => {
                      const sellPrice = getInventorySellPrice(item);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/5 p-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-2xl shrink-0" aria-hidden="true">{item.emoji}</span>
                            <div className="min-w-0">
                              <div className="font-bold text-white truncate">{item.name}</div>
                              <div className="text-[10px] text-frost/75">
                                {item.giftedTo ? `Gifted to ${item.giftedTo}` : `Owned · ${item.acquiredAt}`}
                              </div>
                            </div>
                          </div>
                          {sellPrice > 0 && (
                            <button
                              type="button"
                              onClick={() => handleSell(item.id)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600 transition tabular-nums"
                            >
                              <Coins className="h-3 w-3 text-amber-300" aria-hidden="true" />
                              Sell +{sellPrice}c
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Transaction History */}
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  Transaction History
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {progress.transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{tx.title}</div>
                        <div className="text-[10px] text-frost/65">
                          {tx.timestamp}
                          {tx.status === 'pending_verification' && ' · Pending Verification'}
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-bold tabular-nums">
                        {tx.coinsDelta !== 0 && (
                          <div className={tx.coinsDelta > 0 ? 'text-amber-300' : 'text-rose-300'}>
                            {tx.coinsDelta > 0 ? '+' : ''}
                            {tx.coinsDelta}c
                          </div>
                        )}
                        {tx.pointsDelta !== 0 && (
                          <div className={tx.pointsDelta > 0 ? 'text-sky-300' : 'text-rose-300'}>
                            {tx.pointsDelta > 0 ? '+' : ''}
                            {tx.pointsDelta}p
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PAY / REQUEST (UPI) TAB */}
          {tab === 'upi' && (
            <div className="space-y-4">
              {/* FamX QR & Copyable UPI ID Card */}
              <div className="rounded-2xl border border-amber-300/45 bg-gradient-to-br from-[#162744] to-[#0c1830] p-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  {/* Framed real FamX QR screenshot */}
                  <div className="shrink-0 flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setQrZoom(true)}
                      aria-label="Zoom FamX QR code"
                      className="relative h-44 w-44 overflow-hidden rounded-xl border-2 border-amber-300 bg-[#141414] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition hover:scale-[1.03] cursor-zoom-in"
                    >
                      <img
                        src={OWNER_UPI_QR_URL}
                        alt="FamX UPI QR Code for 7018288434@fam"
                        className="max-w-none w-[178%] -ml-[39%] -mt-[232%] select-none"
                      />
                    </button>
                    <span className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      Tap QR to Zoom · FamApp / UPI
                    </span>
                  </div>

                  {/* UPI Details & Actions */}
                  <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        FamX UPI ID
                      </div>
                      <div className="mt-1 flex items-center justify-center sm:justify-start gap-2 rounded-lg border border-white/15 bg-[#0a1428] px-3 py-2">
                        <span className="font-mono text-sm sm:text-base font-extrabold text-white select-all">
                          {OWNER_UPI_ID}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="ml-auto inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-white/20 transition"
                        >
                          {copiedUpi ? (
                            <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {copiedUpi ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      <a
                        href={upiHref}
                        onClick={() =>
                          onNotify(
                            `Opening UPI app… If blocked in preview/desktop, scan the QR or copy ${OWNER_UPI_ID}`
                          )
                        }
                        className="festive-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Open in UPI App
                      </a>
                    </div>

                    <div className="flex items-start gap-2 rounded-lg border border-amber-300/30 bg-[#2a1f10]/65 p-2.5 text-left text-[11px] text-amber-100">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                      <span>
                        Payments happen directly in your own UPI app. This app has <strong>no automatic payment verification</strong>—all claims and requests are saved as <strong>Pending Verification</strong> for manual review.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Send Claim / Request Money Form */}
              <div className="rounded-xl border border-white/15 bg-[#0c1830]/80 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUpiMode('payment_sent');
                      setFeedback(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-bold transition ${
                      upiMode === 'payment_sent'
                        ? 'border-emerald-300 bg-emerald-800/75 text-white'
                        : 'border-white/10 bg-white/5 text-frost hover:bg-white/10'
                    }`}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    I Sent Money
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUpiMode('request');
                      setFeedback(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-bold transition ${
                      upiMode === 'request'
                        ? 'border-sky-300 bg-sky-800/75 text-white'
                        : 'border-white/10 bg-white/5 text-frost hover:bg-white/10'
                    }`}
                  >
                    <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Request Money
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {['10', '50', '100', '200', '500'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setUpiAmount(amt)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-bold tabular-nums transition ${
                        upiAmount === amt
                          ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                          : 'border-white/10 bg-white/5 text-frost hover:bg-white/10'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="block text-[11px] font-bold text-frost/85">
                    Amount (₹ INR)
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      value={upiAmount}
                      onChange={(e) => setUpiAmount(e.target.value)}
                      placeholder="50"
                      aria-label="Amount in INR"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white tabular-nums focus:border-amber-300 focus:outline-none"
                    />
                  </label>
                  <label className="block text-[11px] font-bold text-frost/85">
                    {upiMode === 'request' ? 'Your UPI ID (required)' : 'Your UPI ID (optional)'}
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@fam or name@upi"
                      aria-label="UPI ID"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block text-[11px] font-bold text-frost/85">
                  Note (optional)
                  <input
                    type="text"
                    maxLength={120}
                    value={upiNote}
                    onChange={(e) => setUpiNote(e.target.value)}
                    placeholder={
                      upiMode === 'request'
                        ? 'Reason for request or reward note'
                        : 'UTR / transaction reference or message'
                    }
                    aria-label="UPI note"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleUpiLogSubmit}
                  className="festive-btn-secondary w-full rounded-lg py-2.5 text-xs font-bold text-white"
                >
                  {upiMode === 'payment_sent'
                    ? `Submit Payment Claim (₹${Number(upiAmount) || 0})`
                    : `Send Money Request (₹${Number(upiAmount) || 0})`}
                </button>
              </div>

              {/* Compact Gift Card / VIP Pack section */}
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Redeem Reward Points
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {GIFT_CARDS.map((card) => {
                    const inStock = progress.giftCardStock[card.id] ?? card.inStock;
                    const canAfford = progress.rewardPoints >= card.costPoints;
                    return (
                      <div
                        key={card.id}
                        className="rounded-xl border border-white/15 bg-[#0c1830]/80 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: card.badgeColor }}
                            aria-hidden="true"
                          />
                          <span className="text-xs font-extrabold text-white flex-1">{card.brand}</span>
                          <span className="text-[10px] font-bold text-frost/75">
                            {inStock ? `${card.costPoints} pts` : 'Out'}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-frost/80">{card.valueLabel}</div>
                        <button
                          type="button"
                          disabled={!inStock || !canAfford}
                          onClick={() => handleRedeem(card.id)}
                          className={`mt-2.5 w-full rounded-lg py-1.5 text-xs font-bold ${
                            inStock && canAfford
                              ? 'festive-btn-secondary text-white'
                              : 'bg-white/10 text-frost/45 cursor-not-allowed'
                          }`}
                        >
                          {!inStock
                            ? 'Out of Stock'
                            : card.requiresVerification
                            ? `Request (${card.costPoints} pts)`
                            : `Redeem Instant`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* LEADERBOARD TAB */}
          {tab === 'leaderboard' && (
            <div className="space-y-2">
              <div className="text-[11px] text-frost/80 mb-2">
                Local leaderboard (your personal high score vs sample friends).
              </div>
              {leaderboard.map((row, idx) => (
                <div
                  key={row.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    row.isYou
                      ? 'border-amber-300 bg-amber-400/15'
                      : 'border-white/10 bg-[#0c1830]/75'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 text-center font-display text-base font-extrabold text-amber-300 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="text-xl" aria-hidden="true">{row.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{row.name}</div>
                      <div className="text-[10px] text-frost/75">{row.kids} kids rescued</div>
                    </div>
                  </div>
                  <div className="font-display text-lg font-extrabold text-white tabular-nums">
                    {row.score.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {qrZoom && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040a18]/92 p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed FamX UPI QR Code"
          onClick={() => setQrZoom(false)}
        >
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border-2 border-amber-300 bg-[#0c1830] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 w-72 sm:h-80 sm:w-80 overflow-hidden rounded-xl border-2 border-amber-300 bg-[#141414]">
              <img
                src={OWNER_UPI_QR_URL}
                alt="Zoomed FamX UPI QR Code"
                className="max-w-none w-[178%] -ml-[39%] -mt-[232%] select-none"
              />
            </div>
            <div className="font-mono text-base font-extrabold text-white select-all">{OWNER_UPI_ID}</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUpi}
                className="festive-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white"
              >
                <Copy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                {copiedUpi ? 'Copied!' : 'Copy UPI ID'}
              </button>
              <button
                type="button"
                onClick={() => setQrZoom(false)}
                className="festive-btn-primary rounded-lg px-4 py-2 text-xs font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
