// Weekly reliability tests: 25-product regular-Weekly default, manual brief (SectorCare),
// master trust-icon protection, and credential-error clarity. Offline.

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { resolveRequiredProductCount } = require('../workflow/pipeline');
const { isRegularWeekly, MASTER_FILES, renderWeeklyMaster } = require('../render/weekly-master');
const { loadManualBrief } = require('../integrations/calendar/manual-brief');
const { generateWeeklyCampaign } = require('../workflow/campaign-generator');
const { describeMissingCredentialRoles } = require('../integrations/klaviyo/config');
const { createCampaign } = require('../engine/run');
const { parseArgs } = require('../engine/cli');
const { loadBrandConfig } = require('../common/config');

const repoRoot = path.resolve(__dirname, '../..');

// ── 25-product regular Weekly default ──────────────────────────────────────

const weeklyBrand = { product: { defaultCount: 18, weeklyDefaultCount: 25 } };
const platformConfig = { product: { defaultCount: 16 } };

test('regular Weekly campaigns default to 25 products for all three brands', () => {
  for (const code of ['RDD', 'SS', 'SC']) {
    const brand = loadBrandConfig(code);
    assert.equal(
      resolveRequiredProductCount({ campaign: { cadence: 'weekly', campaign_id: code + '-2026-50' }, brand, platformConfig }),
      25,
      code
    );
  }
});

test('an explicit campaign product_count overrides the 25 default', () => {
  const campaign = { cadence: 'weekly', product_count: 12 };
  assert.equal(resolveRequiredProductCount({ campaign, brand: weeklyBrand, platformConfig }), 12);
});

test('the 25 default is not applied to unrelated or promotional campaign types', () => {
  for (const campaign of [
    { cadence: 'monthly' },
    { cadence: 'product-launch' },
    { cadence: 'holiday' },
    { cadence: 'category' },
    { cadence: 'weekly', campaign_type: 'Promo' },
    { cadence: 'weekly', topic_category_slug: 'holiday-gifting' },
    { cadence: 'weekly', promo_code: 'SAVE10' },
    {},
    null,
  ]) {
    assert.equal(resolveRequiredProductCount({ campaign, brand: weeklyBrand, platformConfig }), 18, JSON.stringify(campaign));
  }
  assert.equal(resolveRequiredProductCount({ campaign: { cadence: 'monthly' }, brand: { product: { weeklyDefaultCount: 25 } }, platformConfig }), 16);
});

test('invalid weeklyDefaultCount values fall through to the brand default', () => {
  for (const bad of [0, -3, 2.5, '25', null, undefined]) {
    const brand = { product: { defaultCount: 18, weeklyDefaultCount: bad } };
    assert.equal(resolveRequiredProductCount({ campaign: { cadence: 'weekly' }, brand, platformConfig }), 18);
  }
});

test('isRegularWeekly recognises only plain weekly campaigns', () => {
  assert.equal(isRegularWeekly({ cadence: 'weekly', topic_category_slug: 'product-insights' }), true);
  assert.equal(isRegularWeekly({ cadence: 'weekly', campaign_type: 'Seasonal' }), false);
  assert.equal(isRegularWeekly({ cadence: 'monthly' }), false);
  assert.equal(isRegularWeekly(null), false);
});

function sampleProducts(n) {
  return Array.from({ length: n }, (_, i) => ({
    sku: 'CHK-' + i, name: 'Verified ' + i, url: 'https://example.com/p/' + i,
    imageUrl: 'https://example.com/i/' + i + '.jpg', priceLabel: 'AUD $9.00', desc: 'Example',
  }));
}
const samplePkg = (n) => ({
  subject: 's', preheader: 'p', sectionTitle: 't', introParas: ['x'], products: sampleProducts(n),
  heroImage: { url: 'https://example.com/h.jpg', link: 'https://example.com/r', alt: 'a', height: 338 },
});

