// RDD: migrate RDDBF26 from legacy V2 coupon 92 to a V3 coupon promotion (item-level filter, override of automatic promotions, unlimited total, one use per customer).
// Subcommands (DRY-RUN unless --apply --approval "<text>"):
//   inspect       read-only: current V2 coupon, current V3 build (if any), usage, eligibility list
//   create-test   build the V3 promotion with a RANDOM temporary code (stored only in an OS temp file, never printed) and layered restrictions
//   finalize      delete the temporary code, set the final end date, remove the test caps (V3 promotion has no live code afterwards)
//   cutover       V2 disable + code rename, create code RDDBF26 on the V3 promotion, verify at checkout, auto-restore V2 on any failure (minimal gap)
//   rollback      remove RDDBF26 from V3 and restore V2 coupon 92 from the cutover backup
//   cleanup-test  delete the V3 test build (only if cutover never happened)
// Credentials are loaded inside the script; the temporary code and tokens are never written to the repo, logs or reports.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
const { Session, BRANDS } = require('./bf-checkout-matrix');

const HASH_EXPECTED = 'ugqmr0qfvf';
const STATE = path.join(os.tmpdir(), 'bf-rdd-v3-state.json');       // promotion id (not secret)
const CODEFILE = path.join(os.tmpdir(), 'bf-rdd-test-code.txt');     // temporary secret code (outside the repo)
const FINAL_NAME = 'RDD BF2026 Main 15%';
const FINAL_START = '2026-11-22T13:00:00+00:00';
const FINAL_END = '2026-12-01T12:59:59+00:00';
const V2_ID = 92, REAL_CODE = 'RDDBF26', RETIRED_CODE = 'RDDBF26V2OLD';
const sub = process.argv[2];
const APPLY = process.argv.includes('--apply');
const ai = process.argv.indexOf('--approval'); const APPROVAL = ai > -1 ? process.argv[ai + 1] : null;
const LOG = path.join(__dirname, 'scheduler-logs', `rdd-v3-migrate-${new Date().toISOString().slice(0, 10)}.log`);
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const j = (x) => JSON.stringify(x);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RO = ['id', 'current_uses', 'created_from'];
const strip = (p) => { const c = { ...p }; RO.forEach((k) => delete c[k]); return c; };
const diff = (a, b, ig = []) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !['current_uses', 'created_from', ...ig].includes(k) && j(a[k]) !== j(b[k]));
const V2_WRITABLE = ['name', 'type', 'amount', 'min_purchase', 'enabled', 'code', 'applies_to', 'max_uses', 'max_uses_per_customer', 'restricted_to', 'shipping_methods'];
const v2Body = (c, over = {}) => { const b = Object.fromEntries(V2_WRITABLE.filter((k) => c[k] !== undefined).map((k) => [k, c[k]])); if (c.expires && !String(c.expires).includes('never')) b.expires = c.expires; return { ...b, ...over }; };

