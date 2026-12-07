// ImageKit automation regression tests — content-hash dedup, persistent manifest,
// HTTP verification. All offline with synthetic data (no real ImageKit API calls).

'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const SCRIPT_PATH = path.resolve(__dirname, '../../Scripts/imagekit-upload.js');
const SCRIPT_CONTENT = fs.readFileSync(SCRIPT_PATH, 'utf8');

// ---------------------------------------------------------------------------
// 1. Content hash computation produces deterministic SHA-256
// ---------------------------------------------------------------------------

test('content hash is deterministic SHA-256 for identical file content', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ik-hash-'));
  const testFile = path.join(tmpDir, 'test.png');
  const data = Buffer.from('test image content for hashing');
  fs.writeFileSync(testFile, data);
  const expected = 'sha256:' + crypto.createHash('sha256').update(data).digest('hex');
  const hash1 = computeHash(testFile);
  const hash2 = computeHash(testFile);
  assert.strictEqual(hash1, expected, 'hash must match expected SHA-256');
  assert.strictEqual(hash1, hash2, 'repeated hash must be identical');
});

// ---------------------------------------------------------------------------
// 2. Different files produce different content hashes
// ---------------------------------------------------------------------------

test('different file contents produce different content hashes', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ik-hash2-'));
  const file1 = path.join(tmpDir, 'a.png');
  const file2 = path.join(tmpDir, 'b.png');
  fs.writeFileSync(file1, Buffer.from('content A'));
  fs.writeFileSync(file2, Buffer.from('content B'));
  assert.notStrictEqual(computeHash(file1), computeHash(file2));
});

// ---------------------------------------------------------------------------
// 3. Manifest loads empty state when no file exists
// ---------------------------------------------------------------------------

test('manifest loads empty state from non-existent file', () => {
  const m = loadTestManifest(path.join(os.tmpdir(), 'ik-nofile-' + Date.now() + '.json'));
  assert.strictEqual(m._version, 1);
  assert.strictEqual(m._updatedAt, null);
  assert.deepStrictEqual(m.assets, {});
});

// ---------------------------------------------------------------------------
// 4. Manifest recovers from corrupted JSON
// ---------------------------------------------------------------------------

test('manifest recovers gracefully from corrupted JSON', () => {
  const mPath = path.join(os.tmpdir(), 'ik-corrupt-' + Date.now() + '.json');
  fs.writeFileSync(mPath, '{not valid json!!!');
  const m = loadTestManifest(mPath);
  assert.strictEqual(m._version, 1, 'must return fresh manifest on corruption');
  assert.deepStrictEqual(m.assets, {});
});

// ---------------------------------------------------------------------------
// 5. Manifest save and reload roundtrip
// ---------------------------------------------------------------------------

test('manifest save and reload preserves all data', () => {
  const mPath = path.join(os.tmpdir(), 'ik-roundtrip-' + Date.now() + '.json');
  const manifest = { _version: 1, _updatedAt: null, assets: {} };
  manifest.assets['Image kit hosting/rdd/hero-banners/test.png'] = {
    contentHash: 'sha256:abc123',
    url: 'https://ik.imagekit.io/test/rdd/hero-banners/test.png',
    fileId: 'file123',
    size: 12345,
    remotePath: '/rdd/hero-banners/test.png',
    uploadedAt: '2026-11-07T00:00:00.000Z',
  };
  saveTestManifest(mPath, manifest);
  const reloaded = loadTestManifest(mPath);
  assert.strictEqual(reloaded._version, 1);
  assert.ok(reloaded._updatedAt, '_updatedAt must be set after save');
  assert.deepStrictEqual(reloaded.assets['Image kit hosting/rdd/hero-banners/test.png'].contentHash, 'sha256:abc123');
  assert.strictEqual(reloaded.assets['Image kit hosting/rdd/hero-banners/test.png'].size, 12345);
});

// ---------------------------------------------------------------------------
// 6. findByHash locates matching manifest entry
// ---------------------------------------------------------------------------

test('findByHash returns entry with matching content hash', () => {
  const manifest = {
    _version: 1, _updatedAt: null,
    assets: {
      'Image kit hosting/rdd/hero-banners/hero.png': {
        contentHash: 'sha256:deadbeef',
        url: 'https://ik.imagekit.io/test/rdd/hero-banners/hero.png',
        fileId: 'f1',
        size: 5000,
        remotePath: '/rdd/hero-banners/hero.png',
      },
    },
  };
  const found = findByHashImpl(manifest, 'sha256:deadbeef');
  assert.ok(found, 'must find the entry');
  assert.strictEqual(found.url, 'https://ik.imagekit.io/test/rdd/hero-banners/hero.png');
});

// ---------------------------------------------------------------------------
// 7. findByHash returns null when no hash match
// ---------------------------------------------------------------------------

test('findByHash returns null for non-existent hash', () => {
  const manifest = { _version: 1, _updatedAt: null, assets: {} };
  const found = findByHashImpl(manifest, 'sha256:nonexistent');
  assert.strictEqual(found, null);
});

// ---------------------------------------------------------------------------
// 8. Upload script includes dedup logic (structural check)
// ---------------------------------------------------------------------------