for (const code of Object.keys(MASTER_FILES)) {
  test(code + ' master renders 25 unique cards and centres the unpaired final card', () => {
    const r = renderWeeklyMaster({ repoRoot, brand: { code }, campaign: { campaign_id: code + '-2026-50', cadence: 'weekly' }, pkg: samplePkg(25) });
    const skus = [...r.html.matchAll(/data-sku="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(skus.length, 25);
    assert.equal(new Set(skus).size, 25);
    assert.match(r.html, /class="center-half"[^>]+width="50%"/);
    assert.match(r.html, /data-sku="CHK-24"[^>]+width="100%"/);
  });
}

// ── Trust icons: all three Weekly masters use graphical PNGs only ──────────

for (const code of Object.keys(MASTER_FILES)) {
  test(code + ' Weekly master carries 4 hosted PNG trust icons and no Unicode/emoji icons', () => {
    const html = fs.readFileSync(path.join(repoRoot, MASTER_FILES[code]), 'utf8');
    const urls = [...new Set(html.match(/https:\/\/ik\.imagekit\.io\/[^"'\s)]*\/trust-icons\/[a-z0-9-]+\.png/gi) || [])];
    assert.equal(urls.length, 4, 'four distinct hosted trust-icon PNGs');
    for (const u of urls) assert.ok(u.toLowerCase().includes('/' + code.toLowerCase() + '/trust-icons/'), 'brand folder: ' + u);
    assert.doesNotMatch(html, /&#xFE0E;|&#x?[0-9a-f]+;&#xFE0F;|\[\[TRUST_\d_GLYPH\]\]/i);
    assert.doesNotMatch(html, /\p{Extended_Pictographic}/u);
    const rendered = renderWeeklyMaster({ repoRoot, brand: { code }, campaign: { campaign_id: code + '-2026-50', cadence: 'weekly' }, pkg: samplePkg(3) }).html;
    assert.equal((rendered.match(/\/trust-icons\/[a-z0-9-]+\.png/gi) || []).length, 4);
    assert.doesNotMatch(rendered, /&#xFE0E;|\p{Extended_Pictographic}/u);
  });
}

// ── Manual brief (brands without a Lark calendar) ──────────────────────────

function writeBrief(obj) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-'));
  const file = path.join(dir, 'brief.json');
  fs.writeFileSync(file, JSON.stringify(obj));
  return file;
}
const goodBrief = {
  send_date: '2026-12-14', subject_line: 'Walking support', key_topic: 'Mobility aids',
  product_categories: 'Walking Aids, Rollators', tone: 'warm',
};

test('a valid SectorCare brief becomes a calendar-shaped weekly campaign with a hero-compatible id', () => {
  const c = loadManualBrief({ file: writeBrief(goodBrief), brandCode: 'SC', repoRoot });
  assert.equal(c.campaign_id, 'SC-2026-51');
  assert.equal(c.brand, 'SC');
  assert.equal(c.cadence, 'weekly');
  assert.equal(c.topic_category, 'Walking Aids, Rollators');
  assert.equal(c.promotion, null);
  assert.equal(c.manual_brief, true);
  assert.equal(isRegularWeekly(c), true);
  assert.equal(resolveRequiredProductCount({ campaign: c, brand: loadBrandConfig('SC'), platformConfig }), 25);
  assert.equal(loadManualBrief({ file: writeBrief({ ...goodBrief, product_count: 20 }), brandCode: 'SC', repoRoot }).product_count, 20);
});

test('the documented example brief is valid for SectorCare', () => {
  const c = loadManualBrief({ file: path.join(repoRoot, 'Templates/Weekly/manual-brief.example.json'), brandCode: 'SC', repoRoot });
  assert.equal(c.cadence, 'weekly');
  assert.equal(c.topic_category.split(',').length, 7);
});

test('manual briefs are refused for brands with a configured Lark calendar (RDD, SS)', () => {
  for (const code of ['RDD', 'SS']) {
    assert.throws(() => loadManualBrief({ file: writeBrief(goodBrief), brandCode: code, repoRoot }), /configured Lark calendar/);
  }
});

test('manual brief validation rejects promotions, unknown fields, missing fields and brand mismatches', () => {
  const bad = (patch, re) => assert.throws(() => loadManualBrief({ file: writeBrief({ ...goodBrief, ...patch }), brandCode: 'SC', repoRoot }), re);
  bad({ promo_code: 'X10' }, /regular Weekly campaigns only/);
  bad({ colour: 'red' }, /unknown field "colour"/);
  bad({ subject_line: '' }, /"subject_line" is required/);
  bad({ send_date: '14/12/2026' }, /YYYY-MM-DD/);
  bad({ brand: 'SS' }, /does not match --brand SC/);
  bad({ campaign_id: 'SS-2026-51' }, /must start with "SC-"/);
  bad({ product_count: 0 }, /positive integer/);
  assert.throws(() => loadManualBrief({ file: path.join(os.tmpdir(), 'no-such-brief.json'), brandCode: 'SC', repoRoot }), /not found/);
});

test('generateWeeklyCampaign with a brief attaches the manual campaign and never builds a calendar service', async () => {
  let received = null;
  const result = await generateWeeklyCampaign(
    { repoRoot, brand: { code: 'SC' }, platformConfig: {}, logger: null, options: { brief: writeBrief(goodBrief) } },
    { runPipeline: async (args) => { received = args; return { campaignId: args.options.calendarCampaign.campaign_id }; } }
  );
  assert.equal(received.options.calendarCampaign.campaign_id, 'SC-2026-51');
  assert.equal(received.options.calendarCampaign.manual_brief, true);
  assert.equal(result.campaign.cadence, 'weekly');
});

test('a manual brief cannot be combined with a live Klaviyo draft run, and requires an explicit brand', async () => {
  const r = await createCampaign({ brand: 'SC', brief: writeBrief(goodBrief), klaviyo: true, dryRun: false });
  assert.equal(r.ok, false);
  assert.equal(r.error.name, 'ApprovalRequired');
  assert.match(r.error.message, /sync:campaign/);
  const { opts } = parseArgs(['create', '--brief', 'x.json']);
  assert.match(opts.inputError, /--brief requires an explicit --brand/);
  assert.equal(parseArgs(['create', '--brand', 'SC', '--brief', 'x.json', '--dry-run']).opts.brief, 'x.json');
});

// ── Credential errors name roles and variables, never values ───────────────

test('describeMissingCredentialRoles names the missing role, variable and absent file only', () => {
  const cfg = {
    hasApiKey: true, hasTemplateApiKey: false, hasVerificationApiKey: true,
    credentials: {
      campaign: { envPath: 'Brands/SC/.env', fileEnvVar: 'SC_KLAVIYO_API_KEY' },
      template: { envPath: '../Missing Sibling Repo/Brands/SC/.env', fileEnvVar: 'SC_KLAVIYO_API_KEY' },
      verification: { envPath: 'Brands/SC/.env', fileEnvVar: 'SC_FORMS_API_KEY' },
    },
  };
  const msg = describeMissingCredentialRoles(cfg, { repoRoot });
  assert.match(msg, /^template: SC_KLAVIYO_API_KEY in \.\.\/Missing Sibling Repo\/Brands\/SC\/\.env \[file not found; is the sibling repo checked out\?\]$/);
  assert.doesNotMatch(msg, /campaign:|verification:/);
});
