'use strict';
// Website price authority (Bruce Guo, 26 Nov 2026), automatic price retrieval and separate verification of reference prices and % labels.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const H = require('./helpers');
const M = require('../src');
const P = require('../src/pricing/provider');
const { evaluateGates } = require('../src/gates');
const { stripReviewOnly } = require('../src/render/placeholders');

const NOW = Date.parse('2026-11-26T06:00:00Z');
const AUTH = { source: 'website', by: 'Bruce Guo', date: '2026-11-26' };
const DEC = (extra = {}) => ({ _global: { playbookCrosscheck: true, priceAuthority: AUTH, ...(extra._global || {}) }, WCSPCR2: { identity: 'same' }, TVS60100: { identity: 'same' }, ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== '_global')) });

let CTX;
async function ctx() {
  if (CTX) return CTX;
  const ing = await M.ingest(path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  CTX = { ing, products: H.J('product-data.json'), hosted: H.J('hosted-assets.json'), live: H.J('md-live-v2.json'), desk: H.J('desk-public.json') };
  return CTX;
}
const classify = async (dec = DEC(), evidence = null) => { const c = await ctx(); return M.classify(c.ing.items, { live: c.live, deskPublic: c.desk, products: c.products, decisions: dec, pricing: P.pricingFromDecisions(dec, evidence) }); };
const by = (r, sku) => r.items.find((i) => i.sku === sku);

// ---------- retrieval and evidence validation ----------
test('parse: JSON-LD, meta markup and a page with no price', () => {
  const ld = '<script type="application/ld+json">{"@type":"Product","offers":{"price":"1,299.00","availability":"https://schema.org/InStock"}}</script>';
  assert.deepStrictEqual(P.parseStorefrontPrice(ld), { price: 1299, availability: 'https://schema.org/InStock', source: 'json-ld' });
  assert.strictEqual(P.parseStorefrontPrice('<meta itemprop="price" content="85.05">').price, 85.05);
  assert.strictEqual(P.parseStorefrontPrice('<html>nothing</html>').price, null);
  assert.strictEqual(P.parseStorefrontPrice('<script type="application/ld+json">{bad json</script>').price, null);
  assert.strictEqual(P.toPrice('0'), null); assert.strictEqual(P.toPrice('-5'), null); assert.strictEqual(P.toPrice('abc'), null);
});

const EV = (o = {}) => ({ fetchedAt: new Date(NOW - 3 * 3600000).toISOString(), source: 'storefront', skus: { A: { url: 'u', httpStatus: 200, price: 10 }, B: { url: 'u', httpStatus: 200, price: 20 } }, ...o });
test('evidence validation: fresh, stale, future, missing, unusable and absent evidence', () => {
  assert.strictEqual(P.validatePriceEvidence(EV(), { now: NOW, skus: ['A', 'B'] }).ok, true);
  assert.ok(P.validatePriceEvidence(EV({ fetchedAt: new Date(NOW - 30 * 3600000).toISOString() }), { now: NOW, skus: ['A'] }).problems.some((p) => /^STALE_EVIDENCE/.test(p)));
  assert.ok(P.validatePriceEvidence(EV({ fetchedAt: new Date(NOW + 3600000).toISOString() }), { now: NOW, skus: ['A'] }).problems.includes('FETCHED_AT_IN_THE_FUTURE'));
  assert.ok(P.validatePriceEvidence(EV({ fetchedAt: 'x' }), { now: NOW, skus: ['A'] }).problems.includes('FETCHED_AT_INVALID'));
  const miss = P.validatePriceEvidence(EV(), { now: NOW, skus: ['A', 'C'] }); assert.deepStrictEqual(miss.missing, ['C']); assert.strictEqual(miss.ok, false);
  const un = P.validatePriceEvidence(EV({ skus: { A: { httpStatus: 404, price: 10 }, B: { httpStatus: 200, price: null } } }), { now: NOW, skus: ['A', 'B'] }); assert.deepStrictEqual(un.unusable, ['A', 'B']);
  assert.deepStrictEqual(P.validatePriceEvidence(null, { skus: ['A'] }).problems, ['NO_PRICE_EVIDENCE']);
  assert.strictEqual(P.priceFromEvidence(EV(), 'A'), 10); assert.strictEqual(P.priceFromEvidence(EV(), 'Z'), null);
});

test('providers: the storefront provider refuses to run offline, and builds evidence from an injected read-only fetch', async () => {
  await assert.rejects(() => new P.StorefrontPriceProvider({ urlFor: () => 'u' }).getPrices(['A']), /PRICE_PROVIDER_OFFLINE/);
  const calls = [];
  const fetchImpl = async (u) => { calls.push(u); return u.endsWith('/a') ? { status: 200, text: async () => '<script type="application/ld+json">{"@type":"Product","offers":{"price":12.5}}</script>' } : { status: 404, text: async () => '' }; };
  const ev = await new P.StorefrontPriceProvider({ fetchImpl, urlFor: (s) => (s === 'NOURL' ? null : 'https://x.invalid/' + s.toLowerCase()), now: () => NOW }).getPrices(['A', 'B', 'NOURL']);
  assert.strictEqual(ev.skus.A.price, 12.5); assert.strictEqual(ev.skus.B.httpStatus, 404); assert.strictEqual(ev.skus.NOURL.price, null); assert.strictEqual(ev.fetchedAt, new Date(NOW).toISOString());
  assert.strictEqual((await new P.EvidencePriceProvider(ev).getPrices()).source, 'storefront');
});

test('the only network code is the read-only price script: GET only, no credentials, no environment access', () => {
  const root = path.join(__dirname, '..');
  const script = fs.readFileSync(path.join(root, 'scripts', 'fetch-website-prices.js'), 'utf8');
  assert.match(script, /method: 'GET'/); assert.doesNotMatch(script, /POST|PUT|PATCH|DELETE|Authorization|X-Auth|process\.env|\.env\b|api\.bigcommerce|api\.klaviyo/);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(path.join(root, 'src')).filter((x) => x.endsWith('.js'))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /\bfetch\s*\(/, f);
});

test('pricing authority is website only when a person recorded it', () => {
  assert.strictEqual(P.pricingFromDecisions({}).authority, 'workbook');
  assert.strictEqual(P.pricingFromDecisions({ _global: { priceAuthority: { source: 'workbook' } } }).authority, 'workbook');
  assert.strictEqual(P.pricingFromDecisions(DEC()).authority, 'website');
});

// ---------- classification under website authority ----------
test('website authority: the current website price is used; the workbook price is kept for information only', async () => {
  const r = await classify();
  const t = by(r, 'TVSKL5080A');
  assert.strictEqual(t.status, 'OK'); assert.strictEqual(t.tier, 'PRICE_MATCHED');
  assert.strictEqual(t.deal, 155.73); assert.strictEqual(t.dealText, '$155.73'); assert.strictEqual(t.workbookDeal, 179); assert.strictEqual(t.priceSource, 'website');
  assert.ok(t.flags.some((f) => /^LIST_PRICE_SUPERSEDED/.test(f)));
  assert.deepStrictEqual(Object.fromEntries(['RDD', 'SS', 'SC'].map((b) => [b, r.summary[b].PENDING_CONFIRMATION])), { RDD: 0, SS: 0, SC: 0 }, 'no price discrepancy remains a blocker');
  assert.strictEqual(r.items.filter((i) => i.kind === 'desk' && i.tier === 'HOLD').length, 6, 'desk deals stay on hold');
});

test('website authority: evidence takes precedence; a disagreement or a missing price holds the item', async () => {
  const sku = 'TRARAM32038HD3T';
  const agree = await classify(DEC(), { fetchedAt: new Date(NOW).toISOString(), source: 'storefront', skus: { [sku]: { httpStatus: 200, price: 929 } } });
  assert.strictEqual(by(agree, sku).tier, 'PRICE_MATCHED');
  const differ = await classify(DEC(), { fetchedAt: new Date(NOW).toISOString(), source: 'storefront', skus: { [sku]: { httpStatus: 200, price: 899 } } });
  assert.strictEqual(by(differ, sku).tier, 'HOLD'); assert.ok(by(differ, sku).reasons.some((x) => /^WEBSITE_PRICE_SOURCES_DISAGREE/.test(x)));
  const c = await ctx(); const noPrice = M.classify(c.ing.items, { live: { rows: c.live.rows.map((x) => (x.sku === sku ? { ...x, storefront: { status: 200, price: null } } : x)) }, deskPublic: c.desk, products: c.products, decisions: DEC(), pricing: P.pricingFromDecisions(DEC(), null) });
  assert.strictEqual(by(noPrice, sku).tier, 'HOLD'); assert.ok(by(noPrice, sku).reasons.some((x) => /^NO_WEBSITE_PRICE/.test(x)));
});

test('claims are verified separately: a confirmed website price does not approve a reference price or an inconsistent label', async () => {
  const r = await classify();
  // consistent within one point at the website price
  for (const s of ['TVS60100', 'RLT02CHA']) { assert.strictEqual(by(r, s).labelOk, true, s); assert.match(by(r, s).labelBasis, /consistent/); }
  // overstated or understated by more than one point: withheld
  for (const s of ['TRARAM32038HD3T', 'EMSLB2', 'EWCCF3BLA', 'EMSLB1CHA', 'EMSLB3', 'EMSLA1HDBLU', 'WCSPCR2', 'CHAGTDV10BLA', 'TVSKL5080A', 'SSDHPBLA', 'EXPBAR04GRE']) assert.strictEqual(by(r, s).labelOk, false, s);
  // the reference price is shown only when it is above the website price
  assert.ok(r.items.filter((i) => i.kind === 'single').every((i) => i.strikeOk === true));
  assert.strictEqual(r.items.filter((i) => i.tier === 'COMMERCIALLY_VERIFIED').length, 0, 'the reference basis is not confirmed, so nothing is commercially verified');
  assert.ok(by(r, 'TVS60100').commercialBlockers.some((b) => /^REFERENCE_BASIS_UNCONFIRMED/.test(b)));
  assert.ok(!by(r, 'TVS60100').commercialBlockers.some((b) => /NetSuite|PRICE_OF_RECORD/.test(b)), 'the website is the price authority, so NetSuite is not required for the price');
});

test('claims: approvals and the confirmed reference basis unlock verification; a missing or lower reference is never shown', async () => {
  const ok = await classify(DEC({ _global: { referenceBasisConfirmed: true }, TRARAM32038HD3T: { labelApproved: true } }));
  assert.strictEqual(by(ok, 'TVS60100').tier, 'COMMERCIALLY_VERIFIED'); assert.strictEqual(by(ok, 'TRARAM32038HD3T').tier, 'COMMERCIALLY_VERIFIED'); assert.strictEqual(by(ok, 'TRARAM32038HD3T').labelOk, true);
  assert.strictEqual(by(ok, 'EMSLB2').tier, 'PRICE_MATCHED', 'a label that was not approved stays pending');
  const c = await ctx();
  const noRrp = M.classify(c.ing.items.map((i) => (i.sku === 'TRARAM32038HD3T' ? { ...i, rrp: null, rrpText: null } : i)), { live: c.live, deskPublic: c.desk, products: c.products, decisions: DEC(), pricing: P.pricingFromDecisions(DEC(), null) });
  assert.strictEqual(by(noRrp, 'TRARAM32038HD3T').strikeOk, false); assert.ok(by(noRrp, 'TRARAM32038HD3T').commercialBlockers.some((b) => /^NO_REFERENCE_PRICE/.test(b)));
  const lower = M.classify(c.ing.items.map((i) => (i.sku === 'TRARAM32038HD3T' ? { ...i, rrp: 900, rrpText: '$900.00' } : i)), { live: c.live, deskPublic: c.desk, products: c.products, decisions: DEC(), pricing: P.pricingFromDecisions(DEC(), null) });
  assert.strictEqual(by(lower, 'TRARAM32038HD3T').strikeOk, false); assert.ok(by(lower, 'TRARAM32038HD3T').commercialBlockers.some((b) => /^REFERENCE_NOT_ABOVE_PRICE/.test(b)));
});

test('the default (workbook) authority is unchanged: no claim fields and the previous behaviour', async () => {
  const c = await ctx(); const r = M.classify(c.ing.items, { live: c.live, deskPublic: c.desk, products: c.products, decisions: { _global: { playbookCrosscheck: true } } });
  assert.strictEqual(by(r, 'TVSKL5080A').tier, 'PENDING_CONFIRMATION'); assert.strictEqual(by(r, 'TVSKL5080A').labelOk, undefined);
});

// ---------- rendering ----------
test('render: website prices shown; withheld labels use the plain image and a pending marker; consistent labels show as text', async () => {
  const c = await ctx(); const dec = DEC(); const r = await classify(dec);
  const build = (brand) => M.buildCampaign({ brand, items: r.items, products: c.products, hosted: c.hosted, notes: c.ing.notes, decisions: dec, provenance: c.ing.provenance, now: NOW });
  const ss = build('SS'); const live = stripReviewOnly(ss.html);
  assert.ok(live.includes('$929.00') && live.includes('$980.00') && live.includes('$370.00') && live.includes('$108.00'), 'website prices and list references shown');
  assert.ok(!live.includes('$120.00'), 'the superseded workbook price for EXPBAR01BY is not shown');
  assert.ok(!ss.html.includes(c.hosted.labels.TRARAM32038HD3T), 'the baked 14% image is not used while that label is withheld');
  assert.ok(ss.html.includes('XX% OFF') && ss.html.includes('CLAIM PENDING'), 'withheld labels are marked pending (review only)');
  assert.strictEqual(ss.reviewOnly, true);
  const rdd = build('RDD'); assert.ok(stripReviewOnly(rdd.html).includes('$155.73') && !stripReviewOnly(rdd.html).includes('$179.00'));
  const sc = build('SC'); assert.match(sc.html, /data-field="pct_off">14% OFF/, 'a consistent label (RLT02CHA) is shown as live text');
  assert.ok(stripReviewOnly(sc.html).includes('$85.05') && stripReviewOnly(sc.html).includes('$243.90'));
});

test('render: the legacy workbook mode is byte-identical to the approved review files (no regression)', async () => {
  const c = await ctx(); const cl = M.classify(c.ing.items, { live: c.live, deskPublic: c.desk, products: c.products, decisions: {} });
  for (const b of ['RDD', 'SS', 'SC']) assert.strictEqual(M.buildCampaign({ brand: b, items: cl.items, products: c.products, hosted: c.hosted, notes: c.ing.notes, decisions: {}, provenance: c.ing.provenance }).html, fs.readFileSync(path.join(H.GOLDEN, 'expected', `${b}-Monthly-Deals-REVIEW-ONLY.html`), 'utf8'), b);
});

// ---------- gate ----------
const verifiedItem = () => H.item({ status: 'OK', tier: 'COMMERCIALLY_VERIFIED', commercialBlockers: [], live: { inventory: 20, storefrontStatus: 200 } });
const g17 = (decisions, evidence) => evaluateGates({ brand: 'RDD', items: [verifiedItem()], html: '<p>x</p>', decisions, provenance: { fixture: false }, modeInfo: {}, now: NOW, priceEvidence: evidence }).find((g) => g.id === 'G17_PRICE_EVIDENCE');
test('gate G17: needs the recorded website authority AND fresh evidence covering every shown product', () => {
  const dec = { _global: { priceAuthority: AUTH } };
  const fresh = { fetchedAt: new Date(NOW - 3600000).toISOString(), source: 'storefront', skus: { 'T-001': { httpStatus: 200, price: 100 } } };
  assert.strictEqual(g17(dec, fresh).pass, true);
  assert.strictEqual(g17(dec, { ...fresh, fetchedAt: new Date(NOW - 48 * 3600000).toISOString() }).pass, false);
  assert.strictEqual(g17(dec, { ...fresh, skus: {} }).pass, false);
  assert.strictEqual(g17(dec, null).pass, false);
  assert.strictEqual(g17({ _global: {} }, fresh).pass, false, 'no recorded authority');
});
