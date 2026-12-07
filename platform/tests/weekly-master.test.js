'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { MASTER_FILES, resolveWeeklyMaster, renderWeeklyMaster, checkWeeklyMasterVisualContract } = require('../render/weekly-master');

const repoRoot = path.resolve(__dirname, '../..');
const products = Array.from({ length: 3 }, (_, i) => ({
  sku: 'CHECK-' + i,
  name: 'Verified example ' + i,
  url: 'https://example.com/products/' + i,
  imageUrl: 'https://example.com/images/' + i + '.jpg',
  priceLabel: 'AUD $22.00',
  desc: 'Example category',
}));
const pkg = {
  subject: 'Weekly example',
  preheader: 'Fresh preview',
  heroImage: { url: 'https://example.com/hero.jpg', link: 'https://example.com/range', alt: 'Weekly range', height: 338 },
  sectionTitle: 'Weekly range',
  introParas: ['Current campaign introduction.'],
  products,
};
const campaign = code => ({ campaign_id: code + '-TEST', cadence: 'weekly', send_date: '2027-01-05' });

for (const code of Object.keys(MASTER_FILES)) {
  test(code + ' selects and renders its own approved master with a centred odd card', () => {
    const brand = { code };
    const initial = fs.readFileSync(path.join(repoRoot, MASTER_FILES[code]), 'utf8');
    const result = renderWeeklyMaster({ repoRoot, brand, campaign: campaign(code), pkg });
    assert.equal(result.meta.master, MASTER_FILES[code]);
    assert.equal(result.meta.productsRendered, 3);
    assert.match(result.html, /class="center-half"[^>]+width="50%"/);
    assert.match(result.html, /data-sku="CHECK-2"[^>]+width="100%"/);
    assert.match(result.html, /https:\/\/example\.com\/hero\.jpg/);
    assert.match(result.html, /{% unsubscribe_link %}/);
    assert.doesNotMatch(result.html, /\[\[[A-Z_]+\]\]|Weekly-Hero-Final|IN STOCK &amp; READY TO ORDER/);
    assert.equal(fs.readFileSync(path.join(repoRoot, MASTER_FILES[code]), 'utf8'), initial);
    if (code === 'SC') assert.equal((result.html.match(/class="tc"/g) || []).length, 4);
    else assert.equal((result.html.match(/\/trust-icons\/[^"]+\.png/g) || []).length, 4);
  });
}

test('specialised campaigns keep their existing renderer and mismatched brands stop', () => {
  const brand = { code: 'RDD' };
  for (const cadence of ['monthly', 'product-launch', 'seasonal', 'automation']) {
    assert.equal(resolveWeeklyMaster({ brand, campaign: { ...campaign('RDD'), cadence }, pkg }), null);
  }
  assert.equal(resolveWeeklyMaster({ brand, campaign: { ...campaign('RDD'), campaign_type: 'Seasonal' }, pkg }), null);
  assert.throws(() => resolveWeeklyMaster({ brand, campaign: campaign('SS'), pkg }), /campaign ID/);
  assert.throws(() => renderWeeklyMaster({ repoRoot: __dirname, brand, campaign: campaign('RDD'), pkg }), /master is missing/);
});

test('master renders an inventory-qualified stock label, eligible arrivals and the SC hero first', () => {
  const approvedArrival = { ...products[0], newArrival: { eligible: true, firstPublicDate: '2027-01-01', source: 'verified tracker evidence' } };
  const rdd = renderWeeklyMaster({ repoRoot, brand: { code: 'RDD' }, campaign: campaign('RDD'),
    pkg: { ...pkg, products: [approvedArrival, ...products.slice(1)] }, inventoryVerified: true });
  assert.match(rdd.html, /IN STOCK &amp; READY TO ORDER/);
  assert.equal((rdd.html.match(/NEW ARRIVAL/g) || []).length, 1);
  const sc = renderWeeklyMaster({ repoRoot, brand: { code: 'SC' }, campaign: campaign('SC'),
    pkg: { ...pkg, heroProduct: { sku: 'CHECK-2' } } });
  assert.deepEqual([...sc.html.matchAll(/data-sku="([^"]+)"/g)].map(m => m[1]), ['CHECK-2', 'CHECK-0', 'CHECK-1']);
});

test('valid catalog parents retain their actual identity and fixed design drift blocks QA', () => {
  const brand = { code: 'RDD' };
  const parent = { ...products[2], sku: null, id: 1170 };
  const r = renderWeeklyMaster({ repoRoot, brand, campaign: campaign('RDD'), pkg: { ...pkg, products: [...products.slice(0, 2), parent] } });
  assert.match(r.html, /data-product-id="1170"/);
  assert.equal(checkWeeklyMasterVisualContract({ repoRoot, brand, rendered: r }).severity, 'pass');
  const changed = { ...r, html: r.html.replace('Got questions?', 'Unapproved footer') };
  assert.equal(checkWeeklyMasterVisualContract({ repoRoot, brand, rendered: changed }).severity, 'blocker');
});

test('explicit run commands preserve calendar IDs and reject missing or malformed input', () => {
  const { parseArgs } = require('../engine/cli');
  for (const id of ['SS-2026-W38', 'SC-Oct27-Weekly-Product-Education', 'RDD-2026-43']) {
    const { opts } = parseArgs(['Run this campaign: ' + id, '--dry-run']);
    assert.equal(opts.campaign, id);
    assert.equal(opts.brand, id.split('-')[0]);
    assert.equal(opts.klaviyo, undefined);
  }
  for (const id of ['', 'RDD-invalid', 'RDD-2026-43 RDD-2026-42']) {
    assert.match(parseArgs(['Run this campaign: ' + id]).opts.inputError, /exact Campaign ID/);
  }
});

test('tracker review keeps listing-draft completion separate from dated activation', () => {
  const { summarizeProductLaunches } = require('../integrations/lark/product-launch-tracker');
  const localDec6 = Date.parse('2026-12-05T15:30:00Z');
  const records = [
    { record_id: 'draft-only', fields: { SKU: 'FRAME-A3', 'S08 Done Date': localDec6, 'S11 Done Date': localDec6 } },
    { record_id: 'active', fields: { SKU: 'FRAME-A4', 'S11 Set Active': 'Done', 'S11 Done Date': localDec6, 'S13 Email Send': 'Done' } },
    { record_id: 'other', fields: { SKU: 'OTHER' } },
  ];
  const review = summarizeProductLaunches(records, [{ sku: 'frame-a3' }, { sku: 'FRAME-A4' }]);
  assert.equal(review.reviewed, 3);
  assert.deepEqual(review.matched, [
    { sku: 'FRAME-A3', recordId: 'draft-only', listingDraftOn: '2026-12-06', activationOn: null, launchEmailStage: null },
    { sku: 'FRAME-A4', recordId: 'active', listingDraftOn: null, activationOn: '2026-12-06', launchEmailStage: 'Done' },
  ]);
});

test('all Klaviyo draft roles must independently resolve to the same brand account', async () => {
  const { verifyDraftAccount } = require('../integrations/klaviyo/account-verification');
  const expectedAccountId = 'verified-brand';
  const read = accountId => ({ verifyConnectivity: async () => ({ accountId }) });
  const client = read(expectedAccountId);
  await verifyDraftAccount({ client, templateClient: read(expectedAccountId), verificationClient: client, expectedAccountId });
  await assert.rejects(verifyDraftAccount({ client, templateClient: read('different-brand'), verificationClient: client, expectedAccountId }), /account identity does not match/);
});
