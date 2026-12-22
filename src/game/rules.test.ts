import test from 'node:test';
import assert from 'node:assert/strict';
import { CHRISTMAS_SONGS } from './audio';
import {
  applyReferralCode,
  applyRunResult,
  buildUpiPaymentLink,
  calculateComboMultiplier,
  calculatePickupScore,
  calculateStars,
  canClaimBonusGift,
  checkLevelComplete,
  claimAchievement,
  claimBonusGift,
  claimDailyReward,
  claimMissionReward,
  computeMinObstacleSpacing,
  countClaimableMissions,
  daysBetweenDateKeys,
  getChildrenForLevel,
  getChristmasCountdown,
  getDailyRewardStatus,
  getInventorySellPrice,
  getLevelById,
  getRescuedCountForLevel,
  getUpiDeepLink,
  logUpiPaymentOrRequest,
  purchaseShopItem,
  rectIntersects,
  redeemGiftCard,
  redeemPromoCode,
  sellInventoryItem,
  shrinkRect,
  submitWithdrawalRequest,
  subscribeHolidayAlerts,
  toggleGiftCardStock,
  unlockCharacter,
  unlockTrail,
  updatePlayerProfile,
  updatePlayerUpi,
  validateAlertContact,
  validateUpiId,
} from './rules';
import { BONUS_GIFT_THRESHOLD, DEFAULT_PROGRESS, LEVELS } from './data';
import { OWNER_UPI_ID } from './socialData';

test('rectIntersects and shrinkRect calculate forgiving hitboxes accurately', () => {
  const a = { x: 10, y: 10, w: 40, h: 40 };
  const b = { x: 45, y: 45, w: 30, h: 30 };
  assert.equal(rectIntersects(a, b), true);
  const tightA = shrinkRect(a, 6, 6);
  assert.equal(rectIntersects(tightA, b), false);
});

test('scoring and combo multiplier scale up to 5x cap', () => {
  assert.equal(calculateComboMultiplier(1), 1);
  assert.equal(calculateComboMultiplier(3), 2);
  assert.equal(calculateComboMultiplier(5), 3);
  assert.equal(calculateComboMultiplier(20), 5);
  assert.equal(calculatePickupScore('gift', 1), 120);
  assert.equal(calculatePickupScore('gift', 5), 360);
  assert.equal(calculatePickupScore('coin', 3), 50);
});

test('level completion and star ratings evaluate correctly', () => {
  const lvl1 = getLevelById(1);
  assert.equal(checkLevelComplete(lvl1, 2, 100), false);
  assert.equal(checkLevelComplete(lvl1, lvl1.targetGifts, lvl1.targetDistance * 0.6), true);
  assert.equal(checkLevelComplete(lvl1, 1, lvl1.targetDistance), true);

  const endless = getLevelById(7);
  assert.equal(LEVELS.length, 7);
  assert.equal(checkLevelComplete(endless, 999, 99999), false);

  assert.equal(calculateStars(0, 10, 0, 3), 0);
  assert.equal(calculateStars(3, 10, 1, 3), 1);
  assert.equal(calculateStars(8, 10, 2, 3), 2);
  assert.equal(calculateStars(10, 10, 3, 3), 3);
});

test('daily reward streak tracks first claim, same-day block, consecutive day, and missed reset', () => {
  const s1 = getDailyRewardStatus({ dailyStreak: 0, lastClaimDate: null }, '2026-12-21');
  assert.equal(s1.canClaim, true);
  assert.equal(s1.nextDayNumber, 1);

  const claim1 = claimDailyReward({ ...DEFAULT_PROGRESS }, '2026-12-21');
  assert.ok(claim1.reward);
  assert.equal(claim1.progress.dailyStreak, 1);
  assert.equal(claim1.progress.totalCoins, DEFAULT_PROGRESS.totalCoins + 50);

  const sameDay = claimDailyReward(claim1.progress, '2026-12-21');
  assert.equal(sameDay.reward, null);

  assert.equal(daysBetweenDateKeys('2026-12-21', '2026-12-22'), 1);
  const claim2 = claimDailyReward(claim1.progress, '2026-12-22');
  assert.ok(claim2.reward);
  assert.equal(claim2.progress.dailyStreak, 2);
  assert.equal(claim2.reward.day, 2);

  const missed = getDailyRewardStatus(claim2.progress, '2026-12-25');
  assert.equal(missed.canClaim, true);
  assert.equal(missed.nextDayNumber, 1);
});

