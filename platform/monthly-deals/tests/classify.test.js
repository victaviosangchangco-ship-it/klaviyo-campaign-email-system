'use strict';
const test = require('node:test');
const assert = require('node:assert');
const H = require('./helpers');
const M = require('../src');

const cls = (items, o = {}) => M.classify(items, { live: { rows: o.rows || [] }, products: o.products || {}, decisions: o.decisions || {}, deskPublic: o.desk || [] }).items;
const one = (it, o) => cls([it], o)[0];
const ALL = { _global: { netsuiteChecked: true, playbookCrosscheck: true } };

test('golden: classification reproduces the verified v1 dataset exactly (24 of 24)', async () => {
  const ing = await M.ingest(require('path').join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  const out = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: { _global: { playbookCrosscheck: true } } });
  const v1 = H.J('expected-dataset-v1.json').items;
  for (const it of out.items) {
    const o = v1.find((x) => x.sku === it.sku);
    assert.strictEqual(it.status, o.status, it.sku);
    assert.strictEqual(it.dealText, o.dealText); assert.strictEqual(it.rrpText, o.rrpText); assert.strictEqual(it.label, o.label);
    assert.deepStrictEqual(it.reasons.map((r) => r.split(':')[0]), o.reasons.map((r) => r.split(':')[0]), it.sku);
  }
  assert.deepStrictEqual(out.summary.RDD, { total: 13, EXCLUDE: 1, HOLD: 6, PENDING_CONFIRMATION: 5, PRICE_MATCHED: 1, COMMERCIALLY_VERIFIED: 0 });
});

test('a matching website price alone is PRICE_MATCHED, never commercially verified', () => {
  const it = one(H.item(), { rows: [H.liveRow('T-001')] });
  assert.strictEqual(it.tier, 'PRICE_MATCHED'); assert.strictEqual(it.status, 'OK'); assert.strictEqual(it.commercial, 'NOT_APPROVED');
  assert.ok(it.commercialBlockers.some((b) => b.startsWith('PRICE_OF_RECORD_UNCHECKED')));
  assert.ok(it.commercialBlockers.some((b) => b.startsWith('PLAYBOOK_NOT_CROSSCHECKED')));
});

test('commercially verified needs label approval, price of record and Playbook cross-check, with a reference price', () => {
  const clean = H.item({ label: 9, maxDiscount: 10, rrp: 110 }); // label equals neither gap nor tier trouble: gap 9.1, label 9
  assert.strictEqual(one(clean, { rows: [H.liveRow('T-001')], decisions: ALL }).tier, 'COMMERCIALLY_VERIFIED');
  const g = { ...ALL, _global: { netsuiteChecked: false, playbookCrosscheck: true } };
  assert.strictEqual(one(clean, { rows: [H.liveRow('T-001')], decisions: g }).tier, 'PRICE_MATCHED');
});

test('price discrepancy: website below list is PENDING_CONFIRMATION (rendered as hold) and the list price is never replaced', () => {
  const it = one(H.item(), { rows: [H.liveRow('T-001', { product: { calculatedPrice: 90 }, storefront: { price: 90 } })] });
  assert.strictEqual(it.tier, 'PENDING_CONFIRMATION'); assert.strictEqual(it.status, 'HOLD');
  assert.ok(it.reasons[0].startsWith('LIVE_PRICE_DIFFERS')); assert.strictEqual(it.deal, 100); assert.strictEqual(it.dealText, '$100.00');
});

test('releasing a price hold by decision adds a blocker so it cannot become commercially verified', () => {
  const it = one(H.item(), { rows: [H.liveRow('T-001', { product: { calculatedPrice: 90 } })], decisions: { ...ALL, 'T-001': { use: 'list', by: 'x', date: 'd', labelApproved: true } } });
  assert.strictEqual(it.status, 'OK'); assert.strictEqual(it.tier, 'PRICE_MATCHED');
  assert.ok(it.commercialBlockers.some((b) => b.startsWith('WEBSITE_PRICE_STILL_DIFFERS')));
});

test('use:exclude removes an item; not found, out of stock and not buyable are HOLD', () => {
  assert.strictEqual(one(H.item(), { rows: [H.liveRow('T-001')], decisions: { 'T-001': { use: 'exclude' } } }).tier, 'EXCLUDE');
  assert.strictEqual(one(H.item(), { rows: [] }).tier, 'HOLD');
  assert.strictEqual(one(H.item(), { rows: [H.liveRow('T-001', { product: { inventoryLevel: 0 } })] }).tier, 'HOLD');
  assert.strictEqual(one(H.item(), { rows: [H.liveRow('T-001', { product: { isVisible: false } })] }).tier, 'HOLD');
});

