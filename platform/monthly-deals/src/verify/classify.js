'use strict';
// Product verification and reconciliation. Live evidence (read-only snapshot produced elsewhere) is used ONLY to decide how an item may be shown,
// never to change a price or label.
//
// Tiers (separate statuses, plan v1.1):
//   EXCLUDE                 identity conflict, zero tier, duplicate, out of scope, human exclusion. Never shown.
//   HOLD                    a fact cannot be verified (no catalogue record, not buyable, out of stock, desk without a record). Placeholder only.
//   PENDING_CONFIRMATION    every fact verified except ONE that needs a named human decision (website price differs from the list).
//   PRICE_MATCHED           live price equals the approved list price and the product is buyable. NOT commercial approval.
//   COMMERCIALLY_VERIFIED   price matched AND label approved, price of record (NetSuite) checked, Playbook cross-check recorded, reference price present.
// Legacy `status` (OK / HOLD / EXCLUDE) is kept for the renderer: OK = PRICE_MATCHED or COMMERCIALLY_VERIFIED.
const { money } = require('../util');
const { internalDiscrepancies } = require('../rules/discounts');
const { priceFromEvidence } = require('../pricing/provider');
const IDENTITY = require('../../config/identity-flags.json');

const D_ = (k) => (k && k._doc ? undefined : k);

function liveFor(sku, liveRows) {
  const lr = (liveRows || []).find((x) => x.sku === sku) || {};
  const lp = (lr.products || [])[0] || null;
  const live = lp ? {
    productId: lp.id, name: lp.name, price: Number(lp.calculatedPrice), inventory: lp.inventoryLevel, availability: lp.availability, visible: lp.isVisible,
    storefrontStatus: lr.storefront && lr.storefront.status, storefrontPrice: lr.storefront && lr.storefront.price != null ? Number(lr.storefront.price) : null, url: lp.url, channelOk: lp.assignedToSite,
  } : null;
  return { live, variantMatches: lr.variantMatches || [] };
}

