'use strict';
// Black Friday regression coverage (offline). Uses the APPROVED final Black Friday drafts as fixtures.
// Read-only: it hashes and inspects them and never writes. Skipped (reported) when neither source has the files.
// BF2026 concluded and its working-tree campaign folders were archived 2026-12-02 (CLAUDE.md §17);
// this suite still protects live code (offers/emailOffer reserved-code gate, the Monthly Deals
// pipeline's byte-for-byte isolation from BF content) so it reads the archived fixtures, falling
// back to the pre-archive location in case a future event ever reuses it.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const H = require('./helpers');
const M = require('../src');
const offers = require('../src/offers/emailOffer');
const OFFERS = require('../config/offers.json');

const REPO = path.resolve(__dirname, '..', '..', '..');
const FINAL = /(KLAVIYO-DRAFT-FINAL|CLEAN-FINAL|BANNER-FINAL)\.html$/;
const drafts = [];
for (const b of ['RDD', 'SS', 'SC']) {
  const candidates = [
    path.join(REPO, 'Archive', 'Black-Friday-2026', b, 'Draft'),
    path.join(REPO, 'Brands', b, 'Campaigns', 'Black-Friday-2026', 'Draft'),
  ];
  const d = candidates.find((c) => fs.existsSync(c));
  if (d) for (const f of fs.readdirSync(d)) if (FINAL.test(f)) drafts.push({ brand: b, file: path.join(d, f), name: f });
}
const skip = drafts.length === 0 ? 'Black Friday drafts are not present in the archive or working tree' : false;
const CODE = { RDD: 'RDDBF26', SS: 'SSBF26', SC: 'SCBF26' };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

test('BF fixtures: the approved final drafts exist for all three brands', { skip }, () => {
  assert.ok(drafts.length >= 9, 'expected the 9 approved final drafts, found ' + drafts.length);
  for (const b of ['RDD', 'SS', 'SC']) assert.ok(drafts.some((d) => d.brand === b), b);
});

test('BF structure: 600px container, table layout, working unsubscribe, preheader, https images, no local or placeholder links', { skip }, () => {
  for (const d of drafts) {
    const h = fs.readFileSync(d.file, 'utf8');
    assert.match(h, /width="600"|max-width:\s*600px/, d.name);
    assert.match(h, /role="presentation"/, d.name);
    assert.match(h, /\{%\s*unsubscribe_link\s*%\}|\{\{\s*unsubscribe/i, d.name + ' unsubscribe tag');
    assert.match(h, /display:none[^>]*>[^<]{10,}/, d.name + ' preheader');
    assert.doesNotMatch(h, /localhost|127\.0\.0\.1/, d.name);
    assert.strictEqual((h.match(/href="#"/g) || []).length + (h.match(/href=""/g) || []).length, 0, d.name + ' empty or hash links');
    assert.strictEqual((h.match(/<img[^>]+src="(?!https:)(?!data:)/g) || []).length, 0, d.name + ' non-https images');
  }
});

test('BF brand isolation: no draft contains another brand\'s Black Friday code', { skip }, () => {
  for (const d of drafts) { const h = fs.readFileSync(d.file, 'utf8'); for (const [b, c] of Object.entries(CODE)) if (b !== d.brand) assert.ok(!h.includes(c), `${d.name} contains ${c}`); }
});

test('BF and Monthly Deals stay separate: no Monthly Deals content or MDEAL placeholder in any Black Friday draft', { skip }, () => {
  for (const d of drafts) assert.doesNotMatch(fs.readFileSync(d.file, 'utf8'), /MDEAL|Monthly Deals|\[MONTH\]|\[REF PRICE\]|XX% OFF/, d.name);
});

test('BF codes are protected: every Black Friday or Early Access code in the drafts is reserved, and the offer component refuses it', { skip }, () => {
  const found = new Set();
  for (const d of drafts) for (const m of fs.readFileSync(d.file, 'utf8').matchAll(/\b(RDD|SS|SC)(?:BF|EARLY)26\b/g)) found.add(m[0]);
  assert.ok(found.size >= 3, 'BF codes found in drafts: ' + found.size);
  for (const code of found) assert.ok(OFFERS.reservedCodes.includes(code), code + ' is not reserved');
  for (const code of found) {
    const r = offers.evaluateOffer({ brand: code.startsWith('RDD') ? 'RDD' : code.startsWith('SS') ? 'SS' : 'SC', items: [H.item({ status: 'OK', emailCode: 'X', brand: code.startsWith('RDD') ? 'RDD' : code.startsWith('SS') ? 'SS' : 'SC' })], decisions: { emailOffer: { RDD: rec(code), SS: rec(code), SC: rec(code) } } });
    assert.strictEqual(r.visible, false, code); assert.ok(r.reasons.includes('RESERVED_BLACK_FRIDAY_CODE'), code);
  }
});
function rec(code) { return { code, copy: 'x', validFrom: '2026-12-01', validTo: '2026-12-08', approvedBy: 'a', approvedAt: 'd', couponVerified: true }; }

test('BF immutability: running the full MDEAL pipeline leaves every Black Friday draft byte-identical', { skip }, async () => {
  const before = drafts.map((d) => sha(d.file));
  const ing = await M.ingest(path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  const cl = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: {} });
  for (const b of ['RDD', 'SS', 'SC']) M.buildCampaign({ brand: b, items: cl.items, products: H.J('product-data.json'), hosted: H.J('hosted-assets.json'), notes: ing.notes, decisions: { _global: { month: '2026-11', goLiveDate: '2026-11-27', offerEnd: '2026-11-30' } }, now: Date.parse('2026-11-26T00:00:00Z'), sample: true });
  assert.deepStrictEqual(drafts.map((d) => sha(d.file)), before);
});

test('BF generation script stays offline and local: no network call, no Klaviyo write, no absolute path', { skip }, () => {
  const scriptCandidates = [
    path.join(REPO, 'Archive', 'Black-Friday-2026', 'Build-Scripts', 'bf-build-emails.js'),
    path.join(REPO, 'Black-Friday-2026', 'Build-Scripts', 'bf-build-emails.js'),
  ];
  const scriptPath = scriptCandidates.find((c) => fs.existsSync(c));
  assert.ok(scriptPath, 'bf-build-emails.js not found in archive or working tree');
  const s = fs.readFileSync(scriptPath, 'utf8');
  assert.doesNotMatch(s, /\bfetch\s*\(|https?\.request|api\.klaviyo|X-Auth-Token|C:[\\/]+Users/);
  assert.match(s, /Never writes to Klaviyo/);
});