test('missing reference price: no strike-through is invented and commercial verification is blocked', () => {
  const it = one(H.item({ rrp: null, rrpText: null }), { rows: [H.liveRow('T-001')], decisions: ALL });
  assert.strictEqual(it.tier, 'PRICE_MATCHED');
  assert.ok(it.commercialBlockers.some((b) => b.startsWith('NO_REFERENCE_PRICE')));
  const claim = M.discounts.customerClaim(it);
  assert.strictEqual(claim.strike, null); assert.strictEqual(claim.publishable, false);
});

test('incorrect label relationships are flagged for internal review (gap, tier, deeper-than-tier) and block verification', () => {
  const it = one(H.item({ deal: 80, dealText: '$80.00', rrp: 120, label: 15, maxDiscount: 10 }), { rows: [H.liveRow('T-001', { product: { calculatedPrice: 80 } })], decisions: ALL });
  const f = it.flags.join(' | ');
  assert.match(f, /LABEL_VS_RRP/); assert.match(f, /LABEL_ABOVE_TIER/); assert.match(f, /DEAL_DEEPER_THAN_TIER/);
  assert.strictEqual(it.tier, 'PRICE_MATCHED');
  assert.strictEqual(one(H.item({ deal: 80, dealText: '$80.00', rrp: 120, label: 15, maxDiscount: 10 }), { rows: [H.liveRow('T-001', { product: { calculatedPrice: 80 } })], decisions: { ...ALL, 'T-001': { labelApproved: true } } }).tier, 'COMMERCIALLY_VERIFIED');
});

test('internal discrepancy maths matches the audited figures (calculation for detection only)', () => {
  const d = M.discounts.internalDiscrepancies(H.item({ deal: 929, rrp: 980, label: 14, maxDiscount: 10 }));
  assert.strictEqual(d.rrpImpliedPct, 5.2); assert.strictEqual(d.labelMinusGap, 8.8); assert.strictEqual(d.labelAboveTier, true); assert.strictEqual(d.dealDeeperThanTier, false);
});

test('product identity conflicts stay EXCLUDED until a decision records they are the same item', () => {
  const rows = [H.liveRow('WCSPCR2')];
  const it = H.item({ sku: 'WCSPCR2', brand: 'SC' });
  assert.strictEqual(one(it, { rows }).tier, 'EXCLUDE');
  assert.strictEqual(one(it, { rows, decisions: { WCSPCR2: { identity: 'same' } } }).tier, 'PRICE_MATCHED');
});

test('excluded rows from ingest (zero tier, duplicate, out of scope) stay excluded', () => {
  const it = one(H.item({ excludeReason: 'ZERO_TIER' }), { rows: [H.liveRow('T-001')] });
  assert.strictEqual(it.tier, 'EXCLUDE'); assert.strictEqual(it.status, 'EXCLUDE');
});

test('desk deals without a catalogue record are HOLD and carry no invented RRP', () => {
  const it = one(H.item({ sku: 'DESK-1400-WB', kind: 'desk', rrp: null, rrpText: null, deal: 424.95, dealText: '$424.95' }), { desk: [{ sku: 'SSDW14W', price: 399 }] });
  assert.strictEqual(it.tier, 'HOLD'); assert.ok(it.reasons.some((r) => r.startsWith('NO_CATALOG_RECORD'))); assert.ok(it.reasons.some((r) => r.startsWith('NO_RRP')));
  assert.strictEqual(it.deskCandidates.dealMinusHighestLive, 25.95);
});

test('missing coupon information is flagged and never invented', () => {
  const it = one(H.item(), { rows: [H.liveRow('T-001')] });
  assert.ok(it.flags.includes('EMAIL_CODE_BLANK')); assert.strictEqual(it.emailCode, null);
});

test('low stock is flagged but not blocking', () => {
  const it = one(H.item(), { rows: [H.liveRow('T-001', { product: { inventoryLevel: 4 } })] });
  assert.ok(it.flags.some((f) => f.startsWith('LOW_STOCK'))); assert.strictEqual(it.status, 'OK');
});
