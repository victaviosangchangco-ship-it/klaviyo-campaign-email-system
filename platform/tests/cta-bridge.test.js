// Regression tests for the SS+RDD Weekly Design Lock closing CTA bridge:
// - reusable position (after product grid, before trust strip)
// - reusable component style (Components/CTA-secondary.<brand>.html)
// - campaign-specific copy/destination stays data-driven (never hardcoded
//   into shared code), via config/campaign-presentations/<id>.json
// Run: npm test   (node --test)

'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { loadBrandConfig, loadPlatformConfig, REPO_ROOT } = require('../common/config');
const { buildPackage } = require('../ai/copy');
const { renderWeekly } = require('../render/renderer');
const { checkCtaBridge } = require('../qa/cta-bridge');

const FIXTURE = path.join(__dirname, 'fixtures', 'rdd-products.sample.json');

function renderCalendarDriven(brandCode, presentation) {
  const brand = loadBrandConfig(brandCode);
  const cfg = loadPlatformConfig();
  const products = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const campaign = { campaign_id: `TEST-${brandCode}`, subject_line: 'Test Subject', topic_category: 'Ergonomic Office Chairs' };
  const category = { name: 'Ergonomic Office Chairs', url: 'https://example.invalid/range/' };
  const pkg = buildPackage({ brand, slot: { type: 'weekly', isoWeek: '2026-W99', synthesized: true }, products, config: cfg, campaign, category, presentation });
  return { ...renderWeekly({ repoRoot: REPO_ROOT, brand, pkg }), pkg };
}

// --- checkCtaBridge unit tests ------------------------------------------------

test('checkCtaBridge: passes when no bridge declared and none rendered', () => {
  const html = '<html><body><div class="pimg"></div><div class="trust-card"></div></body></html>';
  const findings = checkCtaBridge(html, { closingCtaLabel: null });
  assert.ok(findings.every((f) => f.severity === 'pass'));
});

test('checkCtaBridge: blocks when bridge renders but was not declared', () => {
  const html = '<div class="cta-bridge"></div>';
  const findings = checkCtaBridge(html, { closingCtaLabel: null });
  assert.ok(findings.some((f) => f.severity === 'blocker' && f.rule === 'cta-bridge-unexpected'));
});

test('checkCtaBridge: blocks when declared but missing from render', () => {
  const html = '<div class="pimg"></div><div class="trust-card"></div>';
  const findings = checkCtaBridge(html, { closingCtaLabel: 'Shop Now' });
  assert.ok(findings.some((f) => f.severity === 'blocker' && f.rule === 'cta-bridge-missing'));
});

test('checkCtaBridge: blocks on duplicate bridge', () => {
  const html = '<div class="pimg"></div><div class="cta-bridge"></div><div class="cta-bridge"></div><div class="trust-card"></div>';
  const findings = checkCtaBridge(html, { closingCtaLabel: 'Shop Now' });
  assert.ok(findings.some((f) => f.severity === 'blocker' && f.rule === 'cta-bridge-duplicate'));
});

test('checkCtaBridge: blocks when bridge sits before the product grid', () => {
  const html = '<div class="cta-bridge"></div><div class="pimg"></div><div class="trust-card"></div>';
  const findings = checkCtaBridge(html, { closingCtaLabel: 'Shop Now' });
  assert.ok(findings.some((f) => f.severity === 'blocker' && f.rule === 'cta-bridge-position-before-grid'));
});

test('checkCtaBridge: blocks when bridge sits after the trust strip', () => {
  const html = '<div class="pimg"></div><div class="trust-card"></div><div class="cta-bridge"></div>';
  const findings = checkCtaBridge(html, { closingCtaLabel: 'Shop Now' });
  assert.ok(findings.some((f) => f.severity === 'blocker' && f.rule === 'cta-bridge-position-after-trust'));
});

