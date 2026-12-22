import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildWhatsAppCardShareUrl,
  CARD_TEMPLATES,
  claimReceivedCardGift,
  DEFAULT_GREETINGS_STATE,
  GREETING_UI_COPY,
  recordSentCard,
  unlockPremiumCardTemplate,
  updateGreetingPrivacy,
} from './greetingsData.ts';

test('all greeting languages have complete UI copy and templates include free + premium', () => {
  for (const lang of ['en', 'hi', 'hinglish', 'es'] as const) {
    assert.ok(GREETING_UI_COPY[lang].headerTitle.length > 0);
    assert.ok(GREETING_UI_COPY[lang].sendCardBtn.length > 0);
    assert.ok(GREETING_UI_COPY[lang].privacyCardsTitle.length > 0);
  }
  assert.ok(CARD_TEMPLATES.some((t) => !t.premium), 'Must have free card templates');
  assert.ok(CARD_TEMPLATES.some((t) => t.premium), 'Must have optional premium templates');
  assert.ok(CARD_TEMPLATES.some((t) => t.isVideoStyle), 'Must have animated video style templates');
});

test('unlockPremiumCardTemplate deducts coins & gems and blocks insufficient balance', () => {
  const prem = CARD_TEMPLATES.find((t) => t.premium)!;
  const fail = unlockPremiumCardTemplate(DEFAULT_GREETINGS_STATE, prem.id, 10, 0);
  assert.equal(fail.ok, false);
  assert.equal(fail.remainingCoins, 10);

  const ok = unlockPremiumCardTemplate(DEFAULT_GREETINGS_STATE, prem.id, 500, 50);
  assert.equal(ok.ok, true);
  assert.equal(ok.remainingCoins, 500 - prem.costCoins);
  assert.equal(ok.remainingGems, 50 - prem.costGems);
  assert.ok(ok.state.unlockedPremiumIds.includes(prem.id));
});

test('claimReceivedCardGift awards starter gift once and prevents double claim', () => {
  const first = claimReceivedCardGift(DEFAULT_GREETINGS_STATE, 'starter_santa_welcome');
  assert.equal(first.ok, true);
  assert.equal(first.coinsAwarded, 50);

  const second = claimReceivedCardGift(first.state, 'starter_santa_welcome');
  assert.equal(second.ok, false);
  assert.equal(second.coinsAwarded, 0);
});

test('recordSentCard, updateGreetingPrivacy, and buildWhatsAppCardShareUrl work correctly', () => {
  const sent = recordSentCard(DEFAULT_GREETINGS_STATE, {
    templateId: 'xmas_snow_magic',
    category: 'christmas',
    title: 'Snowy Village Christmas',
    message: 'Merry Christmas!',
    fromName: 'Santa Hero',
    toName: 'Aarav',
    emoji: '🎄',
    gradient: 'from-[#7f1d1d] to-[#0c1830]',
    effect: 'snow',
    stickerEmoji: '🎅',
    photoDataUrl: null,
    voiceDataUrl: null,
    musicTrackId: 'jingle_bells',
    giftId: 'gift_bell',
    giftEmoji: '🔔',
    giftName: 'Golden Bell (+50c)',
    giftCoinsValue: 50,
    isVideoStyle: false,
    language: 'hinglish',
  });
  assert.equal(sent.sentCards.length, 1);
  assert.equal(sent.sentCards[0].toName, 'Aarav');

  const priv = updateGreetingPrivacy(sent, { whoCanSendCards: 'friends', whoCanSendGifts: 'nobody', autoMuteVoice: true });
  assert.equal(priv.privacy.whoCanSendCards, 'friends');
  assert.equal(priv.privacy.whoCanSendGifts, 'nobody');
  assert.equal(priv.privacy.autoMuteVoice, true);

  const wa = buildWhatsAppCardShareUrl({
    title: 'Happy Diwali',
    toName: 'Riya',
    message: 'Shubh Deepawali!',
    giftName: 'Surprise Box (+30c)',
    emoji: '🪔',
    upiId: '7018288434@fam',
    upiAmountInr: 101,
  });
  assert.ok(wa.startsWith('https://wa.me/?text='));
  const decodedWa = decodeURIComponent(wa);
  assert.ok(decodedWa.includes('Shubh Deepawali!'));
  assert.ok(decodedWa.includes('7018288434@fam'));
  assert.ok(decodedWa.includes('Send Gift Money'));
  assert.ok(decodedWa.includes('101'));
});
