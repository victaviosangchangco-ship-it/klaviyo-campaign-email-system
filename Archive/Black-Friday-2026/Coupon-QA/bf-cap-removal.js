// Remove the TOTAL redemption cap on a BF coupon. DRY-RUN by default (GET only). Apply: --apply --approval "<text>"
//   inspect-v2        read-only: how existing RDD V2 coupons represent "unlimited" (ids and flags only; no code values printed)
//   v3 <45|46>        V3 coupon promotion: promotion max_uses 100 -> null; then code max_uses 100 -> 0 (documented unlimited); max_uses_per_customer stays 1
//   v2 92             V2 coupon RDDBF26: max_uses 100 -> 0; max_uses_per_customer stays 1
//   rollback <backup> restore the saved object
// Safeguards: store hash / name / current-value assertions, backup file, full read-back diff, automatic rollback on any unintended difference.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
const STORES = {
  RDD: { config: 'RDD.config.json', names: ['RDD_COUPON_MGR_V2_ACCESS_TOKEN'], hash: 'ugqmr0qfvf' },
  SS_SC: { config: 'SS.config.json', names: ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN'], hash: '498h0egvgn' },
};
const TARGETS = {
  v3_45: { store: 'SS_SC', kind: 'v3', id: 45, name: 'SS BF2026 Main 15%', code: 'SSBF26' },
  v3_46: { store: 'SS_SC', kind: 'v3', id: 46, name: 'SC BF2026 Main 15%', code: 'SCBF26' },
  v2_92: { store: 'RDD', kind: 'v2', id: 92, name: 'RDD BF2026 Main 15%', code: 'RDDBF26' },
};
const APPLY = process.argv.includes('--apply');
const ai = process.argv.indexOf('--approval'); const APPROVAL = ai > -1 ? process.argv[ai + 1] : null;
const mode = process.argv[2]; const arg = process.argv[3];
const LOG = path.join(__dirname, 'scheduler-logs', `cap-removal-${new Date().toISOString().slice(0, 10)}.log`);
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const j = (x) => JSON.stringify(x);

async function call(st, token, method, ep, body) {
  const r = await fetch(`https://api.bigcommerce.com/stores/${st.hash}${ep}`, { method, headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let o; try { o = JSON.parse(t); } catch (e) { o = t; }
  if (!r.ok) throw new Error(`${method} ${ep.split('?')[0]} -> ${r.status} ${typeof o === 'string' ? o.slice(0, 160) : j(o).slice(0, 300)}`);
  await sleep(250); return o;
}
const diff = (a, b, ignore) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !ignore.includes(k) && j(a[k]) !== j(b[k]));

async function readV3(st, token, id) {
  const p = (await call(st, token, 'GET', `/v3/promotions/${id}`)).data;
  const codes = (await call(st, token, 'GET', `/v3/promotions/${id}/codes?limit=50`)).data.map((c) => ({ id: c.id, code: c.code, max_uses: c.max_uses, max_uses_per_customer: c.max_uses_per_customer, current_uses: c.current_uses }));
  return { p, codes };
}
const RO3 = ['id', 'current_uses', 'created_from'];
const strip3 = (p) => { const c = { ...p }; RO3.forEach((k) => delete c[k]); return c; };

(async () => {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  if (mode === 'inspect-v2') {
    const st = { hash: STORES.RDD.hash }; const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', 'RDD.config.json'), 'utf8'));
    const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), STORES.RDD.names); if (!token) throw new Error('credential MISSING');
    const all = []; for (let pg = 1; ; pg++) { const d = await call(st, token, 'GET', `/v2/coupons?limit=250&page=${pg}`); if (!Array.isArray(d) || !d.length) break; all.push(...d); if (d.length < 250) break; }
    console.log(`V2 coupons: ${all.length}; enabled: ${all.filter((c) => c.enabled).length}`);
    const zero = all.filter((c) => Number(c.max_uses) === 0);
    console.log(`max_uses = 0: ${zero.length} (enabled ${zero.filter((c) => c.enabled).length}); of those with num_uses > 0: ${zero.filter((c) => Number(c.num_uses) > 0).length}; largest num_uses among max_uses=0 coupons: ${Math.max(0, ...zero.map((c) => Number(c.num_uses)))}`);
    console.log('sample (id | enabled | max_uses | num_uses | per_customer | expires):');
    zero.filter((c) => Number(c.num_uses) > 0).sort((a, b) => b.num_uses - a.num_uses).slice(0, 6).forEach((c) => console.log(`  ${c.id} | ${c.enabled} | ${c.max_uses} | ${c.num_uses} | ${c.max_uses_per_customer} | ${c.expires || 'none'}`));
    return;
  }
  const key = mode === 'rollback' ? null : (mode === 'v3' ? `v3_${arg}` : `v2_${arg}`);
  let tgt = TARGETS[key], bk = null;
  if (mode === 'rollback') { bk = JSON.parse(fs.readFileSync(arg, 'utf8')); tgt = TARGETS[bk.key]; }
  if (!tgt) throw new Error('usage: inspect-v2 | v3 45|46 | v2 92 | rollback <file>  [--apply --approval "<text>"]');
  const sd = STORES[tgt.store]; const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', sd.config), 'utf8'));
  const st = { hash: cfg.bigcommerce.storeHashHint }; if (st.hash !== sd.hash) throw new Error(`store identity mismatch ${st.hash} vs ${sd.hash} - STOP`);
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), sd.names); if (!token) throw new Error('credential MISSING - STOP');
  if (APPLY && (!APPROVAL || APPROVAL.length < 12)) throw new Error('--approval "<text>" required - STOP');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');

  if (tgt.kind === 'v3') {
    const before = await readV3(st, token, tgt.id); const p = before.p;
    log(`${key}: promo ${tgt.id} "${p.name}" status=${p.status} promo.max_uses=${j(p.max_uses)} codes=${j(before.codes)}`);
    if (!bk) {
      if (p.name !== tgt.name) throw new Error('promotion name mismatch - STOP');
      if ((p.max_uses !== 100 && p.max_uses !== null) || before.codes.length !== 1 || before.codes[0].code !== tgt.code || before.codes[0].max_uses !== 100 || before.codes[0].max_uses_per_customer !== 1) throw new Error('precondition failed (expected promo max_uses 100, one code with max_uses 100 and per-customer 1) - STOP');
      if (p.can_be_used_with_other_promotions !== false || p.coupon_overrides_automatic_when_offering_higher_discounts !== true || p.coupon_overrides_other_promotions !== true) throw new Error('override settings differ from the verified C1/C2 state - STOP');
    }
    const plan = bk ? 'restore saved promotion max_uses and code limits' : 'promotion.max_uses 100 -> null ; code.max_uses 100 -> 0 ; max_uses_per_customer stays 1';
    log(`plan: ${plan}`);
    if (!APPLY) { log('DRY-RUN only. Nothing written.'); return; }
    log(`APPROVAL RECORDED: ${APPROVAL}`);
    let backupFile = arg;
    if (!bk) { backupFile = path.join(__dirname, 'backups', `PRE-CAP-promo${tgt.id}-${stamp}.json`); assertNoSecrets(before); fs.writeFileSync(backupFile, JSON.stringify({ key, at: new Date().toISOString(), approval: APPROVAL, before }, null, 1)); log(`backup: ${path.relative(ROOT, backupFile)}`); }
    const want = bk ? bk.before : null;
    // phase 1: promotion-level cap (full body so no other field can reset)
    const body1 = { ...strip3(bk ? want.p : p), max_uses: bk ? want.p.max_uses : null };
    await call(st, token, 'PUT', `/v3/promotions/${tgt.id}`, body1);
    // phase 2: code-level cap via the documented optional codes object
    const wantCode = bk ? want.codes[0] : { max_uses: 0, max_uses_per_customer: 1 };
    try { await call(st, token, 'PUT', `/v3/promotions/${tgt.id}`, { ...body1, codes: { id: before.codes[0].id, max_uses: wantCode.max_uses, max_uses_per_customer: wantCode.max_uses_per_customer } }); }
    catch (e) { log(`phase 2 (codes object) rejected: ${sanitizeError(e).message}`); }
    let after; for (let i = 0; i < 3; i++) { await sleep(i ? 2500 : 0); after = await readV3(st, token, tgt.id); if (after.p.max_uses === body1.max_uses) break; }
    const dp = diff(before.p, after.p, ['current_uses']); const c0 = before.codes[0], c1 = after.codes[0];
    const dc = c0 && c1 ? diff(c0, c1, ['current_uses']) : ['code missing'];
    log(`read-back: promotion fields changed: ${j(dp)} -> promo.max_uses=${j(after.p.max_uses)} | code fields changed: ${j(dc)} -> code.max_uses=${j(c1 && c1.max_uses)} per_customer=${j(c1 && c1.max_uses_per_customer)} uses=${j(c1 && c1.current_uses)} (was ${j(c0 && c0.current_uses)}) code count ${after.codes.length}`);
    const okPromo = j(dp.sort()) === j(['max_uses']) || (bk && true);
    const okCode = after.codes.length === 1 && c1.code === c0.code && c1.max_uses_per_customer === c0.max_uses_per_customer && c1.current_uses === c0.current_uses && (bk ? c1.max_uses === wantCode.max_uses : c1.max_uses === 0) && j(dc.sort()) === j(bk ? [] : ['max_uses']) || (bk && c1.max_uses === wantCode.max_uses);
    if (bk) { log(okPromo && okCode ? 'ROLLBACK VERIFIED' : 'ROLLBACK DIFFERENCES REMAIN - investigate'); return; }
    if (after.p.max_uses === null && okPromo && okCode) { log('RESULT OK: total cap removed (promotion null, code 0), per-customer limit and history preserved.'); return; }
    log('UNEXPECTED / INCOMPLETE RESULT -> AUTOMATIC ROLLBACK');
    await call(st, token, 'PUT', `/v3/promotions/${tgt.id}`, { ...strip3(before.p), max_uses: 100, codes: { id: before.codes[0].id, max_uses: 100, max_uses_per_customer: 1 } });
    const rb = await readV3(st, token, tgt.id); log(`rollback differences: promo ${j(diff(before.p, rb.p, ['current_uses']))} code ${j(diff(before.codes[0], rb.codes[0], ['current_uses']))}`);
    process.exitCode = 3; return;
  }

  // ---- V2 coupon ----
  const getV2 = () => call(st, token, 'GET', `/v2/coupons/${tgt.id}`);
  const before = await getV2();
  log(`${key}: V2 coupon ${tgt.id} "${before.name}" enabled=${before.enabled} max_uses=${before.max_uses} per_customer=${before.max_uses_per_customer} num_uses=${before.num_uses} expires=${before.expires}`);
  if (!bk) {
    if (before.name !== tgt.name || before.code !== tgt.code) throw new Error('V2 coupon identity mismatch - STOP');
    if (Number(before.max_uses) !== 100 || Number(before.max_uses_per_customer) !== 1 || before.enabled !== true) throw new Error('precondition failed (expected max_uses 100, per-customer 1, enabled) - STOP');
  }
  log(`plan: ${bk ? 'restore saved max_uses' : 'max_uses 100 -> 0 ; max_uses_per_customer stays 1'}`);
  if (!APPLY) { log('DRY-RUN only. Nothing written.'); return; }
  log(`APPROVAL RECORDED: ${APPROVAL}`);
  let backupFile = arg;
  if (!bk) { backupFile = path.join(__dirname, 'backups', `PRE-CAP-V2coupon${tgt.id}-${stamp}.json`); assertNoSecrets(before); fs.writeFileSync(backupFile, JSON.stringify({ key, at: new Date().toISOString(), approval: APPROVAL, before }, null, 1)); log(`backup: ${path.relative(ROOT, backupFile)}`); }
  const src = bk ? bk.before : before;
  const WRITABLE = ['name', 'type', 'amount', 'min_purchase', 'enabled', 'code', 'applies_to', 'max_uses', 'max_uses_per_customer', 'restricted_to', 'shipping_methods'];
  const body = Object.fromEntries(WRITABLE.filter((k) => src[k] !== undefined).map((k) => [k, src[k]]));
  if (src.expires && !String(src.expires).includes('never')) body.expires = src.expires;
  body.max_uses = bk ? bk.before.max_uses : 0;
  await call(st, token, 'PUT', `/v2/coupons/${tgt.id}`, body);
  const after = await getV2();
  const d = diff(before, after, ['num_uses']);
  log(`read-back: fields changed ${j(d)} -> max_uses=${j(after.max_uses)} per_customer=${j(after.max_uses_per_customer)} num_uses=${j(after.num_uses)} (was ${j(before.num_uses)}) enabled=${j(after.enabled)} expires=${j(after.expires)}`);
  const ok = bk ? Number(after.max_uses) === Number(bk.before.max_uses) : (j(d) === j(['max_uses']) && Number(after.max_uses) === 0 && after.num_uses === before.num_uses);
  if (ok) { log(bk ? 'ROLLBACK VERIFIED' : 'RESULT OK: total cap removed (max_uses 0), per-customer limit, history, expiry, eligibility unchanged.'); return; }
  if (!bk) {
    log('UNEXPECTED RESULT -> AUTOMATIC ROLLBACK');
    const rb = Object.fromEntries(WRITABLE.filter((k) => before[k] !== undefined).map((k) => [k, before[k]])); if (before.expires) rb.expires = before.expires;
    await call(st, token, 'PUT', `/v2/coupons/${tgt.id}`, rb);
    const x = await getV2(); log(`rollback differences: ${j(diff(before, x, ['num_uses']))}`); process.exitCode = 3;
  }
})().catch((e) => { log('STOPPED: ' + sanitizeError(e).message); process.exitCode = 2; });
