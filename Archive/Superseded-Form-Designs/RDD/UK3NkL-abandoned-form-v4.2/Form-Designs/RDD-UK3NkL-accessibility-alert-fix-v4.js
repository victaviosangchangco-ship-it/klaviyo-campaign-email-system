/**
 * RDD UK3NkL — Draft-only accessibility alert fix v4
 *
 * Approved Draft changes only:
 * 1. Main eyebrow: #f47c20 -> #b55409.
 * 2. Main CTA background: #f47c20 -> #b55409.
 * 3. Main CTA hover: background #a64c08, text #ffffff.
 *
 * Safety properties:
 * - Targets existing Draft version 29241340 only.
 * - Returns Live version 29272589 unchanged in the full definition payload.
 * - Pins the complete current Draft step/row/block inventory.
 * - Uses an exact four-leaf diff allowlist (hover has two leaf properties).
 * - Never creates, publishes, unpublishes, activates, or duplicates a form.
 * - Has no fallback endpoint and no retry strategy.
 * - Defaults to dry-run. PATCH requires BOTH --apply-draft and the exact
 *   --approval=UK3NkL:29241340:accessibility-only scope gate.
 *
 * Apply mode is only for the separately authorised Production Deploy workflow.
 * A denied deployment permission is a hard stop and must not be bypassed.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const PROJECT_ROOT = 'C:\\Users\\Win11\\Desktop\\Klaviyo Campaign Email System';
const FORM_ID = 'UK3NkL';
const FORM_NAME = 'RDD Welcome 10% Popup v4.2';
const API_REVISION = '2026-10-15';
const EXPECTED_LIVE_VERSION_ID = 29272589;
const EXPECTED_DRAFT_VERSION_ID = 29241340;
const EXPECTED_LIST_ID = 'SgePwp';
const EXPECTED_COUPON = 'RDDWELCOME10';
const EXPECTED_FORM_STATUS = 'live';

const MAIN_STEP_ID = '01M5Y8JM129B1G9ZY1P3AMCY74';
const SUCCESS_STEP_ID = '01M5Y8JM0BKWX2V82VJH1RB35Z';
const EYEBROW_ROW_ID = '01M5Y8JM380G1W5TMG4ZV8T42T';
const EYEBROW_BLOCK_ID = '01M5Y8JM3BHRZM32V9RBTBAVKK';
const CTA_ROW_ID = '01M5Y8JM3VJDCD8QWWTQ3WFEWX';
const CTA_BLOCK_ID = '01M5Y8JM3Y2FFWMG5H025CCVCT';
const COUPON_BLOCK_ID = '01M5Y8JM0R49BFE8W8Z9D3JQGP';
const PRIVACY_BLOCK_ID = '01M5Y8JM4J04G2QQYXA9KZYHFJ';

const ORIGINAL_ORANGE = '#f47c20';
const ACCESSIBLE_ORANGE = '#b55409';
const HOVER_ORANGE = '#a64c08';
const WHITE = '#ffffff';

const EXPECTED_DRAFT_STEPS = [
  { id: MAIN_STEP_ID, name: 'Main' },
  { id: SUCCESS_STEP_ID, name: 'Thank You' },
];

const EXPECTED_DRAFT_BLOCK_INVENTORY = [
  {
    step: 'Main',
    stepId: MAIN_STEP_ID,
    rowId: '01M5Y8JM1C5G2HFN9514RATJZ6',
    blockId: '01M5Y8JM1ESCYF8QWVJB2HXGQJ',
    type: 'custom_html',
  },
  {
    step: 'Main',
    stepId: MAIN_STEP_ID,
    rowId: '01M5Y8JM1N404FVWT1255FTM5H',
    blockId: '01M5Y8JM31BQ73NHT7758M4Y4H',
    type: 'image',
  },
  {
    step: 'Main',
    stepId: MAIN_STEP_ID,
    rowId: EYEBROW_ROW_ID,
    blockId: EYEBROW_BLOCK_ID,
    type: 'html_text',
  },
  {
    step: 'Main',
    stepId: MAIN_STEP_ID,
    rowId: '01M5Y8JM3HB645ZNKPQ3M0Z7KC',
    blockId: '01M5Y8JM3MQV6SKA1868YDM3DY',
    type: 'email',
  },
  {
    step: 'Main',
    stepId: MAIN_STEP_ID,
    rowId: CTA_ROW_ID,
    blockId: CTA_BLOCK_ID,
    type: 'button',
  },
  {
    step: 'Main',
    stepId: MAIN_STEP_ID,
    rowId: '01M5Y8JM4GN78JMZK3JSX39VK2',
    blockId: PRIVACY_BLOCK_ID,
    type: 'html_text',
  },
  {
    step: 'Thank You',
    stepId: SUCCESS_STEP_ID,
    rowId: '01M5Y8JM0N4SR7D2XXGATN51DS',
    blockId: COUPON_BLOCK_ID,
    type: 'html_text',
  },
];

const EXPECTED_TRIGGERS = [
  {
    id: '01M5Y8JM56YY72G6JZEX0PHGT5',
    properties: {},
    type: 'unidentified_profiles',
  },
  {
    id: '01M5Y8JM5EHPW4VZ8HW5GYMFVP',
    type: 'delay',
    properties: { seconds: 5 },
  },
];

const BACKUP_DIRECTORY = path.join(
  PROJECT_ROOT,
  'Brands',
  'RDD',
  'Campaigns',
  'Automation',
  'Review',
  'Backups',
);

const APPLY_DRAFT = process.argv.includes('--apply-draft');
const EXPLICIT_DRY_RUN = process.argv.includes('--dry-run');
const REQUIRED_APPROVAL_VALUE =
  `${FORM_ID}:${EXPECTED_DRAFT_VERSION_ID}:accessibility-only`;
const APPROVAL_VALUE = process.argv
  .find((argument) => argument.startsWith('--approval='))
  ?.slice('--approval='.length);

const EYEBROW_BEFORE =
  'font-size:10px;font-weight:700;letter-spacing:2.5px;' +
  'text-transform:uppercase;color:#f47c20;text-align:center';
const EYEBROW_AFTER =
  'font-size:10px;font-weight:700;letter-spacing:2.5px;' +
  'text-transform:uppercase;color:#b55409;text-align:center';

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
  const known = process.argv.slice(2).filter((argument) =>
    argument === '--dry-run' ||
    argument === '--apply-draft' ||
    argument.startsWith('--approval='),
  );
  if (known.length !== process.argv.slice(2).length) {
    const unknown = process.argv.slice(2).filter((argument) => !known.includes(argument));
    stop(`Unknown command-line arguments: ${json(unknown)}`);
  }
  if (APPLY_DRAFT && EXPLICIT_DRY_RUN) {
    stop('--apply-draft and --dry-run are mutually exclusive');
  }
  if (!APPLY_DRAFT && APPROVAL_VALUE) {
    stop('An approval token is not accepted in dry-run mode');
  }
  if (APPLY_DRAFT && APPROVAL_VALUE !== REQUIRED_APPROVAL_VALUE) {
    stop(`Apply mode requires --approval=${REQUIRED_APPROVAL_VALUE}`);
  }
}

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

function apiRequest(method, endpoint, apiKey, body) {
  const getEndpoint =
    `forms/${FORM_ID}?fields[form]=id,name,status,ab_test,created_at,updated_at,definition`;
  const patchEndpoint = `forms/${FORM_ID}`;

  if (method === 'GET' && endpoint !== getEndpoint) {
    stop(`GET endpoint is not allowlisted: ${endpoint}`);
  }
  if (method === 'PATCH' && endpoint !== patchEndpoint) {
    stop(`PATCH endpoint is not allowlisted: ${endpoint}`);
  }
  if (!['GET', 'PATCH'].includes(method)) {
    stop(`Method ${method} is not allowed`);
  }
  if (method === 'PATCH' && !APPLY_DRAFT) {
    stop('PATCH requested while the script is in dry-run mode');
  }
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
          ...(bodyString
            ? {
                'Content-Type': 'application/vnd.api+json',
                'Content-Length': Buffer.byteLength(bodyString),
              }
            : {}),
        },
      },
      (response) => {
        let raw = '';
        response.on('data', (chunk) => {
          raw += chunk;
        });
        response.on('end', () => {
          let data = raw;
          try {
            data = JSON.parse(raw);
          } catch (_) {
            // Keep raw text only for a bounded error summary.
          }
          resolve({ status: response.statusCode, data, raw });
        });
      },
    );
    request.on('error', reject);
    request.end(bodyString || undefined);
  });
}

function createTimestampedBackup(formDocument, mode) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const label = mode === 'apply' ? 'pre-draft-update' : 'dry-run-snapshot';
  const filePath = path.join(
    BACKUP_DIRECTORY,
    `RDD-${FORM_ID}-${label}-${timestamp}.json`,
  );
  const content = `${JSON.stringify(formDocument, null, 2)}\n`;

  fs.mkdirSync(BACKUP_DIRECTORY, { recursive: true });
  fs.writeFileSync(filePath, content, { encoding: 'utf8', flag: 'wx' });

  const persisted = fs.readFileSync(filePath, 'utf8');
  if (persisted !== content) stop('Backup read-back verification failed');

  return {
    filePath,
    sha256: sha256Text(persisted),
    bytes: Buffer.byteLength(persisted),
  };
}

function forEachBlock(version, visitor) {
  for (const [stepIndex, step] of version.steps.entries()) {
    for (const [columnIndex, column] of step.columns.entries()) {
      for (const [rowIndex, row] of column.rows.entries()) {
        for (const [blockIndex, block] of row.blocks.entries()) {
          visitor(block, step, row, {
            stepIndex,
            columnIndex,
            rowIndex,
            blockIndex,
          });
        }
      }
    }
  }
}

function collectBlockInventory(version) {
  const inventory = [];
  forEachBlock(version, (block, step, row) => {
    inventory.push({
      step: step.name,
      stepId: step.id,
      rowId: row.id,
      blockId: block.id,
      type: block.type,
    });
  });
  return inventory;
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
    if (
      block.type === 'html_text' &&
      (block.properties?.content || '').includes(EXPECTED_COUPON)
    ) {
      count += 1;
    }
  });
  return count;
}

function getVersions(definition, status) {
  return definition.versions.filter((version) => version.status === status);
}

function diffLeafPaths(before, after, basePath = '') {
  if (json(before) === json(after)) return [];

  const beforeIsObject = before !== null && typeof before === 'object';
  const afterIsObject = after !== null && typeof after === 'object';
  if (
    !beforeIsObject ||
    !afterIsObject ||
    Array.isArray(before) !== Array.isArray(after)
  ) {
    return [basePath];
  }

  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const paths = [];
  for (const key of keys) {
    const childPath = basePath ? `${basePath}.${key}` : key;
    paths.push(...diffLeafPaths(before[key], after[key], childPath));
  }
  return paths;
}

function assertDraftIdentityAndStructure(draft) {
  if (draft.id !== EXPECTED_DRAFT_VERSION_ID || draft.status !== 'draft') {
    stop('Draft version identity/status mismatch');
  }
  if (draft.name !== FORM_NAME) stop(`Draft name is not exactly ${FORM_NAME}`);

  const steps = draft.steps.map((step) => ({ id: step.id, name: step.name }));
  if (json(steps) !== json(EXPECTED_DRAFT_STEPS)) {
    stop(`Draft step inventory mismatch: ${json(steps)}`);
  }

  const blocks = collectBlockInventory(draft);
  if (json(blocks) !== json(EXPECTED_DRAFT_BLOCK_INVENTORY)) {
    stop(`Draft block inventory mismatch: ${json(blocks)}`);
  }
  if (json(draft.triggers) !== json(EXPECTED_TRIGGERS)) {
    stop(`Draft trigger configuration mismatch: ${json(draft.triggers)}`);
  }
  if (json(collectListIds(draft)) !== json([EXPECTED_LIST_ID])) {
    stop(`Draft list routing is not exactly ${EXPECTED_LIST_ID}`);
  }
  if (countCoupon(draft) !== 1) {
    stop(`Expected exactly one ${EXPECTED_COUPON} block`);
  }
}

function assertPreservedAccessibilityFixes(draft) {
  const coupon = findBlock(draft, COUPON_BLOCK_ID).block;
  const content = coupon.properties?.content || '';
  const requiredCouponFragments = [
    EXPECTED_COUPON,
    'border:2px dashed #f47c20',
    'padding:12px',
    'background:#fff8f0',
    'box-sizing:border-box',
    'font-size:clamp(17px,5vw,22px)',
    'letter-spacing:clamp(0.5px,0.4vw,2px)',
    'color:#b55409',
    'max-width:100%',
    'white-space:nowrap',
    'color:#767676;text-align:center',
  ];
  for (const fragment of requiredCouponFragments) {
    if (!content.includes(fragment)) {
      stop(`Preserved coupon fragment was not found: ${fragment}`);
    }
  }
  if (json(coupon.styles?.padding) !== json({ left: 8, right: 8, top: 10, bottom: 10 })) {
    stop('Preserved coupon block padding does not match the approved responsive fix');
  }

  const privacy = findBlock(draft, PRIVACY_BLOCK_ID).block.properties?.content || '';
  if (!privacy.includes('color:#767676') || !privacy.includes('color:#595959')) {
    stop('Preserved privacy/fine-print colors were not found');
  }
  if (draft.styles?.rich_text_styles?.link?.color !== '#595959') {
    stop('Preserved rich-text link color #595959 was not found');
  }
}

function buildDraftOnlyDefinition(sourceDefinition) {
  const liveVersions = getVersions(sourceDefinition, 'live');
  const draftVersions = getVersions(sourceDefinition, 'draft');
  if (liveVersions.length !== 1 || draftVersions.length !== 1) {
    stop(
      `Expected exactly one live and one draft version; found ` +
        `${liveVersions.length} live and ${draftVersions.length} draft`,
    );
  }

  const liveBefore = liveVersions[0];
  const draftBefore = draftVersions[0];
  if (liveBefore.id !== EXPECTED_LIVE_VERSION_ID) {
    stop(`Expected Live version ${EXPECTED_LIVE_VERSION_ID}, found ${liveBefore.id}`);
  }
  if (draftBefore.id !== EXPECTED_DRAFT_VERSION_ID) {
    stop(`Expected Draft version ${EXPECTED_DRAFT_VERSION_ID}, found ${draftBefore.id}`);
  }

  assertDraftIdentityAndStructure(draftBefore);
  assertPreservedAccessibilityFixes(draftBefore);

  const definition = clone(sourceDefinition);
  const draft = definition.versions.find(
    (version) => version.id === EXPECTED_DRAFT_VERSION_ID,
  );
  const liveAfter = definition.versions.find(
    (version) => version.id === EXPECTED_LIVE_VERSION_ID,
  );
  if (!draft || !liveAfter) stop('Expected versions were not preserved in the clone');

  const eyebrow = findBlock(draft, EYEBROW_BLOCK_ID);
  if (
    eyebrow.step.id !== MAIN_STEP_ID ||
    eyebrow.row.id !== EYEBROW_ROW_ID ||
    eyebrow.block.type !== 'html_text'
  ) {
    stop('Eyebrow block location/type mismatch');
  }
  const eyebrowContent = eyebrow.block.properties?.content || '';
  if (countOccurrences(eyebrowContent, EYEBROW_BEFORE) !== 1) {
    stop('Expected exactly one approved eyebrow color source fragment');
  }
  if (eyebrowContent.includes(EYEBROW_AFTER)) {
    stop('Eyebrow already contains the proposed color fragment');
  }
  eyebrow.block.properties.content = eyebrowContent.replace(
    EYEBROW_BEFORE,
    EYEBROW_AFTER,
  );

  const cta = findBlock(draft, CTA_BLOCK_ID);
  if (
    cta.step.id !== MAIN_STEP_ID ||
    cta.row.id !== CTA_ROW_ID ||
    cta.block.type !== 'button'
  ) {
    stop('CTA block location/type mismatch');
  }
  if (cta.block.properties?.label !== 'Claim My 10% Off') {
    stop('CTA label mismatch');
  }
  if (cta.block.styles?.color !== ORIGINAL_ORANGE) {
    stop(`CTA base background is not exactly ${ORIGINAL_ORANGE}`);
  }
  if (cta.block.styles?.hover_background_color !== null) {
    stop('CTA hover background is not the expected null value');
  }
  if (cta.block.styles?.hover_text_color !== null) {
    stop('CTA hover text color is not the expected null value');
  }
  if (cta.block.styles?.text_styles?.text_color !== WHITE) {
    stop(`CTA base text is not exactly ${WHITE}`);
  }
  if (
    cta.block.styles?.border_styles?.color !== ORIGINAL_ORANGE ||
    cta.block.styles?.border_styles?.thickness !== 0
  ) {
    stop('CTA zero-width decorative border configuration mismatch');
  }
  if (
    cta.block.action?.submit !== true ||
    cta.block.action?.type !== 'next_step' ||
    cta.block.action?.properties?.list_id !== EXPECTED_LIST_ID
  ) {
    stop('CTA submit/action/list configuration mismatch');
  }

  cta.block.styles.color = ACCESSIBLE_ORANGE;
  cta.block.styles.hover_background_color = HOVER_ORANGE;
  cta.block.styles.hover_text_color = WHITE;

  const eyebrowPath =
    `steps.${eyebrow.location.stepIndex}.columns.${eyebrow.location.columnIndex}` +
    `.rows.${eyebrow.location.rowIndex}.blocks.${eyebrow.location.blockIndex}` +
    '.properties.content';
  const ctaBasePath =
    `steps.${cta.location.stepIndex}.columns.${cta.location.columnIndex}` +
    `.rows.${cta.location.rowIndex}.blocks.${cta.location.blockIndex}.styles`;
  const allowedDraftDiffs = [
    eyebrowPath,
    `${ctaBasePath}.color`,
    `${ctaBasePath}.hover_background_color`,
    `${ctaBasePath}.hover_text_color`,
  ];

  const actualDraftDiffs = diffLeafPaths(draftBefore, draft);
  const unexpected = actualDraftDiffs.filter(
    (item) => !allowedDraftDiffs.includes(item),
  );
  const missing = allowedDraftDiffs.filter(
    (item) => !actualDraftDiffs.includes(item),
  );
  if (unexpected.length || missing.length) {
    stop(
      `Draft exact-diff allowlist failed; unexpected=${json(unexpected)} ` +
        `missing=${json(missing)}`,
    );
  }

  if (json(liveAfter) !== json(liveBefore)) {
    stop('Live version changed during Draft patch construction');
  }
  assertDraftIdentityAndStructure(draft);
  assertPreservedAccessibilityFixes(draft);

  return {
    definition,
    liveBefore,
    draftBefore,
    draftAfter: draft,
    allowedDraftDiffs,
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16));
}

function luminance(hex) {
  const linear = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function printPlan(plan, attributes, backup) {
  const contrasts = [
    ['Before: orange on white', ORIGINAL_ORANGE, WHITE],
    ['After: accessible orange on white', ACCESSIBLE_ORANGE, WHITE],
    ['After: hover orange on white', HOVER_ORANGE, WHITE],
  ].map(([label, foreground, background]) => ({
    label,
    foreground,
    background,
    ratio: Number(contrastRatio(foreground, background).toFixed(3)),
  }));
  if (contrasts[0].ratio >= 4.5) stop('The expected failing baseline no longer fails');
  if (contrasts.slice(1).some((item) => item.ratio < 4.5)) {
    stop('An approved replacement color does not meet 4.5:1');
  }

  console.log(`Mode: ${APPLY_DRAFT ? 'APPLY-DRAFT' : 'DRY-RUN'}`);
  console.log(`Form: ${FORM_ID} (${attributes.name})`);
  console.log(`Overall status: ${attributes.status}`);
  console.log(`Updated at: ${attributes.updated_at}`);
  console.log(
    `Live: ${plan.liveBefore.id} sha256=${sha256Json(plan.liveBefore)} (protected)`,
  );
  console.log(
    `Draft: ${plan.draftBefore.id} before=${sha256Json(plan.draftBefore)} ` +
      `planned=${sha256Json(plan.draftAfter)}`,
  );
  console.log(`Backup: ${backup.filePath}`);
  console.log(`Backup bytes: ${backup.bytes}`);
  console.log(`Backup sha256: ${backup.sha256}`);
  console.log('Verified Draft step/block inventory:');
  for (const item of EXPECTED_DRAFT_BLOCK_INVENTORY) {
    console.log(
      `  ${item.step} ${item.stepId} / row ${item.rowId} / ` +
        `block ${item.blockId} (${item.type})`,
    );
  }
  console.log('Exact Draft diff allowlist:');
  for (const item of plan.allowedDraftDiffs) console.log(`  ${item}`);
  console.log('Expected values:');
  console.log(`  Eyebrow: ${ORIGINAL_ORANGE} -> ${ACCESSIBLE_ORANGE}`);
  console.log(`  CTA background: ${ORIGINAL_ORANGE} -> ${ACCESSIBLE_ORANGE}`);
  console.log(`  CTA hover background: null -> ${HOVER_ORANGE}`);
  console.log(`  CTA hover text: null -> ${WHITE}`);
  console.log('Contrast checks:');
  for (const item of contrasts) {
    console.log(
      `  ${item.ratio}:1 ${item.foreground} on ${item.background} — ${item.label}`,
    );
  }
  console.log(`Coupon: ${EXPECTED_COUPON} (preserved exactly once)`);
  console.log(`List: ${EXPECTED_LIST_ID} (preserved)`);
  console.log(`Triggers: ${json(EXPECTED_TRIGGERS)} (preserved)`);
  console.log('All non-allowlisted Draft fields are unchanged in the planned definition.');
}

async function fetchForm(apiKey) {
  return apiRequest(
    'GET',
    `forms/${FORM_ID}?fields[form]=id,name,status,ab_test,created_at,updated_at,definition`,
    apiKey,
  );
}

function validateFormDocument(response) {
  if (response.status !== 200) stop(`Fresh GET failed with HTTP ${response.status}`);
  const data = response.data?.data;
  const attributes = data?.attributes;
  if (data?.id !== FORM_ID || data?.type !== 'form') {
    stop('Fresh GET returned the wrong form identity/type');
  }
  if (!attributes?.definition) stop('Fresh GET did not return a form definition');
  if (attributes.name !== FORM_NAME) stop(`Expected form name ${FORM_NAME}`);
  if (attributes.status !== EXPECTED_FORM_STATUS) {
    stop(`Expected overall form status ${EXPECTED_FORM_STATUS}, got ${attributes.status}`);
  }
  if (attributes.ab_test !== false) stop('A/B-tested forms are outside this script');
  return attributes;
}

async function main() {
  validateArguments();

  const apiKey = loadKey('Brands/RDD/.env', 'RDD_FORMS_API_KEY');
  if (!apiKey) stop('RDD_FORMS_API_KEY was not found');

  const pre = await fetchForm(apiKey);
  const attributes = validateFormDocument(pre);
  const backup = createTimestampedBackup(
    pre.data,
    APPLY_DRAFT ? 'apply' : 'dry-run',
  );
  const plan = buildDraftOnlyDefinition(attributes.definition);
  printPlan(plan, attributes, backup);

  if (!APPLY_DRAFT) {
    console.log('\nDRY-RUN VERIFIED — no Klaviyo write was attempted.');
    console.log(
      'A future authorised apply run will perform another fresh GET and create a new ' +
        'pre-PATCH backup before writing.',
    );
    return;
  }

  console.log('\nAUTHORISED DRAFT PATCH — this script contains no publish operation.');
  const payload = {
    data: {
      type: 'form',
      id: FORM_ID,
      attributes: { definition: plan.definition },
    },
  };
  const result = await apiRequest('PATCH', `forms/${FORM_ID}`, apiKey, payload);
  if (result.status !== 200) {
    const summary = json(result.data).slice(0, 800);
    stop(`Draft PATCH failed with HTTP ${result.status}: ${summary}`);
  }

  // Exactly one post-write read. There is no retry and no alternative endpoint.
  const post = await fetchForm(apiKey);
  const postAttributes = validateFormDocument(post);
  const postDefinition = postAttributes.definition;
  const postLive = postDefinition.versions.find(
    (version) => version.id === EXPECTED_LIVE_VERSION_ID,
  );
  const postDraft = postDefinition.versions.find(
    (version) => version.id === EXPECTED_DRAFT_VERSION_ID,
  );
  if (!postLive || !postDraft) stop('Post-PATCH versions were not found');
  if (json(postLive) !== json(plan.liveBefore)) {
    stop('Live version differs after the Draft PATCH');
  }
  if (json(postDraft) !== json(plan.draftAfter)) {
    stop('Stored Draft differs from the reviewed Draft');
  }
  assertDraftIdentityAndStructure(postDraft);
  assertPreservedAccessibilityFixes(postDraft);

  console.log('DRAFT PATCH VERIFIED. Live is unchanged. Nothing was published.');
}

module.exports = {
  buildDraftOnlyDefinition,
  contrastRatio,
  diffLeafPaths,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
