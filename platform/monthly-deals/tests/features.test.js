'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const H = require('./helpers');
const M = require('../src');
const hero = require('../src/assets/hero');
const { evaluateOffer } = require('../src/offers/emailOffer');
const { validateCalendarRow, validateCalendar } = require('../src/calendar/validate');

const RDD_HERO = 'https://ik.imagekit.io/5jjsemhse/rdd/monthly-deals/rdd-monthly-deals-hero-v1.png';
const WHEN = { by: 'owner', date: '2026-11-26', reason: 'test' };

// ---------- hero asset workflow ----------
test('hero: valid versioned ImageKit and Vercel URLs are accepted; others are rejected with reasons', () => {
  assert.strictEqual(hero.validateHeroUrl('RDD', RDD_HERO).ok, true);
  assert.strictEqual(hero.validateHeroUrl('SS', 'https://assets-ss-x1.vercel.app/hero/ss-hero-v2.jpg').ok, true);
  const bad = (b, u, code) => { const r = hero.validateHeroUrl(b, u); assert.ok(r.problems.includes(code), `${u} -> ${r.problems}`); };
  bad('RDD', 'http://ik.imagekit.io/5jjsemhse/rdd/x-v1.png', 'NOT_HTTPS');
  bad('RDD', 'https://ik.imagekit.io/5jjsemhse/ss/x-v1.png', 'HOST_OR_BRAND_FOLDER_NOT_APPROVED'); // another brand's folder
  bad('RDD', 'https://ik.imagekit.io/otheraccount/rdd/x-v1.png', 'HOST_OR_BRAND_FOLDER_NOT_APPROVED');
  bad('RDD', 'https://example.invalid/x-v1.png', 'HOST_OR_BRAND_FOLDER_NOT_APPROVED');
  bad('RDD', 'https://ik.imagekit.io/5jjsemhse/rdd/x.png', 'NOT_VERSIONED');
  bad('RDD', 'https://ik.imagekit.io/5jjsemhse/rdd/x-v1.pdf', 'NOT_AN_IMAGE_FILE');
  bad('RDD', 'https://ik.imagekit.io/5jjsemhse/rdd/x-v1.png?x=1', 'HAS_QUERY_OR_FRAGMENT');
  bad('RDD', 'not a url', 'NOT_A_URL');
});

test('hero: replacement needs a new, newer version; history is kept; the input is never modified', () => {
  const h0 = { labels: {}, heroes: { RDD: RDD_HERO } };
  const snapshot = JSON.stringify(h0);
  const v2 = RDD_HERO.replace('-v1.', '-v2.');
  const h1 = hero.registerHero(h0, 'RDD', v2, WHEN);
  assert.strictEqual(h1.heroes.RDD, v2); assert.strictEqual(h1.heroHistory.RDD.length, 1); assert.deepStrictEqual([h1.heroHistory.RDD[0].from, h1.heroHistory.RDD[0].to], [RDD_HERO, v2]);
  assert.strictEqual(JSON.stringify(h0), snapshot, 'input unchanged');
  assert.throws(() => hero.registerHero(h1, 'RDD', RDD_HERO, WHEN), (e) => e.code === 'HERO_URL_REUSED');
  assert.throws(() => hero.registerHero(h1, 'RDD', v2, WHEN), (e) => e.code === 'HERO_URL_REUSED');
  assert.throws(() => hero.registerHero(h1, 'RDD', RDD_HERO.replace('-v1.', '-v1b.'), WHEN), (e) => e.code === 'HERO_URL_REJECTED');
  assert.throws(() => hero.registerHero(h0, 'RDD', RDD_HERO.replace('-v1.', '-v0.'), WHEN), (e) => e.code === 'HERO_VERSION_NOT_NEWER');
  assert.throws(() => hero.registerHero(h0, 'RDD', v2, {}), (e) => e.code === 'HERO_CHANGE_UNDOCUMENTED');
});

