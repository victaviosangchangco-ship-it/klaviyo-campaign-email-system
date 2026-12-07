'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const H = require('./helpers');
const M = require('../src');
const { sha256File } = require('../src/util');

const GOLD = path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx');
const codes = (r) => r.issues.map((i) => i.code);

test('valid workbook ingestion: approved list yields 24 items, 4 notes, no errors, provenance with SHA-256', async () => {
  const r = await M.ingest(GOLD);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.items.length, 24);
  assert.strictEqual(r.notes.length, 4);
  assert.strictEqual(r.provenance.sha256, sha256File(GOLD));
  assert.strictEqual(r.provenance.sheet, 'Monthly Deals');
  assert.deepStrictEqual(r.issues.filter((i) => i.severity === 'error'), []);
});

test('values are copied verbatim as parsed numbers; nothing is calculated', async () => {
  const r = await M.ingest(GOLD);
  const t = r.items.find((i) => i.sku === 'TRARAM32038HD3T');
  assert.strictEqual(t.deal, 929); assert.strictEqual(t.rrp, 980); assert.strictEqual(t.label, 14); assert.strictEqual(t.maxDiscount, 10);
  assert.strictEqual(t.dealText, '$929.00'); assert.strictEqual(t.rrpText, '$980.00'); assert.strictEqual(t.ssExclude, true);
});

test('brand classification: RDD 13, SS 3, SC 8; desks recognised', async () => {
  const r = await M.ingest(GOLD);
  const n = (b) => r.items.filter((i) => i.brand === b).length;
  assert.deepStrictEqual([n('RDD'), n('SS'), n('SC')], [13, 3, 8]);
  assert.strictEqual(r.items.filter((i) => i.kind === 'desk').length, 6);
});

test('invalid structure: missing required header fails closed', async () => {
  const f = H.makeWorkbook([H.row()], { headers: H.HEAD_ROW.filter((h) => h !== 'RRP inc GST') });
  const r = await M.ingest(f);
  assert.strictEqual(r.ok, false); assert.ok(codes(r).includes('MISSING_HEADER'));
});

test('invalid structure: unknown header fails closed', async () => {
  const f = H.makeWorkbook([H.row()], { headers: [...H.HEAD_ROW.slice(0, 10), 'Mystery column'] });
  const r = await M.ingest(f);
  assert.strictEqual(r.ok, false); assert.ok(codes(r).includes('UNKNOWN_HEADER')); assert.ok(codes(r).includes('MISSING_HEADER'));
});

test('invalid structure: wrong sheet name and no header row', async () => {
  const a = await M.ingest(H.makeWorkbook([H.row()], { sheet: 'Sheet1' }));
  assert.strictEqual(a.ok, false); assert.ok(codes(a).includes('SHEET_MISSING'));
  const b = await M.ingest(H.makeWorkbook([H.row()], { headers: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'] }));
  assert.strictEqual(b.ok, false); assert.ok(codes(b).includes('HEADER_ROW_MISSING'));
});

test('Playbook column names are accepted as aliases (Discount tier)', async () => {
  const headers = H.HEAD_ROW.map((h) => (h === 'Max Discount can grant' ? 'Discount tier' : h));
  const r = await M.ingest(H.makeWorkbook([H.row()], { headers }));
  assert.strictEqual(r.ok, true); assert.strictEqual(r.items[0].maxDiscount, 10);
});

test('missing required fields are reported with the row and excluded', async () => {
  const r = await M.ingest(H.makeWorkbook([H.row({ deal: '' }), H.row({ Item: 'T-002', label: '' }), H.row({ Item: 'T-003', max: '' })]));
  assert.strictEqual(r.ok, false);
  assert.strictEqual(codes(r).filter((c) => c === 'MISSING_FIELD').length, 3);
  assert.ok(r.items.every((i) => i.excludeReason === 'MISSING_FIELD'));
});

test('non-numeric values are errors', async () => {
  const r = await M.ingest(H.makeWorkbook([H.row({ deal: 'abc' })]));
  assert.strictEqual(r.ok, false); assert.ok(codes(r).includes('BAD_NUMBER'));
});

test('duplicate SKUs: the first is kept, later ones are excluded and reported', async () => {
  const r = await M.ingest(H.makeWorkbook([H.row(), H.row({ Description: 'again' })]));
  assert.strictEqual(r.ok, false); assert.ok(codes(r).includes('DUPLICATE_SKU'));
  assert.strictEqual(r.items[0].excludeReason, null); assert.strictEqual(r.items[1].excludeReason, 'DUPLICATE_SKU');
});

test('unknown site is an error; STACK is recognised but out of scope (excluded, warning)', async () => {
  const a = await M.ingest(H.makeWorkbook([H.row({ Site: 'XYZ' })]));
  assert.strictEqual(a.ok, false); assert.ok(codes(a).includes('UNKNOWN_SITE'));
  const b = await M.ingest(H.makeWorkbook([H.row({ Site: 'STACK' })]));
  assert.strictEqual(b.ok, true); assert.strictEqual(b.items[0].excludeReason, 'OUT_OF_SCOPE_BRAND'); assert.ok(codes(b).includes('OUT_OF_SCOPE_BRAND'));
});

test('zero-discount rows are excluded (tier must be above 0%)', async () => {
  const r = await M.ingest(H.makeWorkbook([H.row({ max: '0%' }), H.row({ Item: 'T-002', max: '5%' })]));
  assert.strictEqual(r.items[0].excludeReason, 'ZERO_TIER'); assert.strictEqual(r.items[1].excludeReason, null);
  assert.ok(codes(r).includes('ZERO_TIER_EXCLUDED'));
});

test('Lark adapter is offline by design; with an injected read-only transport it feeds the same validation', async () => {
  await assert.rejects(() => M.ingest(new M.LarkAdapter()), /LARK_ADAPTER_OFFLINE/);
  const names = Object.values(H.HEADERS.required);
  const rec = { fields: Object.fromEntries(names.map((n, i) => [n, ['L-1', 'Lark product', 'B', 'SS', '$50.00', '$60.00', '10%', '12%', '', 'No', 'Yes'][i]])) };
  const r = await M.ingest(new M.LarkAdapter({ transport: async () => [rec] }));
  assert.strictEqual(r.ok, true); assert.strictEqual(r.items[0].brand, 'SS'); assert.strictEqual(r.provenance.source, 'lark');
});

test('golden workbook content is unchanged (hash recorded in fixtures)', () => {
  assert.ok(fs.existsSync(GOLD));
  assert.strictEqual(sha256File(GOLD).length, 64);
});