test('bonus workshop gift unlocks at threshold and awards coins', () => {
  const p = { ...DEFAULT_PROGRESS, unopenedGiftProgress: BONUS_GIFT_THRESHOLD - 1 };
  assert.equal(canClaimBonusGift(p), false);

  const ready = { ...DEFAULT_PROGRESS, unopenedGiftProgress: BONUS_GIFT_THRESHOLD + 2 };
  assert.equal(canClaimBonusGift(ready), true);
  const res = claimBonusGift(ready);
  assert.ok(res.coinsAwarded > 0);
  assert.equal(res.progress.unopenedGiftProgress, 2);
  assert.equal(res.progress.bonusGiftsClaimed, 1);
});

test('character and trail unlocks enforce coin balance and auto-equip', () => {
  const broke = { ...DEFAULT_PROGRESS, totalCoins: 50 };
  assert.equal(unlockCharacter(broke, 'midnight').ok, false);

  const rich = { ...DEFAULT_PROGRESS, totalCoins: 500 };
  const unlocked = unlockCharacter(rich, 'midnight');
  assert.equal(unlocked.ok, true);
  assert.equal(unlocked.progress.equippedCharacter, 'midnight');
  assert.equal(unlocked.progress.totalCoins, 380);
  assert.ok(unlocked.progress.unlockedCharacters.includes('midnight'));

  const trailRes = unlockTrail(unlocked.progress, 'candy');
  assert.equal(trailRes.ok, true);
  assert.equal(trailRes.progress.equippedTrail, 'candy');
  assert.equal(trailRes.progress.totalCoins, 280);
});

test('applyRunResult updates high score, unlocks next level, and stores best stars', () => {
  const next = applyRunResult(DEFAULT_PROGRESS, {
    levelId: 1,
    score: 1250,
    coins: 80,
    gifts: 10,
    candyCanes: 5,
    maxCombo: 6,
    isVictory: true,
    stars: 3,
    bonusCoins: 50,
  });
  assert.equal(next.highScore, 1250);
  assert.equal(next.highestUnlockedLevel, 2);
  assert.equal(next.levelStars[1], 3);
  assert.equal(next.totalCoins, DEFAULT_PROGRESS.totalCoins + 130);
  assert.equal(next.totalGifts, 10);
  assert.ok(countClaimableMissions(next) >= 3);
});

test('christmas countdown calculates days until Dec 25 accurately', () => {
  const dec21 = getChristmasCountdown(new Date(2026, 11, 21, 12, 0, 0));
  assert.equal(dec21.isChristmasDay, false);
  assert.equal(dec21.days, 3);
  assert.equal(dec21.hours, 12);

  const xmas = getChristmasCountdown(new Date(2026, 11, 25, 9, 0, 0));
  assert.equal(xmas.isChristmasDay, true);
});

test('daily mission claiming rewards coins and prevents double claim', () => {
  const afterRun = applyRunResult(DEFAULT_PROGRESS, {
    levelId: 1,
    score: 500,
    coins: 20,
    gifts: 9,
    isVictory: false,
    stars: 0,
    bonusCoins: 0,
  });
  const claimed = claimMissionReward(afterRun, 'gifts_run');
  assert.equal(claimed.ok, true);
  assert.equal(claimed.coinsAwarded, 75);
  assert.equal(claimMissionReward(claimed.progress, 'gifts_run').ok, false);
});

test('promo codes redeem once case-insensitively and reject invalid codes', () => {
  assert.equal(redeemPromoCode(DEFAULT_PROGRESS, '   ').reason, 'empty');
  assert.equal(redeemPromoCode(DEFAULT_PROGRESS, 'NOPE99').reason, 'invalid');

  const ok = redeemPromoCode(DEFAULT_PROGRESS, 'xmas2026');
  assert.equal(ok.ok, true);
  assert.equal(ok.progress.totalCoins, DEFAULT_PROGRESS.totalCoins + 100);
  assert.equal(ok.progress.pendingStartShield, true);

  const dup = redeemPromoCode(ok.progress, 'XMAS2026');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'already');
});

test('holiday SMS/email alert opt-in validates input and adds welcome message', () => {
  assert.equal(validateAlertContact('123', 'sms'), false);
  assert.equal(validateAlertContact('+91 98765 43210', 'sms'), true);
  assert.equal(validateAlertContact('bad-email', 'email'), false);
  assert.equal(validateAlertContact('santa@northpole.org', 'email'), true);

  const res = subscribeHolidayAlerts(DEFAULT_PROGRESS, '+91 98765 43210', 'sms');
  assert.equal(res.ok, true);
  assert.equal(res.progress.alertContact, '+91 98765 43210');
  assert.ok(res.progress.customMessages.some((m) => m.promoCode === 'XMAS2026'));
});