test('hero: verification is per URL; a replacement clears it; status needs HTTP 200 and an image type', () => {
  let h = hero.registerHero({ heroes: {} }, 'RDD', RDD_HERO, WHEN);
  assert.strictEqual(hero.heroStatus(h, 'RDD').ok, false);
  h = hero.recordHeroVerification(h, 'RDD', { url: RDD_HERO, httpStatus: 200, contentType: 'image/png', checkedAt: 'x' });
  assert.strictEqual(hero.heroStatus(h, 'RDD').ok, true);
  assert.strictEqual(hero.heroStatus(hero.recordHeroVerification(h, 'RDD', { url: RDD_HERO, httpStatus: 404, contentType: 'text/html', checkedAt: 'x' }), 'RDD').ok, false);
  const h2 = hero.registerHero(h, 'RDD', RDD_HERO.replace('-v1.', '-v2.'), WHEN);
  assert.strictEqual(hero.heroStatus(h2, 'RDD').ok, false, 'new URL is unverified until verified');
});

test('hero: monthly manifest input applies every brand and requires a month', () => {
  const m = { month: '2026-12', heroes: { RDD: { url: RDD_HERO, by: 'a', date: 'd' }, SC: { url: 'https://ik.imagekit.io/5jjsemhse/sc/monthly-deals/sc-monthly-deals-hero-v1.png', by: 'a', date: 'd' } } };
  const h = hero.applyHeroManifest({ heroes: {} }, m);
  assert.strictEqual(Object.keys(h.heroes).length, 2); assert.match(h.heroHistory.SC[0].reason, /2026-12/);
  assert.throws(() => hero.applyHeroManifest({}, { heroes: {} }), /HERO_MANIFEST_INVALID/);
});

test('hero: a replaced hero flows through the renderer; a missing hero is flagged as a local path', async () => {
  const ing = await M.ingest(path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  const cl = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: {} });
  const hosted = H.J('hosted-assets.json');
  const newHero = hosted.heroes.SS.replace('-v1.', '-v2.');
  const replaced = hero.registerHero(hosted, 'SS', newHero, WHEN);
  const base = { brand: 'SS', items: cl.items, products: H.J('product-data.json'), notes: ing.notes, decisions: {}, provenance: ing.provenance };
  const r = M.buildCampaign({ ...base, hosted: replaced });
  assert.ok(r.html.includes(newHero)); assert.ok(!r.html.includes(hosted.heroes.SS + '"'));
  const none = M.buildCampaign({ ...base, hosted: { labels: hosted.labels, heroes: {} } });
  assert.ok(none.placeholders.localPaths >= 1, 'unhosted hero falls back to a local path and is detected');
  assert.strictEqual(none.gates.find((g) => g.id === 'G16_HERO_ASSET').pass, false);
});

// ---------- email-only offer ----------
const rec = (o = {}) => ({ code: 'MDEAL10X', copy: 'Email subscribers: use the code at checkout.', validFrom: '2026-12-01', validTo: '2026-12-08', approvedBy: 'owner', approvedAt: '2026-11-30', couponVerified: true, ...o });
const shown = (o = {}) => H.item({ status: 'OK', tier: 'PRICE_MATCHED', emailCode: 'SOMECODE', ...o });

test('offer: hidden with no approved record, even when the workbook column has a code', () => {
  const r = evaluateOffer({ brand: 'RDD', items: [shown()], decisions: {} });
  assert.strictEqual(r.visible, false); assert.ok(r.reasons.includes('NO_APPROVED_RECORD'));
});

test('offer: hidden when the workbook Email code column is blank, even with an approved record', () => {
  const r = evaluateOffer({ brand: 'RDD', items: [shown({ emailCode: null })], decisions: { emailOffer: { RDD: rec() } } });
  assert.strictEqual(r.visible, false); assert.ok(r.reasons.includes('NO_EMAIL_CODE_IN_WORKBOOK_COLUMN'));
});