function classifyItem(it, ctx) {
  const { liveRows, deskPublic, products, decisions, identity } = ctx;
  const website = !!(ctx.pricing && ctx.pricing.authority === 'website'); // Bruce Guo, 26 Nov 2026: the current website price is the price authority
  const d = decisions[it.sku] || {};
  const G = decisions._global || {};
  it.reasons = []; it.flags = it.flags || [];
  const done = (tier, blockers = []) => {
    it.tier = tier;
    it.status = tier === 'PRICE_MATCHED' || tier === 'COMMERCIALLY_VERIFIED' ? 'OK' : tier === 'EXCLUDE' ? 'EXCLUDE' : 'HOLD';
    it.commercialBlockers = blockers;
    it.commercial = tier === 'COMMERCIALLY_VERIFIED' ? 'VERIFIED_AWAITING_FINAL_APPROVAL' : 'NOT_APPROVED';
    return it;
  };
  if (it.excludeReason) { it.reasons.push(it.excludeReason); it.live = null; return done('EXCLUDE', ['STATUS_EXCLUDE']); }
  if (d.use === 'exclude') { it.reasons.push('EXCLUDED_BY_DECISION'); it.live = null; return done('EXCLUDE', ['STATUS_EXCLUDE']); }

  if (it.kind === 'desk') {
    it.live = null;
    it.reasons.push('NO_CATALOG_RECORD: DESK-* is not a BigCommerce SKU; mapping to live desk products not confirmed');
    if (it.rrp == null) it.reasons.push('NO_RRP: workbook has no reference price for desks');
    const m = /DESK-(\d+)-(WB|BAM)/.exec(it.sku);
    if (m) {
      const cands = (deskPublic || []).filter((x) => (m[2] === 'BAM' ? /^SSDBAM/.test(x.sku) : /^SSD(W|BLA)\d/.test(x.sku)) && new RegExp('(^SSD(W|BLA|BAM)' + m[1].slice(0, 2) + ')').test(x.sku));
      const prices = cands.map((c) => c.price).filter((p) => p != null);
      it.deskCandidates = { skus: cands.map((c) => c.sku), livePriceMin: prices.length ? Math.min(...prices) : null, livePriceMax: prices.length ? Math.max(...prices) : null };
      if (prices.length && it.deal !== null) {
        it.deskCandidates.dealMinusHighestLive = Math.round((it.deal - Math.max(...prices)) * 100) / 100;
        if (it.deal > Math.max(...prices)) it.reasons.push(`DEAL_ABOVE_LIVE: deal ${it.dealText} is above every candidate desk page price (${money(Math.min(...prices))} to ${money(Math.max(...prices))}); mapping or pricing unresolved`);
      }
    }
    return done('HOLD', ['STATUS_HOLD']);
  }

  const { live } = liveFor(it.sku, liveRows);
  it.live = live;
  const pd = (products[it.brand] || {})[it.sku];
  it.url = pd && pd.url; it.imageSource = pd && pd.local && pd.local[0] && pd.local[0].source; it.name = pd && pd.name;
  if (!live) { it.reasons.push('NOT_FOUND_LIVE'); return done('HOLD', ['STATUS_HOLD']); }
  if (!live.visible || live.availability !== 'available' || live.storefrontStatus !== 200 || !live.channelOk) it.reasons.push('NOT_BUYABLE: visibility, availability, channel or storefront status check failed');
  if (!(live.inventory > 0)) it.reasons.push('OUT_OF_STOCK');
  if (website) {
    // The price shown is the CURRENT WEBSITE price (fetched evidence, else the storefront price in the live record). The workbook price is kept for information only.
    const ev = priceFromEvidence(ctx.pricing.evidence, it.sku);
    const webPrice = ev != null ? ev : (live.storefrontPrice != null && live.storefrontPrice > 0 ? live.storefrontPrice : null);
    it.workbookDeal = it.deal; it.workbookDealText = it.dealText;
    if (webPrice == null) it.reasons.push('NO_WEBSITE_PRICE: no current website price could be read');
    else {
      it.priceSource = 'website'; it.deal = webPrice; it.dealText = money(webPrice);
      if (Math.abs(live.price - webPrice) > 0.005) it.reasons.push(`WEBSITE_PRICE_SOURCES_DISAGREE: storefront ${money(webPrice)} vs catalogue ${money(live.price)}`);
      if (Math.abs(webPrice - it.workbookDeal) > 0.005) it.flags.push(`LIST_PRICE_SUPERSEDED: workbook ${it.workbookDealText}; current website price ${it.dealText} used (Bruce Guo, 26 Nov 2026)`);
    }
  } else if (live.price !== it.deal) it.reasons.push(`LIVE_PRICE_DIFFERS: live ${money(live.price)} vs list ${it.dealText} (${live.price < it.deal ? 'live is LOWER' : 'live is HIGHER'})`);
  const idNote = identity[it.sku];
  const idSame = d.identity === 'same';
  if (idNote && !idSame) it.reasons.push('IDENTITY: ' + idNote);
  if (live.inventory < 10) it.flags.push(`LOW_STOCK: ${live.inventory} units`);

  const disc = internalDiscrepancies(it);
  it.rrpImpliedPct = disc.rrpImpliedPct;
  it.discrepancy = disc;
  if (disc.rrpImpliedPct != null && it.label != null && Math.abs(disc.rrpImpliedPct - it.label) > 1) it.flags.push(`LABEL_VS_RRP: approved label ${it.label}% but RRP to deal gap is ${disc.rrpImpliedPct}% (shown as approved; Bruce sign-off needed)`);
  if (disc.labelAboveTier) it.flags.push(`LABEL_ABOVE_TIER: label ${it.label}% is above the list's discount tier ${it.maxDiscount}%`);
  if (disc.dealDeeperThanTier) it.flags.push(`DEAL_DEEPER_THAN_TIER: deal is ${disc.rrpImpliedPct}% off the RRP, tier allows ${it.maxDiscount}%`);
  if (it.emailCode == null) it.flags.push('EMAIL_CODE_BLANK');
  if (website) {
    // Claims are verified SEPARATELY from the price: a confirmed website price does not approve a reference price or a % label.
    it.referenceOk = it.rrp != null && it.rrp > it.deal;
    it.strikeOk = it.referenceOk;
    const consistent = it.referenceOk && it.label != null && disc.rrpImpliedPct != null && Math.abs(it.label - disc.rrpImpliedPct) <= 1;
    it.labelOk = d.labelApproved === true || consistent;
    it.labelBasis = d.labelApproved === true ? 'approved by decision' : consistent ? 'consistent with the visible saving (within 1 point)' : 'withheld: the list label does not match the visible saving';
  }

  let released = false;
  if (idNote && !idSame) return done('EXCLUDE', ['STATUS_EXCLUDE']);
  if (it.reasons.length) {
    const priceOnly = it.reasons.every((r) => r.startsWith('LIVE_PRICE_DIFFERS'));
    if (priceOnly && d.use === 'list') { released = true; it.flags.push('RELEASED_BY_DECISION: ' + (d.by || 'unspecified') + ' ' + (d.date || '')); }
    else return done(priceOnly ? 'PENDING_CONFIRMATION' : 'HOLD', [priceOnly ? 'AWAITING_PRICE_DECISION' : 'STATUS_HOLD']);
  }
  // Price matched (or released). Commercial verification needs every item below recorded by a human.
  const b = [];
  if (website) {
    if (!it.labelOk) b.push('LABEL_UNRESOLVED: the list label does not match the visible saving at the current website price; approval needed');
    if (it.rrp == null) b.push('NO_REFERENCE_PRICE: strike-through cannot be shown'); else if (!it.referenceOk) b.push('REFERENCE_NOT_ABOVE_PRICE: no real saving to show');
    if (!(d.referenceApproved === true || G.referenceBasisConfirmed === true)) b.push('REFERENCE_BASIS_UNCONFIRMED: the list RRP is not yet confirmed as the Simon (standard) price basis');
    if (live.storefrontPrice == null) b.push('GST_BASIS_UNVERIFIED: no storefront price to compare');
    if (!G.playbookCrosscheck) b.push('PLAYBOOK_NOT_CROSSCHECKED: the original Playbook has not been cross-checked against this email');
    return done(b.length ? 'PRICE_MATCHED' : 'COMMERCIALLY_VERIFIED', b);
  }
  if (released) b.push('WEBSITE_PRICE_STILL_DIFFERS: released by decision, re-verify after the website is aligned');
  if (it.flags.some((f) => /^(LABEL_VS_RRP|LABEL_ABOVE_TIER|DEAL_DEEPER_THAN_TIER)/.test(f)) && !d.labelApproved) b.push('LABEL_UNRESOLVED: approved label disagrees with the list RRP gap or tier; Bruce and compliance sign-off needed');
  if (it.rrp == null) b.push('NO_REFERENCE_PRICE: strike-through cannot be shown');
  if (live.storefrontPrice == null) b.push('GST_BASIS_UNVERIFIED: no storefront price to compare');
  if (!G.netsuiteChecked) b.push('PRICE_OF_RECORD_UNCHECKED: NetSuite not checked');
  if (!G.playbookCrosscheck) b.push('PLAYBOOK_NOT_CROSSCHECKED: the original Playbook has not been cross-checked against this email');
  return done(b.length ? 'PRICE_MATCHED' : 'COMMERCIALLY_VERIFIED', b);
}

function classify(items, { live = { rows: [] }, deskPublic = [], products = {}, decisions = {}, identity = IDENTITY, pricing = { authority: 'workbook' } } = {}) {
  const ctx = { pricing, liveRows: live.rows || live, deskPublic, products, decisions, identity: Object.fromEntries(Object.entries(identity).filter(([k]) => k !== '_doc')) };
  const out = items.map((it) => classifyItem({ ...it }, ctx));
  const summary = {};
  for (const b of ['RDD', 'SS', 'SC']) { const l = out.filter((i) => i.brand === b); summary[b] = { total: l.length }; for (const t of ['EXCLUDE', 'HOLD', 'PENDING_CONFIRMATION', 'PRICE_MATCHED', 'COMMERCIALLY_VERIFIED']) summary[b][t] = l.filter((i) => i.tier === t).length; }
  return { items: out, summary };
}

module.exports = { classify, classifyItem, liveFor, D_ };
