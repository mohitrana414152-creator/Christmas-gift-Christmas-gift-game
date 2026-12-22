import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLiveCardShareUrl,
  buildMultiPlatformShareLinks,
  decodeSharedCardFromParam,
  encodeSharedCardToParam,
  generateAiPosterText,
  PUBLIC_SITE_URL,
  ShareableCardPayload,
} from './posterShare.ts';

test('shared card URL encoding round-trips Hindi, emojis, business info, and user UPI cleanly', () => {
  const payload: ShareableCardPayload = {
    purpose: 'business',
    category: 'christmas',
    title: 'शुभ क्रिसमस ऑफर · Sharma Sweets',
    message: 'सभी ग्राहकों को 20% छूट और ढेर सारी खुशियाँ! 🎄✨',
    fromName: 'Mohit',
    toName: 'All Customers',
    emoji: '🎄',
    stickerEmoji: '🎁',
    gradient: 'from-[#7f1d1d] via-[#14532d] to-[#0c1830]',
    effect: 'snow',
    language: 'hi',
    upiId: 'sharma@okaxis',
    upiAmountInr: 251,
    businessName: 'Sharma Sweets',
    businessPhone: '+91 9876543210',
    businessOffer: '20% Festive Off',
    eventDate: '25 Dec',
    eventTime: '6:00 PM',
    eventVenue: 'Main Market',
  };

  const encoded = encodeSharedCardToParam(payload);
  assert.ok(encoded.length > 20);
  const decoded = decodeSharedCardFromParam(encoded);
  assert.ok(decoded !== null);
  assert.equal(decoded.purpose, 'business');
  assert.equal(decoded.title, payload.title);
  assert.equal(decoded.message, payload.message);
  assert.equal(decoded.upiId, 'sharma@okaxis');
  assert.equal(decoded.upiAmountInr, 251);
  assert.equal(decoded.businessName, 'Sharma Sweets');
  assert.equal(decoded.businessPhone, '+91 9876543210');
  assert.equal(decoded.eventVenue, 'Main Market');
});

test('decodeSharedCardFromParam rejects invalid or corrupted strings safely', () => {
  assert.equal(decodeSharedCardFromParam(''), null);
  assert.equal(decodeSharedCardFromParam('!!!not-base64!!!'), null);
  assert.equal(decodeSharedCardFromParam('e30'), null); // "{}" missing title/message
});

test('buildMultiPlatformShareLinks generates real Render site links for WhatsApp, Telegram, Facebook, and Email', () => {
  const payload: ShareableCardPayload = {
    purpose: 'invitation',
    category: 'christmas',
    title: 'Christmas Party Invite',
    message: 'Join us for dinner and carols!',
    fromName: 'Riya',
    toName: 'Family',
    emoji: '🎉',
    stickerEmoji: '🎅',
    gradient: 'from-[#7f1d1d] via-[#14532d] to-[#0c1830]',
    effect: 'sparkles',
    language: 'en',
    upiId: 'riya@upi',
    eventDate: '25 Dec',
    eventTime: '7 PM',
    eventVenue: 'Rose Hall',
  };

  const url = buildLiveCardShareUrl(payload);
  assert.ok(url.startsWith(`${PUBLIC_SITE_URL}/?card=`));

  const links = buildMultiPlatformShareLinks(payload);
  assert.ok(links.whatsappUrl.startsWith('https://wa.me/?text='));
  assert.ok(links.telegramUrl.startsWith('https://t.me/share/url?url='));
  assert.ok(links.facebookUrl.startsWith('https://www.facebook.com/sharer/sharer.php?u='));
  assert.ok(links.emailUrl.startsWith('mailto:?subject='));
  assert.ok(decodeURIComponent(links.whatsappUrl).includes(PUBLIC_SITE_URL));
  assert.ok(decodeURIComponent(links.whatsappUrl).includes('riya@upi'));
});

test('generateAiPosterText generates varied captions across purposes and languages', () => {
  const biz0 = generateAiPosterText({
    purpose: 'business',
    lang: 'hinglish',
    businessName: 'Verma Textiles',
    businessOffer: '30% Flat Off',
    variationIndex: 0,
  });
  const biz1 = generateAiPosterText({
    purpose: 'business',
    lang: 'hinglish',
    businessName: 'Verma Textiles',
    businessOffer: '30% Flat Off',
    variationIndex: 1,
  });
  assert.ok(biz0.title.includes('Verma Textiles'));
  assert.ok(biz0.message.includes('30% Flat Off'));
  assert.notEqual(biz0.message, biz1.message);

  const invHi = generateAiPosterText({
    purpose: 'invitation',
    lang: 'hi',
    toName: 'अमित',
    eventDate: '25 दिसंबर',
    eventVenue: 'होटल ताज',
    variationIndex: 0,
  });
  assert.ok(invHi.title.includes('अमित'));
  assert.ok(invHi.message.includes('होटल ताज'));
});
