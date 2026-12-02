// Remove the TOTAL redemption cap (promotion level and code level) of a V3 BF coupon by recreating its code. One brand at a time.
// DRY-RUN by default. Apply: --apply --approval "<text>".   Rollback: rollback <backup file> --apply --approval "<text>"
//   node bf-code-recreate.js <45|46> ...
// Flow: assertions -> backup -> PUT promotion max_uses null (full body) -> DELETE code -> POST same code (max_uses 0, per-customer 1; tries to carry current_uses, falls back)
//       -> verify read-back + live guest-cart checkout. If the POST fails it retries, then restores the ORIGINAL code settings immediately.
// Redemption history: the API has no way to import prior redemptions unless the create call accepts `current_uses` (tested live, outcome logged).
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
const { Session, BRANDS } = require('./bf-checkout-matrix');

const T = {
  45: { brand: 'SS', name: 'SS BF2026 Main 15%', code: 'SSBF26', channels: [{ id: 1 }] },
  46: { brand: 'SC', name: 'SC BF2026 Main 15%', code: 'SCBF26', channels: [{ id: 1786273 }] },
};
const APPLY = process.argv.includes('--apply');
const ai = process.argv.indexOf('--approval'); const APPROVAL = ai > -1 ? process.argv[ai + 1] : null;
const arg = process.argv[2];
const LOG = path.join(__dirname, 'scheduler-logs', `code-recreate-${new Date().toISOString().slice(0, 10)}.log`);
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const j = (x) => JSON.stringify(x);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RO = ['id', 'current_uses', 'created_from'];
const strip = (p) => { const c = { ...p }; RO.forEach((k) => delete c[k]); return c; };
const diff = (a, b, ig) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !ig.includes(k) && j(a[k]) !== j(b[k]));

