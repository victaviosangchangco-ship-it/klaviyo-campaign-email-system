'use strict';
// Optional email-only offer component. HIDDEN unless every condition holds; it never invents or infers a code.
//   1. At least one SHOWN product has a non-blank value in the workbook's "Email code" column (Playbook PB-18: the discount comes from that column).
//   2. decisions.emailOffer[BRAND] is a complete approved record (code, copy, dates, approver, couponVerified === true).
//   3. The code matches the allowed pattern and is not a reserved Black Friday code.
// The wording shown is the approved `copy` verbatim; the module composes no discount claim of its own.
const CFG = require('../../config/offers.json');
const { dayStart } = require('../tz');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function evaluateOffer({ brand, items = [], decisions = {}, config = CFG }) {
  const reasons = [];
  const rec = decisions.emailOffer && decisions.emailOffer[brand];
  const supported = items.filter((i) => i.brand === brand && i.status === 'OK' && i.emailCode && String(i.emailCode).trim());
  if (!supported.length) reasons.push('NO_EMAIL_CODE_IN_WORKBOOK_COLUMN');
  if (!rec) reasons.push('NO_APPROVED_RECORD');
  if (rec) {
    for (const f of config.requiredFields) if (rec[f] === undefined || rec[f] === null || rec[f] === '') reasons.push('MISSING_' + f.toUpperCase());
    if (rec.couponVerified !== true) reasons.push('COUPON_NOT_VERIFIED');
    if (rec.code && !new RegExp(config.codePattern).test(String(rec.code))) reasons.push('CODE_FORMAT_INVALID');
    if (rec.code && config.reservedCodes.includes(String(rec.code).toUpperCase())) reasons.push('RESERVED_BLACK_FRIDAY_CODE');
    try { if (rec.validFrom && rec.validTo && !(dayStart(rec.validFrom) < dayStart(rec.validTo))) reasons.push('VALIDITY_DATES_INVALID'); } catch (e) { reasons.push('VALIDITY_DATES_INVALID'); }
  }
  return { visible: reasons.length === 0, reasons, record: reasons.length === 0 ? rec : null, supportedSkus: supported.map((i) => i.sku) };
}

function renderOfferBlock(rec) {
  return `\n<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" data-field="email_offer" style="padding:14px 24px 0 24px;font:600 14px/1.5 Arial,Helvetica,sans-serif;color:#2a2e34;">${esc(rec.copy)}<div style="padding-top:8px;"><span style="display:inline-block;border:1px dashed #2a2e34;padding:6px 14px;font:700 16px Arial,Helvetica,sans-serif;letter-spacing:1px;">${esc(rec.code)}</span></div></td></tr></table>`;
}

// Inserted directly after the promotion line when present, otherwise after the offer banner table.
function injectOffer(html, rec) {
  let at = -1;
  const p = html.indexOf('data-field="promo_message"');
  if (p >= 0) at = html.indexOf('</table>', p);
  else { const i = html.indexOf('data-field="offer_end"'); if (i >= 0) at = html.indexOf('</table>', i); }
  if (at < 0) return { html, applied: false };
  at += 8;
  return { html: html.slice(0, at) + renderOfferBlock(rec) + html.slice(at), applied: true };
}

module.exports = { evaluateOffer, renderOfferBlock, injectOffer };
