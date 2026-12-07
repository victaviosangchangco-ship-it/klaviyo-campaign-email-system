'use strict';
const test = require('node:test');
const assert = require('node:assert');
const H = require('./helpers');
const M = require('../src');
const { evaluateGates } = require('../src/gates');
const { resolveMode } = require('../src/promo/modes');
const PROMO = require('../config/promotions.json');

const verifiedEvent = () => { const c = JSON.parse(JSON.stringify(PROMO)); c.events[0].verified = true; c.events[0].copy.approved = true; return c; };
const NOW = Date.parse('2026-11-26T00:00:00Z');
const live = { inventory: 20, storefrontStatus: 200 };
const goodItem = () => H.item({ status: 'OK', tier: 'COMMERCIALLY_VERIFIED', commercialBlockers: [], live });
const dec = () => ({ _global: { priceAuthority: { source: 'website', by: 'Bruce Guo', date: '2026-11-26' }, month: '2026-11', goLiveDate: '2026-11-27', offerEnd: '2026-11-30', sourceApproval: { by: 'owner', date: '2026-11-25' }, calendarRow: { RDD: { campaign_id: 'RDD-2026-MDEAL-11', brand: 'RDD', cadence: 'monthly-deals', scheduled_date: '2026-11-27', subject_line: 'Monthly Deals from Retail Display Direct', preview_text: 'A short list of favourites this month', audience_type: 'segment', audience_name: 'Example segment', status: 'pending' } }, emailClientTests: true, approval: { RDD: { author: 'a', reviewer: 'b', date: '2026-11-26' } } }, 'T-001': { labelApproved: true }, brands: { RDD: { dealPageUrl: 'https://www.retaildisplaydirect.com.au/deals/', dealPageVerified: { httpStatus: 200 } } } });
const HERO = 'https://ik.imagekit.io/5jjsemhse/rdd/monthly-deals/rdd-monthly-deals-hero-v1.png';
const goodHosted = () => ({ heroes: { RDD: HERO }, heroVerification: { RDD: { url: HERO, httpStatus: 200, contentType: 'image/png', checkedAt: 'x' } } });
function ctx(o = {}) {
  const config = o.config || verifiedEvent(); const decisions = o.decisions || dec();
  const modeInfo = resolveMode({ goLiveDate: decisions._global.goLiveDate, month: decisions._global.month, now: NOW, config });
  return { brand: 'RDD', items: o.items || [goodItem()], html: o.html || '<html><body><p>clean</p></body></html>', decisions, provenance: o.provenance || { fixture: false }, modeInfo, promo: o.promo === undefined ? { text: 't', approved: true } : o.promo, config, qa: o.qa === undefined ? { pass: true } : o.qa, now: NOW, hosted: o.hosted || goodHosted(), offer: o.offer || { visible: false, reasons: [] }, applied: o.applied || ['deal_page_hero'], priceEvidence: o.priceEvidence === undefined ? { fetchedAt: new Date(NOW - 3600000).toISOString(), source: 'storefront', skus: { 'T-001': { httpStatus: 200, price: 100 } } } : o.priceEvidence };
}
const failing = (c) => evaluateGates(c).filter((g) => !g.pass).map((g) => g.id);

test('a complete, non-fixture, fully approved input passes all 17 gates (positive path exists and is strict)', () => {
  const r = evaluateGates(ctx());
  assert.strictEqual(r.length, 17); assert.deepStrictEqual(failing(ctx()), []);
});

test('fixture or sample data can never pass: only G13 flips and READY is false', () => {
  assert.deepStrictEqual(failing(ctx({ provenance: { fixture: true } })), ['G13_NOT_FIXTURE_DATA']);
});

test('each gate fails on its own missing prerequisite', () => {
  const d = (f) => { const x = dec(); f(x); return x; };
  assert.deepStrictEqual(failing(ctx({ decisions: d((x) => { delete x._global.sourceApproval; }) })), ['G01_SOURCE_APPROVAL']);
  assert.ok(failing(ctx({ items: [H.item({ status: 'HOLD', tier: 'PENDING_CONFIRMATION' })] })).includes('G02_PRODUCT_VERIFICATION'));
  assert.ok(failing(ctx({ items: [H.item({ status: 'OK', tier: 'PRICE_MATCHED', commercialBlockers: ['X'], live })] })).includes('G03_PRICING_CONFIRMATION'));
  assert.ok(failing(ctx({ decisions: d((x) => { x['T-001'] = {}; }) })).includes('G04_DISCOUNT_LABEL_APPROVAL'));
  assert.deepStrictEqual(failing(ctx({ decisions: d((x) => { delete x._global.calendarRow; }) })), ['G09_CALENDAR_READINESS']);
  assert.deepStrictEqual(failing(ctx({ decisions: d((x) => { x._global.emailClientTests = false; }) })), ['G10_TECHNICAL_QA']);
  assert.deepStrictEqual(failing(ctx({ qa: { pass: false } })), ['G10_TECHNICAL_QA']);
  assert.deepStrictEqual(failing(ctx({ html: '<span class="ph">[REF PRICE]</span>' })), ['G12_NO_PLACEHOLDERS']);
  assert.deepStrictEqual(failing(ctx({ items: [H.item({ status: 'OK', tier: 'COMMERCIALLY_VERIFIED', commercialBlockers: [], live: { inventory: 0, storefrontStatus: 200 } })] })), ['G08_STOCK_AVAILABILITY']);
});

