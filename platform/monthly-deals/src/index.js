'use strict';
// MDEAL module entry. Pipeline: ingest -> normalise -> classify -> (diff) -> build -> gates. Offline: no network, no deployment.
const { readWorkbook, parseGrid } = require('./ingest/workbook');
const { normalizeRows } = require('./ingest/normalize');
const { WorkbookAdapter, LarkAdapter, InputAdapter } = require('./ingest/adapters');
const { classify } = require('./verify/classify');
const discounts = require('./rules/discounts');
const modes = require('./promo/modes');
const { buildCampaign, applyDecisions } = require('./render');
const placeholders = require('./render/placeholders');
const { evaluateGates } = require('./gates');
const { diffLists, applySuppression } = require('./rollover/diff');
const period = require('./period');
const tz = require('./tz');
const hero = require('./assets/hero');
const offers = require('./offers/emailOffer');
const calendar = require('./calendar/validate');
const pricing = require('./pricing/provider');

// Convenience: workbook file -> validated, normalised items (+ issues, notes, provenance).
async function ingest(source) {
  const adapter = typeof source === 'string' ? new WorkbookAdapter(source) : source;
  const grid = await adapter.fetchList();
  const norm = normalizeRows(grid.rows);
  const issues = [...grid.issues, ...norm.issues];
  return { ok: !issues.some((i) => i.severity === 'error'), items: norm.items, issues, notes: grid.notes, provenance: grid.provenance };
}

module.exports = { ingest, readWorkbook, parseGrid, normalizeRows, WorkbookAdapter, LarkAdapter, InputAdapter, classify, discounts, modes, buildCampaign, applyDecisions, placeholders, evaluateGates, diffLists, applySuppression, period, tz, hero, offers, calendar, pricing };