test('offer: visible only for a complete, verified, non-reserved record', () => {
  assert.strictEqual(evaluateOffer({ brand: 'RDD', items: [shown()], decisions: { emailOffer: { RDD: rec() } } }).visible, true);
  const why = (o) => evaluateOffer({ brand: 'RDD', items: [shown()], decisions: { emailOffer: { RDD: rec(o) } } }).reasons;
  assert.ok(why({ couponVerified: false }).includes('COUPON_NOT_VERIFIED'));
  assert.ok(why({ approvedBy: '' }).includes('MISSING_APPROVEDBY'));
  assert.ok(why({ code: 'RDDBF26' }).includes('RESERVED_BLACK_FRIDAY_CODE'));
  assert.ok(why({ code: 'ssbf26' }).includes('CODE_FORMAT_INVALID'));
  assert.ok(why({ code: 'bad code' }).includes('CODE_FORMAT_INVALID'));
  assert.ok(why({ validFrom: '2026-12-09' }).includes('VALIDITY_DATES_INVALID'));
  assert.ok(evaluateOffer({ brand: 'SS', items: [shown({ brand: 'SS' })], decisions: { emailOffer: { RDD: rec() } } }).reasons.includes('NO_APPROVED_RECORD'), 'another brand\'s record is never used');
});

test('offer: renders the approved wording verbatim after the offer banner, and never in the default build', async () => {
  const ing = await M.ingest(path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  const cl = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: {} });
  const items = cl.items.map((i) => (i.sku === 'EXPBAR04GRE' ? { ...i, emailCode: 'SOMECODE' } : i)); // simulate a code in the workbook column
  const base = { brand: 'SS', items, products: H.J('product-data.json'), hosted: H.J('hosted-assets.json'), notes: ing.notes, provenance: ing.provenance };
  const none = M.buildCampaign({ ...base, decisions: {} });
  assert.ok(!none.html.includes('data-field="email_offer"')); assert.strictEqual(none.offer.visible, false);
  const on = M.buildCampaign({ ...base, decisions: { emailOffer: { SS: rec() } } });
  assert.ok(on.applied.includes('email_offer')); assert.ok(on.html.includes('Email subscribers: use the code at checkout.')); assert.ok(on.html.includes('MDEAL10X'));
  assert.ok(on.html.indexOf('data-field="email_offer"') < on.html.indexOf('line-through'), 'sits above the product cards');
  assert.strictEqual(on.reviewOnly, true);
});

// ---------- Deal page ----------
test('deal page: applied only on the brand\'s own site; another brand\'s URL is ignored', async () => {
  const ing = await M.ingest(path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  const cl = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: {} });
  const base = { items: cl.items, products: H.J('product-data.json'), hosted: H.J('hosted-assets.json'), notes: ing.notes, provenance: ing.provenance };
  const ev = H.J('../evidence/deal-pages-2026-11-26.json').brands;
  const ok = M.buildCampaign({ ...base, brand: 'RDD', decisions: { brands: { RDD: ev.RDD } } });
  assert.ok(ok.applied.includes('deal_page_hero')); assert.strictEqual(ok.gates.find((g) => g.id === 'G15_DEAL_PAGE').pass, true);
  const cross = M.buildCampaign({ ...base, brand: 'RDD', decisions: { brands: { RDD: { dealPageUrl: ev.SS.dealPageUrl, dealPageVerified: ev.SS.dealPageVerified } } } });
  assert.deepStrictEqual(cross.applied, []); assert.strictEqual(cross.gates.find((g) => g.id === 'G15_DEAL_PAGE').pass, false);
});

test('deal page: the verified evidence fixture covers all three brands with HTTP 200', () => {
  const ev = H.J('../evidence/deal-pages-2026-11-26.json').brands;
  for (const b of ['RDD', 'SS', 'SC']) { assert.strictEqual(ev[b].dealPageVerified.httpStatus, 200); assert.match(ev[b].dealPageUrl, /^https:\/\/.+\/deals\/$/); }
});

