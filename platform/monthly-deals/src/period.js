'use strict';
// Campaign period and identifier handling. Format: <BRAND>-<YYYY>-MDEAL-<MM> (matches the engine's ^[A-Za-z]+-\d{4}-([A-Z]+)- pattern).
const ID_RE = /^([A-Za-z]+)-(\d{4})-MDEAL-(\d{2})$/;
const ENGINE_RE = /^[A-Za-z]+-\d{4}-([A-Z]+)-/;
// Mirror of the production CADENCE_TOKENS plus the one proposed MDEAL entry; used to prove the identifier parses (regression-tested).
const CADENCE_TOKENS = { LAUNCH: 'product-launch', HOL: 'holiday', SEA: 'seasonal', CAT: 'category', CLR: 'clearance', STORY: 'brand-story', EDU: 'educational', AUTO: 'automation', MDEAL: 'monthly-deals' };

function monthKey(month) { if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month || ''))) return null; return month; }
function campaignId(brand, month) { const m = monthKey(month); if (!m || !brand) return null; return `${brand}-${m.slice(0, 4)}-MDEAL-${m.slice(5)}`; }
function parseCampaignId(id) { const m = ID_RE.exec(String(id || '')); return m ? { brand: m[1], year: +m[2], month: +m[3] } : null; }
function cadenceFromId(id) { const m = String(id || '').match(ENGINE_RE); return m && CADENCE_TOKENS[m[1]] ? CADENCE_TOKENS[m[1]] : null; }

function resolvePeriod({ decisions = {}, provenance = {} } = {}) {
  const g = decisions._global || {};
  const month = monthKey(g.month);
  return { month, monthSource: month ? 'decisions._global.month' : 'UNRESOLVED (not in any source)', goLiveDate: g.goLiveDate || null, offerEnd: g.offerEnd || null, sourceVersion: provenance.sha256 || null, sourceFile: provenance.file || null };
}

module.exports = { campaignId, parseCampaignId, cadenceFromId, resolvePeriod, monthKey, CADENCE_TOKENS };
