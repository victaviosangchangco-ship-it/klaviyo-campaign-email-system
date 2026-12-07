'use strict';
// Campaign calendar validation for Monthly Deals rows. VALIDATES ONLY: it never creates, edits or writes a calendar entry.
// A row is a plain object shaped like the production calendar service fields (campaign_id, brand, cadence, scheduled_date, subject_line, ...).
const { parseCampaignId, campaignId, cadenceFromId } = require('../period');
const { resolveMode } = require('../promo/modes');
const { localToUtcMs } = require('../tz');

const BRANDS = ['RDD', 'SS', 'SC'];
const iss = (severity, code, detail) => ({ severity, code, detail });

function validateCalendarRow(row, { decisions = {}, now = Date.now(), config } = {}) {
  const issues = [];
  const g = decisions._global || {};
  const id = parseCampaignId(row && row.campaign_id);
  if (!row) return { ok: false, issues: [iss('error', 'ROW_MISSING', 'no calendar row')] };
  if (!id) issues.push(iss('error', 'CAMPAIGN_ID_FORMAT', `"${row.campaign_id}" is not <BRAND>-<YYYY>-MDEAL-<MM>`));
  if (!BRANDS.includes(row.brand)) issues.push(iss('error', 'BRAND_INVALID', `brand "${row.brand}" is not RDD, SS or SC`));
  if (id && row.brand && id.brand !== row.brand) issues.push(iss('error', 'BRAND_ID_MISMATCH', `campaign id brand ${id.brand} differs from row brand ${row.brand}`));
  const cadence = row.cadence || cadenceFromId(row.campaign_id);
  if (cadence !== 'monthly-deals') issues.push(iss('error', 'CADENCE_NOT_MONTHLY_DEALS', `cadence resolves to ${cadence}`));
  // scheduled date: valid, Sydney, in the id's month, consistent with the recorded go-live date
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(String(row.scheduled_date || ''));
  if (!m) issues.push(iss('error', 'SCHEDULED_DATE_INVALID', `"${row.scheduled_date}"`));
  else {
    if (id && (+m[1] !== id.year || +m[2] !== id.month)) issues.push(iss('error', 'DATE_OUTSIDE_CAMPAIGN_MONTH', 'scheduled date is not in the campaign id month'));
    if (g.month && id && g.month !== `${id.year}-${String(id.month).padStart(2, '0')}`) issues.push(iss('error', 'ID_MONTH_DIFFERS_FROM_DECISION_MONTH', 'campaign id month differs from decisions month'));
    if (g.goLiveDate && String(row.scheduled_date).slice(0, 10) !== g.goLiveDate) issues.push(iss('error', 'DATE_DIFFERS_FROM_GO_LIVE', 'calendar date differs from the recorded go-live date'));
    try { if (localToUtcMs(m[4] ? row.scheduled_date : row.scheduled_date + 'T00:00') < now) issues.push(iss('warning', 'DATE_IN_THE_PAST', 'scheduled date has already passed')); } catch (e) { /* invalid already reported */ }
    const mode = resolveMode({ goLiveDate: String(row.scheduled_date).slice(0, 10), month: g.month, now, config });
    if (mode.mode === 'SPEND_AND_SAVE' && mode.expiredAtNow) issues.push(iss('error', 'PROMOTION_EXPIRED', 'the Spend and Save event expired before now'));
    if (mode.mode === 'NONE') issues.push(iss('warning', 'NO_PROMOTION_MODE', (mode.reasons || []).join(', ')));
  }
  // content and audience
  if (!String(row.subject_line || '').trim()) issues.push(iss('error', 'SUBJECT_MISSING', 'subject line is empty'));
  else if (/[%$]|lowest price|spend\s*&?\s*save/i.test(row.subject_line) && !g.subjectClaimsApproved) issues.push(iss('warning', 'SUBJECT_CLAIM_UNAPPROVED', 'subject line carries a price or promotion claim that is not recorded as approved'));
  if (!String(row.preview_text || '').trim()) issues.push(iss('error', 'PREVIEW_TEXT_MISSING', 'preview text is empty'));
  else if (String(row.preview_text).trim().toLowerCase() === String(row.subject_line || '').trim().toLowerCase()) issues.push(iss('error', 'PREVIEW_EQUALS_SUBJECT', 'preview text must not duplicate the subject'));
  if (!row.audience_type || !(row.audience_name || row.audience_id)) issues.push(iss('error', 'AUDIENCE_MISSING', 'audience type and a list or segment name or id are required'));
  if (row.status && !['pending', ''].includes(String(row.status).toLowerCase())) issues.push(iss('error', 'STATUS_NOT_PENDING', `status "${row.status}" cannot resolve automatically`));
  return { ok: !issues.some((i) => i.severity === 'error'), issues };
}

// One Monthly Deals row per brand per month.
function validateCalendar(rows, opts = {}) {
  const issues = []; const seen = new Map();
  for (const r of rows) {
    const k = `${r.brand}|${(parseCampaignId(r.campaign_id) || {}).year}-${(parseCampaignId(r.campaign_id) || {}).month}`;
    if (seen.has(k)) issues.push(iss('error', 'DUPLICATE_BRAND_MONTH', `${r.campaign_id} repeats ${seen.get(k)}`)); else seen.set(k, r.campaign_id);
    for (const i of validateCalendarRow(r, opts).issues) issues.push({ ...i, row: r.campaign_id });
  }
  return { ok: !issues.some((i) => i.severity === 'error'), issues };
}

module.exports = { validateCalendarRow, validateCalendar, campaignId };