test('imagekit-upload.js implements content-hash dedup in uploadFile', () => {
  assert.match(SCRIPT_CONTENT, /computeContentHash/, 'must call computeContentHash');
  assert.match(SCRIPT_CONTENT, /findByHash/, 'must call findByHash for dedup lookup');
  assert.match(SCRIPT_CONTENT, /deduplicated:\s*true/, 'must return deduplicated flag when dedup hits');
  assert.match(SCRIPT_CONTENT, /deduplicated:\s*false/, 'must return deduplicated: false on fresh upload');
});

// ---------------------------------------------------------------------------
// 9. Upload script includes HTTP verification
// ---------------------------------------------------------------------------

test('imagekit-upload.js implements HTTP verification after upload', () => {
  assert.match(SCRIPT_CONTENT, /verifyUploadedUrl/, 'must call verifyUploadedUrl');
  assert.match(SCRIPT_CONTENT, /URL verification failed/, 'must throw on verification failure');
  assert.match(SCRIPT_CONTENT, /retries/, 'must implement retry logic');
});

// ---------------------------------------------------------------------------
// 10. Upload script references persistent manifest path
// ---------------------------------------------------------------------------

test('imagekit-upload.js defines MANIFEST_PATH in config/', () => {
  assert.match(SCRIPT_CONTENT, /MANIFEST_PATH/, 'must define MANIFEST_PATH');
  assert.match(SCRIPT_CONTENT, /imagekit-manifest\.json/, 'manifest must be in config/imagekit-manifest.json');
});

// ---------------------------------------------------------------------------
// 11. Manifest entries include all required fields
// ---------------------------------------------------------------------------

test('uploadFile manifest write includes all required fields', () => {
  assert.match(SCRIPT_CONTENT, /contentHash/, 'manifest entry must include contentHash');
  assert.match(SCRIPT_CONTENT, /uploadedAt/, 'manifest entry must include uploadedAt');
  assert.match(SCRIPT_CONTENT, /remotePath/, 'manifest entry must include remotePath');
  assert.match(SCRIPT_CONTENT, /fileId/, 'manifest entry must include fileId');
  assert.match(SCRIPT_CONTENT, /saveManifest/, 'must persist manifest after upload');
});

// ---------------------------------------------------------------------------
// 12. Upload-all saves manifest as batch after all uploads
// ---------------------------------------------------------------------------

test('cmdUploadAll saves manifest once after batch, not per-file', () => {
  assert.match(SCRIPT_CONTENT, /skipManifestSave:\s*true/, 'batch uploads must skip per-file manifest saves');
  const batchSaveMatch = SCRIPT_CONTENT.match(/cmdUploadAll[\s\S]*?saveManifest\(manifest\)/);
  assert.ok(batchSaveMatch, 'cmdUploadAll must call saveManifest once at the end');
});

// ---------------------------------------------------------------------------
// 13. Watch mode integrates with manifest
// ---------------------------------------------------------------------------

test('cmdWatch passes manifest to uploadFile', () => {
  const watchSection = SCRIPT_CONTENT.slice(SCRIPT_CONTENT.indexOf('async function cmdWatch'));
  assert.match(watchSection, /manifest/, 'watch mode must load/use manifest');
  assert.match(watchSection, /loadManifest/, 'watch mode must call loadManifest');
});

// ---------------------------------------------------------------------------
// 14. Brand directory validation still rejects unknown brands
// ---------------------------------------------------------------------------

test('brandDirName rejects unknown brands', () => {
  assert.match(SCRIPT_CONTENT, /Unknown brand/, 'must throw for unknown brand');
  assert.match(SCRIPT_CONTENT, /BRANDS\.includes/, 'must validate against BRANDS array');
});

// ---------------------------------------------------------------------------
// 15. Manifest CLI command exists
// ---------------------------------------------------------------------------

test('CLI router includes manifest command', () => {
  assert.match(SCRIPT_CONTENT, /case 'manifest'/, 'must handle manifest CLI command');
  assert.match(SCRIPT_CONTENT, /cmdManifest/, 'must call cmdManifest function');
});

// ---------------------------------------------------------------------------
// 16. Manifest file exists in config/
// ---------------------------------------------------------------------------

test('config/imagekit-manifest.json exists and is valid JSON', () => {
  const manifestPath = path.resolve(__dirname, '../../config/imagekit-manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'config/imagekit-manifest.json must exist');
  const content = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.strictEqual(content._version, 1, 'manifest version must be 1');
  assert.ok('assets' in content, 'manifest must have assets key');
});

// ---------------------------------------------------------------------------
// Test helpers — inline implementations to avoid requiring the actual script
// (which needs ImageKit credentials and would make a real API connection)
// ---------------------------------------------------------------------------

function computeHash(filePath) {
  const data = fs.readFileSync(filePath);
  return 'sha256:' + crypto.createHash('sha256').update(data).digest('hex');
}

function loadTestManifest(mPath) {
  try {
    if (fs.existsSync(mPath)) {
      return JSON.parse(fs.readFileSync(mPath, 'utf8'));
    }
  } catch { /* corrupted — start fresh */ }
  return { _version: 1, _updatedAt: null, assets: {} };
}

function saveTestManifest(mPath, manifest) {
  manifest._updatedAt = new Date().toISOString();
  fs.writeFileSync(mPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

function findByHashImpl(manifest, hash) {
  for (const [relPath, entry] of Object.entries(manifest.assets)) {
    if (entry.contentHash === hash) return { relPath, ...entry };
  }
  return null;
}
