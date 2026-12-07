'use strict';
// Integration checks between the MDEAL module and the production platform it now lives beside.
// OFFLINE: reads production source and configuration only. No credentials, no network, no writes.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..');
const mapping = require(path.join(REPO, 'platform', 'integrations', 'calendar', 'import', 'xlsx-mapping.js'));
const period = require('../src/period');
const BRANDS = require('../config/brands.json');
const hero = require('../src/assets/hero');

const findKey = (o, k) => { if (!o || typeof o !== 'object') return undefined; if (k in o) return o[k]; for (const v of Object.values(o)) { const r = findKey(v, k); if (r !== undefined) return r; } return undefined; };

test('cadence parsing: the module and the production engine agree on every identifier, including MDEAL', () => {
  const ids = ['RDD-2026-MDEAL-12', 'SS-2026-MDEAL-01', 'SC-2027-MDEAL-06', 'SS-2026-LAUNCH-mobility-daily-living-aids', 'SS-2026-HOL-fathers-day', 'RDD-2026-CAT-sit-stand-workspace', 'RDD-2026-SEA-winter-warmers', 'RDD-2026-CLR-end-of-line', 'RDD-2026-STORY-our-mission', 'RDD-2026-EDU-how-to-guide', 'RDD-2026-AUTO-welcome', 'RDD-2026-38', 'RDD-2026-01', 'SC-2026-32', 'RDD-2026-MDEAL', 'MDEAL-2026-12', '', null];
  for (const id of ids) assert.strictEqual(period.cadenceFromId(id), mapping.cadenceFromId(id), String(id));
  assert.strictEqual(mapping.cadenceFromId('RDD-2026-MDEAL-12'), 'monthly-deals');
});

test('production calendar row mapping resolves an MDEAL row to the monthly-deals cadence and keeps the brand', () => {
  const row = { campaign_id: 'SS-2026-MDEAL-12', brand: 'SS', scheduled_date: '2026-12-08', subject_line: 'Monthly Deals', audience_type: 'segment', audience_name: 'Example' };
  const r = mapping.mapRow((k) => row[k]);
  assert.strictEqual(r.cadence, 'monthly-deals'); assert.strictEqual(r.brand, 'SS'); assert.strictEqual(r.send_date, '2026-12-08');
});

test('the production campaign-id pattern accepts every identifier the module generates', () => {
  for (const b of ['RDD', 'SS', 'SC']) for (const m of ['2026-01', '2026-12', '2027-06']) assert.match(period.campaignId(b, m), mapping.CAMPAIGN_ID_RE);
});

test('brand configuration: module store domains equal the production brand configs (RDD, SS, SC)', () => {
  for (const b of ['RDD', 'SS', 'SC']) {
    const cfg = JSON.parse(fs.readFileSync(path.join(REPO, 'config', 'brands', `${b}.config.json`), 'utf8'));
    const dom = findKey(cfg, 'storeDomain');
    assert.ok(dom, b + ' has a storeDomain');
    assert.strictEqual(new URL(BRANDS[b].home).host, new URL(dom).host, b);
  }
});

test('STACK stays out of scope in the module while production still knows it', () => {
  assert.strictEqual(BRANDS.STACK.inScope, false);
  assert.ok(fs.existsSync(path.join(REPO, 'config', 'brands', 'STACK.config.json')));
});

test('hero hosting: the module\'s ImageKit account is the one production already hosts assets on', () => {
  const manifest = fs.readFileSync(path.join(REPO, 'config', 'imagekit-manifest.json'), 'utf8');
  assert.ok(manifest.includes(`ik.imagekit.io/${hero.IMAGEKIT_ACCOUNT}/`));
});

test('the module is self-contained: it imports nothing from the production platform', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(path.join(__dirname, '..', 'src')).filter((x) => x.endsWith('.js'))) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/require\(['"]([^'"]+)['"]\)/g)) {
      const t = m[1]; if (!t.startsWith('.')) continue;
      const resolved = path.resolve(path.dirname(f), t);
      assert.ok(resolved.startsWith(path.join(__dirname, '..')), `${path.relative(REPO, f)} reaches outside the module via ${t}`);
    }
  }
});

test('the module adds no production dependency: xlsx is already a declared dependency', () => {
  const p = require(path.join(REPO, 'package.json'));
  assert.ok(p.dependencies.xlsx || p.devDependencies.xlsx);
});

test('npm scripts: test includes the module suite and the module has its own entry points', () => {
  const p = require(path.join(REPO, 'package.json'));
  assert.match(p.scripts.test, /platform\/tests\/\*\*\/\*\.test\.js/); assert.match(p.scripts.test, /platform\/monthly-deals\/tests/);
  assert.match(p.scripts['test:mdeal'], /monthly-deals/); assert.match(p.scripts.mdeal, /monthly-deals\/src\/cli\.js/);
  for (const s of Object.keys(p.scripts)) assert.doesNotMatch(s, /^mdeal:?(send|schedule|publish|deploy|sync)/);
});