test('obstacle spacing guarantees fair reaction window across speeds', () => {
  assert.ok(computeMinObstacleSpacing(320, 1) >= 320);
  assert.ok(computeMinObstacleSpacing(560, 5) >= 420);
});

test('all 5 Christmas songs have valid melodies and synchronized chord progressions', () => {
  assert.equal(CHRISTMAS_SONGS.length, 5);
  for (const song of CHRISTMAS_SONGS) {
    const melodyBeats = song.melody.reduce((sum, [, beats]) => sum + beats, 0);
    const lastChord = song.chords[song.chords.length - 1];
    const chordEnd = lastChord.beat + lastChord.duration;
    assert.ok(song.bpm >= 80 && song.bpm <= 160, `${song.id} bpm out of range`);
    assert.ok(melodyBeats > 0, `${song.id} empty melody`);
    assert.equal(
      Math.round(melodyBeats * 100),
      Math.round(chordEnd * 100),
      `${song.id} melody beats (${melodyBeats}) != chord end (${chordEnd})`
    );
    for (const [midi, beats] of song.melody) {
      assert.ok(beats > 0, `${song.id} invalid beat`);
      assert.ok(midi === 0 || (midi >= 48 && midi <= 84), `${song.id} midi out of range: ${midi}`);
    }
  }
});

test('referral system awards bonuses and blocks self, duplicate, and invalid codes', () => {
  assert.equal(applyReferralCode(DEFAULT_PROGRESS, 'badcode', 'A').reason, 'invalid');

  const selfRes = applyReferralCode(DEFAULT_PROGRESS, DEFAULT_PROGRESS.referralCode, 'Me');
  assert.equal(selfRes.ok, false);
  assert.equal(selfRes.reason, 'self');
  assert.equal(selfRes.progress.referralHistory[0].status, 'blocked_self');

  const ok = applyReferralCode(DEFAULT_PROGRESS, 'AARAV-4821', 'Aarav');
  assert.equal(ok.ok, true);
  assert.equal(ok.coinsAwarded, 80);
  assert.equal(ok.pointsAwarded, 25);
  assert.equal(ok.progress.totalCoins, DEFAULT_PROGRESS.totalCoins + 80);

  const dup = applyReferralCode(ok.progress, 'AARAV-4821', 'Aarav');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'duplicate');
  assert.equal(dup.progress.referralHistory[0].status, 'blocked_duplicate');
});

test('shop purchases handle surprise boxes, shields, and virtual friend gifts', () => {
  const rich = { ...DEFAULT_PROGRESS, totalCoins: 400 };
  const box = purchaseShopItem(rich, 'shop_surprise_box', 0.5);
  assert.equal(box.ok, true);
  assert.equal(box.progress.pendingStartShield, true);
  assert.equal(box.progress.totalCoins, 400 - 70 + 100);

  const gift = purchaseShopItem(box.progress, 'shop_friend_teddy');
  assert.equal(gift.ok, true);
  assert.equal(gift.progress.inventory.length, 1);
  assert.equal(gift.progress.inventory[0].itemId, 'shop_friend_teddy');
});

test('wallet UPI withdrawal validates format, minimum points, and logs pending verification', () => {
  assert.equal(validateUpiId('not-a-upi'), false);
  assert.equal(validateUpiId('santa@okaxis'), true);

  const wealthy = { ...DEFAULT_PROGRESS, rewardPoints: 600 };
  assert.equal(submitWithdrawalRequest(wealthy, 'bad', 500).ok, false);
  assert.equal(submitWithdrawalRequest(wealthy, 'santa@okaxis', 200).ok, false);

  const ok = submitWithdrawalRequest(wealthy, 'santa@okaxis', 500);
  assert.equal(ok.ok, true);
  assert.equal(ok.progress.rewardPoints, 100);
  assert.equal(ok.progress.withdrawalRequests[0].status, 'pending_verification');
  assert.equal(ok.progress.withdrawalRequests[0].estimatedInr, 25);
});

