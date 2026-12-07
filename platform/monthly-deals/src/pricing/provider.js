'use strict';
// Website price retrieval and validation.
// Bruce Guo, 26 Nov 2026: always use the newest website prices; the automation fetches them. Prices change about every two months.
// The module core contains NO network code. Prices arrive as EVIDENCE: either from scripts/fetch-website-prices.js (public storefront pages,
// read-only, no credentials) or through StorefrontPriceProvider with an INJECTED fetch implementation. Evidence is validated for shape,
// plausibility, coverage and freshness before any email may use it, and the gate G17 fails on stale or missing evidence.
const DEFAULT_MAX_AGE_HOURS = 24;

const toPrice = (v) => { const n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return Number.isFinite(n) && n > 0 ? n : null; };

// The displayed price a customer sees: schema.org Product offers in JSON-LD, else common meta markup.
function parseStorefrontPrice(html) {
  const text = String(html || '');
  for (const b of text.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(b[1]); } catch (e) { continue; }
    for (const o of Array.isArray(j) ? j : [j]) {
      if (o && o['@type'] === 'Product' && o.offers) {
        const off = Array.isArray(o.offers) ? o.offers[0] : o.offers;
        const price = toPrice(off.price != null ? off.price : off.lowPrice);
        if (price != null) return { price, availability: off.availability || null, source: 'json-ld' };
      }
    }
  }
  const m = text.match(/itemprop="price"[^>]*content="([\d.,]+)"/i) || text.match(/property="product:price:amount"[^>]*content="([\d.,]+)"/i);
  if (m && toPrice(m[1]) != null) return { price: toPrice(m[1]), availability: null, source: 'meta' };
  return { price: null, availability: null, source: null };
}

// evidence = { fetchedAt: ISO string, source: 'storefront', skus: { SKU: { url, httpStatus, price, availability } } }
function validatePriceEvidence(ev, { now = Date.now(), maxAgeHours = DEFAULT_MAX_AGE_HOURS, skus = [] } = {}) {
  const problems = [], missing = [], unusable = [];
  if (!ev || typeof ev !== 'object' || !ev.skus) return { ok: false, ageHours: null, missing: skus.slice(), unusable, problems: ['NO_PRICE_EVIDENCE'] };
  const t = Date.parse(ev.fetchedAt);
  let ageHours = null;
  if (!Number.isFinite(t)) problems.push('FETCHED_AT_INVALID');
  else { ageHours = Math.round(((now - t) / 3600000) * 10) / 10; if (ageHours < 0) problems.push('FETCHED_AT_IN_THE_FUTURE'); else if (ageHours > maxAgeHours) problems.push(`STALE_EVIDENCE_${ageHours}H_OLD_MAX_${maxAgeHours}H`); }
  for (const sku of skus) {
    const e = ev.skus[sku];
    if (!e) { missing.push(sku); continue; }
    if (e.httpStatus !== 200 || toPrice(e.price) == null) unusable.push(sku);
  }
  if (missing.length) problems.push('MISSING_SKUS');
  if (unusable.length) problems.push('UNUSABLE_PRICES');
  return { ok: problems.length === 0, ageHours, missing, unusable, problems };
}

const priceFromEvidence = (ev, sku) => { const e = ev && ev.skus && ev.skus[sku]; return e && e.httpStatus === 200 ? toPrice(e.price) : null; };

class PriceProvider { async getPrices() { throw new Error('NOT_IMPLEMENTED'); } }

// Reads a previously fetched evidence object (offline).
class EvidencePriceProvider extends PriceProvider {
  constructor(evidence) { super(); this.evidence = evidence; }
  async getPrices() { return this.evidence; }
}

// Fetches public storefront pages through an INJECTED, read-only fetch implementation (GET only). Without one it refuses to run.
class StorefrontPriceProvider extends PriceProvider {
  constructor({ fetchImpl = null, urlFor, now = () => Date.now() } = {}) { super(); this.fetchImpl = fetchImpl; this.urlFor = urlFor; this.now = now; }
  async getPrices(skus) {
    if (typeof this.fetchImpl !== 'function') throw new Error('PRICE_PROVIDER_OFFLINE: no read-only fetch implementation injected');
    const out = { fetchedAt: new Date(this.now()).toISOString(), source: 'storefront', skus: {} };
    for (const sku of skus) {
      const url = this.urlFor(sku);
      if (!url) { out.skus[sku] = { url: null, httpStatus: 0, price: null, availability: null }; continue; }
      try {
        const r = await this.fetchImpl(url);
        const html = r.status === 200 ? await r.text() : '';
        const p = parseStorefrontPrice(html);
        out.skus[sku] = { url, httpStatus: r.status, price: p.price, availability: p.availability };
      } catch (e) { out.skus[sku] = { url, httpStatus: 0, price: null, availability: null, error: String(e.message).slice(0, 80) }; }
    }
    return out;
  }
}

// Pricing context for the classifier: website authority only when a human recorded it (decisions._global.priceAuthority.source === 'website').
function pricingFromDecisions(decisions = {}, evidence = null) {
  const a = decisions._global && decisions._global.priceAuthority;
  return a && a.source === 'website' ? { authority: 'website', evidence, instruction: a } : { authority: 'workbook', evidence: null };
}

module.exports = { DEFAULT_MAX_AGE_HOURS, toPrice, parseStorefrontPrice, validatePriceEvidence, priceFromEvidence, PriceProvider, EvidencePriceProvider, StorefrontPriceProvider, pricingFromDecisions };
