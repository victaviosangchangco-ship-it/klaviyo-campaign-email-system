// ---------------------------------------------------------------------------
// import-xlsx.js — RETIRED legacy recovery utility.
//
// The authoritative source is live Lark and the generated JSON fallback is now
// produced by export-lark-json.js. This file remains only to inspect an explicit
// archived workbook during recovery; it has no default input and is not wired to
// an npm script or runtime workflow.
//
// The pure field map + row filters live in ./xlsx-mapping.js (unit-tested
// without the xlsx library). This file owns workbook reading, the summary, and
// the file write.
// ---------------------------------------------------------------------------

'use strict';

const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const { REPO_ROOT } = require('../../../common/config');
const { ConfigError } = require('../../../common/errors');
const mapping = require('./xlsx-mapping');

const DEFAULT_INPUT = null;
const DEFAULT_OUTPUT = path.join(REPO_ROOT, '.codex-tmp', 'legacy-calendar-recovery.json');
const CADENCE_DEFAULTS_PATH = path.join(REPO_ROOT, 'config', 'cadence-defaults.json');

function loadCadenceDefaults() {
  if (!fs.existsSync(CADENCE_DEFAULTS_PATH)) return {};
  const raw = JSON.parse(fs.readFileSync(CADENCE_DEFAULTS_PATH, 'utf8'));
  return raw.defaults || {};
}

// Read the worksheet as an array-of-arrays with RAW values (date cells come back
// as Excel serial numbers, which xlsx-mapping.toIsoDate converts timezone-safely).
function readSheetRows(inputPath, sheetName) {
  if (!fs.existsSync(inputPath)) {
    throw new ConfigError(`Calendar XLSX not found: ${inputPath}`, { path: inputPath });
  }
  const wb = XLSX.read(fs.readFileSync(inputPath), { type: 'buffer', cellDates: false });
  const ws = wb.Sheets[sheetName];
  if (!ws) {
    throw new ConfigError(
      `Worksheet "${sheetName}" not found in ${path.basename(inputPath)}. Sheets: ${wb.SheetNames.join(', ')}.`,
      { sheet: sheetName, available: wb.SheetNames }
    );
  }
  // header:1 → array-of-arrays; raw:true → numbers/serials, not formatted strings.
  return XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, blankrows: false, defval: null });
}

// Build a header-name → column-index map and validate the expected columns exist.
function indexHeaders(headerRow) {
  const idx = {};
  (headerRow || []).forEach((name, i) => {
    const key = name == null ? '' : String(name).trim();
    if (key) idx[key] = i;
  });
  const missing = mapping.EXPECTED_HEADERS.filter((h) => !(h in idx));
  if (missing.length) {
    throw new ConfigError(
      `Calendar XLSX is missing expected column(s): ${missing.join(', ')}. ` +
        `Found: ${Object.keys(idx).join(', ')}. Re-export the calendar from Lark.`,
      { missing }
    );
  }
  return idx;
}