test('gift card redemption differentiates instant in-game packs from verification vouchers', () => {
  const rich = { ...DEFAULT_PROGRESS, rewardPoints: 700 };
  const vip = redeemGiftCard(rich, 'gc_in_game_vip');
  assert.equal(vip.ok, true);
  assert.equal(vip.progress.totalCoins, rich.totalCoins + 500);
  assert.equal(vip.progress.transactions[0].status, 'completed');

  const voucher = redeemGiftCard(vip.progress, 'gc_store_50');
  assert.equal(voucher.ok, true);
  assert.equal(voucher.progress.transactions[0].status, 'pending_verification');

  const toggled = toggleGiftCardStock(voucher.progress, 'gc_store_50');
  assert.equal(toggled.giftCardStock.gc_store_50, false);
  assert.equal(redeemGiftCard(toggled, 'gc_store_50').ok, false);
});

test('achievements and profile updates persist safely without double-claiming', () => {
  const afterRun = applyRunResult(DEFAULT_PROGRESS, {
    levelId: 1,
    score: 900,
    coins: 40,
    gifts: 4,
    childrenRescued: 3,
    enemiesDefeated: 2,
    bossDefeated: true,
    bossKind: 'snow_golem',
    isVictory: true,
    stars: 2,
    bonusCoins: 70,
  });
  const claimed = claimAchievement(afterRun, 'ach_rescuer');
  assert.equal(claimed.ok, true);
  assert.equal(claimAchievement(claimed.progress, 'ach_rescuer').ok, false);

  const prof = updatePlayerProfile(claimed.progress, { nickname: '  Captain Elf  ', bio: 'Ho Ho!' });
  assert.equal(prof.profile.nickname, 'Captain Elf');
  assert.equal(prof.profile.bio, 'Ho Ho!');
});

test('every story level has its own distinct named children spaced apart and tracked individually', () => {
  const seenIds = new Set<string>();
  const storyLevels = LEVELS.filter((l) => !l.endless);
  assert.equal(storyLevels.length, 6);
  for (const lvl of storyLevels) {
    const kids = getChildrenForLevel(lvl.id);
    assert.equal(kids.length, lvl.childrenCount, `World ${lvl.id} child count mismatch`);
    for (let i = 0; i < kids.length; i++) {
      assert.equal(seenIds.has(kids[i].id), false, `Duplicate child id ${kids[i].id}`);
      seenIds.add(kids[i].id);
      if (i > 0) {
        assert.ok(
          kids[i].spawnRatio - kids[i - 1].spawnRatio >= 0.25,
          `World ${lvl.id} kids too close together`
        );
      }
    }
  }
  assert.equal(seenIds.size, 14);

  const afterW1 = applyRunResult(DEFAULT_PROGRESS, {
    levelId: 1,
    score: 800,
    coins: 40,
    gifts: 5,
    childrenRescued: 1,
    rescuedChildIds: ['w1_aarav'],
    isVictory: false,
    stars: 0,
    bonusCoins: 0,
  });
  assert.equal(getRescuedCountForLevel(afterW1.rescuedChildIds, 1), 1);
  assert.equal(getRescuedCountForLevel(afterW1.rescuedChildIds, 2), 0);

  const afterReplay = applyRunResult(afterW1, {
    levelId: 1,
    score: 900,
    coins: 50,
    gifts: 6,
    childrenRescued: 2,
    rescuedChildIds: ['w1_aarav', 'w1_riya'],
    isVictory: true,
    stars: 2,
    bonusCoins: 70,
  });
  assert.equal(getRescuedCountForLevel(afterReplay.rescuedChildIds, 1), 2);
  assert.equal(getRescuedCountForLevel(afterReplay.rescuedChildIds, 2), 0);
  assert.equal(afterReplay.rescuedChildIds.length, 2);
});

test('virtual gifts can be sold back for 70% coins and pending vouchers cannot be sold', () => {
  const rich = { ...DEFAULT_PROGRESS, totalCoins: 300, rewardPoints: 600 };
  const bought = purchaseShopItem(rich, 'shop_friend_teddy');
  assert.equal(bought.ok, true);
  const invItem = bought.progress.inventory[0];
  assert.equal(getInventorySellPrice(invItem), 42);

  const sold = sellInventoryItem(bought.progress, invItem.id);
  assert.equal(sold.ok, true);
  assert.equal(sold.coinsAwarded, 42);
  assert.equal(sold.progress.inventory.length, 0);
  assert.equal(sold.progress.totalCoins, 300 - 60 + 42);
  assert.equal(sold.progress.transactions[0].type, 'sell');

  // Cannot double-sell
  assert.equal(sellInventoryItem(sold.progress, invItem.id).ok, false);

  // Pending voucher cannot be sold
  const voucher = redeemGiftCard(sold.progress, 'gc_store_50');
  const gcItem = voucher.progress.inventory[0];
  assert.equal(getInventorySellPrice(gcItem), 0);
  assert.equal(sellInventoryItem(voucher.progress, gcItem.id).ok, false);
});

