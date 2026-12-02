// Guest-cart checkout suite (NO order, NO payment, NO credentials). Scores every cart against Bruce's requirement:
//   with a valid BF code the customer gets the HIGHER of (automatic website discount, BF 15% on eligible items), never both;
//   without a code the automatic website offer is unchanged; removing the code restores it; wrong-brand / Early Access codes rejected.
// Usage: node Black-Friday-2026/Coupon-QA/bf-checkout-suite.js <RDD|SS|SC|ALL> <label>
// Verdicts: PASS | FAIL | LIMITATION (code rejected but customer keeps a higher automatic discount; no stacking)
'use strict';
const fs = require('fs');
const path = require('path');
const { Session, BRANDS } = require('./bf-checkout-matrix');

const BK = path.join(__dirname, 'backups');
const snapFile = fs.readdirSync(BK).filter((f) => f.startsWith('PRE-CHANGE-SNAPSHOT-')).sort().pop();
const SNAP = JSON.parse(fs.readFileSync(path.join(BK, snapFile), 'utf8'));
const ELIG = {
  RDD: new Set(SNAP.stores.RDD.v2['92'].applies_to.ids),
  SS: new Set(SNAP.stores.SS_SC.promotions['45'].rules[0].condition.cart.items.products),
  SC: new Set(SNAP.stores.SS_SC.promotions['46'].rules[0].condition.cart.items.products),
};
const SCEN = {
  RDD: [
    { id: 'RDD-1', desc: 'below $200', items: [[1010, 1]], expectAuto: 0 },
    { id: 'RDD-2', desc: 'above $200', items: [[1010, 2]], expectAuto: 10 },
    { id: 'RDD-5', desc: 'above $200, NO code-eligible product (desk only)', items: [[1228, 1]], expectAuto: null },
    { id: 'RDD-3', desc: 'desk (promo 97 gifts) + eligible stand', items: [[1010, 1], [1228, 1]], expectAuto: null },
    { id: 'RDD-4', desc: 'sign-frame trigger (promos 98/99) + eligible stand', items: [[1010, 1], [1088, 1], [1098, 1]], expectAuto: null },
  ],
  SS: [
    { id: 'SS-1', desc: 'below $500', items: [[710, 3]], expectAuto: 0 },
    { id: 'SS-2', desc: 'above $500', items: [[710, 4]], expectAuto: 30 },
    { id: 'SS-3', desc: 'mixed: eligible $282 + excluded $337 (BF 15% > $30)', items: [[710, 2], [932, 5]], expectAuto: 30 },
    { id: 'SS-4', desc: 'mixed: eligible $141 + excluded $473 (BF 15% < $30)', items: [[710, 1], [932, 7]], expectAuto: 30 },
    { id: 'SS-6', desc: 'above $500, NO code-eligible product (SC bench only)', items: [[932, 8]], expectAuto: 30 },
    { id: 'SS-5', desc: 'below $500 mixed: eligible $141 + excluded $135 (eligibility check, no automatic offer)', items: [[710, 1], [932, 2]], expectAuto: 0 },
  ],
  SC: [
    { id: 'SC-1', desc: 'below $500', items: [[932, 7]], expectAuto: 0 },
    { id: 'SC-2', desc: 'above $500', items: [[932, 8]], expectAuto: 30 },
    { id: 'SC-3', desc: 'mixed: eligible $270 + excluded $564 (BF 15% > $30)', items: [[932, 4], [710, 4]], expectAuto: 30 },
    { id: 'SC-4', desc: 'mixed: eligible $67.50 + excluded $564 (BF 15% < $30)', items: [[932, 1], [710, 4]], expectAuto: 30 },
    { id: 'SC-6', desc: 'above $500, NO code-eligible product (SS ramp only)', items: [[710, 4]], expectAuto: 30 },
    { id: 'SC-5', desc: 'below $500 mixed: eligible $67.50 + excluded $282 (eligibility check, no automatic offer)', items: [[932, 1], [710, 2]], expectAuto: 0 },
    { id: 'SC-U1', desc: 'upsell: trigger 783 + reward 799 (promo 28, 20% off 799)', items: [[783, 1], [799, 1]], expectAuto: null },
    { id: 'SC-U2', desc: 'upsell + $500+ (promo 28 and $30)', items: [[783, 1], [799, 1], [932, 7]], expectAuto: null },
  ],
};
const r2 = (x) => Math.round(x * 100) / 100;

