import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createProjectFromTemplate,
  createProjectFromVariation,
  detectCollageFromPrompt,
  detectLanguageFromPrompt,
  detectOccasionFromPrompt,
  detectSizeFromPrompt,
  extractRecipientFromPrompt,
  generateAiDesignVariations,
} from './aiDesigner';
import { CARD_SIZES, DEFAULT_FILTERS, OCCASIONS, STARTER_TEMPLATES } from './data';
import { buildFilterCss, getCollageSlotRects } from './renderer';

test('AI designer detects occasion, Hindi/English language, size, collage, and recipient', () => {
  assert.equal(detectOccasionFromPrompt('Royal Diwali celebration card'), 'diwali');
  assert.equal(detectOccasionFromPrompt('शादी का निमंत्रण कार्ड'), 'wedding');
  assert.equal(detectOccasionFromPrompt('Corporate client New Year greeting'), 'new_year');
  assert.equal(detectLanguageFromPrompt('शुभ दीपावली कार्ड'), 'hi');
  assert.equal(detectLanguageFromPrompt('Happy birthday in Hindi'), 'hi');
  assert.equal(detectLanguageFromPrompt('Merry Christmas family card'), 'en');
  assert.equal(detectSizeFromPrompt('WhatsApp status card'), 'whatsapp_status');
  assert.equal(detectSizeFromPrompt('Facebook banner'), 'facebook_post');
  assert.equal(detectSizeFromPrompt('Print 5x7 wedding invite'), 'print_portrait');
  assert.equal(detectCollageFromPrompt('4 photo family grid collage'), 'quad_grid');
  assert.equal(detectCollageFromPrompt('couple polaroid anniversary'), 'polaroid_stack');
  assert.equal(extractRecipientFromPrompt('Birthday card for Priya with confetti'), 'Priya');
});

test('generateAiDesignVariations returns 4 distinct editable variations and builds a valid project', () => {
  const vars = generateAiDesignVariations('Romantic couple polaroid anniversary card for Riya');
  assert.equal(vars.length, 4);
  assert.equal(vars[0].occasion, 'anniversary');
  assert.equal(vars[0].collageLayout, 'polaroid_stack');
  assert.ok(vars.every((v) => v.headline.length > 0 && v.body.length > 0));

  const project = createProjectFromVariation(vars[1]);
  assert.equal(project.occasion, 'anniversary');
  assert.ok(project.layers.length >= 4);
  assert.equal(project.collageSlots.length, 4);
});

test('every occasion has both English and Hindi ready-made messages', () => {
  assert.ok(OCCASIONS.length >= 11);
  for (const occ of OCCASIONS) {
    assert.ok(occ.messagesEn.length >= 3, `${occ.id} missing EN messages`);
    assert.ok(occ.messagesHi.length >= 3, `${occ.id} missing HI messages`);
  }
});

test('collage geometry and CSS photo filter builder return valid outputs', () => {
  assert.equal(getCollageSlotRects('single').length, 1);
  assert.equal(getCollageSlotRects('duo_side').length, 2);
  assert.equal(getCollageSlotRects('trio').length, 3);
  assert.equal(getCollageSlotRects('quad_grid').length, 4);
  assert.equal(getCollageSlotRects('polaroid_stack').length, 2);

  const css = buildFilterCss({ ...DEFAULT_FILTERS, brightness: 112, blur: 2 });
  assert.ok(css.includes('brightness(112%)'));
  assert.ok(css.includes('blur(2px)'));
});

test('starter templates build editable projects and card sizes cover all social & print targets', () => {
  assert.ok(STARTER_TEMPLATES.length >= 10);
  const p = createProjectFromTemplate(STARTER_TEMPLATES[0]);
  assert.ok(p.title.length > 0);
  assert.ok(p.layers.length >= 3);
  assert.ok(CARD_SIZES.some((s) => s.id === 'whatsapp_status'));
  assert.ok(CARD_SIZES.some((s) => s.id === 'instagram_post'));
  assert.ok(CARD_SIZES.some((s) => s.id === 'facebook_post'));
  assert.ok(CARD_SIZES.some((s) => s.isPrint));
});