test('UPI deep link uses owner FamX ID and send/request logs remain pending without fake revenue', () => {
  const link = getUpiDeepLink(100, 'Holiday Tip');
  assert.ok(link.startsWith('upi://pay?'));
  assert.ok(link.includes(encodeURIComponent(OWNER_UPI_ID)));
  assert.ok(link.includes('am=100'));
  assert.ok(link.includes('cu=INR'));

  // Request requires valid UPI ID and positive INR amount
  assert.equal(
    logUpiPaymentOrRequest(DEFAULT_PROGRESS, { kind: 'request', upiId: 'bad', amountInr: 50 }).ok,
    false
  );
  assert.equal(
    logUpiPaymentOrRequest(DEFAULT_PROGRESS, { kind: 'request', upiId: 'player@fam', amountInr: 0 }).ok,
    false
  );

  const reqRes = logUpiPaymentOrRequest(DEFAULT_PROGRESS, {
    kind: 'request',
    upiId: 'player@fam',
    amountInr: 150,
    note: 'Prize request',
  });
  assert.equal(reqRes.ok, true);
  assert.equal(reqRes.progress.withdrawalRequests[0].kind, 'request');
  assert.equal(reqRes.progress.withdrawalRequests[0].estimatedInr, 150);
  assert.equal(reqRes.progress.withdrawalRequests[0].status, 'pending_verification');
  assert.equal(reqRes.progress.withdrawalRequests[0].userNote, 'Prize request');
  assert.equal(reqRes.progress.adminRevenueUsd, 0);

  // Payment sent allows optional UPI ID
  const payRes = logUpiPaymentOrRequest(reqRes.progress, {
    kind: 'payment_sent',
    upiId: '',
    amountInr: 50,
    note: 'UTR 12345',
  });
  assert.equal(payRes.ok, true);
  assert.equal(payRes.progress.withdrawalRequests[0].kind, 'payment_sent');
  assert.equal(payRes.progress.withdrawalRequests[0].status, 'pending_verification');
  assert.equal(payRes.progress.adminRevenueUsd, 0);
});

test('buildUpiPaymentLink and updatePlayerUpi validate player UPI ID and private QR image safely', () => {
  const customLink = buildUpiPaymentLink('friend@okicici', 'Aarav Hero', 75, 'Invite Gift');
  assert.ok(customLink.startsWith('upi://pay?'));
  assert.ok(customLink.includes(encodeURIComponent('friend@okicici')));
  assert.ok(customLink.includes('pn=Aarav+Hero') || customLink.includes('pn=Aarav%20Hero'));
  assert.ok(customLink.includes('am=75'));
  assert.ok(customLink.includes('cu=INR'));

  // Reject invalid UPI ID
  const badUpi = updatePlayerUpi(DEFAULT_PROGRESS, { upiId: 'not-valid' });
  assert.equal(badUpi.ok, false);
  assert.equal(badUpi.progress.profile.upiId ?? '', '');

  // Save valid UPI ID
  const saved = updatePlayerUpi(DEFAULT_PROGRESS, { upiId: '  hero@fam  ' });
  assert.equal(saved.ok, true);
  assert.equal(saved.progress.profile.upiId, 'hero@fam');

  // Reject non-image QR payload
  const badQr = updatePlayerUpi(saved.progress, { upiQrDataUrl: 'javascript:alert(1)' });
  assert.equal(badQr.ok, false);
  assert.equal(badQr.progress.profile.upiQrDataUrl, null);

  // Accept data:image QR payload and preserve UPI ID
  const fakePng = 'data:image/png;base64,iVBORw0KGgo=';
  const savedQr = updatePlayerUpi(saved.progress, { upiQrDataUrl: fakePng });
  assert.equal(savedQr.ok, true);
  assert.equal(savedQr.progress.profile.upiId, 'hero@fam');
  assert.equal(savedQr.progress.profile.upiQrDataUrl, fakePng);

  // Allow clearing both
  const cleared = updatePlayerUpi(savedQr.progress, { upiId: '', upiQrDataUrl: null });
  assert.equal(cleared.ok, true);
  assert.equal(cleared.progress.profile.upiId, '');
  assert.equal(cleared.progress.profile.upiQrDataUrl, null);
});
