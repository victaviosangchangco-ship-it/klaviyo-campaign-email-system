'use strict';

// Persistent high-water marks are scoped by Draft directory (brand/cadence)
// and campaign ID. Read-only previews and exclusive export reservations share
// this resolver. Gaps after failed exports are intentional; versions never rewind.
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const INDEX = '.draft-versions.json';

function validateId(id) {
  if (typeof id !== 'string' || !id || /[<>:"/\\|?*\x00-\x1f]/.test(id) || /[. ]$/.test(id)) {
    throw new Error('Invalid campaign ID for draft versioning');
  }
}
function escapeRegex(value) { return value.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&'); }
function readIndex(dir) {
  const file = path.join(dir, INDEX);
  if (!fs.existsSync(file)) return { schemaVersion: 1, campaigns: {} };
  if (fs.lstatSync(file).isSymbolicLink()) throw new Error('Draft version index must not be a symlink');
  const index = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (index.schemaVersion !== 1 || !index.campaigns || typeof index.campaigns !== 'object' || Array.isArray(index.campaigns)) {
    throw new Error('Invalid draft version index');
  }
  for (const n of Object.values(index.campaigns)) {
    if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid draft version high-water mark');
  }
  return index;
}
function parseDraftVersion(name, campaignId) {
  validateId(campaignId);
  const re = new RegExp('^' + escapeRegex(campaignId) + '(?:-draft)?-v([0-9]+(?:\\.[0-9]+)*)(?:\\.backup(?:[0-9]+|-[A-Za-z0-9-]+)?)?\\.html$', 'i');
  const match = name.match(re);
  if (!match) return null;
  const tuple = match[1].split('.').map(Number);
  if (tuple.some(n => !Number.isSafeInteger(n) || n < 0)) throw new Error('Draft version exceeds safe integer range');
  return tuple;
}
function compareDraftVersions(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const left = a[i] || 0, right = b[i] || 0;
    if (left !== right) return left > right ? 1 : -1;
  }
  return 0;
}
function highestVersion(dir, campaignId, index = readIndex(dir)) {
  validateId(campaignId);
  const key = campaignId.toLowerCase();
  let highest = Object.hasOwn(index.campaigns, key) ? index.campaigns[key] : 0;
  // Automatic generation stays integer-numbered: after v6.1 or v6.10, reserve
  // v7. Persisting the historical major prevents rewind after fractional HTML
  // is archived, while keeping schema-1 integer indexes backward compatible.
  for (const name of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const tuple = parseDraftVersion(name, campaignId);
    if (tuple) highest = Math.max(highest, tuple[0]);
  }
  return highest;
}
function nextDraftVersion(dir, campaignId) {
  const next = highestVersion(dir, campaignId) + 1;
  if (!Number.isSafeInteger(next)) throw new Error('Draft version exhausted');
  return next;
}
function updateIndex(dir, campaignId, choose) {
  validateId(campaignId);
  fs.mkdirSync(dir, { recursive: true });
  const lockPath = path.join(dir, INDEX + '.lock');
  const lock = fs.openSync(lockPath, 'wx'); // Concurrent writers fail closed.
  let temporary;
  try {
    const index = readIndex(dir);
    const value = choose(highestVersion(dir, campaignId, index));
    Object.defineProperty(index.campaigns, campaignId.toLowerCase(), { value, enumerable: true, writable: true, configurable: true });
    temporary = path.join(dir, INDEX + '.' + randomUUID() + '.tmp');
    fs.writeFileSync(temporary, JSON.stringify(index, null, 2) + '\n', { flag: 'wx' });
    fs.renameSync(temporary, path.join(dir, INDEX));
    temporary = null;
    return value;
  } finally {
    if (temporary && fs.existsSync(temporary)) fs.unlinkSync(temporary);
    fs.closeSync(lock);
    fs.unlinkSync(lockPath);
  }
}
function seedDraftVersion(dir, campaignId) {
  return updateIndex(dir, campaignId, highest => highest);
}
function reserveDraftVersion(dir, campaignId, expectedVersion) {
  return updateIndex(dir, campaignId, highest => {
    const next = highest + 1;
    if (!Number.isSafeInteger(next)) throw new Error('Draft version exhausted');
    if (expectedVersion !== undefined && next !== expectedVersion) {
      throw new Error('Draft version changed since preview; regenerate QA before export');
    }
    if (fs.existsSync(path.join(dir, campaignId + '-draft-v' + next + '.html'))) {
      throw new Error('Draft version collision');
    }
    return next;
  });
}
module.exports = { INDEX, nextDraftVersion, reserveDraftVersion, seedDraftVersion, parseDraftVersion, compareDraftVersions };
