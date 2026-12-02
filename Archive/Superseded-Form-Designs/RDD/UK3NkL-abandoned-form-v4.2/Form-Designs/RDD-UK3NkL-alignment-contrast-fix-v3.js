/**
 * RDD UK3NkL — Draft-only alignment and contrast fix v3
 *
 * Safety properties:
 * - Targets the existing draft version only.
 * - Returns every live version byte-for-byte unchanged in the full definition.
 * - Never creates, publishes, unpublishes, activates, or duplicates a form.
 * - Has no fallback endpoint or retry strategy.
 * - Defaults to preview-only. A PATCH requires BOTH --apply-draft and the
 *   explicit --approval=UK3NkL:draft-only scope gate.
 *
 * This file is prepared for an authorised Production Deploy workflow. Do not
 * use the apply mode to route around a denied deployment permission.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const PROJECT_ROOT = 'C:\\Users\\Win11\\Desktop\\Klaviyo Campaign Email System';
const FORM_ID = 'UK3NkL';
const API_REVISION = '2026-10-15';
const EXPECTED_LIVE_VERSION_ID = 29272589;
const EXPECTED_DRAFT_VERSION_ID = 29241340;
const EXPECTED_LIST_ID = 'SgePwp';
const EXPECTED_COUPON = 'RDDWELCOME10';
const ACCESSIBLE_ORANGE = '#b55409';
const APPLY_DRAFT = process.argv.includes('--apply-draft');
const REQUIRED_APPROVAL_VALUE = `${FORM_ID}:draft-only`;
const APPROVAL_VALUE = process.argv
  .find((argument) => argument.startsWith('--approval='))
  ?.slice('--approval='.length);
const BACKUP_DIRECTORY = path.join(
  PROJECT_ROOT,
  'Brands',
  'RDD',
  'Campaigns',
  'Automation',
  'Review',
  'Backups',
);

const CODE_BEFORE =
  'font-size:26px;font-weight:800;letter-spacing:3px;color:#f47c20';
const CODE_AFTER =
  'font-size:18px;font-size:clamp(17px,5vw,22px);font-weight:800;' +
  'letter-spacing:1px;letter-spacing:clamp(0.5px,0.4vw,2px);' +
  `color:${ACCESSIBLE_ORANGE};display:inline-block;max-width:100%;white-space:nowrap`;

const CONTAINER_BEFORE =
  'border:2px dashed #f47c20;border-radius:6px;padding:14px 20px;' +
  'text-align:center;margin:0 auto 14px;max-width:260px;background:#fff8f0;';
const CONTAINER_AFTER =
  'border:2px dashed #f47c20;border-radius:6px;padding:12px;' +
  'text-align:center;margin:0 auto 14px;max-width:260px;background:#fff8f0;' +
  'box-sizing:border-box;';

function stop(message) {
  throw new Error(`STOP: ${message}`);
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
  if (!['GET', 'PATCH'].includes(method)) {
    stop(`Method ${method} is not allowed by this Draft-only script`);
  }
  if (method === 'PATCH' && !APPLY_DRAFT) {
    stop('PATCH requested without --apply-draft');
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
            // Keep the raw response for a bounded error summary.
          }
          resolve({ status: response.statusCode, data });
        });
      },
    );
    request.on('error', reject);
    request.end(bodyString || undefined);
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function json(value) {
  return JSON.stringify(value);
}

function sha256(value) {
  return crypto.createHash('sha256').update(json(value)).digest('hex');
}

function sha256Text(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function createFreshBackup(formDocument) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(
    BACKUP_DIRECTORY,
    `RDD-${FORM_ID}-pre-draft-update-${timestamp}.json`,
  );
  const content = `${JSON.stringify(formDocument, null, 2)}\n`;

  fs.mkdirSync(BACKUP_DIRECTORY, { recursive: true });
  fs.writeFileSync(filePath, content, { encoding: 'utf8', flag: 'wx' });

  const persisted = fs.readFileSync(filePath, 'utf8');
  if (persisted !== content) stop('Fresh backup read-back verification failed');

  return {
    filePath,
    sha256: sha256Text(persisted),
    bytes: Buffer.byteLength(persisted),
  };
}

function getVersions(definition, status) {
  return definition.versions.filter((version) => version.status === status);
}

function forEachBlock(version, visitor) {
  for (const [stepIndex, step] of version.steps.entries()) {
    for (const [columnIndex, column] of step.columns.entries()) {
      for (const [rowIndex, row] of column.rows.entries()) {
        for (const [blockIndex, block] of row.blocks.entries()) {
          visitor(block, step, { stepIndex, columnIndex, rowIndex, blockIndex });
        }
      }
    }
  }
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

function diffLeafPaths(before, after, basePath = '') {
  if (json(before) === json(after)) return [];

  const beforeIsObject = before !== null && typeof before === 'object';
  const afterIsObject = after !== null && typeof after === 'object';
  if (!beforeIsObject || !afterIsObject || Array.isArray(before) !== Array.isArray(after)) {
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

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16));
}

function luminance(hex) {
  const linear = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928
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

// Arial Bold advance widths in 1/1000 em for the exact coupon characters.
// This is a deterministic CSS-box safety calculation, not a screenshot claim.
const ARIAL_BOLD_WIDTHS = {
  R: 722,
  D: 722,
  W: 944,
  E: 667,
  L: 556,
  C: 722,
  O: 778,
  M: 833,
  '1': 556,
  '0': 556,
};

function couponTextWidth(fontSize, letterSpacing) {
  const glyphUnits = [...EXPECTED_COUPON].reduce(
    (sum, character) => sum + ARIAL_BOLD_WIDTHS[character],
    0,
  );
  return (glyphUnits / 1000) * fontSize + EXPECTED_COUPON.length * letterSpacing;
}

function responsiveChecks() {
  return [
    { viewport: 320, fontSize: 17, letterSpacing: 1.28, innerWidth: 204 },
    { viewport: 375, fontSize: 18.75, letterSpacing: 1.5, innerWidth: 232 },
    { viewport: 768, fontSize: 22, letterSpacing: 2, innerWidth: 232 },
  ].map((item) => {
    const textWidth = couponTextWidth(item.fontSize, item.letterSpacing);
    return {
      ...item,
      textWidth: Number(textWidth.toFixed(2)),
      spareWidth: Number((item.innerWidth - textWidth).toFixed(2)),
      fits: textWidth <= item.innerWidth,
    };
  });
}

function buildDraftOnlyDefinition(sourceDefinition) {
  const liveVersions = getVersions(sourceDefinition, 'live');
  const draftVersions = getVersions(sourceDefinition, 'draft');

  if (liveVersions.length !== 1 || draftVersions.length !== 1) {
    stop(
      `Expected exactly one live and one draft version; found ${liveVersions.length} live and ${draftVersions.length} draft`,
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

  const definition = clone(sourceDefinition);
  const draft = definition.versions.find((version) => version.id === draftBefore.id);

  if (!draft) stop('The existing draft version ID was not preserved in the clone');
  if (countCoupon(draft) !== 1) {
    stop(`Expected one ${EXPECTED_COUPON} block in the draft`);
  }
  if (json(collectListIds(draft)) !== json([EXPECTED_LIST_ID])) {
    stop(`Draft list routing is not exactly ${EXPECTED_LIST_ID}`);
  }

  const triggersBefore = clone(draft.triggers);
  const listIdsBefore = collectListIds(draft);
  const allowedDraftDiffs = new Set(['styles.rich_text_styles.link.color']);
  let couponBlockCount = 0;
  let privacyBlockCount = 0;

  if (draft.styles?.rich_text_styles?.link?.color !== '#777777') {
    stop('Expected draft rich-text link color #777777 was not found');
  }
  draft.styles.rich_text_styles.link.color = '#595959';

  forEachBlock(draft, (block, step, location) => {
    if (block.type !== 'html_text') return;

    const original = block.properties?.content || '';
    let updated = original;
    const blockPath =
      `steps.${location.stepIndex}.columns.${location.columnIndex}.rows.${location.rowIndex}` +
      `.blocks.${location.blockIndex}`;

    if (original.includes(EXPECTED_COUPON)) {
      couponBlockCount += 1;
      if (!updated.includes(CODE_BEFORE)) stop('Expected coupon-code CSS was not found');
      if (!updated.includes(CONTAINER_BEFORE)) stop('Expected coupon container CSS was not found');
      if (!updated.includes('color:#999999;text-align:center')) {
        stop('Expected coupon fine-print color was not found');
      }
      if (json(block.styles?.padding) !== json({ left: 6, right: 6, top: 10, bottom: 10 })) {
        stop('Expected original coupon block padding was not found');
      }

      updated = updated.replace(CODE_BEFORE, CODE_AFTER);
      updated = updated.replace(CONTAINER_BEFORE, CONTAINER_AFTER);
      updated = updated.replace(
        'color:#999999;text-align:center',
        'color:#767676;text-align:center',
      );
      block.styles.padding = { left: 8, right: 8, top: 10, bottom: 10 };
      allowedDraftDiffs.add(`${blockPath}.properties.content`);
      allowedDraftDiffs.add(`${blockPath}.styles.padding.left`);
      allowedDraftDiffs.add(`${blockPath}.styles.padding.right`);
    }

    if (step.name === 'Main' && original.includes('Privacy Policy')) {
      privacyBlockCount += 1;
      if (!updated.includes('color:#999999')) stop('Expected privacy text color was not found');
      if (!updated.includes('color:#777777')) stop('Expected privacy link color was not found');
      updated = updated.replace('color:#999999', 'color:#767676');
      updated = updated.replace('color:#777777', 'color:#595959');
      allowedDraftDiffs.add(`${blockPath}.properties.content`);
    }

    block.properties.content = updated;
  });

  if (couponBlockCount !== 1 || privacyBlockCount !== 1) {
    stop(
      `Expected one coupon and one privacy block; found ${couponBlockCount} and ${privacyBlockCount}`,
    );
  }

  const liveAfter = definition.versions.find((version) => version.id === liveBefore.id);
  if (json(liveAfter) !== json(liveBefore)) stop('Live version changed during patch construction');
  if (json(draft.triggers) !== json(triggersBefore)) stop('Draft triggers changed');
  if (json(collectListIds(draft)) !== json(listIdsBefore)) stop('Draft list routing changed');
  if (countCoupon(draft) !== 1) stop('Coupon code count changed');
  if (draft.name !== draftBefore.name) stop('Draft branding/name changed');

  const actualDraftDiffs = diffLeafPaths(draftBefore, draft);
  const unexpectedDraftDiffs = actualDraftDiffs.filter((item) => !allowedDraftDiffs.has(item));
  const missingDraftDiffs = [...allowedDraftDiffs].filter((item) => !actualDraftDiffs.includes(item));
  if (unexpectedDraftDiffs.length || missingDraftDiffs.length) {
    stop(
      `Draft diff allowlist failed; unexpected=${json(unexpectedDraftDiffs)} ` +
        `missing=${json(missingDraftDiffs)}`,
    );
  }

  return {
    definition,
    liveBefore,
    draftBefore,
    draftAfter: draft,
  };
}

function printQaSummary(plan, formAttributes) {
  const checks = responsiveChecks();
  if (checks.some((check) => !check.fits)) stop('Responsive width calculation failed');

  const contrasts = [
    ['Coupon on #fff8f0', ACCESSIBLE_ORANGE, '#fff8f0'],
    ['Coupon on white', ACCESSIBLE_ORANGE, '#ffffff'],
    ['Fine print on white', '#767676', '#ffffff'],
    ['Privacy link on white', '#595959', '#ffffff'],
  ].map(([label, foreground, background]) => ({
    label,
    foreground,
    background,
    ratio: Number(contrastRatio(foreground, background).toFixed(3)),
  }));

  if (contrasts.some((item) => item.ratio < 4.5)) {
    stop('One or more intended normal-text contrast pairs are below 4.5:1');
  }

  console.log(`Form: ${FORM_ID} (${formAttributes.name})`);
  console.log(`Overall status: ${formAttributes.status}`);
  console.log(`Live version: ${plan.liveBefore.id} sha256=${sha256(plan.liveBefore)}`);
  console.log(`Draft version: ${plan.draftBefore.id}`);
  console.log(`Coupon: ${EXPECTED_COUPON} (preserved)`);
  console.log(`List: ${EXPECTED_LIST_ID} (preserved)`);
  console.log(`Triggers: ${json(plan.draftBefore.triggers)} (preserved)`);
  console.log('Responsive checks:');
  for (const check of checks) {
    console.log(
      `  ${check.viewport}px: text ${check.textWidth}px / inner ${check.innerWidth}px; ` +
        `${check.spareWidth}px spare`,
    );
  }
  console.log('Contrast checks:');
  for (const item of contrasts) {
    console.log(
      `  ${item.ratio}:1 ${item.foreground} on ${item.background} — ${item.label}`,
    );
  }
}

async function main() {
  if (APPLY_DRAFT && APPROVAL_VALUE !== REQUIRED_APPROVAL_VALUE) {
    stop(
      `Apply mode requires --approval=${REQUIRED_APPROVAL_VALUE}`,
    );
  }

  const apiKey = loadKey('Brands/RDD/.env', 'RDD_FORMS_API_KEY');
  if (!apiKey) stop('RDD_FORMS_API_KEY was not found');

  const pre = await apiRequest(
    'GET',
    `forms/${FORM_ID}?fields[form]=id,name,status,ab_test,definition`,
    apiKey,
  );
  if (pre.status !== 200) stop(`Fresh GET failed with HTTP ${pre.status}`);

  const attributes = pre.data?.data?.attributes;
  if (!attributes?.definition) stop('Fresh GET did not return a form definition');
  if (attributes.ab_test !== false) stop('A/B-tested forms are outside this change');
  if (attributes.status !== 'live') stop(`Expected overall form status live, got ${attributes.status}`);

  const plan = buildDraftOnlyDefinition(attributes.definition);
  printQaSummary(plan, attributes);

  if (!APPLY_DRAFT) {
    console.log('\nPREVIEW ONLY — no Klaviyo write was attempted.');
    console.log('The full definition is ready in memory with only the existing draft modified.');
    return;
  }

  const backup = createFreshBackup(pre.data);
  console.log(`\nFresh pre-PATCH backup: ${backup.filePath}`);
  console.log(`Backup bytes: ${backup.bytes}`);
  console.log(`Backup sha256: ${backup.sha256}`);
  console.log('\nAUTHORISED DRAFT PATCH — no publish action exists in this script.');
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

  // One post-write read. No retry and no alternative endpoint.
  const post = await apiRequest(
    'GET',
    `forms/${FORM_ID}?fields[form]=id,name,status,ab_test,definition`,
    apiKey,
  );
  if (post.status !== 200) stop(`Post-PATCH GET failed with HTTP ${post.status}`);

  const postAttributes = post.data?.data?.attributes;
  const postLive = postAttributes.definition.versions.find(
    (version) => version.id === plan.liveBefore.id,
  );
  const postDraft = postAttributes.definition.versions.find(
    (version) => version.id === plan.draftBefore.id,
  );

  if (postAttributes.status !== 'live') stop('Overall form status changed unexpectedly');
  if (json(postLive) !== json(plan.liveBefore)) stop('Live version differs after Draft PATCH');
  if (json(postDraft) !== json(plan.draftAfter)) stop('Stored draft differs from the reviewed draft');
  if (collectListIds(postDraft).join(',') !== EXPECTED_LIST_ID) stop('List routing changed');
  if (json(postDraft.triggers) !== json(plan.draftBefore.triggers)) stop('Triggers changed');
  if (countCoupon(postDraft) !== 1) stop('Coupon code was not preserved exactly once');

  console.log('DRAFT PATCH VERIFIED. Live version remains unchanged. Nothing was published.');
}

module.exports = {
  buildDraftOnlyDefinition,
  contrastRatio,
  responsiveChecks,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

