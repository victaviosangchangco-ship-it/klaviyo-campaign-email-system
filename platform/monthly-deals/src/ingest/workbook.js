'use strict';
// Excel workbook ingestion with a fail-closed header allow-list, provenance and source version (SHA-256).
const fs = require('fs');
const path = require('path');
const { loadXlsx, sha256File } = require('../util');
const HEADERS = require('../../config/headers.json');

function mapHeaders(rawHeaders, cfg = HEADERS) {
  const byName = {}; // header text -> field
  for (const [field, name] of Object.entries(cfg.required)) byName[name] = field;
  for (const [field, names] of Object.entries(cfg.aliases || {})) for (const n of names) byName[n] = field;
  const issues = [], fieldAt = [], seen = {};
  rawHeaders.forEach((h, i) => {
    const t = String(h).trim();
    if (!t) { fieldAt[i] = null; return; }
    const f = byName[t];
    if (!f) { issues.push({ severity: 'error', code: 'UNKNOWN_HEADER', detail: `column ${i + 1}: "${t}" is not an allowed header` }); fieldAt[i] = null; return; }
    if (seen[f]) { issues.push({ severity: 'error', code: 'DUPLICATE_HEADER', detail: `"${t}" repeats the field ${f}` }); fieldAt[i] = null; return; }
    seen[f] = true; fieldAt[i] = f;
  });
  for (const f of Object.keys(cfg.required)) if (!seen[f]) issues.push({ severity: 'error', code: 'MISSING_HEADER', detail: `required column "${cfg.required[f]}" not found` });
  return { fieldAt, issues };
}

// Shared by the workbook and any other input adapter: aoa = array of rows of display strings.
function parseGrid(aoa, cfg = HEADERS) {
  const hi = aoa.findIndex((r) => r.map((c) => String(c).trim()).includes('Item') && r.map((c) => String(c).trim()).includes('Site'));
  if (hi < 0) return { ok: false, headers: [], rows: [], notes: [], issues: [{ severity: 'error', code: 'HEADER_ROW_MISSING', detail: 'no row contains both "Item" and "Site"' }] };
  const { fieldAt, issues } = mapHeaders(aoa[hi], cfg);
  const rows = [], notes = [];
  for (let k = hi + 1; k < aoa.length; k++) {
    const r = aoa[k], cells = r.map((c) => String(c == null ? '' : c).trim());
    if (cells.every((c) => !c)) continue;
    const rec = { __row: k + 1 };
    cells.forEach((c, i) => { if (fieldAt[i]) rec[fieldAt[i]] = c; });
    // A note row has text in the first column only (for example "Notes", "Prices are fixed...", "Desks (DESK-*): ...").
    const onlyFirst = cells.filter(Boolean).length === 1 && cells[0];
    if (onlyFirst) {
      if (cells[0] === 'Notes') continue;
      if (cfg.notePrefixes.some((p) => cells[0].startsWith(p))) { notes.push(cells[0]); continue; }
      issues.push({ severity: 'warning', code: 'UNRECOGNISED_TEXT_ROW', row: k + 1, detail: `row ${k + 1} has text in one column only and is not a known note` });
    }
    rows.push(rec);
  }
  return { ok: !issues.some((i) => i.severity === 'error'), headers: aoa[hi].map((h) => String(h).trim()), rows, notes, issues };
}

function readWorkbook(file, opts = {}) {
  const X = opts.xlsx || loadXlsx();
  const cfg = opts.headers || HEADERS;
  const buf = fs.readFileSync(file);
  const wb = X.read(buf, { type: 'buffer' });
  const provenance = { source: 'excel', file: path.basename(file), sha256: sha256File(file), bytes: buf.length, sheet: null, lastAuthor: (wb.Props && wb.Props.LastAuthor) || null, modified: wb.Props && wb.Props.ModifiedDate ? new Date(wb.Props.ModifiedDate).toISOString() : null, fixture: !!opts.fixture };
  if (!wb.SheetNames.includes(cfg.sheet)) return { ok: false, headers: [], rows: [], notes: [], provenance, issues: [{ severity: 'error', code: 'SHEET_MISSING', detail: `sheet "${cfg.sheet}" not found (found: ${wb.SheetNames.join(', ')})` }] };
  provenance.sheet = cfg.sheet;
  const aoa = X.utils.sheet_to_json(wb.Sheets[cfg.sheet], { header: 1, defval: '', raw: false });
  return { ...parseGrid(aoa, cfg), provenance };
}

module.exports = { readWorkbook, parseGrid, mapHeaders };