function read(co) {
  const c = co.cart || {};
  const coupon = r2((c.coupons || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0));
  const totalDisc = r2((c.discounts || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0)); // BigCommerce lists coupon discounts here too
  return { base: Number(c.baseAmount), totalDisc, coupon, auto: r2(totalDisc - coupon), cartAmount: Number(c.cartAmount), grand: co.grandTotal, tax: co.taxTotal, ship: co.shippingCostTotal, coupons: (c.coupons || []).map((x) => x.code) };
}
async function probePrice(b, pid) {
  const s = new Session(b.domain);
  const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: 1, productId: pid }] });
  if (!cr.json || !cr.json.id) return { error: `${cr.status} ${JSON.stringify(cr.json).slice(0, 120)}` };
  const co = await s.req('GET', `/api/storefront/checkouts/${cr.json.id}`);
  await s.csrfRetry('DELETE', `/api/storefront/carts/${cr.json.id}`);
  const p = co.json && co.json.cart ? Number(co.json.cart.baseAmount) : null;
  return { price: p };
}

async function runScenario(brand, b, sc, priceCache) {
  const row = { id: sc.id, brand, desc: sc.desc, items: sc.items.map(([p, q]) => `${p}x${q}`).join('+') };
  // eligibility evidence + price
  let eligible = 0, total = 0; row.lines = [];
  for (const [pid, q] of sc.items) {
    if (!(pid in priceCache)) priceCache[pid] = await probePrice(b, pid);
    const pr = priceCache[pid];
    if (pr.error || pr.price == null) { row.error = `product ${pid} not purchasable on this storefront: ${pr.error || 'no price'}`; return row; }
    const el = ELIG[brand].has(pid);
    row.lines.push({ pid, qty: q, unit: pr.price, eligibleForCode: el });
    total += pr.price * q; if (el) eligible += pr.price * q;
  }
  row.listTotal = r2(total); row.eligibleSubtotal = r2(eligible); row.coupon15 = r2(eligible * 0.15);
  const s = new Session(b.domain);
  const cr = await s.req('POST', '/api/storefront/carts', { lineItems: sc.items.map(([productId, quantity]) => ({ productId, quantity })) });
  if (!cr.json || !cr.json.id) { row.error = `cart create ${cr.status}`; return row; }
  const id = cr.json.id;
  try {
    const get = async () => { const r = await s.req('GET', `/api/storefront/checkouts/${id}`); return r.status === 200 ? read(r.json) : { error: r.status }; };
    row.before = await get();
    const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: b.code });
    row.accepted = ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === b.code);
    row.applyMsg = ar.status === 200 ? null : (ar.json && (ar.json.title || ar.json.detail) || String(ar.status));
    row.after = await get();
    if (row.accepted) { const d = await s.csrfRetry('DELETE', `/api/storefront/checkouts/${id}/coupons/${b.code}`); row.removeStatus = d.status; row.afterRemove = await get(); }
  } finally { const d = await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`); row.cartDeleted = d.status === 204 || d.status === 200; }

  // ---- verdicts ----
  // Observed coupon base: SS/SC V3 coupons discount the WHOLE cart once it holds >=1 eligible item (verified by SC-5 / SS-5 below-threshold mixed carts,
  // with the override flag untouched on SC); the RDD V2 coupon discounts eligible items only (RDD-3). Eligibility gap is reported separately.
  const couponBase = brand === "RDD" ? row.eligibleSubtotal : row.before.base;
  const autoBefore = row.before.auto, T = 0.03, bf = r2(couponBase * 0.15); row.bf15Expected = bf;
  row.offerCheck = sc.expectAuto == null ? `recorded (${autoBefore})` : (Math.abs(autoBefore - sc.expectAuto) <= T ? "PASS" : `FAIL (auto ${autoBefore}, expected ${sc.expectAuto})`);
  row.expectedWithCode = r2(Math.max(autoBefore, bf));
  const tot = row.after.totalDisc;
  if (row.eligibleSubtotal === 0) row.codeVerdict = row.accepted ? 'FAIL (code accepted on a cart with no eligible product)' : (Math.abs(row.after.totalDisc - autoBefore) <= T ? 'PASS (no eligible product: code correctly rejected, automatic offer kept)' : `FAIL (rejected but discount changed ${autoBefore} -> ${row.after.totalDisc})`);
  else if (row.after.auto > T && row.after.coupon > T) row.codeVerdict = `FAIL (stacking: automatic ${row.after.auto} + coupon ${row.after.coupon})`;
  else if (row.accepted) row.codeVerdict = Math.abs(tot - bf) <= T ? "PASS" : `FAIL (accepted but total ${tot}, expected ${bf})`;
  else if (autoBefore <= T) row.codeVerdict = "FAIL (valid code rejected, no automatic offer present)";
  else if (autoBefore >= bf) row.codeVerdict = `LIMITATION (code rejected; customer keeps higher automatic ${autoBefore} vs BF ${bf}; no stacking)`;
  else row.codeVerdict = `FAIL (code rejected although BF ${bf} > automatic ${autoBefore})`;
  row.eligibilityNote = (row.accepted && row.eligibleSubtotal < row.listTotal - 0.01 && row.after.coupon > r2(row.eligibleSubtotal * 0.15) + T) ? `coupon discounted non-eligible items too: coupon ${row.after.coupon} vs eligible-only ${r2(row.eligibleSubtotal * 0.15)}` : null;
  row.removeVerdict = row.accepted ? (Math.abs(row.afterRemove.totalDisc - autoBefore) <= T ? 'PASS (automatic restored)' : `FAIL (after removal ${row.afterRemove.totalDisc} vs ${autoBefore})`) : 'n/a (code not applied)';
  row.effectivePct = r2((tot / row.before.base) * 100);
  return row;
}

(async () => {
  const which = (process.argv[2] || 'ALL').toUpperCase(); const label = process.argv[3] || 'run';
  const out = { at: new Date().toISOString(), note: 'Guest carts only; no orders; carts deleted. Amounts exclude shipping; GST is included in AU prices.', results: [], isolation: [] };
  for (const brand of ['RDD', 'SS', 'SC'].filter((x) => which === 'ALL' || which === x)) {
    const b = BRANDS[brand]; const priceCache = {};
    console.log(`\n===== ${brand} ${b.domain} (code ${b.code}) =====`);
    for (const sc of SCEN[brand]) {
      const r = await runScenario(brand, b, sc, priceCache); out.results.push(r);
      if (r.error) { console.log(`[${r.id}] ${r.desc}: ERROR ${r.error}`); continue; }
      console.log(`\n[${r.id}] ${r.desc} | items ${r.items} | list $${r.listTotal} | code-eligible $${r.eligibleSubtotal} (BF 15% = $${r.coupon15})`);
      console.log(`   no code : automatic -$${r.before.auto} | final ${r.before.cartAmount} | offer check ${r.offerCheck}`);
      console.log(`   +${b.code}: accepted=${r.accepted}${r.applyMsg ? ' (' + r.applyMsg + ')' : ''} | automatic -$${r.after.auto} | coupon -$${r.after.coupon} | final ${r.after.cartAmount} (grand ${r.after.grand}, GST ${r.after.tax}, ship ${r.after.ship}) | effective ${r.effectivePct}%`);
      console.log(`   verdict : ${r.codeVerdict} | remove code: ${r.removeVerdict} | cart deleted ${r.cartDeleted}`);
      if (r.eligibilityNote) console.log(`   ELIGIBILITY NOTE: ${r.eligibilityNote}`);
    }
    const iso = [['Early Access', b.early], ['other brand', b.other]].filter(([, c]) => c);
    for (const [lab, code] of iso) {
      const s = new Session(b.domain); const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: 1, productId: b.pid }] });
      const id = cr.json && cr.json.id; if (!id) continue;
      const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: code });
      const acc = ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === code);
      const v = acc ? 'FAIL (accepted)' : 'PASS (rejected)'; console.log(`\n[${brand} ${lab} ${code}] HTTP ${ar.status} ${v}`);
      out.isolation.push({ brand, test: lab, code, status: ar.status, verdict: v });
      await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`);
    }
  }
  const file = path.join(__dirname, `checkout-suite-${out.at.slice(0, 10)}-${label}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 1)); console.log('\nresults written:', path.basename(file));
  const v = out.results.filter((r) => !r.error); const cnt = (k) => v.filter((r) => String(r.codeVerdict).startsWith(k)).length;
  console.log(`SUMMARY code verdicts: PASS ${cnt('PASS')} | LIMITATION ${cnt('LIMITATION')} | FAIL ${cnt('FAIL')} | errors ${out.results.length - v.length}`);
})().catch((e) => { console.error('ERR', String(e.message).slice(0, 300)); process.exitCode = 2; });
