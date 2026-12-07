'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { loadBrandConfig, loadPlatformConfig, REPO_ROOT } = require('../common/config');
const { resolveRequiredProductCount } = require('../workflow/pipeline');
const { buildCampaignThemePackage } = require('../workflow/campaign-theme-package');
const { productMatchesTheme, filterThemeRelevant } = require('../ai/theme-relevance');
const { buildPackage, curateWithAudit } = require('../ai/copy');
const { renderWeekly } = require('../render/renderer');
const { positiveInteger } = require('../integrations/calendar/import/xlsx-mapping');
const { ALLOWED_FIELDS } = require('../integrations/lark/calendar-writer');
const { NEW_FIELD_DEFINITIONS, FIELD_TYPE } = require('../integrations/lark/calendar-field-manager');

const FIXTURE = path.join(__dirname, 'fixtures', 'rdd-products.sample.json');

function product(id, desc, overrides = {}) {
  return {
    id,
    sku: `SKU-${id}`,
    name: `Product ${id}`,
    desc,
    rawDescription: `${desc} product for an adjustable workstation.`,
    url: `https://www.retaildisplaydirect.com.au/p-${id}/`,
    imageUrl: `https://cdn.example.test/p-${id}.jpg`,
    priceLabel: '$100.00',
    inventoryLevel: 10,
    inventoryTracking: 'product',
    availability: 'available',
    isVisible: true,
    purchasingDisabled: false,
    ...overrides,
  };
}

function sevenProductRender() {
  const brand = loadBrandConfig('RDD');
  const config = loadPlatformConfig();
  const candidates = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const pkg = buildPackage({
    brand,
    slot: { type: 'weekly', isoWeek: '2026-W41', synthesized: true },
    products: candidates,
    config,
    targetCount: 7,
  });
  return { brand, pkg, rendered: renderWeekly({ repoRoot: REPO_ROOT, brand, pkg }) };
}

test('A/C: absent campaign override keeps RDD default 18 and does not leak between campaigns', () => {
  const brand = { product: { defaultCount: 18 } };
  const platformConfig = { product: { defaultCount: 16 } };
  assert.strictEqual(resolveRequiredProductCount({ campaign: {}, brand, platformConfig }), 18);
  assert.strictEqual(resolveRequiredProductCount({ campaign: { product_count: 7 }, brand, platformConfig }), 7);
  assert.strictEqual(resolveRequiredProductCount({ campaign: { campaign_id: 'RDD-2026-42' }, brand, platformConfig }), 18);
});

test('B/D: product_count=7 resolves exactly, while blank/malformed/non-positive values fall through safely', () => {
  const brand = { product: { defaultCount: 18 } };
  const platformConfig = { product: { defaultCount: 16 } };
  assert.strictEqual(resolveRequiredProductCount({ campaign: { product_count: 7 }, brand, platformConfig }), 7);
  for (const invalid of [null, '', '7', 0, -2, 3.5, NaN]) {
    assert.strictEqual(resolveRequiredProductCount({ campaign: { product_count: invalid }, brand, platformConfig }), 18);
  }
  assert.strictEqual(positiveInteger('7'), 7);
  for (const invalid of [null, '', 'nope', 0, -1, 2.5]) assert.strictEqual(positiveInteger(invalid), null);
});

test('Lark schema support declares product_count as a guarded numeric field', () => {
  const definition = NEW_FIELD_DEFINITIONS.find((field) => field.field_name === 'product_count');
  assert.deepStrictEqual(definition, { field_name: 'product_count', type: FIELD_TYPE.NUMBER, property: { formatter: '0' } });
  assert.ok(ALLOWED_FIELDS.has('product_count'));
});

test('E/F/G: seven selected products render once each and the odd final card is centred', () => {
  const { pkg, rendered } = sevenProductRender();
  assert.strictEqual(pkg.products.length, 7);
  assert.strictEqual(rendered.meta.productsRendered, 7);
  assert.strictEqual(rendered.meta.rows, 4);
  assert.match(rendered.html, /class="odd-product-row"[^>]*colspan="2"/);
  assert.match(rendered.html, /class="odd-product-card"/);
  assert.match(rendered.html, /width="282" align="center"/);
  const before = pkg.products.map((p) => p.id).sort((a, b) => a - b);
  const after = pkg.products
    .filter((p) => rendered.html.includes(p.url))
    .map((p) => p.id)
    .sort((a, b) => a - b);
  assert.deepStrictEqual(after, before, 'each product URL must appear exactly in its image and title links');
});

test('grouped grids support a legitimate odd final card without dropping a product', () => {
  const { brand, pkg } = sevenProductRender();
  pkg.groups = [{ title: 'Monitor setup', products: pkg.products.slice(0, 3) }];
  pkg.products = pkg.groups[0].products;
  const rendered = renderWeekly({ repoRoot: REPO_ROOT, brand, pkg });
  assert.strictEqual(rendered.meta.productsRendered, 3);
  assert.strictEqual(rendered.meta.rows, 2);
  assert.match(rendered.html, /class="odd-product-row"/);
});

test('H/K: comma-separated categories become distinct families in authoritative order', () => {
  const theme = buildCampaignThemePackage({
    campaign_id: 'RDD-2026-41',
    brand: 'RDD',
    topic_category: 'Monitor Mount, Desk Accessories, Sit Stand Desk',
    campaign_name: 'MOUNT. ADJUST. FOCUS.',
    key_topic: 'Monitor positioning and workstation flexibility',
  });
  assert.deepStrictEqual(theme.categoryFamilies, ['Monitor Mount', 'Desk Accessories', 'Sit Stand Desk']);
});

test('I/J: each approved family passes against itself, while an unrelated known category fails', () => {
  const theme = buildCampaignThemePackage({
    campaign_id: 'RDD-2026-41',
    topic_category: 'Monitor Mount, Desk Accessories, Sit Stand Desk',
    campaign_name: 'MOUNT. ADJUST. FOCUS.',
    key_topic: 'Monitor positioning and workstation flexibility',
  });
  const approved = [
    product(1, 'Monitor Mount'),
    product(2, 'Desk Accessories'),
    product(3, 'Sit Stand Desk'),
  ];
  assert.deepStrictEqual(filterThemeRelevant(approved, theme).map((p) => p.id), [1, 2, 3]);
  assert.strictEqual(productMatchesTheme(product(4, 'Outdoor Furniture', { name: 'Patio Chair' }), theme), false);
});

test('L: inventory filtering and odd pairing preserve exactly the seven safe product IDs', () => {
  const good = Array.from({ length: 7 }, (_, i) => product(i + 1, i < 3 ? 'Monitor Mount' : i < 5 ? 'Desk Accessories' : 'Sit Stand Desk'));
  const oos = product(99, 'Monitor Mount', { inventoryLevel: 0 });
  const result = curateWithAudit([...good, oos], {
    count: 7,
    min: 7,
    categoryOrder: ['Monitor Mount', 'Desk Accessories', 'Sit Stand Desk'],
    relevanceTerms: ['monitor positioning', 'workstation flexibility'],
  });
  assert.deepStrictEqual(result.selected.map((p) => p.id).sort((a, b) => a - b), good.map((p) => p.id));
  assert.strictEqual(result.selected.some((p) => p.id === 99), false);
  assert.strictEqual(result.pairingAudit.length, 4);
  assert.strictEqual(result.pairingAudit[3].reason, 'ODD_PRODUCT_UNPAIRED');
});