// Core, testable: read a workbook file → normalized calendar object + summary.
// opts: { inputPath?, outputPath?, write? (default true), logger? }
function importCalendar(opts = {}) {
  const inputPath = opts.inputPath || DEFAULT_INPUT;
  if (!inputPath) {
    throw new ConfigError(
      'The Excel calendar workflow is retired. Supply an explicit archived workbook with --in only for recovery inspection; use npm run calendar:export for the Lark-derived runtime JSON.'
    );
  }
  const outputPath = opts.outputPath || DEFAULT_OUTPUT;
  const write = opts.write !== false;

  const rows = readSheetRows(inputPath, mapping.SHEET_NAME);
  if (!rows.length) throw new ConfigError(`Calendar XLSX "${mapping.SHEET_NAME}" sheet is empty.`);

  const headerIdx = indexHeaders(rows[0]);
  const dataRows = rows.slice(1);

  const campaigns = [];
  const skipped = [];
  const skipReasons = {};

  for (const row of dataRows) {
    const get = (name) => {
      const i = headerIdx[name];
      return i == null ? null : (row[i] === undefined ? null : row[i]);
    };
    // A wholly-empty array-of-arrays row (all null) → silent structural skip.
    const allEmpty = mapping.EXPECTED_HEADERS.every((h) => {
      const v = get(h);
      return v == null || (typeof v === 'string' && v.trim() === '');
    });
    if (allEmpty) {
      skipReasons['blank row'] = (skipReasons['blank row'] || 0) + 1;
      skipped.push({ campaign_id: null, reason: 'blank row' });
      continue;
    }

    const reason = mapping.classifyRow(get);
    if (reason) {
      skipReasons[reason] = (skipReasons[reason] || 0) + 1;
      skipped.push({ campaign_id: mapping.str(get('campaign_id')), reason });
      continue;
    }
    campaigns.push(mapping.mapRow(get));
  }

  // Backfill cadence from cadence-defaults.json for plain-numeric-ID campaigns
  // where cadenceFromId() returned null (no structural type token in the ID).
  const cadenceDefaults = loadCadenceDefaults();
  for (const c of campaigns) {
    if (!c.cadence && c.campaign_id && cadenceDefaults[c.campaign_id]) {
      c.cadence = cadenceDefaults[c.campaign_id];
    }
  }

  // Deterministic order: by send_date then campaign_id (stable across re-imports).
  campaigns.sort((a, b) => {
    if (a.send_date !== b.send_date) return String(a.send_date).localeCompare(String(b.send_date));
    return String(a.campaign_id).localeCompare(String(b.campaign_id));
  });

  const relSource = path.relative(REPO_ROOT, inputPath).split(path.sep).join('/');
  const doc = {
    _doc:
      'LEGACY WORKBOOK RECOVERY SNAPSHOT — not an authoritative or runtime calendar. ' +
      'Produced only from an explicitly supplied archived workbook. Normal campaign operations ' +
      'read live Lark; config/campaign-calendar.generated.json is exported directly from Lark.',
    _generatedFrom: relSource,
    _generatedAt: new Date().toISOString(),
    _importer: 'platform/integrations/calendar/import/import-xlsx.js',
    _counts: { read: dataRows.length, written: campaigns.length, skipped: skipped.length },
    campaigns,
  };

  if (write) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
  }

  return {
    doc,
    outputPath,
    inputPath,
    summary: { read: dataRows.length, written: campaigns.length, skipped: skipped.length, skipReasons },
    skipped,
  };
}

// ── CLI ────────────────────────────────────────────────────────────────────
function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--in' || a === '--input') opts.inputPath = argv[++i];
    else if (a === '--out' || a === '--output') opts.outputPath = argv[++i];
  }
  return opts;
}

function printSummary(result) {
  const { summary, inputPath, outputPath } = result;
  const rel = (p) => path.relative(REPO_ROOT, p).split(path.sep).join('/');
  /* eslint-disable no-console */
  console.log('\n──────────────────────────────────────────────────────────────');
  console.log(' ✔ LEGACY CALENDAR RECOVERY — archived XLSX → inspection JSON');
  console.log('──────────────────────────────────────────────────────────────');
  console.log(`  Source     : ${rel(inputPath)}`);
  console.log(`  Output     : ${rel(outputPath)}`);
  console.log(`  Rows read  : ${summary.read}`);
  console.log(`  Written    : ${summary.written}  (email campaigns)`);
  console.log(`  Skipped    : ${summary.skipped}`);
  const reasons = Object.entries(summary.skipReasons);
  if (reasons.length) {
    console.log('  Skip reasons:');
    for (const [reason, n] of reasons.sort((a, b) => b[1] - a[1])) {
      console.log(`     • ${n.toString().padStart(3)} × ${reason}`);
    }
  }
  console.log('──────────────────────────────────────────────────────────────\n');
  /* eslint-enable no-console */
}

function main() {
  const result = importCalendar(parseCliArgs(process.argv.slice(2)));
  printSummary(result);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    /* eslint-disable no-console */
    console.error(`\n✗ CALENDAR IMPORT FAILED — ${err.name || 'Error'}: ${err.message}\n`);
    /* eslint-enable no-console */
    process.exit(1);
  }
}

module.exports = { importCalendar, DEFAULT_INPUT, DEFAULT_OUTPUT, readSheetRows, indexHeaders };
