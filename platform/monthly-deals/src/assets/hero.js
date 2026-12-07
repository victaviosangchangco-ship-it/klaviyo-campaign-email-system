'use strict';
// Reusable monthly hero asset input and replacement workflow. PURE and OFFLINE: it never uploads, downloads or checks a URL itself.
// A hero is one fluid hosted image per brand (hero architecture is locked). Hosting happens elsewhere under its own approval gate; this module
// validates the URL it is given, keeps an immutable version history, and records the separate HTTP/content-type verification a human or the
// read-only verifier supplies. Replacing a hero always needs a NEW versioned URL; an old URL is never reused.
const IMAGEKIT_ACCOUNT = '5jjsemhse';
const EXT = /\.(png|jpe?g|webp|gif)$/i;
const VERSIONED = /-v(\d+)\.(png|jpe?g|webp|gif)$/i;

function validateHeroUrl(brand, url) {
  const problems = []; let u;
  try { u = new URL(String(url)); } catch (e) { return { ok: false, problems: ['NOT_A_URL'], version: null }; }
  if (u.protocol !== 'https:') problems.push('NOT_HTTPS');
  if (u.search || u.hash) problems.push('HAS_QUERY_OR_FRAGMENT');
  if (/localhost|127\.0\.0\.1/.test(u.hostname)) problems.push('LOCAL_HOST');
  const b = String(brand || '').toLowerCase();
  const ik = u.hostname === 'ik.imagekit.io' && u.pathname.startsWith(`/${IMAGEKIT_ACCOUNT}/${b}/`);
  const vercel = new RegExp(`^assets-${b}[a-z0-9-]*\\.vercel\\.app$`).test(u.hostname);
  if (!ik && !vercel) problems.push('HOST_OR_BRAND_FOLDER_NOT_APPROVED');
  if (!EXT.test(u.pathname)) problems.push('NOT_AN_IMAGE_FILE');
  const v = VERSIONED.exec(u.pathname);
  if (!v) problems.push('NOT_VERSIONED');
  return { ok: problems.length === 0, problems, version: v ? Number(v[1]) : null };
}

// Returns a NEW hosted-assets object; the input is not modified.
function registerHero(hosted, brand, url, { by, date, reason } = {}) {
  const chk = validateHeroUrl(brand, url);
  if (!chk.ok) { const e = new Error('HERO_URL_REJECTED: ' + chk.problems.join(', ')); e.code = 'HERO_URL_REJECTED'; e.problems = chk.problems; throw e; }
  if (!by || !date || !reason) { const e = new Error('HERO_CHANGE_UNDOCUMENTED: by, date and reason are required'); e.code = 'HERO_CHANGE_UNDOCUMENTED'; throw e; }
  const next = JSON.parse(JSON.stringify(hosted || { labels: {}, heroes: {} }));
  next.heroes = next.heroes || {}; next.heroHistory = next.heroHistory || {}; next.heroVerification = next.heroVerification || {};
  const hist = (next.heroHistory[brand] = next.heroHistory[brand] || []);
  const used = new Set([next.heroes[brand], ...hist.flatMap((h) => [h.to, h.from])].filter(Boolean));
  if (used.has(url)) { const e = new Error('HERO_URL_REUSED: a replacement needs a new versioned URL'); e.code = 'HERO_URL_REUSED'; throw e; }
  const prev = next.heroes[brand] || null;
  if (prev) { const pv = validateHeroUrl(brand, prev).version; if (pv != null && chk.version != null && chk.version <= pv) { const e = new Error(`HERO_VERSION_NOT_NEWER: v${chk.version} is not newer than v${pv}`); e.code = 'HERO_VERSION_NOT_NEWER'; throw e; } }
  next.heroes[brand] = url;
  hist.push({ from: prev, to: url, version: chk.version, by, date, reason });
  delete next.heroVerification[brand]; // a new URL needs a new verification
  return next;
}

// Verification supplied by the read-only verifier: { url, httpStatus, contentType, checkedAt }
function recordHeroVerification(hosted, brand, record) {
  const next = JSON.parse(JSON.stringify(hosted));
  next.heroVerification = next.heroVerification || {};
  next.heroVerification[brand] = { url: record.url, httpStatus: record.httpStatus, contentType: record.contentType, checkedAt: record.checkedAt };
  return next;
}

function heroStatus(hosted, brand) {
  const url = hosted && hosted.heroes && hosted.heroes[brand];
  if (!url) return { ok: false, detail: 'no hosted hero (the local placeholder path would be used)' };
  const chk = validateHeroUrl(brand, url); if (!chk.ok) return { ok: false, detail: 'invalid hero URL: ' + chk.problems.join(', ') };
  const v = hosted.heroVerification && hosted.heroVerification[brand];
  if (!v || v.url !== url) return { ok: false, detail: 'hero URL has no matching verification record' };
  if (v.httpStatus !== 200 || !/^image\//i.test(String(v.contentType || ''))) return { ok: false, detail: `verification failed: HTTP ${v.httpStatus}, ${v.contentType}` };
  return { ok: true, detail: 'hero verified' };
}

// Monthly input: { month: 'YYYY-MM', heroes: { RDD: { url, by, date, reason }, ... } } -> new hosted object
function applyHeroManifest(hosted, manifest) {
  if (!manifest || !/^\d{4}-\d{2}$/.test(manifest.month || '')) throw new Error('HERO_MANIFEST_INVALID: month is required (YYYY-MM)');
  let cur = hosted;
  for (const [brand, h] of Object.entries(manifest.heroes || {})) cur = registerHero(cur, brand, h.url, { by: h.by, date: h.date, reason: h.reason || `monthly hero for ${manifest.month}` });
  return cur;
}

module.exports = { validateHeroUrl, registerHero, recordHeroVerification, heroStatus, applyHeroManifest, IMAGEKIT_ACCOUNT };