(async () => {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', 'RDD.config.json'), 'utf8'));
  const HASH = cfg.bigcommerce.storeHashHint; if (HASH !== HASH_EXPECTED) throw new Error(`store identity mismatch (${HASH}) - STOP`);
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), ['RDD_COUPON_MGR_V2_ACCESS_TOKEN']); if (!token) throw new Error('credential MISSING - STOP');
  const raw = async (method, ep, body) => {
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`https://api.bigcommerce.com/stores/${HASH}${ep}`, { method, headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const t = await r.text(); let o; try { o = JSON.parse(t); } catch (e) { o = t; }
      if (r.status === 429) { await sleep(1500 * (i + 1)); continue; }
      return { status: r.status, body: o };
    }
    return { status: 429, body: 'rate limited' };
  };
  const getV2 = async () => { const r = await raw('GET', `/v2/coupons/${V2_ID}`); if (r.status !== 200) throw new Error(`GET V2 ${r.status}`); return r.body; };
  const getP = async (id) => { const r = await raw('GET', `/v3/promotions/${id}`); if (r.status !== 200) throw new Error(`GET promotion ${id} -> ${r.status}`); return r.body.data; };
  const getCodes = async (id) => { const r = await raw('GET', `/v3/promotions/${id}/codes?limit=50`); return r.status === 200 ? r.body.data.map((c) => ({ id: c.id, code: c.code, max_uses: c.max_uses, max_uses_per_customer: c.max_uses_per_customer, current_uses: c.current_uses })) : []; };
  const state = () => { try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) { return null; } };
  const needApproval = () => { if (!APPROVAL || APPROVAL.length < 12) throw new Error('--approval "<text>" required - STOP'); log(`APPROVAL RECORDED: ${APPROVAL}`); };
  const maskCodes = (arr) => arr.map((c) => (c.code === REAL_CODE || c.code === RETIRED_CODE ? c : { ...c, code: '<temporary code>' }));
  const checkoutCode = async (code, label, items = [[1010, 2]]) => {
    const b = BRANDS.RDD; const s = new Session(b.domain);
    const cr = await s.req('POST', '/api/storefront/carts', { lineItems: items.map(([productId, quantity]) => ({ productId, quantity })) }); const id = cr.json && cr.json.id; if (!id) return { ok: false, why: 'cart create failed' };
    const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: code });
    const co = (await s.req('GET', `/api/storefront/checkouts/${id}`)).json; await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`);
    const c = co.cart || {}; const coupon = (c.coupons || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0); const tot = (c.discounts || []).reduce((a, d) => a + Number(d.discountedAmount || 0), 0);
    return { ok: ar.status === 200 && coupon > 0, status: ar.status, base: Number(c.baseAmount), coupon: Math.round(coupon * 100) / 100, automatic: Math.round((tot - coupon) * 100) / 100, label };
  };

  const v2 = await getV2(); const ids = v2.applies_to.ids;
  const st = state();
  if (sub === 'inspect') {
    log(`V2 ${V2_ID}: "${v2.name}" code ${v2.code} enabled=${v2.enabled} 15% | products ${ids.length} | expires ${v2.expires} | max_uses ${v2.max_uses} per_customer ${v2.max_uses_per_customer} | num_uses (history that cannot be imported) ${v2.num_uses}`);
    if (st) { const p = await getP(st.promoId); log(`V3 build ${st.promoId}: "${p.name}" status=${p.status} max_uses=${j(p.max_uses)} end=${p.end_date} uses=${p.current_uses} codes=${j(maskCodes(await getCodes(st.promoId)))}`); } else log('no V3 build recorded');
    return;
  }

  if (sub === 'create-test') {
    if (st) throw new Error(`a V3 build already exists (promotion ${st.promoId}) - STOP`);
    const bak = fs.readdirSync(path.join(__dirname, 'backups')).filter((f) => f.startsWith('PRE-CAP-V2coupon92')).sort()[0];
    const orig = JSON.parse(fs.readFileSync(path.join(__dirname, 'backups', bak), 'utf8')).before;
    if (j(orig.applies_to.ids) !== j(ids)) throw new Error('V2 eligibility list differs from the verified backup - STOP');
    if (v2.enabled !== true || v2.code !== REAL_CODE || Number(v2.max_uses_per_customer) !== 1 || String(v2.amount).replace(/0+$/, '') !== '15.') throw new Error('V2 coupon differs from verified state - STOP');
    const existing = await raw('GET', '/v3/promotions?limit=250&redemption_type=COUPON'); if ((existing.body.data || []).some((p) => p.name === FINAL_NAME)) throw new Error('a V3 coupon with the final name already exists - STOP');
    const testEnd = new Date(Date.now() + 3 * 3600 * 1000).toISOString().replace(/\.\d+Z$/, '+00:00');
    const promo = {
      name: FINAL_NAME, redemption_type: 'COUPON', coupon_type: 'SINGLE', status: 'ENABLED', start_date: FINAL_START, end_date: testEnd, max_uses: 30,
      currency_code: 'AUD', channels: [{ id: 1 }], can_be_used_with_other_promotions: false, coupon_overrides_automatic_when_offering_higher_discounts: true, notifications: [],
      rules: [{ action: { cart_items: { discount: { percentage_amount: '15' }, strategy: 'LEAST_EXPENSIVE', add_free_item: false, as_total: false, include_items_considered_by_condition: true, exclude_items_on_sale: false, items: { products: ids } } }, apply_once: false, stop: false, condition: { cart: { items: { products: ids }, minimum_quantity: 1 } } }],
    };
    log(`plan: create V3 coupon promotion "${FINAL_NAME}" (${ids.length} products, 15%, item filter, override on, channel 1, promotion cap 30, expires ${testEnd}) + 1 random temporary code (cap 30, not printed)`);
    if (!APPLY) { log('DRY-RUN only. Nothing written.'); return; }
    needApproval();
    const cr = await raw('POST', '/v3/promotions', promo); log(`POST promotion: HTTP ${cr.status}${cr.status >= 300 ? ' ' + j(cr.body).slice(0, 400) : ''}`);
    if (cr.status >= 300) throw new Error('promotion create failed - nothing created');
    const pid = cr.body.data.id; fs.writeFileSync(STATE, JSON.stringify({ promoId: pid, createdAt: new Date().toISOString() }));
    const code = 'T' + crypto.randomBytes(14).toString('hex').toUpperCase(); fs.writeFileSync(CODEFILE, code, { mode: 0o600 });
    const cc = await raw('POST', `/v3/promotions/${pid}/codes`, { code, max_uses: 30, max_uses_per_customer: 0 }); log(`POST temporary code: HTTP ${cc.status}${cc.status >= 300 ? ' ' + j(cc.body).slice(0, 200) : ''}`);
    if (cc.status >= 300) { await raw('DELETE', `/v3/promotions/${pid}`); fs.unlinkSync(STATE); throw new Error('code create failed; promotion removed again'); }
    const p = await getP(pid); log(`V3 build created: id ${pid} status=${p.status} can_combine=${p.can_be_used_with_other_promotions} child=${p.coupon_overrides_automatic_when_offering_higher_discounts} parent=${p.coupon_overrides_other_promotions} channels=${j(p.channels)} cap=${p.max_uses} end=${p.end_date} codes=${j(maskCodes(await getCodes(pid)))}`);
    log(`temporary code stored outside the repo (${path.basename(CODEFILE)}); expires with the promotion at ${testEnd}`);
    return;
  }
  if (!st) throw new Error('no V3 build recorded - run create-test first');
  const pid = st.promoId;

  if (sub === 'finalize') {
    const p = await getP(pid); const codes = await getCodes(pid);
    log(`V3 build ${pid}: uses=${p.current_uses} codes=${j(maskCodes(codes))} (test uses must be 0)`);
    if (p.current_uses !== 0 || codes.some((c) => c.current_uses !== 0)) throw new Error('test build shows redemptions - STOP and investigate');
    log('plan: delete temporary code; set end_date to the final expiry; promotion cap 30 -> none');
    if (!APPLY) { log('DRY-RUN only.'); return; }
    needApproval();
    for (const c of codes) { const d = await raw('DELETE', `/v3/promotions/${pid}/codes/${c.id}`); log(`delete temporary code: HTTP ${d.status}`); }
    try { fs.unlinkSync(CODEFILE); } catch (e) { /* none */ }
    const put = await raw('PUT', `/v3/promotions/${pid}`, { ...strip(p), end_date: FINAL_END, max_uses: null });
    const v = await getP(pid); log(`PUT HTTP ${put.status}; differences vs before: ${j(diff(p, v))}; end=${v.end_date} cap=${j(v.max_uses)} codes now ${(await getCodes(pid)).length}`);
    if (v.end_date !== FINAL_END || v.max_uses !== null) process.exitCode = 3; return;
  }

  if (sub === 'cutover') {
    const p = await getP(pid); const codes = await getCodes(pid);
    if (codes.length !== 0 || p.end_date !== FINAL_END || p.max_uses !== null || p.status !== 'ENABLED') throw new Error('V3 build is not in the finalized state (no codes, final end date, no cap, enabled) - run finalize first - STOP');
    if (v2.enabled !== true || v2.code !== REAL_CODE) throw new Error('V2 coupon is not the live RDDBF26 - STOP');
    log(`cutover plan: V2 ${V2_ID} (history ${v2.num_uses} redemption(s) that cannot be imported) -> disabled + code renamed ${RETIRED_CODE}; V3 promotion ${pid} gets code ${REAL_CODE} (unlimited, 1 per customer)`);
    if (!APPLY) { log('DRY-RUN only.'); return; }
    needApproval();
    const bfile = path.join(__dirname, 'backups', `PRE-RDD-CUTOVER-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    assertNoSecrets({ v2, p }); fs.writeFileSync(bfile, JSON.stringify({ at: new Date().toISOString(), approval: APPROVAL, v2, v3: p, v2Body: v2Body(v2) }, null, 1)); log(`backup: ${path.relative(ROOT, bfile)}`);
    const t0 = Date.now();
    const off = await raw('PUT', `/v2/coupons/${V2_ID}`, v2Body(v2, { enabled: false, code: RETIRED_CODE, name: `${v2.name} (V2 retired 25 Nov)` }));
    if (off.status !== 200) { log(`V2 disable failed HTTP ${off.status} ${j(off.body).slice(0, 200)} - nothing changed`); process.exitCode = 3; return; }
    let created = null;
    for (let i = 0; i < 4 && !created; i++) {
      const r = await raw('POST', `/v3/promotions/${pid}/codes`, { code: REAL_CODE, max_uses: 0, max_uses_per_customer: 1 });
      if ([200, 201].includes(r.status)) created = r; else log(`POST ${REAL_CODE} attempt ${i + 1} failed: HTTP ${r.status} ${j(r.body).slice(0, 200)}`);
    }
    const t1 = Date.now();
    if (!created) {
      const rb = await raw('PUT', `/v2/coupons/${V2_ID}`, v2Body(v2)); log(`FAILURE -> V2 restored immediately: HTTP ${rb.status}; ${REAL_CODE} was unavailable for about ${Date.now() - t0} ms`); process.exitCode = 4; return;
    }
    log(`${REAL_CODE} unavailable for about ${t1 - t0} ms`);
    await sleep(500);
    const v2n = await getV2(); const pn = await getP(pid); const cn = await getCodes(pid);
    log(`read-back: V2 enabled=${v2n.enabled} code=${v2n.code} | V3 status=${pn.status} codes=${j(cn)} | V3 max_uses=${j(pn.max_uses)} end=${pn.end_date}`);
    const c1 = await checkoutCode(REAL_CODE, 'above $200 eligible'); log(`CHECKOUT ${REAL_CODE}: ${j(c1)}`);
    const okCfg = v2n.enabled === false && cn.length === 1 && cn[0].code === REAL_CODE && cn[0].max_uses === 0 && cn[0].max_uses_per_customer === 1;
    if (okCfg && c1.ok && c1.automatic === 0) { log(`RESULT OK: ${REAL_CODE} now served by V3 promotion ${pid} (unlimited, 1 per customer); V2 coupon retired (disabled, kept as rollback). No duplicate active codes.`); return; }
    log('VERIFICATION FAILED -> AUTOMATIC ROLLBACK');
    for (const c of cn) await raw('DELETE', `/v3/promotions/${pid}/codes/${c.id}`);
    const rb = await raw('PUT', `/v2/coupons/${V2_ID}`, v2Body(v2)); const chk = await checkoutCode(REAL_CODE, 'after rollback'); log(`V2 restored HTTP ${rb.status}; checkout after rollback: ${j(chk)}`); process.exitCode = 3; return;
  }

  if (sub === 'rollback') {
    if (!APPLY) { log('rollback DRY-RUN'); return; } needApproval();
    const bfile = fs.readdirSync(path.join(__dirname, 'backups')).filter((f) => f.startsWith('PRE-RDD-CUTOVER-')).sort().pop(); if (!bfile) throw new Error('no cutover backup found');
    const bk = JSON.parse(fs.readFileSync(path.join(__dirname, 'backups', bfile), 'utf8'));
    for (const c of await getCodes(pid)) await raw('DELETE', `/v3/promotions/${pid}/codes/${c.id}`);
    const rb = await raw('PUT', `/v2/coupons/${V2_ID}`, bk.v2Body); const chk = await checkoutCode(REAL_CODE, 'after rollback'); log(`ROLLBACK: V2 PUT HTTP ${rb.status}; checkout ${j(chk)}`); return;
  }

  if (sub === 'cleanup-test') {
    if (v2.code !== REAL_CODE || v2.enabled !== true) throw new Error('cutover appears to have happened - refusing to delete - STOP');
    if (!APPLY) { log('cleanup DRY-RUN'); return; } needApproval();
    for (const c of await getCodes(pid)) await raw('DELETE', `/v3/promotions/${pid}/codes/${c.id}`);
    const d = await raw('DELETE', `/v3/promotions/${pid}`); log(`delete V3 test build ${pid}: HTTP ${d.status}`); try { fs.unlinkSync(STATE); fs.unlinkSync(CODEFILE); } catch (e) { /* ok */ } return;
  }
  throw new Error('usage: inspect | create-test | finalize | cutover | rollback | cleanup-test  [--apply --approval "<text>"]');
})().catch((e) => { log('STOPPED: ' + sanitizeError(e).message); process.exitCode = 2; });