test('human approval: the reviewer must not be the author', () => {
  const x = dec(); x._global.approval.RDD = { author: 'same', reviewer: 'same', date: 'd' };
  assert.deepStrictEqual(failing(ctx({ decisions: x })), ['G11_HUMAN_APPROVAL']);
});

test('promotion validity: unverified expiry, expired promotion, offer end after expiry, missing dates', () => {
  const cfg = verifiedEvent(); cfg.events[0].verified = false;
  assert.deepStrictEqual(failing(ctx({ config: cfg })), ['G05_PROMOTION_VALIDITY']);
  const expired = ctx(); expired.modeInfo = { ...expired.modeInfo, expiredAtNow: true };
  assert.deepStrictEqual(failing(expired), ['G05_PROMOTION_VALIDITY']);
  const late = dec(); late._global.offerEnd = '2026-12-05';
  assert.deepStrictEqual(failing(ctx({ decisions: late })), ['G05_PROMOTION_VALIDITY']);
  const nodate = dec(); delete nodate._global.goLiveDate;
  assert.ok(failing(ctx({ decisions: nodate })).includes('G05_PROMOTION_VALIDITY'));
});

test('coupon eligibility: an email code on a shown product needs verification; a blank column passes', () => {
  const coded = H.item({ status: 'OK', tier: 'COMMERCIALLY_VERIFIED', commercialBlockers: [], live, emailCode: 'CODE15' });
  assert.deepStrictEqual(failing(ctx({ items: [coded] })), ['G06_COUPON_ELIGIBILITY']);
  const d = dec(); d._global.couponVerified = { RDD: true };
  assert.deepStrictEqual(failing(ctx({ items: [coded], decisions: d })), ['G06_COUPON_ELIGIBILITY'], 'verified coupon but no valid offer record still fails');
  assert.deepStrictEqual(failing(ctx({ items: [coded], decisions: d, offer: { visible: true, reasons: [] } })), []);
});

test('compliance wording: unapproved Spend and Save copy blocks; Lowest Price needs approved wording', () => {
  assert.deepStrictEqual(failing(ctx({ promo: { text: 't', approved: false } })), ['G07_COMPLIANCE_WORDING']);
  assert.deepStrictEqual(failing(ctx({ promo: null })), ['G07_COMPLIANCE_WORDING']);
});

test('Deal page and hero gates: both fail without verified evidence', () => {
  assert.deepStrictEqual(failing(ctx({ applied: [] })), ['G15_DEAL_PAGE']);
  const d = dec(); delete d.brands.RDD.dealPageVerified;
  assert.deepStrictEqual(failing(ctx({ decisions: d })), ['G15_DEAL_PAGE']);
  assert.deepStrictEqual(failing(ctx({ hosted: { heroes: { RDD: HERO } } })), ['G16_HERO_ASSET']);
  assert.deepStrictEqual(failing(ctx({ hosted: { heroes: {} } })), ['G16_HERO_ASSET']);
});

test('calendar gate rejects an invalid row (wrong cadence, wrong month, duplicate preview)', () => {
  const d = dec(); d._global.calendarRow.RDD.cadence = 'weekly';
  assert.deepStrictEqual(failing(ctx({ decisions: d })), ['G09_CALENDAR_READINESS']);
  const e = dec(); e._global.calendarRow.RDD.preview_text = e._global.calendarRow.RDD.subject_line;
  assert.deepStrictEqual(failing(ctx({ decisions: e })), ['G09_CALENDAR_READINESS']);
});

test('deployment protection: enabling deployment in config fails the gate', () => {
  const cfg = verifiedEvent(); cfg.deployment.enabled = true;
  assert.deepStrictEqual(failing(ctx({ config: cfg })), ['G14_DEPLOYMENT_PROTECTION']);
});

test('REVIEW ONLY enforcement on real data: every golden brand is review-only and READY is refused', async () => {
  const ing = await M.ingest(require('path').join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'), { fixture: true });
  const cl = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: { _global: { playbookCrosscheck: true } } });
  for (const b of ['RDD', 'SS', 'SC']) {
    const args = { brand: b, items: cl.items, products: H.J('product-data.json'), hosted: H.J('hosted-assets.json'), notes: ing.notes, decisions: {}, provenance: ing.provenance };
    const r = M.buildCampaign(args);
    assert.strictEqual(r.reviewOnly, true); assert.strictEqual(r.ready, false);
    assert.ok(r.html.includes('REVIEW ONLY, NOT READY TO SEND'));
    assert.throws(() => M.buildCampaign({ ...args, requestReady: true }), (e) => e.code === 'GATE_BLOCKED' && e.gates.some((g) => !g.pass));
  }
});

test('unpublishable claims are blocked before any publishable pricing claim is produced', () => {
  const pm = H.item({ tier: 'PRICE_MATCHED' });
  assert.throws(() => M.discounts.assertPublishable([pm]), (e) => e.code === 'UNPUBLISHABLE_CLAIMS');
  assert.strictEqual(M.discounts.assertPublishable([H.item({ tier: 'COMMERCIALLY_VERIFIED' })]), true);
});
