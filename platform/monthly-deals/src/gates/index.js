'use strict';
// Approval and deployment gates. READY TO SEND requires EVERY gate to pass. Any failure keeps the email REVIEW ONLY.
// Gates only read; none changes data. There is no deployment, scheduling or sending code anywhere in this module.
const { stripReviewOnly, detectPlaceholders } = require('../render/placeholders');
const { MODES, bounds } = require('../promo/modes');
const { campaignId } = require('../period');
const { dayStart } = require('../tz');
const { heroStatus } = require('../assets/hero');
const { validateCalendarRow } = require('../calendar/validate');
const { validatePriceEvidence } = require('../pricing/provider');

const G = (d) => d._global || {};
const gate = (id, label, pass, detail) => ({ id, label, pass: !!pass, detail });

function evaluateGates({ brand, items, html, decisions = {}, provenance = {}, modeInfo = {}, promo = null, config = require('../../config/promotions.json'), qa = null, now = Date.now(), hosted = {}, offer = null, applied = [], priceEvidence = null }) {
  const g = G(decisions);
  const shown = items.filter((i) => i.status === 'OK');
  const notVerified = items.filter((i) => i.tier !== 'COMMERCIALLY_VERIFIED' && i.tier !== 'EXCLUDE');
  const out = [];

  out.push(gate('G01_SOURCE_APPROVAL', 'Source list approved and recorded', g.sourceApproval && g.sourceApproval.by && g.sourceApproval.date, 'needs decisions._global.sourceApproval {by,date}'));
  out.push(gate('G02_PRODUCT_VERIFICATION', 'Every listed product verified (none on hold, pending or price-matched only)', notVerified.length === 0, notVerified.length ? 'unverified: ' + notVerified.map((i) => `${i.sku}:${i.tier}`).join(', ') : 'all verified or excluded'));
  const badPricing = shown.filter((i) => i.tier !== 'COMMERCIALLY_VERIFIED' || (i.commercialBlockers || []).length);
  out.push(gate('G03_PRICING_CONFIRMATION', 'Prices confirmed against the price of record', shown.length > 0 && badPricing.length === 0, shown.length === 0 ? 'no product would be shown' : badPricing.length ? 'blockers on: ' + badPricing.map((i) => i.sku).join(', ') : 'confirmed'));
  const unapproved = shown.filter((i) => !(decisions[i.sku] && decisions[i.sku].labelApproved === true));
  out.push(gate('G04_DISCOUNT_LABEL_APPROVAL', 'Every shown % label approved', shown.length > 0 && unapproved.length === 0, unapproved.length ? 'unapproved: ' + unapproved.map((i) => i.sku).join(', ') : 'approved'));

  // Promotion validity
  let pv = false, pvd = '';
  const tz = config.timezone;
  if (!g.goLiveDate || !g.offerEnd) pvd = 'go-live date and offer end date must both be recorded';
  else if (modeInfo.mode === MODES.SPEND_AND_SAVE) {
    const ev = modeInfo.event, b = bounds(ev, tz);
    const offerEndUtc = dayStart(g.offerEnd) + 24 * 3600 * 1000 - 60000; // end of the offer day
    if (ev.verified !== true) pvd = `event ${ev.id} expiry not verified`;
    else if (modeInfo.expiredAtNow) pvd = `event ${ev.id} has expired`;
    else if (offerEndUtc > b.end) pvd = 'offer end is later than the promotion expiry';
    else pv = true;
  } else if (modeInfo.mode === MODES.LOWEST_PRICE) pv = true, pvd = 'lowest price mode (needs compliance gate)';
  else pvd = 'no promotion mode resolved: ' + (modeInfo.reasons || []).join(', ');
  out.push(gate('G05_PROMOTION_VALIDITY', 'Promotion valid for the send window, exact expiry verified', pv, pvd));

  const coded = items.filter((i) => i.status === 'OK' && i.emailCode);
  out.push(gate('G06_COUPON_ELIGIBILITY', 'Email-only code verified and the offer component valid (or no code used)', coded.length === 0 || !!(g.couponVerified && g.couponVerified[brand] === true && offer && offer.visible), coded.length ? 'codes present: needs decisions._global.couponVerified.' + brand + ' and a complete approved emailOffer record' + (offer && !offer.visible ? ' (' + offer.reasons.join(', ') + ')' : '') : 'no email code on any shown product; offer component hidden'));

  let cw = false, cwd = '';
  if (modeInfo.mode === MODES.SPEND_AND_SAVE) { cw = !!(promo && promo.approved); cwd = promo ? (promo.approved ? 'approved' : 'Spend and Save wording not approved') : 'no message built (STACK or missing threshold)'; }
  else if (modeInfo.mode === MODES.LOWEST_PRICE) { cw = !!(promo && promo.approved && promo.usable); cwd = cw ? 'approved' : 'lowest price wording needs compliance approval and eligible SKUs only'; }
  else { cw = false; cwd = 'no promotion wording resolved'; }
  out.push(gate('G07_COMPLIANCE_WORDING', 'Promotional wording approved', cw, cwd));

  const lowStock = shown.filter((i) => !i.live || !(i.live.inventory > 0) || i.live.storefrontStatus !== 200);
  out.push(gate('G08_STOCK_AVAILABILITY', 'Shown products in stock and buyable', shown.length > 0 && lowStock.length === 0, lowStock.length ? 'check: ' + lowStock.map((i) => i.sku).join(', ') : 'in stock'));

  const cr = g.calendarRow && g.calendarRow[brand];
  const expectedId = campaignId(brand, g.month);
  const cv = cr ? validateCalendarRow(cr, { decisions, now, config }) : null;
  out.push(gate('G09_CALENDAR_READINESS', 'Calendar row valid: id, date, cadence, subject, preview, audience', !!(cv && cv.ok && expectedId && cr.campaign_id === expectedId), cv ? (cv.ok ? 'valid' : 'issues: ' + cv.issues.filter((i) => i.severity === 'error').map((i) => i.code).join(', ')) : 'needs decisions._global.calendarRow.' + brand + ' (a full row with campaign_id ' + (expectedId || '<BRAND>-<YYYY>-MDEAL-<MM>') + ')'));

  out.push(gate('G10_TECHNICAL_QA', 'Technical QA passed and real email-client tests recorded', !!(qa && qa.pass === true && g.emailClientTests === true), 'needs a passing QA result and decisions._global.emailClientTests=true (browser QA is not email-client QA)'));

  const ap = g.approval && g.approval[brand];
  out.push(gate('G11_HUMAN_APPROVAL', 'Independent human approval recorded (reviewer is not the author)', !!(ap && ap.reviewer && ap.author && ap.reviewer !== ap.author && ap.date), 'needs decisions._global.approval.' + brand + ' {author,reviewer,date}'));

  const ph = detectPlaceholders(stripReviewOnly(html || ''));
  out.push(gate('G12_NO_PLACEHOLDERS', 'No placeholders, unresolved tokens or review annotations', ph.total === 0, `ph spans ${ph.phSpans}, tokens ${ph.unresolvedTokens.length}, hash links ${ph.hashLinks}`));

  out.push(gate('G13_NOT_FIXTURE_DATA', 'Data is not a fixture or sample', provenance.fixture !== true, provenance.fixture ? 'source is flagged as fixture' : 'real source'));
  out.push(gate('G14_DEPLOYMENT_PROTECTION', 'Deployment disabled; READY never triggers a send', config.deployment && config.deployment.enabled === false, 'deployment must remain disabled in this module'));
  const dp = decisions.brands && decisions.brands[brand];
  out.push(gate('G15_DEAL_PAGE', 'Deal page URL verified (HTTP 200) and applied to the email', !!(dp && dp.dealPageUrl && dp.dealPageVerified && dp.dealPageVerified.httpStatus === 200 && applied.some((a) => a.startsWith('deal_page'))), dp && dp.dealPageUrl ? 'url recorded; needs dealPageVerified.httpStatus 200 and an applied link' : 'no Deal page URL recorded'));
  const hs = heroStatus(hosted, brand);
  out.push(gate('G16_HERO_ASSET', 'Hosted, versioned, verified hero image', hs.ok, hs.detail));
  // Price evidence: when the website is the recorded price authority, the evidence must be fresh and cover every shown product.
  const authority = g.priceAuthority && g.priceAuthority.source;
  if (authority === 'website') { const v = validatePriceEvidence(priceEvidence, { now, skus: shown.map((i) => i.sku) }); out.push(gate('G17_PRICE_EVIDENCE', 'Current website prices fetched, fresh (24 hours) and covering every shown product', v.ok, v.ok ? `fresh (${v.ageHours} hours old)` : v.problems.join(', ') + (v.missing.length ? ' missing: ' + v.missing.join(', ') : ''))); }
  else out.push(gate('G17_PRICE_EVIDENCE', 'Price authority recorded and website price evidence fresh', false, 'no website price authority recorded in decisions._global.priceAuthority (the workbook price would be used)'));
  return out;
}

module.exports = { evaluateGates };