// ---------- calendar validation ----------
const row = (o = {}) => ({ campaign_id: 'RDD-2026-MDEAL-12', brand: 'RDD', cadence: 'monthly-deals', scheduled_date: '2026-12-08', subject_line: 'Monthly Deals from Retail Display Direct', preview_text: 'A short list of favourites this month', audience_type: 'segment', audience_name: 'Example', status: 'pending', ...o });
const NOW = Date.parse('2026-11-26T00:00:00Z');
const codes = (r) => r.issues.map((i) => i.code);

test('calendar: a complete Monthly Deals row validates', () => {
  const r = validateCalendarRow(row(), { now: NOW, decisions: { _global: { month: '2026-12', goLiveDate: '2026-12-08' } } });
  assert.strictEqual(r.ok, true, JSON.stringify(r.issues));
});

test('calendar: wrong id, brand, cadence, month, date, subject, preview, audience and status are each caught', () => {
  const t = (o, code, d = {}) => assert.ok(codes(validateCalendarRow(row(o), { now: NOW, decisions: d })).includes(code), code);
  t({ campaign_id: 'RDD-2026-38' }, 'CAMPAIGN_ID_FORMAT');
  t({ brand: 'SS' }, 'BRAND_ID_MISMATCH');
  t({ brand: 'STACK', campaign_id: 'STACK-2026-MDEAL-12' }, 'BRAND_INVALID');
  t({ cadence: 'weekly' }, 'CADENCE_NOT_MONTHLY_DEALS');
  t({ scheduled_date: '2027-01-08' }, 'DATE_OUTSIDE_CAMPAIGN_MONTH');
  t({ scheduled_date: 'soon' }, 'SCHEDULED_DATE_INVALID');
  t({ scheduled_date: '2026-12-09' }, 'DATE_DIFFERS_FROM_GO_LIVE', { _global: { goLiveDate: '2026-12-08' } });
  t({ subject_line: '' }, 'SUBJECT_MISSING');
  t({ preview_text: '' }, 'PREVIEW_TEXT_MISSING');
  t({ preview_text: 'Monthly Deals from Retail Display Direct' }, 'PREVIEW_EQUALS_SUBJECT');
  t({ audience_name: '' }, 'AUDIENCE_MISSING');
  t({ status: 'sent' }, 'STATUS_NOT_PENDING');
  t({ subject_line: 'Save 15% this month' }, 'SUBJECT_CLAIM_UNAPPROVED');
  t({ scheduled_date: '2026-11-20' }, 'DATE_OUTSIDE_CAMPAIGN_MONTH');
});

test('calendar: an expired Spend and Save window and a past date are flagged; one row per brand per month', () => {
  const past = validateCalendarRow(row({ campaign_id: 'RDD-2026-MDEAL-11', scheduled_date: '2026-11-27' }), { now: Date.parse('2026-12-05T00:00:00Z') });
  assert.ok(codes(past).includes('PROMOTION_EXPIRED')); assert.ok(codes(past).includes('DATE_IN_THE_PAST'));
  const dup = validateCalendar([row(), row({ subject_line: 'Another subject' })], { now: NOW });
  assert.ok(codes(dup).includes('DUPLICATE_BRAND_MONTH')); assert.strictEqual(dup.ok, false);
  assert.strictEqual(validateCalendar([row(), row({ campaign_id: 'SS-2026-MDEAL-12', brand: 'SS' })], { now: NOW }).ok, true);
});

test('calendar validation never writes: the module exports no create, update or write function', () => {
  assert.deepStrictEqual(Object.keys(require('../src/calendar/validate')).sort(), ['campaignId', 'validateCalendar', 'validateCalendarRow']);
});
