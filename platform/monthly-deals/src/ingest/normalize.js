'use strict';
// Row normalisation: brand and SKU classification, missing-field and duplicate detection, zero-discount exclusion.
// Prices, RRP and labels are copied from the source verbatim (as parsed numbers). Nothing is calculated or invented.
const { num, pct, money, isFiniteNum } = require('../util');
const BRANDS = require('../../config/brands.json');
const HEADERS = require('../../config/headers.json');

const yes = (v) => /^yes$/i.test(String(v || '').trim());

function normalizeRows(rows, { brands = BRANDS, headers = HEADERS } = {}) {
  const issues = [], items = [], seen = new Map();
  const deskRe = new RegExp(headers.deskPattern);
  for (const r of rows) {
    const sku = String(r.item || '').trim();
    const site = String(r.site || '').trim().toUpperCase();
    const at = `row ${r.__row}${sku ? ' ' + sku : ''}`;
    const it = {
      sourceRow: r.__row, sku, brand: site, listName: r.description || '', brandLabel: r.brand || '',
      deal: num(r.deal), rrp: num(r.rrp), maxDiscount: pct(r.maxDiscount), label: pct(r.label),
      emailCode: r.emailCode || null, ssExclude: yes(r.ssExclude), lowestPriceLabel: yes(r.lowestPrice),
      kind: deskRe.test(sku) ? 'desk' : 'single', reasons: [], flags: [], excludeReason: null,
    };
    for (const f of ['ssExclude', 'lowestPrice']) { const v = String(r[f] || '').trim(); if (v && !/^(yes|no)$/i.test(v)) issues.push({ severity: 'warning', code: 'UNEXPECTED_FLAG_VALUE', row: r.__row, sku, detail: `${at}: "${v}" in ${f}` }); }
    // Required fields
    const missing = [];
    if (!sku) missing.push('Item'); if (!site) missing.push('Site');
    if (r.deal === undefined || r.deal === '') missing.push('Deal price'); if (r.label === undefined || r.label === '') missing.push('% off label'); if (r.maxDiscount === undefined || r.maxDiscount === '') missing.push('Max Discount / tier');
    if (missing.length) { issues.push({ severity: 'error', code: 'MISSING_FIELD', row: r.__row, sku, detail: `${at}: missing ${missing.join(', ')}` }); it.excludeReason = 'MISSING_FIELD'; }
    for (const [f, v] of [['deal', it.deal], ['rrp', it.rrp], ['maxDiscount', it.maxDiscount], ['label', it.label]]) {
      const raw = r[f]; if (raw !== undefined && raw !== '' && !isFiniteNum(v)) { issues.push({ severity: 'error', code: 'BAD_NUMBER', row: r.__row, sku, detail: `${at}: ${f} "${raw}" is not a number` }); it.excludeReason = it.excludeReason || 'BAD_NUMBER'; }
    }
    // Brand classification
    const b = brands[site];
    if (site && !b) { issues.push({ severity: 'error', code: 'UNKNOWN_SITE', row: r.__row, sku, detail: `${at}: site "${r.site}" is not a known brand` }); it.excludeReason = it.excludeReason || 'UNKNOWN_SITE'; }
    else if (b && !b.inScope) { issues.push({ severity: 'warning', code: 'OUT_OF_SCOPE_BRAND', row: r.__row, sku, detail: `${at}: ${site} is outside the current scope` }); it.excludeReason = it.excludeReason || 'OUT_OF_SCOPE_BRAND'; }
    // Duplicates (first occurrence wins; later ones are excluded and reported)
    if (sku) { if (seen.has(sku)) { issues.push({ severity: 'error', code: 'DUPLICATE_SKU', row: r.__row, sku, detail: `${at}: also on row ${seen.get(sku)}` }); it.excludeReason = it.excludeReason || 'DUPLICATE_SKU'; } else seen.set(sku, r.__row); }
    // Zero-discount exclusion (Playbook PB-06, PB-15)
    if (!it.excludeReason && !(isFiniteNum(it.maxDiscount) && it.maxDiscount > 0)) { issues.push({ severity: 'warning', code: 'ZERO_TIER_EXCLUDED', row: r.__row, sku, detail: `${at}: discount tier ${r.maxDiscount} is not above 0%` }); it.excludeReason = 'ZERO_TIER'; }
    if (it.kind === 'single' && it.rrp === null && !it.excludeReason) it.flags.push('NO_RRP');
    it.dealText = money(it.deal); it.rrpText = money(it.rrp); it.labelText = it.label != null ? it.label + '% OFF' : null;
    items.push(it);
  }
  return { items, issues };
}

module.exports = { normalizeRows };
