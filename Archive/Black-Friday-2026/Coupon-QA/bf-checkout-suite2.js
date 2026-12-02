// Guest-cart checkout suite v2 (NO order, NO payment, NO credentials; public Storefront API). Carts are deleted afterwards.
// Requirement scored for every brand:
//   - BF code = 15% on ELIGIBLE products only (never on excluded lines); a cart with no eligible product cannot redeem it
//   - never stacks with an automatic website discount (it replaces it); without a code the automatic offers are unchanged; removing the code restores them
//   - Early Access and wrong-brand codes are refused
// Usage: node bf-checkout-suite2.js <RDD|SS|SC|ALL> <label> [scenarioIds,comma,separated] ;  BF_SEMANTICS=always|higher (default always)
// Verdicts: PASS | PASS-TRADEOFF (code replaced a larger automatic discount; customer saves less than without the code) | LIMITATION | FAIL
'use strict';
const fs = require('fs');
const path = require('path');
const { Session, BRANDS } = require('./bf-checkout-matrix');
const SEM = (process.env.BF_SEMANTICS || 'always').toLowerCase();
// optional temporary-code override (RDD V3 build test): code is read from a file outside the repo and is masked in all output
const CODE_FILE = { RDD: process.env.BF_CODE_FILE_RDD === 'tmp' ? require('path').join(require('os').tmpdir(), 'bf-rdd-test-code.txt') : process.env.BF_CODE_FILE_RDD };
const codeFor = (brand, b) => (CODE_FILE[brand] ? fs.readFileSync(CODE_FILE[brand], 'utf8').trim() : b.code);
const labelFor = (brand, b) => (CODE_FILE[brand] ? '<temp-code>' : b.code);
let MASK = null;

const BK = path.join(__dirname, 'backups');
const SNAP = JSON.parse(fs.readFileSync(path.join(BK, fs.readdirSync(BK).filter((f) => f.startsWith('PRE-CHANGE-SNAPSHOT-')).sort().pop()), 'utf8'));
const ELIG = {
  RDD: new Set(SNAP.stores.RDD.v2['92'].applies_to.ids),
  SS: new Set(SNAP.stores.SS_SC.promotions['45'].rules[0].condition.cart.items.products),
  SC: new Set(SNAP.stores.SS_SC.promotions['46'].rules[0].condition.cart.items.products),
};
const S = (id, desc, items, expectAuto = null) => ({ id, desc, items, expectAuto });
const SCEN = {
  RDD: [
    S('RDD-1', 'eligible only, below $200', [[1010, 1]], 0),
    S('RDD-2', 'eligible only, above $200', [[1010, 2]], 10),
    S('RDD-3', 'desk (promo 97 gifts, excluded) + eligible stand', [[1010, 1], [1228, 1]]),
    S('RDD-5', 'excluded only (desk), above $200', [[1228, 1]]),
  ],
  SS: [
    S('SS-1', 'eligible only, below $500', [[710, 3]], 0),
    S('SS-2', 'eligible only, above $500', [[710, 4]], 30),
    S('SS-3', 'mixed above $500: eligible $282 + excluded $337 (BF > $30)', [[710, 2], [932, 5]], 30),
    S('SS-4', 'mixed above $500: eligible $141 + excluded $473 (BF $21 < $30)', [[710, 1], [932, 7]], 30),
    S('SS-5', 'mixed below $500: eligible $141 + excluded $135', [[710, 1], [932, 2]], 0),
    S('SS-6', 'excluded only, above $500', [[932, 8]], 30),
    S('SS-7', 'excluded only, below $500', [[932, 3]], 0),
  ],
  SC: [
    S('SC-1', 'eligible only, below $500', [[932, 7]], 0),
    S('SC-2', 'eligible only, above $500', [[932, 8]], 30),
    S('SC-3', 'mixed above $500: eligible $270 + excluded $564 (BF > $30)', [[932, 4], [710, 4]], 30),
    S('SC-4', 'mixed above $500: eligible $67.50 + excluded $564 (BF $10 < $30)', [[932, 1], [710, 4]], 30),
    S('SC-5', 'mixed below $500: eligible $67.50 + excluded $282', [[932, 1], [710, 2]], 0),
    S('SC-6', 'excluded only, above $500', [[710, 4]], 30),
    S('SC-7', 'excluded only, below $500', [[710, 2]], 0),
    S('SC-U1', 'upsell: eligible chair 783 + excluded battery 799 (promo 28, 20% off 799)', [[783, 1], [799, 1]]),
    S('SC-U2', 'upsell + $500+ items (promo 28 and $30)', [[783, 1], [799, 1], [932, 7]]),
    S('SC-U3', 'upsell: eligible 777 + excluded 791 (promo 3, 20% off 791)', [[777, 1], [791, 1]]),
    S('SC-U4', 'upsell pair, both excluded (802 + 902, promo 21)', [[802, 1], [902, 1]]),
  ],
};
const r2 = (x) => Math.round(x * 100) / 100;

