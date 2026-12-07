'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const H = require('./helpers');

const SRC = path.join(__dirname, '..', 'src');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const ownFiles = () => walk(SRC).filter((f) => f.endsWith('.js') && !f.includes(path.join('render', 'legacy')));
const CLI = path.join(SRC, 'cli.js');
const run = (args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: { ...process.env } });

test('deployment and external writes are disabled: module code has no network, process, or credential access', () => {
  const banned = [/require\(['"](https?|net|tls|dns|dgram|child_process|worker_threads)['"]\)/, /\bfetch\s*\(/, /XMLHttpRequest/, /api\.klaviyo|bigcommerce\.com|api\.lark|imagekit\.io\/api|[\s'"/\\]\.env\b/i, /process\.env\.(?!MDEAL_XLSX_PATH)/];
  for (const f of ownFiles()) {
    const src = fs.readFileSync(f, 'utf8');
    for (const re of banned) if (path.basename(f) !== 'cli.js' || !/child_process/.test(String(re))) assert.doesNotMatch(src, re, `${path.relative(SRC, f)} matches ${re}`);
  }
});

test('the vendored legacy builders contain no network or credential access either', () => {
  for (const f of walk(path.join(SRC, 'render', 'legacy'))) {
    const src = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(src, /require\(['"](https?|net|child_process)['"]\)|\bfetch\s*\(|process\.env/, f);
  }
});

test('no credential-like values exist anywhere in the module or fixtures', () => {
  const re = /(api[_-]?key|access[_-]?token|secret|passw(or)?d)["']?\s*[:=]\s*["'][A-Za-z0-9_\-./+=]{20,}["']|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bpk_[A-Za-z0-9]{20,}\b|Bearer\s+[A-Za-z0-9\-_.]{24,}/i;
  for (const root of [SRC, path.join(__dirname, '..', 'config'), path.join(__dirname, '..', 'fixtures')]) for (const f of walk(root)) { if (!/\.(js|json|html|md|csv)$/.test(f)) continue; assert.doesNotMatch(fs.readFileSync(f, 'utf8'), re, f); }
});

test('CLI has no send, schedule, publish, deploy, sync or upload command', () => {
  for (const c of ['send', 'schedule', 'publish', 'deploy', 'sync', 'upload']) { const r = run([c]); assert.strictEqual(r.status, 3, c); assert.match(r.stderr, /REFUSED/); }
  assert.strictEqual(run([]).status, 2);
});

test('CLI ingest and campaign id commands work offline', () => {
  const r = run(['ingest', '--workbook', path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx')]);
  assert.strictEqual(r.status, 0, r.stderr); const o = JSON.parse(r.stdout); assert.strictEqual(o.ok, true); assert.strictEqual(o.items, 24);
  const id = JSON.parse(run(['id', '--brand', 'RDD', '--month', '2026-12']).stdout); assert.strictEqual(id.id, 'RDD-2026-MDEAL-12'); assert.strictEqual(id.cadence, 'monthly-deals');
  const bad = run(['ingest', '--workbook', H.makeWorkbook([H.row()], { headers: H.HEAD_ROW.slice(1) })]);
  assert.strictEqual(bad.status, 3);
});

test('CLI build writes REVIEW ONLY files and refuses --ready while any gate fails', () => {
  const out = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mdeal-out-'));
  const cl = path.join(out, 'dataset.json');
  const c = run(['classify', '--workbook', path.join(H.GOLDEN, 'FRG_Monthly_Deals_Staff.xlsx'), '--live', path.join(H.GOLDEN, 'md-live-v2.json'), '--desk', path.join(H.GOLDEN, 'desk-public.json'), '--products', path.join(H.GOLDEN, 'product-data.json'), '--out', cl]);
  assert.strictEqual(c.status, 0, c.stderr);
  const b = run(['build', '--dataset', cl, '--products', path.join(H.GOLDEN, 'product-data.json'), '--hosted', path.join(H.GOLDEN, 'hosted-assets.json'), '--outdir', out]);
  assert.strictEqual(b.status, 0, b.stderr); for (const x of JSON.parse(b.stdout)) assert.strictEqual(x.reviewOnly, true);
  assert.ok(fs.existsSync(path.join(out, 'RDD-MDEAL-REVIEW-ONLY.html')));
  const r = run(['build', '--dataset', cl, '--products', path.join(H.GOLDEN, 'product-data.json'), '--hosted', path.join(H.GOLDEN, 'hosted-assets.json'), '--ready']);
  assert.strictEqual(r.status, 3); assert.match(r.stderr, /GATE_BLOCKED/);
});
