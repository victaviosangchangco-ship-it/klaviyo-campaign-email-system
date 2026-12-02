/**
 * RDD UK3NkL — Draft-only CTA #be5800 + coupon weight-700 fix v6
 *
 * STATUS: WRITTEN FOR OFFLINE REVIEW. NOT EXECUTED. Do not run without the
 * explicit authorisation recorded in Review/. The previously recorded
 * Production Deploy denial remains binding; a denied permission is a hard stop
 * and must not be routed around (different tool, shell, API or key).
 *
 * Approved design (user, 29 Oct 2026): Option B coupon (font-weight 700, 22px
 * cap kept), v6 CTA/eyebrow colours. Exactly NINE leaf paths change in Draft
 * version 29241340; everything else (including the privacy block exactly as
 * stored by the editor on 29 Oct) must be byte-identical.
 *
 *   1  Main eyebrow html_text .properties.content   color #bd5600 -> #ba5100
 *   2  CTA .styles.color                             #f47c20 -> #be5800
 *   3  CTA .styles.text_styles.text_color            #181818 -> #ffffff
 *   4  CTA .styles.hover_background_color            #e26f0d -> #a64c08
 *   5  CTA .styles.hover_text_color                  #181818 -> #ffffff
 *   6  CTA .styles.border_styles.color               #181818 -> #f47c20
 *   7  CTA .styles.border_styles.style               "solid" -> null
 *   8  CTA .styles.border_styles.thickness           1 -> 0
 *   9  Thank You coupon html_text .properties.content
 *        code span: font-weight 800 -> 700 AND color #b55409 -> #ba5100
 *
 * Safety properties:
 * - Targets Draft 29241340 only. Live 29272589 is returned unchanged in the
 *   full definition and is hard-pinned by SHA-256.
 * - Only three requests exist: GET form definition, GET form-version metadata,
 *   PATCH forms/UK3NkL. No publish / unpublish / create / duplicate / delete /
 *   activate endpoint exists in this file. No retry, no fallback endpoint.
 * - Defaults to DRY-RUN. A dry-run does two GETs, writes one local backup
 *   snapshot (exclusive create), prints the plan and fingerprints, and exits.
 * - Apply mode needs ALL of: --apply-draft, the exact --approval token, and the
 *   four fingerprints printed by an authorised dry-run (--expect-draft-sha256,
 *   --expect-privacy-sha256, --expect-live-sha256, --expect-draft-updated-at).
 *   Any mismatch means someone changed the Draft since review: STOP, re-review.
 * - Immediately before the PATCH a second GET re-verifies every fingerprint, so
 *   a concurrent edit between review and write is detected. Klaviyo's Update
 *   Form has no If-Match precondition, so a residual race window of one
 *   request remains and is documented, not hidden.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

// ---------------------------------------------------------------- identity
const PROJECT_ROOT = 'C:\\Users\\Win11\\Desktop\\Klaviyo Campaign Email System';
const FORM_ID = 'UK3NkL';
const FORM_NAME = 'RDD Welcome 10% Popup v4.2';
const API_REVISION = '2026-10-15';
const EXPECTED_LIVE_VERSION_ID = 29272589;
const EXPECTED_DRAFT_VERSION_ID = 29241340;
const EXPECTED_LIST_ID = 'SgePwp';
const EXPECTED_COUPON = 'RDDWELCOME10';
// Live version SHA-256 recorded 28 Oct 2026 (JSON.stringify of the Live version
// object, UTF-8). Verified identical in two local backups taken before and after
// the earlier Draft edits.
const EXPECTED_LIVE_SHA256 =
  '43af6d6a0d04fff31ed1fe9faa1b4b23f248f89ba2773afffe7706ac2de1119e';

const MAIN_STEP_ID = '01M5Y8JM129B1G9ZY1P3AMCY74';
const SUCCESS_STEP_ID = '01M5Y8JM0BKWX2V82VJH1RB35Z';
const EYEBROW_ROW_ID = '01M5Y8JM380G1W5TMG4ZV8T42T';
const EYEBROW_BLOCK_ID = '01M5Y8JM3BHRZM32V9RBTBAVKK';
const CTA_ROW_ID = '01M5Y8JM3VJDCD8QWWTQ3WFEWX';
const CTA_BLOCK_ID = '01M5Y8JM3Y2FFWMG5H025CCVCT';
const PRIVACY_BLOCK_ID = '01M5Y8JM4J04G2QQYXA9KZYHFJ';
const COUPON_BLOCK_ID = '01M5Y8JM0R49BFE8W8Z9D3JQGP';

const EXPECTED_DRAFT_STEPS = [
  { id: MAIN_STEP_ID, name: 'Main' },
  { id: SUCCESS_STEP_ID, name: 'Thank You' },
];

const EXPECTED_DRAFT_BLOCK_INVENTORY = [
  { step: 'Main', stepId: MAIN_STEP_ID, rowId: '01M5Y8JM1C5G2HFN9514RATJZ6',
    blockId: '01M5Y8JM1ESCYF8QWVJB2HXGQJ', type: 'custom_html' },
  { step: 'Main', stepId: MAIN_STEP_ID, rowId: '01M5Y8JM1N404FVWT1255FTM5H',
    blockId: '01M5Y8JM31BQ73NHT7758M4Y4H', type: 'image' },
  { step: 'Main', stepId: MAIN_STEP_ID, rowId: EYEBROW_ROW_ID,
    blockId: EYEBROW_BLOCK_ID, type: 'html_text' },
  { step: 'Main', stepId: MAIN_STEP_ID, rowId: '01M5Y8JM3HB645ZNKPQ3M0Z7KC',
    blockId: '01M5Y8JM3MQV6SKA1868YDM3DY', type: 'email' },
  { step: 'Main', stepId: MAIN_STEP_ID, rowId: CTA_ROW_ID,
    blockId: CTA_BLOCK_ID, type: 'button' },
  { step: 'Main', stepId: MAIN_STEP_ID, rowId: '01M5Y8JM4GN78JMZK3JSX39VK2',
    blockId: PRIVACY_BLOCK_ID, type: 'html_text' },
  { step: 'Thank You', stepId: SUCCESS_STEP_ID, rowId: '01M5Y8JM0N4SR7D2XXGATN51DS',
    blockId: COUPON_BLOCK_ID, type: 'html_text' },
];

const EXPECTED_TRIGGERS = [
  { id: '01M5Y8JM56YY72G6JZEX0PHGT5', properties: {}, type: 'unidentified_profiles' },
  { id: '01M5Y8JM5EHPW4VZ8HW5GYMFVP', type: 'delay', properties: { seconds: 5 } },
];

// ------------------------------------------- pinned before/after (leaf 1, 9)
// Single-line, JSON-compatible string literals so they can be statically
// compared with the stored backups by an offline checker without executing
// this file. Do not reformat or split these lines.
const EYEBROW_BEFORE_CONTENT = "<p style='font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#bd5600;text-align:center;margin:0 0 14px;'>Exclusive Welcome Offer</p><h2 style='font-family:Arial,Helvetica,sans-serif;font-size:30px;font-weight:800;color:#24272a;text-align:center;line-height:1.15;margin:0 0 12px;'>Enjoy 10% Off<br>Your First Order</h2><p style='font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#65686a;text-align:center;line-height:1.55;margin:0;'>Sign up for exclusive offers, product updates and display solutions.</p>";
const EYEBROW_AFTER_CONTENT = "<p style='font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#ba5100;text-align:center;margin:0 0 14px;'>Exclusive Welcome Offer</p><h2 style='font-family:Arial,Helvetica,sans-serif;font-size:30px;font-weight:800;color:#24272a;text-align:center;line-height:1.15;margin:0 0 12px;'>Enjoy 10% Off<br>Your First Order</h2><p style='font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#65686a;text-align:center;line-height:1.55;margin:0;'>Sign up for exclusive offers, product updates and display solutions.</p>";
const COUPON_BEFORE_CONTENT = "<h2 style='font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:800;color:#24272a;text-align:center;margin:0 0 10px;'>Welcome! Here's Your 10% Off</h2><p style='font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#65686a;text-align:center;line-height:1.55;margin:0 0 18px;'>Use the code below at checkout to enjoy 10% off your first order.</p><div style='border:2px dashed #f47c20;border-radius:6px;padding:12px;text-align:center;margin:0 auto 14px;max-width:260px;background:#fff8f0;box-sizing:border-box;'><span style='font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#65686a;display:block;margin-bottom:6px;'>Your Discount Code</span><span style='font-family:Arial,Helvetica,sans-serif;font-size:18px;font-size:clamp(17px,5vw,22px);font-weight:800;letter-spacing:1px;letter-spacing:clamp(0.5px,0.4vw,2px);color:#b55409;display:inline-block;max-width:100%;white-space:nowrap;'>RDDWELCOME10</span></div><p style='font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#767676;text-align:center;line-height:1.5;margin:0;'>Check your inbox \u2014 your welcome email also contains this code.</p>";
const COUPON_AFTER_CONTENT = "<h2 style='font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:800;color:#24272a;text-align:center;margin:0 0 10px;'>Welcome! Here's Your 10% Off</h2><p style='font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#65686a;text-align:center;line-height:1.55;margin:0 0 18px;'>Use the code below at checkout to enjoy 10% off your first order.</p><div style='border:2px dashed #f47c20;border-radius:6px;padding:12px;text-align:center;margin:0 auto 14px;max-width:260px;background:#fff8f0;box-sizing:border-box;'><span style='font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#65686a;display:block;margin-bottom:6px;'>Your Discount Code</span><span style='font-family:Arial,Helvetica,sans-serif;font-size:18px;font-size:clamp(17px,5vw,22px);font-weight:700;letter-spacing:1px;letter-spacing:clamp(0.5px,0.4vw,2px);color:#ba5100;display:inline-block;max-width:100%;white-space:nowrap;'>RDDWELCOME10</span></div><p style='font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#767676;text-align:center;line-height:1.5;margin:0;'>Check your inbox \u2014 your welcome email also contains this code.</p>";

// Self-consistency of the pinned strings, checked at load time (no I/O).
(function assertPinnedStringsConsistent() {
  const eyebrowDerived = EYEBROW_BEFORE_CONTENT.split('color:#bd5600').join('color:#ba5100');
  if (EYEBROW_BEFORE_CONTENT.split('color:#bd5600').length !== 2 ||
      eyebrowDerived !== EYEBROW_AFTER_CONTENT) {
    throw new Error('STOP: eyebrow before/after pins are inconsistent');
  }
  const weightBefore = 'font-size:clamp(17px,5vw,22px);font-weight:800;';
  const weightAfter = 'font-size:clamp(17px,5vw,22px);font-weight:700;';
  const colorBefore = 'color:#b55409;display:inline-block;';
  const colorAfter = 'color:#ba5100;display:inline-block;';
  if (COUPON_BEFORE_CONTENT.split(weightBefore).length !== 2 ||
      COUPON_BEFORE_CONTENT.split(colorBefore).length !== 2) {
    throw new Error('STOP: coupon before pin does not contain each substitution target once');
  }
  const couponDerived = COUPON_BEFORE_CONTENT
    .split(weightBefore).join(weightAfter)
    .split(colorBefore).join(colorAfter);
  if (couponDerived !== COUPON_AFTER_CONTENT) {
    throw new Error('STOP: coupon before/after pins differ by more than weight + colour');
  }
}());

// ------------------------------------------- pinned CTA before/after (leaf 2-8)
const CTA_BEFORE = {
  color: '#f47c20',
  textColor: '#181818',
  hoverBackground: '#e26f0d',
  hoverText: '#181818',
  borderColor: '#181818',
  borderStyle: 'solid',
  borderThickness: 1,
};
const CTA_AFTER = {
  color: '#be5800',
  textColor: '#ffffff',
  hoverBackground: '#a64c08',
  hoverText: '#ffffff',
  borderColor: '#f47c20',
  borderStyle: null,
  borderThickness: 0,
};

// Exact nine-leaf allowlist, pinned literally. Computed paths must equal this.
const EXPECTED_LEAF_PATHS = [
  'steps.0.columns.0.rows.2.blocks.0.properties.content',
  'steps.0.columns.0.rows.4.blocks.0.styles.color',
  'steps.0.columns.0.rows.4.blocks.0.styles.text_styles.text_color',
  'steps.0.columns.0.rows.4.blocks.0.styles.hover_background_color',
  'steps.0.columns.0.rows.4.blocks.0.styles.hover_text_color',
  'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.color',
  'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.style',
  'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.thickness',
  'steps.1.columns.0.rows.0.blocks.0.properties.content',
];

const BACKUP_DIRECTORY = path.join(
  PROJECT_ROOT, 'Brands', 'RDD', 'Campaigns', 'Automation', 'Review', 'Backups',
);

// ----------------------------------------------------------------- arguments
const REQUIRED_APPROVAL_VALUE = `${FORM_ID}:${EXPECTED_DRAFT_VERSION_ID}:cta-be5800-v6`;
const VALUE_FLAGS = [
  '--approval', '--expect-draft-sha256', '--expect-privacy-sha256',
  '--expect-live-sha256', '--expect-draft-updated-at',
];
const APPLY_DRAFT = process.argv.includes('--apply-draft');
const EXPLICIT_DRY_RUN = process.argv.includes('--dry-run');

function flagValue(name) {
  const prefix = `${name}=`;
  const found = process.argv.find((argument) => argument.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

const APPROVAL_VALUE = flagValue('--approval');
const EXPECT = {
  draftSha256: flagValue('--expect-draft-sha256'),
  privacySha256: flagValue('--expect-privacy-sha256'),
  liveSha256: flagValue('--expect-live-sha256'),
  draftUpdatedAt: flagValue('--expect-draft-updated-at'),
};

function stop(message) {
  throw new Error(`STOP: ${message}`);
}

function json(value) {
  return JSON.stringify(value);
}

function clone(value) {
  return JSON.parse(json(value));
}

function sha256Text(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function sha256Json(value) {
  return sha256Text(json(value));
}

function countOccurrences(text, needle) {
  return text.split(needle).length - 1;
}

function validateArguments() {
  const args = process.argv.slice(2);
  const unknown = args.filter((argument) =>
    argument !== '--dry-run' &&
    argument !== '--apply-draft' &&
    !VALUE_FLAGS.some((flag) => argument.startsWith(`${flag}=`)));
  if (unknown.length) stop(`Unknown command-line arguments: ${json(unknown)}`);
  if (APPLY_DRAFT && EXPLICIT_DRY_RUN) stop('--apply-draft and --dry-run are mutually exclusive');
  if (!APPLY_DRAFT && APPROVAL_VALUE !== undefined) {
    stop('An approval token is not accepted in dry-run mode');
  }
  if (APPLY_DRAFT) {
    if (APPROVAL_VALUE !== REQUIRED_APPROVAL_VALUE) {
      stop(`Apply mode requires --approval=${REQUIRED_APPROVAL_VALUE}`);
    }
    for (const [name, value] of Object.entries({
      '--expect-draft-sha256': EXPECT.draftSha256,
      '--expect-privacy-sha256': EXPECT.privacySha256,
      '--expect-live-sha256': EXPECT.liveSha256,
      '--expect-draft-updated-at': EXPECT.draftUpdatedAt,
    })) {
      if (!value) stop(`Apply mode requires ${name}=<value printed by the reviewed dry-run>`);
    }
  }
  for (const [name, value] of Object.entries({
    '--expect-draft-sha256': EXPECT.draftSha256,
    '--expect-privacy-sha256': EXPECT.privacySha256,
    '--expect-live-sha256': EXPECT.liveSha256,
  })) {
    if (value !== undefined && !/^[0-9a-f]{64}$/.test(value)) {
      stop(`${name} must be a 64-character lowercase hex SHA-256`);
    }
  }
}

// ------------------------------------------------------------------ transport
function loadKey(envPath, keyName) {
  const content = fs.readFileSync(path.join(PROJECT_ROOT, envPath), 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Z0-9_]+)\s*[:=]\s*(.+)$/);
    if (match && match[1] === keyName) return match[2].trim();
  }
  return null;
}

const FORM_GET_ENDPOINT =
  `forms/${FORM_ID}?fields[form]=id,name,status,ab_test,created_at,updated_at,definition`;
const VERSION_GET_ENDPOINT =
  `form-versions/${EXPECTED_DRAFT_VERSION_ID}?fields[form-version]=id,status,updated_at`;
const FORM_PATCH_ENDPOINT = `forms/${FORM_ID}`;

function apiRequest(method, endpoint, apiKey, body) {
  // Exact-match allowlist: two reads and one Draft-scoped Update Form write.
  const allowed =
    (method === 'GET' && (endpoint === FORM_GET_ENDPOINT || endpoint === VERSION_GET_ENDPOINT)) ||
    (method === 'PATCH' && endpoint === FORM_PATCH_ENDPOINT);
  if (!allowed) stop(`${method} ${endpoint} is not allowlisted`);
  if (method === 'PATCH' && !APPLY_DRAFT) stop('PATCH requested in dry-run mode');
  if (method === 'PATCH' && APPROVAL_VALUE !== REQUIRED_APPROVAL_VALUE) {
    stop('PATCH requested without the exact scoped approval token');
  }

  return new Promise((resolve, reject) => {
    const bodyString = body ? JSON.stringify(body) : null;
    const request = https.request(
      {
        hostname: 'a.klaviyo.com',
        path: `/api/${endpoint}`,
        method,
        headers: {
          Authorization: `Klaviyo-API-Key ${apiKey}`,
          revision: API_REVISION,
          Accept: 'application/vnd.api+json',
          ...(bodyString ? {
            'Content-Type': 'application/vnd.api+json',
            'Content-Length': Buffer.byteLength(bodyString),
          } : {}),
        },
      },
      (response) => {
        let raw = '';
        response.on('data', (chunk) => { raw += chunk; });
        response.on('end', () => {
          let data = raw;
          try { data = JSON.parse(raw); } catch (_) {
            // Retain raw text for a bounded error summary.
          }
          resolve({ status: response.statusCode, data });
        });
      },
    );
    request.setTimeout(30000, () => request.destroy(new Error('Request timed out after 30s')));
    request.on('error', reject);
    request.end(bodyString || undefined);
  });
}

function createTimestampedBackup(formDocument, label) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(BACKUP_DIRECTORY, `RDD-${FORM_ID}-${label}-${timestamp}.json`);
  const content = `${JSON.stringify(formDocument, null, 2)}\n`;
  fs.mkdirSync(BACKUP_DIRECTORY, { recursive: true });
  fs.writeFileSync(filePath, content, { encoding: 'utf8', flag: 'wx' });
  const persisted = fs.readFileSync(filePath, 'utf8');
  if (persisted !== content) stop('Backup read-back verification failed');
  return { filePath, bytes: Buffer.byteLength(persisted), sha256: sha256Text(persisted) };
}

// ------------------------------------------------------------ definition walk
function forEachBlock(version, visitor) {
  for (const [stepIndex, step] of version.steps.entries()) {
    for (const [columnIndex, column] of step.columns.entries()) {
      for (const [rowIndex, row] of column.rows.entries()) {
        for (const [blockIndex, block] of row.blocks.entries()) {
          visitor(block, step, row, { stepIndex, columnIndex, rowIndex, blockIndex });
        }
      }
    }
  }
}

function findBlock(version, blockId) {
  let found = null;
  forEachBlock(version, (block, step, row, location) => {
    if (block.id === blockId) {
      if (found) stop(`Duplicate block ID found: ${blockId}`);
      found = { block, step, row, location };
    }
  });
  if (!found) stop(`Expected block was not found: ${blockId}`);
  return found;
}

function collectInventory(version) {
  const result = [];
  forEachBlock(version, (block, step, row) => result.push({
    step: step.name, stepId: step.id, rowId: row.id, blockId: block.id, type: block.type,
  }));
  return result;
}

function collectListIds(version) {
  const ids = [];
  forEachBlock(version, (block) => {
    const listId = block.action?.properties?.list_id;
    if (listId) ids.push(listId);
  });
  return ids;
}

function countCoupon(version) {
  let count = 0;
  forEachBlock(version, (block) => {
    if ((block.properties?.content || '').includes(EXPECTED_COUPON)) count += 1;
  });
  return count;
}

function diffLeafPaths(before, after, basePath = '') {
  if (json(before) === json(after)) return [];
  const beforeObject = before !== null && typeof before === 'object';
  const afterObject = after !== null && typeof after === 'object';
  if (!beforeObject || !afterObject || Array.isArray(before) !== Array.isArray(after)) {
    return [basePath];
  }
  const paths = [];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    const child = basePath ? `${basePath}.${key}` : key;
    paths.push(...diffLeafPaths(before[key], after[key], child));
  }
  return paths;
}

function ctaSnapshot(styles) {
  return {
    color: styles?.color,
    textColor: styles?.text_styles?.text_color,
    hoverBackground: styles?.hover_background_color,
    hoverText: styles?.hover_text_color,
    borderColor: styles?.border_styles?.color,
    borderStyle: styles?.border_styles?.style,
    borderThickness: styles?.border_styles?.thickness,
  };
}

// ---------------------------------------------------------------- invariants
function assertIdentityAndStructure(draft) {
  if (draft.id !== EXPECTED_DRAFT_VERSION_ID || draft.status !== 'draft') {
    stop('Draft version identity/status mismatch');
  }
  if (draft.name !== FORM_NAME) stop(`Draft name is not exactly ${FORM_NAME}`);
  const steps = draft.steps.map((step) => ({ id: step.id, name: step.name }));
  if (json(steps) !== json(EXPECTED_DRAFT_STEPS)) stop(`Draft step inventory mismatch: ${json(steps)}`);
  const inventory = collectInventory(draft);
  if (json(inventory) !== json(EXPECTED_DRAFT_BLOCK_INVENTORY)) {
    stop(`Draft block inventory mismatch: ${json(inventory)}`);
  }
  if (json(draft.triggers) !== json(EXPECTED_TRIGGERS)) {
    stop(`Draft triggers mismatch: ${json(draft.triggers)}`);
  }
  if (json(collectListIds(draft)) !== json([EXPECTED_LIST_ID])) {
    stop(`Draft list routing is not exactly ${EXPECTED_LIST_ID}`);
  }
  if (countCoupon(draft) !== 1) stop(`Expected exactly one ${EXPECTED_COUPON}`);
  if (draft.ab_test !== false) stop('Draft A/B test flag is not false');
}

function assertPinnedPreImage(draft) {
  const eyebrow = findBlock(draft, EYEBROW_BLOCK_ID).block;
  if (eyebrow.type !== 'html_text' || eyebrow.properties?.content !== EYEBROW_BEFORE_CONTENT) {
    stop('Eyebrow content is not exactly the pinned pre-image (Draft changed since review)');
  }
  const coupon = findBlock(draft, COUPON_BLOCK_ID).block;
  if (coupon.type !== 'html_text' || coupon.properties?.content !== COUPON_BEFORE_CONTENT) {
    stop('Coupon content is not exactly the pinned pre-image (Draft changed since review)');
  }
  if (json(coupon.styles?.padding) !== json({ left: 8, right: 8, top: 10, bottom: 10 })) {
    stop('Coupon block padding is not 8/8/10/10');
  }
  const cta = findBlock(draft, CTA_BLOCK_ID).block;
  if (cta.type !== 'button' || cta.properties?.label !== 'Claim My 10% Off') stop('CTA identity/label mismatch');
  if (json(ctaSnapshot(cta.styles)) !== json(CTA_BEFORE)) {
    stop(`CTA styles are not the pinned pre-image: ${json(ctaSnapshot(cta.styles))}`);
  }
  if (cta.action?.submit !== true || cta.action?.type !== 'next_step' ||
      cta.action?.properties?.list_id !== EXPECTED_LIST_ID) {
    stop('CTA submit/action/list configuration mismatch');
  }
  if (draft.styles?.rich_text_styles?.link?.color !== '#595959') {
    stop('Protected rich-text link colour #595959 was not found');
  }
}

function privacyBlock(version) {
  const found = findBlock(version, PRIVACY_BLOCK_ID);
  if (found.block.type !== 'html_text') stop('Privacy block type mismatch');
  const content = found.block.properties?.content;
  if (typeof content !== 'string' || !content.includes('Privacy Policy')) {
    stop('Privacy block content is missing or unexpected');
  }
  return found.block;
}

function fingerprints(live, draft) {
  return {
    liveSha256: sha256Json(live),
    draftSha256: sha256Json(draft),
    privacySha256: sha256Text(privacyBlock(draft).properties.content),
  };
}

// ----------------------------------------------------------------- the patch
function buildDraftOnlyDefinition(sourceDefinition) {
  if (json(Object.keys(sourceDefinition)) !== json(['versions'])) {
    stop(`Definition has unexpected top-level keys: ${json(Object.keys(sourceDefinition))}`);
  }
  const liveVersions = sourceDefinition.versions.filter((version) => version.status === 'live');
  const draftVersions = sourceDefinition.versions.filter((version) => version.status === 'draft');
  if (sourceDefinition.versions.length !== 2 || liveVersions.length !== 1 || draftVersions.length !== 1) {
    stop(`Expected exactly one Live and one Draft; found ${liveVersions.length}/${draftVersions.length}`);
  }
  const liveBefore = liveVersions[0];
  const draftBefore = draftVersions[0];
  if (liveBefore.id !== EXPECTED_LIVE_VERSION_ID) stop(`Expected Live ${EXPECTED_LIVE_VERSION_ID}, found ${liveBefore.id}`);
  if (draftBefore.id !== EXPECTED_DRAFT_VERSION_ID) stop(`Expected Draft ${EXPECTED_DRAFT_VERSION_ID}, found ${draftBefore.id}`);
  if (sha256Json(liveBefore) !== EXPECTED_LIVE_SHA256) {
    stop('Live version SHA-256 differs from the hard-pinned recorded value; Live has changed');
  }
  assertIdentityAndStructure(draftBefore);
  assertPinnedPreImage(draftBefore);

  const definition = clone(sourceDefinition);
  const liveAfter = definition.versions.find((version) => version.id === EXPECTED_LIVE_VERSION_ID);
  const draft = definition.versions.find((version) => version.id === EXPECTED_DRAFT_VERSION_ID);
  if (!liveAfter || !draft) stop('Expected versions were not preserved in the clone');

  const eyebrow = findBlock(draft, EYEBROW_BLOCK_ID);
  const cta = findBlock(draft, CTA_BLOCK_ID);
  const coupon = findBlock(draft, COUPON_BLOCK_ID);

  eyebrow.block.properties.content = EYEBROW_AFTER_CONTENT;           // leaf 1
  const styles = cta.block.styles;
  styles.color = CTA_AFTER.color;                                     // leaf 2
  styles.text_styles.text_color = CTA_AFTER.textColor;                // leaf 3
  styles.hover_background_color = CTA_AFTER.hoverBackground;          // leaf 4
  styles.hover_text_color = CTA_AFTER.hoverText;                      // leaf 5
  styles.border_styles.color = CTA_AFTER.borderColor;                 // leaf 6
  styles.border_styles.style = CTA_AFTER.borderStyle;                 // leaf 7
  styles.border_styles.thickness = CTA_AFTER.borderThickness;         // leaf 8
  coupon.block.properties.content = COUPON_AFTER_CONTENT;             // leaf 9

  const loc = (found) => found.location;
  const blockPath = (found) =>
    `steps.${loc(found).stepIndex}.columns.${loc(found).columnIndex}` +
    `.rows.${loc(found).rowIndex}.blocks.${loc(found).blockIndex}`;
  const computedPaths = [
    `${blockPath(eyebrow)}.properties.content`,
    `${blockPath(cta)}.styles.color`,
    `${blockPath(cta)}.styles.text_styles.text_color`,
    `${blockPath(cta)}.styles.hover_background_color`,
    `${blockPath(cta)}.styles.hover_text_color`,
    `${blockPath(cta)}.styles.border_styles.color`,
    `${blockPath(cta)}.styles.border_styles.style`,
    `${blockPath(cta)}.styles.border_styles.thickness`,
    `${blockPath(coupon)}.properties.content`,
  ];
  if (json(computedPaths) !== json(EXPECTED_LEAF_PATHS)) {
    stop(`Computed leaf paths differ from the pinned allowlist: ${json(computedPaths)}`);
  }

  const actual = diffLeafPaths(draftBefore, draft);
  const unexpected = actual.filter((item) => !EXPECTED_LEAF_PATHS.includes(item));
  const missing = EXPECTED_LEAF_PATHS.filter((item) => !actual.includes(item));
  if (actual.length !== 9 || unexpected.length || missing.length) {
    stop(`Exact nine-leaf allowlist failed; unexpected=${json(unexpected)} missing=${json(missing)}`);
  }
  if (json(liveAfter) !== json(liveBefore)) stop('Live changed during patch construction');
  if (json(definition.versions.map((version) => version.id)) !==
      json(sourceDefinition.versions.map((version) => version.id))) {
    stop('Version list/order changed');
  }
  // The privacy block must be byte-identical (it is not on the allowlist).
  if (privacyBlock(draft).properties.content !== privacyBlock(draftBefore).properties.content) {
    stop('Privacy block changed during patch construction');
  }
  assertIdentityAndStructure(draft);
  assertPostImage(draft);

  return { definition, liveBefore, draftBefore, draftAfter: draft, allowedDraftDiffs: EXPECTED_LEAF_PATHS };
}

function assertPostImage(draft) {
  const eyebrow = findBlock(draft, EYEBROW_BLOCK_ID).block;
  if (eyebrow.properties.content !== EYEBROW_AFTER_CONTENT) stop('Eyebrow post-image mismatch');
  const coupon = findBlock(draft, COUPON_BLOCK_ID).block;
  if (coupon.properties.content !== COUPON_AFTER_CONTENT) stop('Coupon post-image mismatch');
  if (countOccurrences(coupon.properties.content, EXPECTED_COUPON) !== 1) stop('Coupon code count is not 1');
  for (const fragment of [
    'border:2px dashed #f47c20', 'padding:12px', 'background:#fff8f0', 'box-sizing:border-box',
    'max-width:260px', 'margin:0 auto 14px', 'font-size:clamp(17px,5vw,22px)',
    'letter-spacing:clamp(0.5px,0.4vw,2px)', 'font-weight:700', 'color:#ba5100',
    'display:inline-block', 'max-width:100%', 'white-space:nowrap',
  ]) {
    if (!coupon.properties.content.includes(fragment)) stop(`Coupon post-image fragment missing: ${fragment}`);
  }
  if (json(coupon.styles?.padding) !== json({ left: 8, right: 8, top: 10, bottom: 10 })) {
    stop('Coupon block padding changed');
  }
  const cta = findBlock(draft, CTA_BLOCK_ID).block;
  if (json(ctaSnapshot(cta.styles)) !== json(CTA_AFTER)) stop('CTA post-image mismatch');
  if (draft.styles?.rich_text_styles?.link?.color !== '#595959') stop('Rich-text link colour changed');
}

// ------------------------------------------------------------------ contrast
function luminance(hex) {
  const clean = hex.replace('#', '');
  const channels = [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16));
  const linear = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function contrast(label, foreground, background, minimum) {
  const ratio = contrastRatio(foreground, background);
  if (ratio < minimum) stop(`${label} is ${ratio.toFixed(3)}:1, below ${minimum}:1`);
  return { label, foreground, background, ratio: Number(ratio.toFixed(3)), minimum };
}

function verifyContrast() {
  return [
    contrast('CTA text on fill', CTA_AFTER.textColor, CTA_AFTER.color, 4.5),
    contrast('CTA hover text on hover fill', CTA_AFTER.hoverText, CTA_AFTER.hoverBackground, 4.5),
    contrast('CTA fill against white popup (UI 3:1)', CTA_AFTER.color, '#ffffff', 3),
    contrast('CTA hover fill against white popup (UI 3:1)', CTA_AFTER.hoverBackground, '#ffffff', 3),
    contrast('Eyebrow on white popup', '#ba5100', '#ffffff', 4.5),
    contrast('Coupon code on #fff8f0 box', '#ba5100', '#fff8f0', 4.5),
    contrast('Coupon code on white (fallback)', '#ba5100', '#ffffff', 4.5),
    contrast('Coupon fine print #767676 on white (unchanged)', '#767676', '#ffffff', 4.5),
    contrast('Rich-text link #595959 on white (unchanged)', '#595959', '#ffffff', 4.5),
  ];
}

// ---------------------------------------------------------------- reporting
function printPlan(plan, ctx) {
  const contrasts = verifyContrast();
  const draftFp = fingerprints(plan.liveBefore, plan.draftBefore);
  console.log(`Mode: ${APPLY_DRAFT ? 'APPLY-DRAFT' : 'DRY-RUN'}`);
  console.log(`Form: ${FORM_ID} (${ctx.attributes.name}) overall status: ${ctx.attributes.status}`);
  console.log(`Form updated_at: ${ctx.attributes.updated_at}`);
  console.log(`Draft version updated_at: ${ctx.draftUpdatedAt}`);
  console.log(`Backup: ${ctx.backup.filePath}`);
  console.log(`Backup bytes: ${ctx.backup.bytes}  sha256: ${ctx.backup.sha256}`);
  console.log('Fingerprints (copy into --expect-* flags only after human review):');
  console.log(`  live sha256 (protected, hard-pinned): ${draftFp.liveSha256}`);
  console.log(`  draft sha256 (pre-change):            ${draftFp.draftSha256}`);
  console.log(`  privacy block sha256 (protected):     ${draftFp.privacySha256}`);
  console.log(`  draft updated_at:                     ${ctx.draftUpdatedAt}`);
  console.log(`  planned draft sha256 (post-change):   ${sha256Json(plan.draftAfter)}`);
  console.log('Exact nine-leaf allowlist:');
  plan.allowedDraftDiffs.forEach((item, index) => console.log(`  ${index + 1}. ${item}`));
  console.log('Planned values:');
  console.log('  Eyebrow colour: #bd5600 -> #ba5100');
  console.log('  CTA fill: #f47c20 -> #be5800; text: #181818 -> #ffffff');
  console.log('  CTA hover: #e26f0d/#181818 -> #a64c08/#ffffff');
  console.log('  CTA border: 1px solid #181818 -> none (null style, 0px, #f47c20 = Live values)');
  console.log('  Coupon code: font-weight 800 -> 700; colour #b55409 -> #ba5100 (22px clamp cap kept)');
  console.log('Contrast checks:');
  for (const item of contrasts) {
    console.log(`  ${item.ratio}:1 ${item.foreground} on ${item.background} (min ${item.minimum}) - ${item.label}`);
  }
  console.log(`Coupon: ${EXPECTED_COUPON} (exactly once)  List: ${EXPECTED_LIST_ID}  Triggers: preserved`);
  console.log('All non-allowlisted Draft fields are unchanged in the planned definition.');
}

// ------------------------------------------------------------------- reading
function validateForm(response) {
  if (response.status !== 200) stop(`GET failed with HTTP ${response.status}`);
  const data = response.data?.data;
  const attributes = data?.attributes;
  if (data?.id !== FORM_ID || data?.type !== 'form') stop('Wrong form identity/type');
  if (!attributes?.definition) stop('GET did not return a definition');
  if (attributes.name !== FORM_NAME) stop(`Expected form name ${FORM_NAME}`);
  if (attributes.status !== 'live') stop(`Expected overall status live, got ${attributes.status}`);
  if (attributes.ab_test !== false) stop('A/B-tested forms are outside this script');
  return attributes;
}

async function fetchDraftUpdatedAt(apiKey) {
  const response = await apiRequest('GET', VERSION_GET_ENDPOINT, apiKey);
  if (response.status !== 200) stop(`Form-version GET failed with HTTP ${response.status}`);
  const data = response.data?.data;
  if (String(data?.id) !== String(EXPECTED_DRAFT_VERSION_ID) || data?.type !== 'form-version') {
    stop('Wrong form-version identity/type');
  }
  if (data?.attributes?.status !== 'draft') stop('Form version is not a draft');
  if (!data?.attributes?.updated_at) stop('Form version has no updated_at');
  return data.attributes.updated_at;
}

function planFromResponse(response) {
  const attributes = validateForm(response);
  const plan = buildDraftOnlyDefinition(attributes.definition);
  return { attributes, plan, fp: fingerprints(plan.liveBefore, plan.draftBefore) };
}

function assertExpectations(fp, draftUpdatedAt) {
  const checks = [
    ['--expect-live-sha256', EXPECT.liveSha256, fp.liveSha256],
    ['--expect-draft-sha256', EXPECT.draftSha256, fp.draftSha256],
    ['--expect-privacy-sha256', EXPECT.privacySha256, fp.privacySha256],
    ['--expect-draft-updated-at', EXPECT.draftUpdatedAt, draftUpdatedAt],
  ];
  for (const [flag, expected, actual] of checks) {
    if (expected !== undefined && expected !== actual) {
      stop(`${flag} mismatch: reviewed ${expected}, found ${actual}. The Draft changed since review; re-review before applying.`);
    }
  }
}

// ---------------------------------------------------------------------- main
async function main() {
  validateArguments();
  const apiKey = loadKey('Brands/RDD/.env', 'RDD_FORMS_API_KEY');
  if (!apiKey) stop('RDD_FORMS_API_KEY was not found');

  const first = await apiRequest('GET', FORM_GET_ENDPOINT, apiKey);
  const firstDraftUpdatedAt = await fetchDraftUpdatedAt(apiKey);
  const initial = planFromResponse(first);
  assertExpectations(initial.fp, firstDraftUpdatedAt);

  if (!APPLY_DRAFT) {
    const backup = createTimestampedBackup(first.data, 'v6-dry-run-snapshot');
    printPlan(initial.plan, { attributes: initial.attributes, draftUpdatedAt: firstDraftUpdatedAt, backup });
    console.log('\nDRY-RUN VERIFIED - no Klaviyo write was attempted.');
    console.log('An authorised apply run performs a further fresh GET + drift re-check and a new pre-PATCH backup.');
    return;
  }

  // Apply: re-read immediately before writing and require identical fingerprints.
  const recheck = await apiRequest('GET', FORM_GET_ENDPOINT, apiKey);
  const recheckDraftUpdatedAt = await fetchDraftUpdatedAt(apiKey);
  const latest = planFromResponse(recheck);
  if (json(latest.fp) !== json(initial.fp) || recheckDraftUpdatedAt !== firstDraftUpdatedAt ||
      latest.attributes.updated_at !== initial.attributes.updated_at) {
    stop('Draft/Live changed between the initial read and the pre-PATCH re-read; nothing was written');
  }
  assertExpectations(latest.fp, recheckDraftUpdatedAt);
  const backup = createTimestampedBackup(recheck.data, 'pre-cta-be5800-v6');
  printPlan(latest.plan, { attributes: latest.attributes, draftUpdatedAt: recheckDraftUpdatedAt, backup });

  console.log('\nAUTHORISED DRAFT PATCH - this script contains no publish operation.');
  const payload = {
    data: { type: 'form', id: FORM_ID, attributes: { definition: latest.plan.definition } },
  };
  const result = await apiRequest('PATCH', FORM_PATCH_ENDPOINT, apiKey, payload);
  if (result.status !== 200) {
    stop(`Draft PATCH failed with HTTP ${result.status}: ${json(result.data).slice(0, 800)}`);
  }

  // Exactly one post-write GET. No retry and no alternative endpoint.
  const post = await apiRequest('GET', FORM_GET_ENDPOINT, apiKey);
  const postAttributes = validateForm({ status: post.status, data: post.data });
  const postLive = postAttributes.definition.versions.find((v) => v.id === EXPECTED_LIVE_VERSION_ID);
  const postDraft = postAttributes.definition.versions.find((v) => v.id === EXPECTED_DRAFT_VERSION_ID);
  if (!postLive || !postDraft) stop('PATCH WAS SENT but post-write versions were not found; inspect Klaviyo manually');
  if (json(postLive) !== json(latest.plan.liveBefore)) stop('PATCH WAS SENT and Live now differs; inspect Klaviyo manually');
  if (json(postDraft) !== json(latest.plan.draftAfter)) stop('PATCH WAS SENT but stored Draft differs from the reviewed Draft; inspect Klaviyo manually');
  assertIdentityAndStructure(postDraft);
  assertPostImage(postDraft);
  if (sha256Text(privacyBlock(postDraft).properties.content) !== latest.fp.privacySha256) {
    stop('PATCH WAS SENT and the privacy block hash changed; inspect Klaviyo manually');
  }
  console.log('DRAFT PATCH VERIFIED. Live is unchanged. Nothing was published.');
}

module.exports = {
  buildDraftOnlyDefinition, contrastRatio, diffLeafPaths, verifyContrast,
  EXPECTED_LEAF_PATHS, EYEBROW_BEFORE_CONTENT, EYEBROW_AFTER_CONTENT,
  COUPON_BEFORE_CONTENT, COUPON_AFTER_CONTENT,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