function read(co) {
  const mask = (c) => (MASK && c === MASK ? '<temp-code>' : c);
  const c = co.cart || {};
  const coupon = r2((c.coupons || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0));
  const totalDisc = r2((c.discounts || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0)); // BigCommerce lists coupon discounts here too
  const li = c.lineItems || {};
  const lines = [...(li.physicalItems || []), ...(li.digitalItems || [])].map((x) => ({ pid: x.productId, qty: x.quantity, list: r2(x.listPrice * x.quantity), coupon: r2(x.couponAmount || 0), auto: r2(x.discountAmount || 0), final: r2(x.extendedSalePrice) }));
  return { base: Number(c.baseAmount), totalDisc, coupon, auto: r2(totalDisc - coupon), cartAmount: Number(c.cartAmount), grand: co.grandTotal, tax: co.taxTotal, ship: co.shippingCostTotal, coupons: (c.coupons || []).map((x) => mask(x.code)), lines };
}
async function probePrice(b, pid) {
  const s = new Session(b.domain);
  const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: 1, productId: pid }] });
  if (!cr.json || !cr.json.id) return { error: `${cr.status} ${JSON.stringify(cr.json).slice(0, 100)}` };
  const co = await s.req('GET', `/api/storefront/checkouts/${cr.json.id}`);
  await s.csrfRetry('DELETE', `/api/storefront/carts/${cr.json.id}`);
  return { price: co.json && co.json.cart ? Number(co.json.cart.baseAmount) : null };
}

