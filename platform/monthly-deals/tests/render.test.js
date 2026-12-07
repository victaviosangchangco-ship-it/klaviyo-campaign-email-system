'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const H = require('./helpers');
const M = require('../src');
const { stripReviewOnly, detectPlaceholders } = require('../src/render/placeholders');

let CTX;
async function ctx() {
  if (CTX) return CTX;
  const ing = await M.ingest(path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'));
  const cl = M.classify(ing.items, { live: H.J('md-live-v2.json'), deskPublic: H.J('desk-public.json'), products: H.J('product-data.json'), decisions: { _global: { playbookCrosscheck: true } } });
  CTX = { ing, items: cl.items, products: H.J('product-data.json'), hosted: H.J('hosted-assets.json') };
  return CTX;
}
const build = async (brand, over = {}) => { const c = await ctx(); return M.buildCampaign({ brand, items: c.items, products: c.products, hosted: c.hosted, notes: c.ing.notes, decisions: {}, provenance: c.ing.provenance, ...over }); };
const expected = (b) => fs.readFileSync(path.join(H.GOLDEN, 'expected', `${b}-Monthly-Deals-REVIEW-ONLY.html`), 'utf8');

test('campaign HTML generation: the module reproduces the approved RDD, SS and SC review files byte for byte', async () => {
  for (const b of ['RDD', 'SS', 'SC']) assert.strictEqual((await build(b)).html, expected(b), b + ' differs from the approved review file');
});

test('structure lock: tables, 600px container, role=presentation and media queries are preserved', async () => {
  for (const b of ['RDD', 'SS', 'SC']) { const h = (await build(b)).html; assert.match(h, /class="container" width="600"/); assert.match(h, /role="presentation"/); assert.match(h, /@media only screen and \(max-width:520px\)/); }
});

test('placeholder detection: held items render pending markers; counts are reported', async () => {
  const r = await build('RDD');
  assert.ok(r.placeholders.phSpans > 0); assert.ok(r.placeholders.reviewOnlyTags > 0); assert.strictEqual(r.placeholders.legend, 1); assert.ok(r.placeholders.unresolvedTokens.includes('[MONTH]'));
  assert.strictEqual(detectPlaceholders('<a href="#">x</a><a href="">y</a>localhost').total, 3);
});

test('stripReviewOnly removes the legend, review tags and review comment but cannot remove real placeholders', async () => {
  const h = (await build('SC')).html; const s = stripReviewOnly(h);
  assert.ok(!s.includes('class="legend"')); assert.ok(!s.includes('class="ro"')); assert.ok(!s.includes('REVIEW COPY'));
  assert.ok(detectPlaceholders(s).phSpans > 0, 'pending markers must survive stripping so the READY gate can still fail');
});

test('decisions fill month and offer end as text only; nothing changes without a decision', async () => {
  const none = await build('SC'); assert.deepStrictEqual(none.applied, []);
  const r = await build('SC', { decisions: { _global: { month: '2026-12', offerEnd: '2026-12-01' } } });
  assert.deepStrictEqual(r.applied.sort(), ['month', 'offer_end']);
  assert.match(r.html, /December 2026/); assert.match(r.html, /Offers end\s*<span data-field="offer_end">1 December<\/span>/);
  assert.ok(!r.html.includes('class="ph" data-field="month"'));
});

test('Deal page URL replaces the hero link only when it is a valid https URL', async () => {
  const ok = await build('RDD', { decisions: { brands: { RDD: { dealPageUrl: 'https://www.retaildisplaydirect.com.au/deals/' } } } });
  assert.ok(ok.applied.includes('deal_page_hero')); assert.match(ok.html, /<a href="https:\/\/www\.retaildisplaydirect\.com\.au\/deals\/" target="_blank" style="display:block;"><img src="https:\/\/ik\.imagekit/);
  for (const bad of ['http://x.invalid/', 'javascript:alert(1)', '#', '', 'https://x.invalid/a b']) { const r = await build('RDD', { decisions: { brands: { RDD: { dealPageUrl: bad } } } }); assert.deepStrictEqual(r.applied, [], bad); }
  const sc = await build('SC', { decisions: { brands: { SC: { dealPageUrl: 'https://sectorcare.com.au/deals/' } } } });
  assert.ok(sc.applied.includes('deal_page_button'));
});

test('Spend and Save line appears only in Spend and Save mode, from config, with the sample marker; absent otherwise', async () => {
  const g = { month: '2026-11', goLiveDate: '2026-11-27', offerEnd: '2026-11-30' };
  const now = Date.parse('2026-11-26T00:00:00Z');
  const sns = await build('SS', { decisions: { _global: g }, now, sample: true });
  assert.strictEqual(sns.mode, 'SPEND_AND_SAVE'); assert.ok(sns.applied.includes('promo_message'));
  assert.match(sns.html, /Spend \$500, save \$30 sitewide, applied automatically at checkout\./); assert.match(sns.html, /SAMPLE WITH FIXTURE DATES/);
  assert.ok(sns.html.indexOf('data-field="promo_message"') > sns.html.indexOf('data-field="offer_end"') && sns.html.indexOf('data-field="promo_message"') < sns.html.indexOf('line-through'), 'the line sits under the offer banner, before any product card');
  assert.strictEqual(sns.reviewOnly, true);
  assert.strictEqual(sns.gates.find((g) => g.id === 'G13_NOT_FIXTURE_DATA').pass, false, 'a sample build is treated as fixture data and can never pass');
  const plain = await build('SS', { decisions: { _global: { ...g, goLiveDate: '2026-06-01' } }, now });
  assert.strictEqual(plain.mode, 'NONE'); assert.doesNotMatch(plain.html, /Spend \$/);
  const rdd = await build('RDD', { decisions: { _global: g }, now });
  assert.match(rdd.html, /Spend \$200, save \$10/);
});

test('Lowest Price is never rendered without approved wording', async () => {
  const r = await build('SS', { decisions: { _global: { month: '2026-12', goLiveDate: '2026-12-05' } }, now: Date.parse('2026-12-04T00:00:00Z') });
  assert.notStrictEqual(r.mode, 'LOWEST_PRICE'); assert.doesNotMatch(r.html, /[Ll]owest price/);
});

test('STACK has no campaign: out of scope', async () => {
  await assert.rejects(async () => build('STACK'), /BRAND_OUT_OF_SCOPE/);
});

test('no en or em dashes are introduced into customer copy', async () => {
  for (const b of ['RDD', 'SS', 'SC']) { const h = stripReviewOnly((await build(b)).html); assert.doesNotMatch(h, /[–—]/, b); }
});

test('shown prices are exactly the approved list values; held items never show their list price in customer markup', async () => {
  const c = await ctx(); const h = stripReviewOnly((await build('RDD')).html);
  const ok = c.items.find((i) => i.brand === 'RDD' && i.status === 'OK'); assert.ok(h.includes(ok.dealText) && h.includes(ok.rrpText));
  for (const i of c.items.filter((x) => x.brand === 'RDD' && x.status !== 'OK' && x.kind === 'single')) assert.ok(!h.includes(i.dealText), i.sku + ' leaks its list price');
});
