// Guest-cart checkout test matrix (NO order, NO payment, NO credentials). Uses each live storefront's public Storefront API.
// Each test: create cart -> read -> apply code -> read -> remove code -> read -> delete cart. Cookies are held in memory only.
// Usage: node Black-Friday-2026/Coupon-QA/bf-checkout-matrix.js [label]   (label is added to the output filename)
'use strict';
const fs = require('fs');
const path = require('path');

const BRANDS = {
  RDD: { domain: 'https://www.retaildisplaydirect.com.au', code: 'RDDBF26', early: 'RDDEARLY26', other: null, pid: 1010, price: 153.91, name: 'A3 Portable Brochure Stand (ZZA3)', threshold: 200,
    tests: [['below $200, no code', 1, null], ['above $200, no code', 2, null], ['below $200 + BF code', 1, 'BF'], ['above $200 + BF code', 2, 'BF']] },
  SS: { domain: 'https://www.safetysector.com.au', code: 'SSBF26', early: 'SSEARLY26', other: 'SCBF26', pid: 710, price: 141.08, name: 'Robust Rubber Access Ramp (RKR5818)', threshold: 500,
    tests: [['below $500, no code', 3, null], ['above $500, no code', 4, null], ['below $500 + BF code', 3, 'BF'], ['above $500 + BF code', 4, 'BF']] },
  SC: { domain: 'https://sectorcare.com.au', code: 'SCBF26', early: 'SCEARLY26', other: 'SSBF26', pid: 932, price: 67.5, name: 'Heavy Duty Transfer Bath Bench (SBAL02HDSSIL)', threshold: 500,
    tests: [['below $500, no code', 7, null], ['above $500, no code', 8, null], ['below $500 + BF code', 7, 'BF'], ['above $500 + BF code', 8, 'BF']] },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Session {
  constructor(domain) { this.domain = domain; this.jar = {}; }
  cookieHeader() { return Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; '); }
  absorb(res) { const sc = res.headers.getSetCookie ? res.headers.getSetCookie() : []; for (const c of sc) { const [kv] = c.split(';'); const i = kv.indexOf('='); this.jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); } }
  async req(method, p, body, extra = {}) {
    const headers = { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (FRG checkout QA, no order)', ...extra };
    if (body) headers['Content-Type'] = 'application/json';
    const ck = this.cookieHeader(); if (ck) headers.Cookie = ck;
    const res = await fetch(this.domain + p, { method, headers, body: body ? JSON.stringify(body) : undefined, redirect: 'manual' });
    this.absorb(res);
    let json = null; const text = await res.text(); try { json = JSON.parse(text); } catch (e) { json = text.slice(0, 200); }
    await sleep(400);
    return { status: res.status, json };
  }
  async csrfRetry(method, p, body) {
    let r = await this.req(method, p, body);
    if (r.status === 403 && this.jar['XSRF-TOKEN']) r = await this.req(method, p, body, { 'X-XSRF-TOKEN': decodeURIComponent(this.jar['XSRF-TOKEN']) });
    return r;
  }
}

function snap(co) {
  const c = co.cart || {};
  const auto = (c.discounts || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0);
  const coup = (c.coupons || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0);
  return { base: Number(c.baseAmount), auto: Number(auto.toFixed(2)), coupon: Number(coup.toFixed(2)), cartAmount: Number(c.cartAmount), couponsApplied: (c.coupons || []).map((x) => x.code), subtotal: co.subtotal, taxTotal: co.taxTotal, shipping: co.shippingCostTotal, grandTotal: co.grandTotal,
    effectivePct: c.baseAmount ? Number((((Number(c.baseAmount) - Number(c.cartAmount)) / Number(c.baseAmount)) * 100).toFixed(2)) : null, discountAmountField: c.discountAmount };
}

async function runTest(brand, b, label, qty, useCode, extraSteps) {
  const s = new Session(b.domain);
  const row = { brand, test: label, sku: b.name, qty, listSubtotal: Number((qty * b.price).toFixed(2)) };
  const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: qty, productId: b.pid }] });
  if (cr.status >= 300 || !cr.json || !cr.json.id) { row.error = `cart create ${cr.status} ${JSON.stringify(cr.json).slice(0, 160)}`; return row; }
  const id = cr.json.id;
  try {
    const g = async () => { const r = await s.req('GET', `/api/storefront/checkouts/${id}`); return r.status === 200 ? snap(r.json) : { error: r.status }; };
    row.before = await g();
    if (useCode) {
      const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: b.code });
      row.apply = { status: ar.status, accepted: ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === b.code), message: ar.status === 200 ? null : (ar.json && (ar.json.title || ar.json.detail || JSON.stringify(ar.json).slice(0, 120))) };
      row.after = await g();
      if (row.apply.accepted) {
        const dr = await s.csrfRetry('DELETE', `/api/storefront/checkouts/${id}/coupons/${b.code}`);
        row.removeStatus = dr.status; row.afterRemove = await g();
      }
    }
    if (extraSteps) await extraSteps(s, id, row, g);
  } finally {
    const del = await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`); row.cartDeleted = del.status === 204 || del.status === 200;
  }
  return row;
}

module.exports = { Session, snap, BRANDS };

if (require.main === module) (async () => {
  const label = process.argv[2] || 'run';
  const out = { at: new Date().toISOString(), note: 'Guest carts only; no orders; carts deleted. Public BF/Early codes only.', results: [] };
  for (const [brand, b] of Object.entries(BRANDS)) {
    console.log(`\n===== ${brand} (${b.domain}) =====`);
    for (const [lab, qty, useCode] of b.tests) {
      const r = await runTest(brand, b, lab, qty, useCode);
      out.results.push(r);
      const f = (x) => x ? `base ${x.base} | auto -${x.auto} | coupon -${x.coupon} | cartAmount ${x.cartAmount} | eff ${x.effectivePct}% | grand ${x.grandTotal} (tax ${x.taxTotal}, ship ${x.shipping}) | coupons ${JSON.stringify(x.couponsApplied)}` : 'n/a';
      console.log(`\n[${lab}] qty ${qty} list $${r.listSubtotal}${r.error ? ' ERROR ' + r.error : ''}`);
      if (r.before) console.log('  before code :', f(r.before));
      if (r.apply) console.log(`  apply ${b.code}: HTTP ${r.apply.status} accepted=${r.apply.accepted} ${r.apply.message || ''}`);
      if (r.after && useCode) console.log('  after code  :', f(r.after));
      if (r.afterRemove) console.log(`  after remove (HTTP ${r.removeStatus}):`, f(r.afterRemove));
      console.log('  cart deleted:', r.cartDeleted);
    }
    // isolation: early-access code and other-brand code must be rejected (use the above-threshold qty)
    const q = b.tests[1][1];
    for (const [lab, code] of [['early-access code', b.early], ['other brand code', b.other]].filter(([, c]) => c)) {
      const s = new Session(b.domain);
      const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: 1, productId: b.pid }] });
      const id = cr.json && cr.json.id; if (!id) { console.log(`  [${lab}] cart error`); continue; }
      const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: code });
      const accepted = ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === code);
      console.log(`\n[${brand} ${lab} ${code}] HTTP ${ar.status} accepted=${accepted} ${accepted ? '' : (ar.json && (ar.json.title || ar.json.detail) || '')}`);
      out.results.push({ brand, test: lab, code, status: ar.status, accepted });
      await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`);
    }
  }
  const file = path.join(__dirname, `checkout-test-${out.at.slice(0, 10)}-${label}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 1));
  console.log('\nresults written:', path.relative(path.resolve(__dirname, '..', '..'), file));
})().catch((e) => { console.error('ERR', String(e.message).slice(0, 200)); process.exitCode = 2; });
