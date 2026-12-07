'use strict';
// Pricing and discount safeguards.
// Calculations here exist ONLY to detect discrepancies for internal review. They never produce a customer-facing number.
const { isFiniteNum, round1 } = require('../util');

function internalDiscrepancies(it) {
  const out = { rrpImpliedPct: null, labelMinusGap: null, labelAboveTier: false, dealDeeperThanTier: false, missingRrp: it.rrp == null && it.kind === 'single' };
  if (isFiniteNum(it.rrp) && isFiniteNum(it.deal) && it.rrp > 0) {
    out.rrpImpliedPct = round1(((it.rrp - it.deal) / it.rrp) * 100);
    if (isFiniteNum(it.label)) out.labelMinusGap = round1(it.label - out.rrpImpliedPct);
    if (isFiniteNum(it.maxDiscount) && out.rrpImpliedPct > it.maxDiscount + 0.05) out.dealDeeperThanTier = true;
  }
  if (isFiniteNum(it.label) && isFiniteNum(it.maxDiscount) && it.label > it.maxDiscount) out.labelAboveTier = true;
  return out;
}

// The only customer-facing values are the approved ones, verbatim. A missing reference price is NEVER replaced by an invented strike-through.
function customerClaim(it) {
  const blockers = [];
  if (it.tier !== 'COMMERCIALLY_VERIFIED') blockers.push('NOT_COMMERCIALLY_VERIFIED');
  if (it.kind === 'single' && it.rrp == null) blockers.push('NO_REFERENCE_PRICE');
  return { sku: it.sku, strike: it.rrp != null ? it.rrpText : null, price: it.dealText, label: it.labelText, publishable: blockers.length === 0, blockers };
}

function assertPublishable(items) {
  const bad = items.map(customerClaim).filter((c) => !c.publishable);
  if (bad.length) { const e = new Error('UNPUBLISHABLE_CLAIMS: ' + bad.map((b) => `${b.sku}(${b.blockers.join('+')})`).join(', ')); e.code = 'UNPUBLISHABLE_CLAIMS'; e.items = bad; throw e; }
  return true;
}

module.exports = { internalDiscrepancies, customerClaim, assertPublishable };
