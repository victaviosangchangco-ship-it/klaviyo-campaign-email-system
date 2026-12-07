// ---------------------------------------------------------------------------
// manual-brief.js — manually planned Weekly campaign for a brand WITHOUT a
// configured Lark calendar (today: SectorCare).
//
// Turns a hand-written JSON brief into the same normalised campaign record the
// Calendar Service returns, so the existing pipeline (product validation, brand
// Weekly master, QA, draft-only boundary) runs unchanged. It never reads or
// writes Lark and is REFUSED for brands that have a configured calendar.
// ---------------------------------------------------------------------------

'use strict';

const fs = require('fs');
const path = require('path');
const { ApprovalRequired } = require('../../common/errors');
const { normalizeCampaign } = require('./calendar-service');
const { isoWeekId } = require('./adapter');

const REQUIRED = ['send_date', 'subject_line', 'key_topic', 'product_categories'];
const OPTIONAL = ['campaign_id', 'brand', 'campaign_name', 'preview_text', 'tone', 'notes', 'product_count', 'topic_category_slug', 'audience_note'];
const PROMO_FIELDS = ['promo_code', 'promo_text', 'promotion'];

function configuredCalendarBrands(repoRoot) {
  const raw = JSON.parse(fs.readFileSync(path.join(repoRoot, 'config', 'lark-calendar.json'), 'utf8'));
  return Object.keys((raw && raw.calendars) || {}).map((b) => b.toUpperCase());
}

function text(brief, key) {
  const v = brief[key];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

function loadManualBrief({ file, brandCode, repoRoot, configuredBrands = null }) {
  const brand = String(brandCode || '').toUpperCase();
  if (!file) throw new ApprovalRequired('--brief requires a path to the manual campaign brief (JSON).');
  const configured = configuredBrands || configuredCalendarBrands(repoRoot);
  if (configured.includes(brand)) {
    throw new ApprovalRequired(
      `--brief is only for brands without a configured Lark calendar. ${brand} has one — use "Run this campaign: <Campaign ID>".`
    );
  }
  const abs = path.isAbsolute(file) ? file : path.resolve(process.cwd(), file);
  if (!fs.existsSync(abs)) throw new ApprovalRequired(`Manual brief not found: ${file}`);
  let brief;
  try { brief = JSON.parse(fs.readFileSync(abs, 'utf8')); } catch (e) {
    throw new ApprovalRequired(`Manual brief is not valid JSON: ${e.message}`);
  }
  if (!brief || typeof brief !== 'object' || Array.isArray(brief)) {
    throw new ApprovalRequired('Manual brief must be a JSON object.');
  }

  const errors = [];
  const keys = Object.keys(brief).filter((k) => !k.startsWith('_'));
  for (const k of keys) {
    if (PROMO_FIELDS.includes(k)) errors.push(`"${k}" is not supported: manual briefs cover regular Weekly campaigns only (no promotion).`);
    else if (!REQUIRED.includes(k) && !OPTIONAL.includes(k)) errors.push(`unknown field "${k}".`);
  }
  for (const k of REQUIRED) if (!text(brief, k)) errors.push(`"${k}" is required.`);
  if (brief.brand && String(brief.brand).toUpperCase() !== brand) errors.push(`"brand" (${brief.brand}) does not match --brand ${brand}.`);

  const sendDate = text(brief, 'send_date');
  if (sendDate && (!/^\d{4}-\d{2}-\d{2}$/.test(sendDate) || Number.isNaN(Date.parse(sendDate + 'T00:00:00Z')))) {
    errors.push('"send_date" must be a valid YYYY-MM-DD date.');
  }
  // Default id SC-<year>-<ISO week> matches the hero-banner filename anchor (sc-<year>-<week>-...).
  const defaultId = sendDate && !Number.isNaN(Date.parse(sendDate + 'T00:00:00Z'))
    ? `${brand}-${isoWeekId(new Date(sendDate + 'T00:00:00Z')).replace('-W', '-')}`
    : null;
  const campaignId = text(brief, 'campaign_id') || defaultId;
  if (campaignId && !new RegExp(`^${brand}-[A-Za-z0-9._-]+$`).test(campaignId)) {
    errors.push(`"campaign_id" must start with "${brand}-" and use letters, numbers, dot, dash or underscore.`);
  }
  if (brief.product_count != null && !(Number.isInteger(brief.product_count) && brief.product_count > 0)) {
    errors.push('"product_count" must be a positive integer.');
  }
  if (errors.length) {
    throw new ApprovalRequired('Manual brief rejected:\n  - ' + errors.join('\n  - '));
  }

  return normalizeCampaign({
    campaign_id: campaignId,
    brand,
    cadence: 'weekly',
    topic_category_slug: text(brief, 'topic_category_slug') || 'product-insights',
    campaign_name: text(brief, 'campaign_name') || text(brief, 'subject_line'),
    topic_category: text(brief, 'product_categories'),
    subject_line: text(brief, 'subject_line'),
    preview_text: text(brief, 'preview_text'),
    send_date: sendDate,
    promotion: null,
    key_topic: text(brief, 'key_topic'),
    tone: text(brief, 'tone'),
    notes: text(brief, 'notes'),
    product_count: brief.product_count == null ? null : brief.product_count,
    status: 'pending',
    manual_brief: true,
    brief_path: path.relative(repoRoot, abs).split(path.sep).join('/'),
  });
}

module.exports = { loadManualBrief, configuredCalendarBrands, REQUIRED, OPTIONAL };
