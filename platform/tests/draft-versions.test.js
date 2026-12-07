'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('node:assert/strict');
const { INDEX, nextDraftVersion, reserveDraftVersion, seedDraftVersion } = require('../export/draft-versions');
const cases = [];
const test = (name, fn) => cases.push({ name, fn });
function fixture() { return fs.mkdtempSync(path.join(os.tmpdir(), 'campaign-version-test-')); }
function put(dir, name, contents = 'original') { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), contents, { flag: 'wx' }); }
test('preview is read-only even for a missing Draft folder', () => {
  const dir = path.join(fixture(), 'Draft');
  assert.equal(nextDraftVersion(dir, 'SC-1'), 1); assert.equal(fs.existsSync(dir), false);
});
test('numbered local history and regex metacharacters are recognized literally', () => {
  const dir = fixture(); put(dir, 'A[1].x-draft-v12.html'); put(dir, 'A1yx-draft-v99.html');
  assert.equal(nextDraftVersion(dir, 'A[1].x'), 13);
});
test('legacy names and dated backups seed historical high-water marks', () => {
  const dir = fixture(); put(dir, 'SS-Teaser-v30.html'); put(dir, 'SS-Teaser-draft-v31.backup-20261101-120000.html');
  assert.equal(nextDraftVersion(dir, 'SS-Teaser'), 32);
});
test('seeded history survives removal of every historical HTML from Draft', () => {
  const dir = fixture(); put(dir, 'SC-1-draft-v12.html'); seedDraftVersion(dir, 'SC-1');
  const archive = fixture(); fs.renameSync(path.join(dir, 'SC-1-draft-v12.html'), path.join(archive, 'SC-1-draft-v12.html'));
  assert.equal(nextDraftVersion(dir, 'SC-1'), 13); assert.equal(reserveDraftVersion(dir, 'SC-1', 13), 13);
  assert.equal(nextDraftVersion(dir, 'SC-1'), 14);
});
test('reservation gaps are retained after an interrupted generation', () => {
  const dir = fixture(); assert.equal(reserveDraftVersion(dir, 'SC-1'), 1);
  assert.equal(nextDraftVersion(dir, 'SC-1'), 2);
});
test('brand and cadence folders have independent counters', () => {
  const base = fixture(); const a = path.join(base, 'SC', 'Weekly', 'Draft'); const b = path.join(base, 'SS', 'Weekly', 'Draft'); const c = path.join(base, 'SC', 'Holiday', 'Draft');
  reserveDraftVersion(a, 'same'); assert.equal(nextDraftVersion(a, 'same'), 2);
  assert.equal(nextDraftVersion(b, 'same'), 1); assert.equal(nextDraftVersion(c, 'same'), 1);
});
test('campaign identities remain independent inside one Draft directory', () => {
  const dir = fixture(); reserveDraftVersion(dir, 'SC-1'); assert.equal(nextDraftVersion(dir, 'SC-2'), 1);
});
test('case aliases cannot rewind a Windows campaign counter', () => {
  const dir = fixture(); reserveDraftVersion(dir, 'SC-1'); assert.equal(nextDraftVersion(dir, 'sc-1'), 2);
});
test('stale preview reservation is rejected without altering the index', () => {
  const dir = fixture(); reserveDraftVersion(dir, 'SC-1'); const before = fs.readFileSync(path.join(dir, INDEX));
  assert.throws(() => reserveDraftVersion(dir, 'SC-1', 1), /changed since preview/);
  assert.deepEqual(fs.readFileSync(path.join(dir, INDEX)), before);
});
test('an existing draft is never overwritten and stale previews fail', () => {
  const dir = fixture(); put(dir, 'SC-1-draft-v1.html', 'keep me');
  assert.throws(() => reserveDraftVersion(dir, 'SC-1', 1), /changed since preview/);
  assert.equal(fs.readFileSync(path.join(dir, 'SC-1-draft-v1.html'), 'utf8'), 'keep me');
});
test('concurrent writer lock rejects another reservation', () => {
  const dir = fixture(); put(dir, INDEX + '.lock');
  assert.throws(() => reserveDraftVersion(dir, 'SC-1'), { code: 'EEXIST' });
});
test('corrupt or unsupported indexes fail closed', () => {
  for (const body of ['{', '{"schemaVersion":2,"campaigns":{}}', '{"schemaVersion":1,"campaigns":{"sc":-1}}']) {
    const dir = fixture(); put(dir, INDEX, body); assert.throws(() => nextDraftVersion(dir, 'SC-1'));
  }
});
test('unsafe campaign IDs cannot create paths', () => {
  const dir = fixture(); for (const id of ['../X', 'X/Y', 'X\\Y', 'X:', '..', '']) assert.throws(() => reserveDraftVersion(dir, id));
  assert.deepEqual(fs.readdirSync(dir), []);
});
test('new local history above the stored counter advances the next version', () => {
  const dir = fixture(); reserveDraftVersion(dir, 'SC-1'); put(dir, 'SC-1-draft-v9.html');
  assert.equal(nextDraftVersion(dir, 'SC-1'), 10);
});
test('high-water marks cannot overflow safely representable integers', () => {
  const dir = fixture(); put(dir, INDEX, JSON.stringify({schemaVersion:1,campaigns:{'sc-1':Number.MAX_SAFE_INTEGER}}));
  assert.throws(() => nextDraftVersion(dir, 'SC-1'), /exhausted/);
});