test('checkCtaBridge: passes when correctly positioned exactly once', () => {
  const html = '<div class="pimg"></div><div class="ppc"></div><div class="cta-bridge"></div><div class="trust-card"></div>';
  const findings = checkCtaBridge(html, { closingCtaLabel: 'Shop Now' });
  assert.ok(findings.every((f) => f.severity === 'pass'));
});

// --- copy.js: data-driven population (buildPackage → buildCalendarPackage) ---

test('buildPackage (calendar-driven): populates a default closing CTA when no presentation override exists', () => {
  const { pkg } = renderCalendarDriven('RDD', null);
  assert.ok(pkg.closingCtaLabel, 'default closing CTA label must be set for every calendar-driven Weekly');
  assert.ok(pkg.closingCtaUrl);
  assert.ok(pkg.closingCtaHeadline);
  assert.ok(pkg.closingCtaSubtext);
});

test('buildPackage (calendar-driven): a presentation.closingCta override replaces copy/destination only', () => {
  const presentation = {
    closingCta: {
      headline: 'Keep every load under control.',
      subtext: 'Explore the full speed hump, bollard and vehicle safety range.',
      label: 'SHOP THE FULL RANGE',
      url: 'https://www.safetysector.com.au/speed-humps/',
    },
  };
  const { pkg } = renderCalendarDriven('SS', presentation);
  assert.strictEqual(pkg.closingCtaHeadline, 'Keep every load under control.');
  assert.strictEqual(pkg.closingCtaLabel, 'SHOP THE FULL RANGE');
  assert.strictEqual(pkg.closingCtaUrl, 'https://www.safetysector.com.au/speed-humps/');
});

test('buildPackage (calendar-driven): presentation.closingCta.hide suppresses the bridge entirely', () => {
  const { pkg } = renderCalendarDriven('RDD', { closingCta: { hide: true } });
  assert.strictEqual(pkg.closingCtaLabel, null);
  assert.strictEqual(pkg.closingCtaUrl, null);
});

// --- render-level integration: reusable position + component style ----------

test('RDD Weekly render: closing CTA bridge renders once, after the grid, before the trust strip', () => {
  const { html, pkg } = renderCalendarDriven('RDD', null);
  const findings = checkCtaBridge(html, pkg);
  assert.ok(findings.every((f) => f.severity === 'pass'), JSON.stringify(findings.filter((f) => f.severity !== 'pass')));
  assert.match(html, /class="cta-bridge/);
});

test('SS Weekly render: closing CTA bridge renders once, after the grid, before the trust strip, with campaign-specific copy', () => {
  const presentation = {
    closingCta: {
      headline: 'Keep every load under control.',
      subtext: 'Explore the full speed hump, bollard and vehicle safety range.',
      label: 'SHOP THE FULL RANGE',
      url: 'https://www.safetysector.com.au/speed-humps/',
    },
  };
  const { html, pkg } = renderCalendarDriven('SS', presentation);
  const findings = checkCtaBridge(html, pkg);
  assert.ok(findings.every((f) => f.severity === 'pass'), JSON.stringify(findings.filter((f) => f.severity !== 'pass')));
  assert.match(html, /Keep every load under control\./);
  assert.match(html, /SHOP THE FULL RANGE/);
});

test('RDD and SS closing CTA bridges use their own brand-specific panel component (not the generic outline button)', () => {
  const rdd = renderCalendarDriven('RDD', null);
  const ss = renderCalendarDriven('SS', null);
  // The generic Components/CTA-secondary.html is an outline/ghost button with a
  // border, never a filled headline+subtext panel — confirm neither brand fell
  // through to it by checking for the panel-only headline element.
  assert.match(rdd.html, /<h2[^>]*>Explore the Full Ergonomic Office Chairs Range<\/h2>/);
  assert.match(ss.html, /<h2[^>]*>Explore the Full Ergonomic Office Chairs Range<\/h2>/);
});
