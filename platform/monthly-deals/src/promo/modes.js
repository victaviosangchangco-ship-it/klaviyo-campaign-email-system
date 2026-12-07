'use strict';
// Date-driven promotional modes. Events and dates are configuration (config/promotions.json), never hard-coded rules.
// Times are Australia/Sydney local times; comparisons are done in UTC after explicit conversion.
const PROMO = require('../../config/promotions.json');
const { localToUtcMs, dayStart } = require('../tz');

const MODES = { SPEND_AND_SAVE: 'SPEND_AND_SAVE', LOWEST_PRICE: 'LOWEST_PRICE', NONE: 'NONE' };

function events(config = PROMO, kind = 'spend-and-save') { return (config.events || []).filter((e) => e.kind === kind); }
const bounds = (e, tz) => ({ start: localToUtcMs(e.startsAt, tz), end: localToUtcMs(e.endsAt, tz) });

// goLiveDate: 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm' (Sydney). now: epoch ms (injectable for tests).
function resolveMode({ goLiveDate, month = null, now = Date.now(), config = PROMO } = {}) {
  const tz = config.timezone || 'Australia/Sydney';
  const r = { mode: MODES.NONE, event: null, expiredAtNow: false, reasons: [], goLiveUtc: null };
  if (!goLiveDate) { r.reasons.push('GO_LIVE_DATE_MISSING'); return r; }
  let go; try { go = localToUtcMs(String(goLiveDate).length === 10 ? goLiveDate + 'T00:00' : goLiveDate, tz); } catch (e) { r.reasons.push('GO_LIVE_DATE_INVALID'); return r; }
  r.goLiveUtc = new Date(go).toISOString();
  const evs = events(config);
  const within = evs.find((e) => { const b = bounds(e, tz); return go >= b.start && go < b.end; });
  if (within) { r.mode = MODES.SPEND_AND_SAVE; r.event = within; r.expiredAtNow = now >= bounds(within, tz).end; if (r.expiredAtNow) r.reasons.push('PROMOTION_EXPIRED_AT_NOW'); return r; }
  const ended = evs.filter((e) => go >= bounds(e, tz).end).sort((a, b) => bounds(b, tz).end - bounds(a, tz).end)[0];
  if (ended) {
    r.event = ended;
    const lp = config.lowestPrice || {};
    if (month && (lp.confirmedForMonths || []).includes(month)) r.mode = MODES.LOWEST_PRICE;
    else r.reasons.push('LOWEST_PRICE_NOT_CONFIRMED_FOR_MONTH');
    return r;
  }
  r.reasons.push('NO_EVENT_COVERS_GO_LIVE_DATE');
  return r;
}

// Spend & Save message for one brand. null for STACK or any brand without a threshold.
function spendAndSaveMessage({ brand, event, items = [] }) {
  const t = event && event.thresholds && event.thresholds[brand];
  if (!t) return null;
  const text = String(event.copy.template).replace('{spend}', t.spend).replace('{save}', t.save);
  const excludedShown = items.filter((i) => i.brand === brand && i.ssExclude && i.status === 'OK').map((i) => i.sku);
  const excludedAll = items.filter((i) => i.brand === brand && i.ssExclude && i.tier !== 'EXCLUDE').map((i) => i.sku);
  return { text: excludedShown.length ? `${text} ${event.copy.exclusionNote}` : text, approved: event.copy.approved === true, thresholds: t, excludedShown, excludedAll };
}

const eligibleForLowestPrice = (it) => it.lowestPriceLabel === true && it.maxDiscount > 0;

// Lowest Price wording only for eligible SKUs, only with compliance-approved wording. Never assumed for a month.
function lowestPriceMessage({ items = [], config = PROMO, decisions = {} }) {
  const lp = config.lowestPrice || {};
  const shown = items.filter((i) => i.status === 'OK');
  const ineligible = shown.filter((i) => !eligibleForLowestPrice(i)).map((i) => i.sku);
  const approver = decisions._global && decisions._global.complianceApproval && decisions._global.complianceApproval.approver;
  return { text: lp.approvedWording || null, approved: !!(lp.approvedWording && approver), ineligible, usable: !!(lp.approvedWording && approver && ineligible.length === 0 && shown.length) };
}

module.exports = { MODES, resolveMode, spendAndSaveMessage, lowestPriceMessage, eligibleForLowestPrice, events, bounds };