test('exporter rejects stale preview before writing HTML or Output', () => {
  const { exportPackage } = require('../export/exporter');
  const base = fixture(); const targetRoot = path.join(base, 'Brands', 'SC', 'Campaigns', 'Weekly');
  const dir = path.join(targetRoot, 'Draft'); reserveDraftVersion(dir, 'SC-1');
  assert.throws(() => exportPackage({repoRoot:base, brand:{code:'SC'}, campaignId:'SC-1', targetRoot, expectedDraftVersion:1}), /changed since preview/);
  assert.equal(fs.existsSync(path.join(targetRoot, 'Output')), false);
  assert.equal(fs.existsSync(path.join(dir, 'SC-1-draft-v1.html')), false);
});
test('exporter exclusive write rejects a collision arriving after reservation', () => {
  const { exportPackage } = require('../export/exporter');
  const base = fixture(); const targetRoot = path.join(base, 'Brands', 'SC', 'Campaigns', 'Weekly');
  const target = path.join(targetRoot, 'Draft', 'SC-1-draft-v1.html'); const write = fs.writeFileSync;
  fs.writeFileSync = function(file, body, options) {
    if (file === target && options && options.flag === 'wx') write.call(fs, file, 'competing draft', {flag:'wx'});
    return write.call(fs, file, body, options);
  };
  try {
    assert.throws(() => exportPackage({repoRoot:base, brand:{code:'SC'}, campaignId:'SC-1', targetRoot, expectedDraftVersion:1, html:'replacement'}), {code:'EEXIST'});
  } finally { fs.writeFileSync = write; }
  assert.equal(fs.readFileSync(target, 'utf8'), 'competing draft');
  assert.equal(fs.existsSync(path.join(targetRoot, 'Output')), false);
});


test('fractional history advances automatic generation to the next whole version', () => {
  const dir = fixture(); put(dir, 'SC-1-draft-v6.1.html');
  assert.equal(nextDraftVersion(dir, 'SC-1'), 7);
});
test('fractional segment ordering is deterministic rather than floating point', () => {
  const { parseDraftVersion, compareDraftVersions } = require('../export/draft-versions');
  assert.equal(compareDraftVersions(parseDraftVersion('SC-1-draft-v6.10.html','SC-1'),parseDraftVersion('SC-1-draft-v6.2.html','SC-1')),1);
  assert.equal(compareDraftVersions([6,1],[6]),1);
  assert.equal(compareDraftVersions([6,1,0],[6,1]),0);
});
test('fractional archive removal cannot reset the high-water mark', () => {
  const dir = fixture(); put(dir, 'SC-1-draft-v6.10.html'); seedDraftVersion(dir,'SC-1');
  const archive=fixture(); fs.renameSync(path.join(dir,'SC-1-draft-v6.10.html'),path.join(archive,'SC-1-draft-v6.10.html'));
  assert.equal(nextDraftVersion(dir,'SC-1'),7); assert.equal(reserveDraftVersion(dir,'SC-1',7),7);
});
test('plain and numbered backup names participate in historical numbering', () => {
  const dir=fixture(); put(dir,'SC-1-draft-v8.backup.html'); put(dir,'SC-1-draft-v9.backup2.html');
  assert.equal(nextDraftVersion(dir,'SC-1'),10);
});
test('fractional filenames must match the exact campaign identity and suffix', () => {
  const {parseDraftVersion}=require('../export/draft-versions');
  assert.equal(parseDraftVersion('SC-10-draft-v6.1.html','SC-1'),null);
  assert.equal(parseDraftVersion('SC-1-draft-v6.1.html.tmp','SC-1'),null);
  assert.deepEqual(parseDraftVersion('SC-1-draft-v6.1.backup3.html','SC-1'),[6,1]);
});
test('existing schema-1 reservations remain ahead of lower fractional history', () => {
  const dir=fixture(); reserveDraftVersion(dir,'SC-1'); put(dir,'SC-1-draft-v0.9.html');
  assert.equal(nextDraftVersion(dir,'SC-1'),2);
});
test('unsafe fractional components fail closed', () => {
  const {parseDraftVersion}=require('../export/draft-versions');
  assert.throws(()=>parseDraftVersion('SC-1-draft-v6.99999999999999999999.html','SC-1'),/safe integer/);
});

module.exports = { cases };
if (require.main === module) { const { test: register } = require('node:test'); for (const item of cases) register(item.name, item.fn); }
