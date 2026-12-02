// Guest-cart edge test (NO order, NO credentials): a cart over the automatic-promo threshold where only part of the cart is code-eligible.
// Shows whether the BF code is accepted/rejected and what the customer ends up paying. Carts deleted afterwards.
// Usage: node Black-Friday-2026/Coupon-QA/bf-checkout-mixed.js [label]
'use strict';
const fs = require('fs');
const path = require('path');
const { Session, snap, BRANDS } = require('./bf-checkout-matrix');

// [brand, lineItems, note]  (SS ramp id 710 is eligible for SSBF26 only; SC bench id 932 is eligible for SCBF26 only)
const CASES = [
  ['SS', [{ productId: 710, quantity: 1 }, { productId: 932, quantity: 7 }], 'SS: 1 eligible ramp ($141.08) + 7 non-SS-eligible benches ($472.50), total > $500'],
  ['SC', [{ productId: 932, quantity: 1 }, { productId: 710, quantity: 4 }], 'SC: 1 eligible bench ($67.50) + 4 non-SC-eligible ramps ($564.32), total > $500'],
];

(async () => {
  const label = process.argv[2] || 'run';
  const out = { at: new Date().toISOString(), results: [] };
  for (const [brand, items, note] of CASES) {
    const b = BRANDS[brand];
    const s = new Session(b.domain);
    const row = { brand, note };
    const cr = await s.req('POST', '/api/storefront/carts', { lineItems: items });
    if (!cr.json || !cr.json.id) { row.error = `cart create ${cr.status} ${JSON.stringify(cr.json).slice(0, 200)}`; console.log(brand, 'ERROR', row.error); out.results.push(row); continue; }
    const id = cr.json.id;
    try {
      const g = async () => { const r = await s.req('GET', `/api/storefront/checkouts/${id}`); return r.status === 200 ? snap(r.json) : { error: r.status }; };
      row.before = await g();
      const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: b.code });
      row.apply = { status: ar.status, accepted: ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === b.code), message: ar.status === 200 ? null : (ar.json && (ar.json.title || ar.json.detail)) };
      row.after = await g();
    } finally {
      const d = await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`); row.cartDeleted = d.status === 204 || d.status === 200;
    }
    const f = (x) => `base ${x.base} | discounts(total incl coupon) -${x.auto + 0} | coupon -${x.coupon} | cartAmount ${x.cartAmount} | eff ${x.effectivePct}% | coupons ${JSON.stringify(x.couponsApplied)}`;
    console.log(`\n[${note}]\n  before: ${f(row.before)}\n  apply ${b.code}: HTTP ${row.apply.status} accepted=${row.apply.accepted} ${row.apply.message || ''}\n  after : ${f(row.after)}\n  cart deleted: ${row.cartDeleted}`);
    out.results.push(row);
  }
  const file = path.join(__dirname, `checkout-test-${out.at.slice(0, 10)}-mixed-${label}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 1));
  console.log('\nresults written:', path.basename(file));
})().catch((e) => { console.error('ERR', String(e.message).slice(0, 200)); process.exitCode = 2; });