async function runScenario(brand, b, sc, priceCache) {
  const row = { id: sc.id, brand, desc: sc.desc, items: sc.items.map(([p, q]) => `${p}x${q}`).join('+') };
  let eligible = 0, total = 0; row.products = [];
  for (const [pid, q] of sc.items) {
    if (!(pid in priceCache)) priceCache[pid] = await probePrice(b, pid);
    const pr = priceCache[pid];
    if (pr.error || pr.price == null) { row.error = `product ${pid} not purchasable on this storefront: ${pr.error || 'no price'}`; return row; }
    const el = ELIG[brand].has(pid); row.products.push({ pid, qty: q, unit: pr.price, eligible: el });
    total += pr.price * q; if (el) eligible += pr.price * q;
  }
  row.listTotal = r2(total); row.eligibleSubtotal = r2(eligible); row.bf15Expected = r2(eligible * 0.15);
  const code = codeFor(brand, b); MASK = CODE_FILE[brand] ? code : null;
  const s = new Session(b.domain);
  const cr = await s.req('POST', '/api/storefront/carts', { lineItems: sc.items.map(([productId, quantity]) => ({ productId, quantity })) });
  if (!cr.json || !cr.json.id) { row.error = `cart create ${cr.status}`; return row; }
  const id = cr.json.id;
  try {
    const get = async () => { const r = await s.req('GET', `/api/storefront/checkouts/${id}`); return r.status === 200 ? read(r.json) : { error: r.status }; };
    row.before = await get();
    const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: code });
    row.accepted = ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === code);
    row.applyMsg = ar.status === 200 ? null : (ar.json && (ar.json.title || ar.json.detail) || String(ar.status));
    row.after = await get();
    if (row.accepted) { const d = await s.csrfRetry('DELETE', `/api/storefront/checkouts/${id}/coupons/${code}`); row.removeStatus = d.status; row.afterRemove = await get(); }
  } finally { const d = await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`); row.cartDeleted = d.status === 204 || d.status === 200; }

  // ---- verdicts ----
  const T = 0.05, autoBefore = row.before.auto, bf = row.bf15Expected, a = row.after;
  row.offerCheck = sc.expectAuto == null ? `recorded (${autoBefore})` : (Math.abs(autoBefore - sc.expectAuto) <= T ? 'PASS' : `FAIL (auto ${autoBefore}, expected ${sc.expectAuto})`);
  const eligSet = new Set(row.products.filter((p) => p.eligible).map((p) => p.pid));
  const excludedCoupon = r2((a.lines || []).filter((l) => !eligSet.has(l.pid)).reduce((x, l) => x + l.coupon, 0));
  row.excludedLineCoupon = excludedCoupon;
  if (row.eligibleSubtotal === 0) {
    row.codeVerdict = row.accepted && a.coupon > T ? 'FAIL (code gave a discount on a cart with no eligible product)'
      : (Math.abs(a.totalDisc - autoBefore) <= T ? (row.accepted ? 'PASS (no eligible product: code "applied" at $0, automatic kept)' : 'PASS (no eligible product: code refused, automatic kept)') : `FAIL (discount changed ${autoBefore} -> ${a.totalDisc})`);
  } else if (a.auto > T && a.coupon > T) row.codeVerdict = `FAIL (stacking: automatic ${a.auto} + coupon ${a.coupon})`;
  else if (excludedCoupon > T) row.codeVerdict = `FAIL (BF discount ${excludedCoupon} landed on excluded items)`;
  else if (row.accepted) {
    if (Math.abs(a.coupon - bf) > T) row.codeVerdict = `FAIL (coupon ${a.coupon}, expected ${bf})`;
    else if (a.auto > T) row.codeVerdict = `FAIL (automatic ${a.auto} still applied)`;
    else row.codeVerdict = autoBefore > bf + T ? `PASS-TRADEOFF (code replaced automatic ${autoBefore} with BF ${bf}; customer saves ${r2(autoBefore - bf)} less than without the code)` : 'PASS';
  } else if (SEM === 'higher' && autoBefore >= bf) row.codeVerdict = `LIMITATION (code refused; customer keeps higher automatic ${autoBefore} vs BF ${bf})`;
  else row.codeVerdict = `FAIL (valid code refused; automatic ${autoBefore}, BF ${bf})`;
  row.removeVerdict = row.accepted ? (Math.abs(row.afterRemove.totalDisc - autoBefore) <= T ? 'PASS (automatic restored)' : `FAIL (after removal ${row.afterRemove.totalDisc} vs ${autoBefore})`) : 'n/a (code not applied)';
  row.effectivePct = r2((a.totalDisc / row.before.base) * 100);
  return row;
}

(async () => {
  const which = (process.argv[2] || 'ALL').toUpperCase(); const label = process.argv[3] || 'run';
  const only = process.argv[4] ? new Set(process.argv[4].split(',')) : null;
  const out = { at: new Date().toISOString(), semantics: SEM, note: 'Guest carts only; no orders; carts deleted. Amounts exclude shipping; GST is included in AU prices.', results: [], isolation: [] };
  for (const brand of ['RDD', 'SS', 'SC'].filter((x) => which === 'ALL' || which === x)) {
    const b = BRANDS[brand]; const priceCache = {};
    console.log(`\n===== ${brand} ${b.domain} (code ${labelFor(brand, b)}) semantics=${SEM} =====`);
    for (const sc of SCEN[brand].filter((x) => !only || only.has(x.id))) {
      const r = await runScenario(brand, b, sc, priceCache); out.results.push(r);
      if (r.error) { console.log(`[${r.id}] ${r.desc}: ERROR ${r.error}`); continue; }
      const prods = r.products.map((p) => `${p.pid}x${p.qty}@${p.unit}${p.eligible ? ' ELIG' : ' excl'}`).join(', ');
      console.log(`\n[${r.id}] ${r.desc}\n   products: ${prods} | list $${r.listTotal} | eligible $${r.eligibleSubtotal} -> BF 15% = $${r.bf15Expected}`);
      console.log(`   no code : automatic -$${r.before.auto} | final ${r.before.cartAmount} | offer check ${r.offerCheck}`);
      console.log(`   +${labelFor(brand, b)}: accepted=${r.accepted}${r.applyMsg ? ' (' + r.applyMsg + ')' : ''} | automatic -$${r.after.auto} | coupon -$${r.after.coupon} | final ${r.after.cartAmount} (grand ${r.after.grand}, GST ${r.after.tax}, ship ${r.after.ship}) | effective ${r.effectivePct}%`);
      console.log('   lines   : ' + r.after.lines.map((l) => `${l.pid}[list ${l.list} coupon ${l.coupon} auto ${l.auto} final ${l.final}]`).join(' '));
      console.log(`   verdict : ${r.codeVerdict} | remove code: ${r.removeVerdict} | cart deleted ${r.cartDeleted}`);
    }
    if (!only) for (const [lab, code] of [['Early Access', b.early], ['other brand', b.other]].filter(([, c]) => c)) {
      const s = new Session(b.domain); const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: 1, productId: b.pid }] });
      const id = cr.json && cr.json.id; if (!id) continue;
      const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: code });
      const acc = ar.status === 200 && (ar.json.cart?.coupons || []).some((c) => c.code === code);
      const v = acc ? 'FAIL (accepted)' : 'PASS (rejected)'; console.log(`\n[${brand} ${lab} ${code}] HTTP ${ar.status} ${v}`);
      out.isolation.push({ brand, test: lab, code, status: ar.status, verdict: v });
      await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`);
    }
  }
  const file = path.join(__dirname, `checkout-suite2-${out.at.slice(0, 10)}-${label}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 1)); console.log('\nresults written:', path.basename(file));
  const v = out.results.filter((r) => !r.error); const cnt = (k) => v.filter((r) => String(r.codeVerdict).startsWith(k)).length;
  console.log(`SUMMARY: PASS ${cnt('PASS') - cnt('PASS-TRADEOFF')} | PASS-TRADEOFF ${cnt('PASS-TRADEOFF')} | LIMITATION ${cnt('LIMITATION')} | FAIL ${cnt('FAIL')} | errors ${out.results.length - v.length}`);
})().catch((e) => { console.error('ERR', String(e.message).slice(0, 300)); process.exitCode = 2; });
