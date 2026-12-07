'use strict';
const test = require('node:test');
const assert = require('node:assert');
const H = require('./helpers');
const { diffLists, applySuppression } = require('../src/rollover/diff');
const period = require('../src/period');

const A = H.item({ sku: 'A' }), B = H.item({ sku: 'B' }), C = H.item({ sku: 'C' });

test('rollover: added, retained and dropped SKUs', () => {
  const d = diffLists([A, B], [B, C]);
  assert.deepStrictEqual(d.added.map((x) => x.sku), ['C']); assert.deepStrictEqual(d.retained.map((x) => x.sku), ['B']); assert.deepStrictEqual(d.dropped.map((x) => x.sku), ['A']);
  assert.deepStrictEqual(d.suppression, ['A']);
});

test('rollover: changed prices, labels, eligibility and bundle conditions are listed with before and after', () => {
  const prev = [H.item({ sku: 'A' }), H.item({ sku: 'D', kind: 'desk', listName: 'Desk with gift one' })];
  const curr = [H.item({ sku: 'A', deal: 90, label: 12, lowestPriceLabel: false, ssExclude: true, emailCode: 'X' }), H.item({ sku: 'D', kind: 'desk', listName: 'Desk with gift two' })];
  const d = diffLists(prev, curr);
  const f = (sku, field) => d.changed.find((x) => x.sku === sku && x.field === field);
  assert.deepStrictEqual([f('A', 'deal').from, f('A', 'deal').to], [100, 90]); assert.strictEqual(f('A', 'label').to, 12);
  assert.strictEqual(f('A', 'lowestPriceLabel').category, 'promotional eligibility'); assert.ok(f('A', 'ssExclude')); assert.ok(f('A', 'emailCode'));
  assert.strictEqual(f('D', 'listName').category, 'bundle conditions / description');
});

test('rollover: a brand change for the same SKU is treated as dropped plus added (brand isolation)', () => {
  const d = diffLists([H.item({ sku: 'Z', brand: 'RDD' })], [H.item({ sku: 'Z', brand: 'SS' })]);
  assert.strictEqual(d.dropped.length, 1); assert.strictEqual(d.added.length, 1);
});

test('rollover: expired offers are reported against the go-live date; notes changes are detected', () => {
  assert.deepStrictEqual(diffLists([A], [A], { goLiveDate: '2026-12-05' }).expiredOffers, ['BF-2026']);
  assert.deepStrictEqual(diffLists([A], [A], { goLiveDate: '2026-11-27' }).expiredOffers, []);
  assert.strictEqual(diffLists([A], [A], { prevNotes: ['x'], currNotes: ['y'] }).notesChanged, true);
});

test('dropped SKUs are removed from the next build; nothing is deleted from history', () => {
  const d = diffLists([A, B], [B]);
  const prevCopy = JSON.stringify([A, B]);
  const { kept, removed } = applySuppression([A, B, C], d.suppression);
  assert.deepStrictEqual(kept.map((i) => i.sku), ['B', 'C']); assert.deepStrictEqual(removed, ['A']);
  assert.strictEqual(JSON.stringify([A, B]), prevCopy, 'inputs are not mutated');
});

test('campaign identifiers: <BRAND>-<YYYY>-MDEAL-<MM> parses and resolves to the monthly-deals cadence', () => {
  assert.strictEqual(period.campaignId('RDD', '2026-12'), 'RDD-2026-MDEAL-12');
  assert.deepStrictEqual(period.parseCampaignId('SC-2027-MDEAL-01'), { brand: 'SC', year: 2027, month: 1 });
  assert.strictEqual(period.cadenceFromId('RDD-2026-MDEAL-12'), 'monthly-deals');
  assert.strictEqual(period.campaignId('RDD', '2026-13'), null); assert.strictEqual(period.campaignId('RDD', null), null);
});

test('existing identifiers keep their meaning (regression against production cadence parsing)', () => {
  const t = [['SS-2026-LAUNCH-mobility-daily-living-aids', 'product-launch'], ['SS-2026-HOL-fathers-day', 'holiday'], ['RDD-2026-CAT-sit-stand-workspace', 'category'], ['RDD-2026-SEA-winter-warmers', 'seasonal'], ['RDD-2026-CLR-end-of-line', 'clearance'], ['RDD-2026-STORY-our-mission', 'brand-story'], ['RDD-2026-EDU-how-to-guide', 'educational'], ['RDD-2026-AUTO-welcome', 'automation'], ['RDD-2026-38', null], ['RDD-2026-01', null], ['SC-2026-32', null], [null, null], ['', null]];
  for (const [id, want] of t) assert.strictEqual(period.cadenceFromId(id), want, String(id));
});

test('period resolution does not invent a month', () => {
  const p = period.resolvePeriod({ decisions: {}, provenance: { sha256: 'abc', file: 'f.xlsx' } });
  assert.strictEqual(p.month, null); assert.match(p.monthSource, /UNRESOLVED/); assert.strictEqual(p.sourceVersion, 'abc');
  assert.strictEqual(period.resolvePeriod({ decisions: { _global: { month: '2026-12' } } }).month, '2026-12');
});