(async () => {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', 'SS.config.json'), 'utf8'));
  const HASH = cfg.bigcommerce.storeHashHint; if (HASH !== '498h0egvgn') throw new Error('store identity mismatch - STOP');
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN']); if (!token) throw new Error('credential MISSING - STOP');
  const raw = async (method, ep, body) => {
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`https://api.bigcommerce.com/stores/${HASH}${ep}`, { method, headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const t = await r.text(); let o; try { o = JSON.parse(t); } catch (e) { o = t; }
      if (r.status === 429) { await sleep(1500 * (i + 1)); continue; }
      return { status: r.status, body: o };
    }
    return { status: 429, body: 'rate limited' };
  };
  const read = async (id) => {
    const p = await raw('GET', `/v3/promotions/${id}`); if (p.status !== 200) throw new Error(`GET promotion ${id} -> ${p.status}`);
    const c = await raw('GET', `/v3/promotions/${id}/codes?limit=50`); if (c.status !== 200) throw new Error(`GET codes ${id} -> ${c.status}`);
    return { p: p.body.data, codes: c.body.data.map((x) => ({ id: x.id, code: x.code, max_uses: x.max_uses, max_uses_per_customer: x.max_uses_per_customer, current_uses: x.current_uses })) };
  };
  const checkout = async (brand, code) => {
    const b = BRANDS[brand]; const s = new Session(b.domain);
    const cr = await s.req('POST', '/api/storefront/carts', { lineItems: [{ quantity: 1, productId: b.pid }] }); const id = cr.json && cr.json.id; if (!id) return { ok: false, why: 'cart create failed' };
    const ar = await s.csrfRetry('POST', `/api/storefront/checkouts/${id}/coupons`, { couponCode: code });
    const co = (await s.req('GET', `/api/storefront/checkouts/${id}`)).json; await s.csrfRetry('DELETE', `/api/storefront/carts/${id}`);
    const disc = ((co.cart || {}).coupons || []).reduce((a, c) => a + Number(c.discountedAmount || 0), 0);
    return { ok: ar.status === 200 && disc > 0, status: ar.status, coupon: disc, base: Number(co.cart.baseAmount) };
  };

  // ---------- rollback mode ----------
  if (arg === 'rollback') {
    const bk = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')); const id = bk.promo; const t = T[id];
    if (!APPLY || !APPROVAL) { log('rollback DRY-RUN (needs --apply --approval)'); return; }
    const cur = await read(id);
    for (const c of cur.codes) await raw('DELETE', `/v3/promotions/${id}/codes/${c.id}`);
    const o = bk.before.codes[0];
    const post = await raw('POST', `/v3/promotions/${id}/codes`, { code: o.code, max_uses: o.max_uses, max_uses_per_customer: o.max_uses_per_customer });
    await raw('PUT', `/v3/promotions/${id}`, { ...strip(bk.before.p) });
    const v = await read(id); log(`ROLLBACK: POST ${post.status}; promo.max_uses=${j(v.p.max_uses)} codes=${j(v.codes)}`); log(`checkout: ${j(await checkout(t.brand, t.code))}`); return;
  }

  const id = Number(arg); const t = T[id]; if (!t) throw new Error('usage: <45|46> [--apply --approval "<text>"] | rollback <file>');
  const before = await read(id); const p = before.p; const c0 = before.codes[0];
  log(`${t.brand} promo ${id} "${p.name}" status=${p.status} promo.max_uses=${j(p.max_uses)} code ${t.code}: id ${c0 && c0.id} max_uses=${c0 && c0.max_uses} per_customer=${c0 && c0.max_uses_per_customer} CURRENT USES=${c0 && c0.current_uses}`);
  if (p.name !== t.name || before.codes.length !== 1 || c0.code !== t.code) throw new Error('identity check failed - STOP');
  if (p.status !== 'ENABLED' || p.can_be_used_with_other_promotions !== false || p.coupon_overrides_automatic_when_offering_higher_discounts !== true || j(p.channels) !== j(t.channels)) throw new Error('promotion settings differ from verified state - STOP');
  if (c0.max_uses_per_customer !== 1) throw new Error('per-customer limit is not 1 - STOP');
  if (c0.max_uses === 0 && p.max_uses === null) { log('Already unlimited at both levels. Nothing to do.'); return; }
  log(`redemption history that cannot be imported (if current_uses is not accepted): ${c0.current_uses} prior redemption(s) will reset to 0`);
  if (!APPLY) { log('DRY-RUN only. Nothing written.'); return; }
  if (!APPROVAL || APPROVAL.length < 12) throw new Error('--approval required - STOP');
  log(`APPROVAL RECORDED: ${APPROVAL}`);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const bfile = path.join(__dirname, 'backups', `PRE-RECREATE-promo${id}-${stamp}.json`);
  assertNoSecrets(before); fs.writeFileSync(bfile, JSON.stringify({ promo: id, at: new Date().toISOString(), approval: APPROVAL, before }, null, 1)); log(`backup: ${path.relative(ROOT, bfile)}`);

  // 1. promotion-level cap off (full body so no other field can reset)
  const put = await raw('PUT', `/v3/promotions/${id}`, { ...strip(p), max_uses: null });
  log(`PUT promotion max_uses null: HTTP ${put.status}`); if (put.status !== 200) throw new Error(`promotion PUT failed ${put.status} ${j(put.body).slice(0, 200)} - STOP (nothing else changed)`);
  // 2. swap the code with the smallest possible gap
  const t0 = Date.now();
  const del = await raw('DELETE', `/v3/promotions/${id}/codes/${c0.id}`); const t1 = Date.now();
  if (![200, 204].includes(del.status)) { log(`DELETE code failed HTTP ${del.status}; promotion cap restored? checking`); await raw('PUT', `/v3/promotions/${id}`, { ...strip(p) }); throw new Error(`code delete failed (${del.status}) - promotion restored to original - STOP`); }
  let created = null, historyAccepted = false, lastErr = null;
  const attempts = [
    { code: t.code, max_uses: 0, max_uses_per_customer: 1, current_uses: c0.current_uses, _tag: 'with current_uses' },
    { code: t.code, max_uses: 0, max_uses_per_customer: 1, _tag: 'plain' },
    { code: t.code, max_uses: 0, max_uses_per_customer: 1, _tag: 'plain retry' },
    { code: c0.code, max_uses: c0.max_uses, max_uses_per_customer: c0.max_uses_per_customer, _tag: 'ORIGINAL settings (restore)' },
    { code: c0.code, max_uses: c0.max_uses, max_uses_per_customer: c0.max_uses_per_customer, _tag: 'ORIGINAL settings (restore retry)' },
  ];
  for (const a of attempts) {
    const tag = a._tag; const body = { ...a }; delete body._tag;
    if (tag === 'with current_uses' && !(c0.current_uses > 0)) continue; // nothing to carry
    const r = await raw('POST', `/v3/promotions/${id}/codes`, body);
    if ([200, 201].includes(r.status)) { created = r; historyAccepted = tag === 'with current_uses'; log(`POST code (${tag}): HTTP ${r.status}`); break; }
    lastErr = `${tag}: ${r.status} ${j(r.body).slice(0, 160)}`; log(`POST code (${tag}) failed: ${lastErr}`);
  }
  const t2 = Date.now();
  log(`code unavailable for about ${t2 - t0} ms (delete ${t1 - t0} ms + create ${t2 - t1} ms)`);
  if (!created) { log('CRITICAL: code could not be recreated after all attempts. Manual action needed immediately.'); process.exitCode = 4; return; }
  // 3. verify
  await sleep(600);
  const after = await read(id);
  const c1 = after.codes[0];
  const dp = diff(p, after.p, ['current_uses']);
  log(`read-back: promotion fields changed ${j(dp)} | promo.max_uses=${j(after.p.max_uses)} status=${after.p.status} | codes ${after.codes.length}: ${j(after.codes)}`);
  const carried = !!c1 && c1.current_uses === c0.current_uses && c0.current_uses > 0; log(`history: API accepted the current_uses field = ${historyAccepted}; code.current_uses now ${c1 && c1.current_uses} (was ${c0.current_uses}) => history carried = ${carried || c0.current_uses === 0 ? (c0.current_uses === 0 ? 'n/a (no prior uses)' : true) : false}`);
  const okCfg = after.codes.length === 1 && c1.code === t.code && c1.max_uses === 0 && c1.max_uses_per_customer === 1 && after.p.max_uses === null && after.p.status === 'ENABLED' && j(dp) === j(['max_uses']);
  const co = await checkout(t.brand, t.code);
  log(`CHECKOUT: ${j(co)}`);
  if (okCfg && co.ok) { log(`RESULT OK: ${t.code} active, unlimited in total (promotion null, code 0), per-customer 1, working at checkout. Prior redemptions reset: ${carried ? 'none (carried)' : c0.current_uses}.`); return; }
  log('RESULT NEEDS ATTENTION: configuration or checkout check failed. Run rollback if the code is not working.'); process.exitCode = 3;
})().catch((e) => { log('STOPPED: ' + sanitizeError(e).message); process.exitCode = 2; });
