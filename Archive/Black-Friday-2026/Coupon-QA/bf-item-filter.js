// Add the item-level discount filter to a V3 BF coupon (SS promo 45 / SC promo 46): rules[0].action.cart_items.items = { products: <the SAME eligibility list> }.
// The eligibility list itself is never changed. Optional --mode always: coupon_overrides_automatic_when_offering_higher_discounts true -> false while the parent
// "coupon overrides other promotions" stays true (the coupon then replaces automatic promotions even when its discount is smaller).
// DRY-RUN by default. Apply: --apply --approval "<text>". Rollback: rollback <backup file> --apply --approval "<text>".
//   node bf-item-filter.js <45|46> [--mode higher|always] ...
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
const T = { 45: { name: 'SS BF2026 Main 15%', channels: [{ id: 1 }] }, 46: { name: 'SC BF2026 Main 15%', channels: [{ id: 1786273 }] } };
const APPLY = process.argv.includes('--apply');
const ai = process.argv.indexOf('--approval'); const APPROVAL = ai > -1 ? process.argv[ai + 1] : null;
const mi = process.argv.indexOf('--mode'); const MODE = mi > -1 ? process.argv[mi + 1] : 'higher';
const arg = process.argv[2];
const LOG = path.join(__dirname, 'scheduler-logs', `item-filter-${new Date().toISOString().slice(0, 10)}.log`);
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const j = (x) => JSON.stringify(x);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RO = ['id', 'current_uses', 'created_from'];
const strip = (p) => { const c = { ...p }; RO.forEach((k) => delete c[k]); return c; };
const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !['current_uses', 'created_from'].includes(k) && j(a[k]) !== j(b[k]));

(async () => {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', 'SS.config.json'), 'utf8'));
  const HASH = cfg.bigcommerce.storeHashHint; if (HASH !== '498h0egvgn') throw new Error('store identity mismatch - STOP');
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN']); if (!token) throw new Error('credential MISSING - STOP');
  const call = async (method, ep, body) => {
    const r = await fetch(`https://api.bigcommerce.com/stores/${HASH}${ep}`, { method, headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let o; try { o = JSON.parse(t); } catch (e) { o = t; }
    await sleep(250); return { status: r.status, body: o };
  };
  const get = async (id) => { const r = await call('GET', `/v3/promotions/${id}`); if (r.status !== 200) throw new Error(`GET ${id} -> ${r.status}`); return r.body.data; };

  if (arg === 'rollback') {
    const bk = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
    if (!APPLY || !APPROVAL) { log('rollback DRY-RUN (needs --apply --approval)'); return; }
    const put = await call('PUT', `/v3/promotions/${bk.promo}`, strip(bk.before));
    const v = await get(bk.promo); log(`ROLLBACK PUT ${put.status}; differences vs backup: ${j(diff(bk.before, v))}`); return;
  }
  const id = Number(arg); const t = T[id]; if (!t) throw new Error('usage: <45|46> [--mode higher|always] [--apply --approval "<text>"] | rollback <file>');
  const before = await get(id);
  const rule = before.rules[0]; const list = rule.condition.cart.items.products;
  log(`promo ${id} "${before.name}" status=${before.status} codes cap: promotion max_uses=${j(before.max_uses)} | eligibility list size ${list.length} | action ${j(rule.action.cart_items)} | child=${before.coupon_overrides_automatic_when_offering_higher_discounts} parent=${before.coupon_overrides_other_promotions}`);
  if (before.name !== t.name || before.status !== 'ENABLED' || before.can_be_used_with_other_promotions !== false || j(before.channels) !== j(t.channels) || before.rules.length !== 1) throw new Error('precondition failed (identity / settings / rule count) - STOP');
  if (before.coupon_overrides_other_promotions !== true) throw new Error('parent override toggle is not true - STOP');
  const wantChild = MODE === 'always' ? false : true;
  const hasFilter = rule.action.cart_items.items && j(rule.action.cart_items.items.products) === j(list);
  if (hasFilter && before.coupon_overrides_automatic_when_offering_higher_discounts === wantChild) { log('Already in the requested state. Nothing to do.'); return; }
  const rules = JSON.parse(JSON.stringify(before.rules)); rules[0].action.cart_items.items = { products: list };
  const target = { ...strip(before), rules, coupon_overrides_automatic_when_offering_higher_discounts: wantChild };
  const expected = ['rules'].concat(before.coupon_overrides_automatic_when_offering_higher_discounts !== wantChild ? ['coupon_overrides_automatic_when_offering_higher_discounts'] : []);
  log(`plan (mode ${MODE}): add action items filter = same ${list.length}-product list; child flag -> ${wantChild}; expected changed fields: ${j(expected)}`);
  if (!APPLY) { log('DRY-RUN only. Nothing written.'); return; }
  if (!APPROVAL || APPROVAL.length < 12) throw new Error('--approval required - STOP');
  log(`APPROVAL RECORDED: ${APPROVAL}`);
  const bfile = path.join(__dirname, 'backups', `PRE-ITEMFILTER-promo${id}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  assertNoSecrets(before); fs.writeFileSync(bfile, JSON.stringify({ promo: id, at: new Date().toISOString(), mode: MODE, approval: APPROVAL, before }, null, 1)); log(`backup: ${path.relative(ROOT, bfile)}`);
  const put = await call('PUT', `/v3/promotions/${id}`, target);
  log(`PUT HTTP ${put.status}${put.status === 200 ? '' : ' ' + j(put.body).slice(0, 300)}`);
  if (put.status !== 200) { log('PUT rejected: nothing changed (verify below)'); const v0 = await get(id); log(`unchanged check: differences ${j(diff(before, v0))}`); process.exitCode = 3; return; }
  let after; for (let i = 0; i < 3; i++) { await sleep(i ? 2000 : 400); after = await get(id); if (j(after.rules) === j(rules)) break; }
  const d = diff(before, after);
  log(`read-back differences: ${j(d)} | action now ${j(after.rules[0].action.cart_items)} | child=${after.coupon_overrides_automatic_when_offering_higher_discounts} parent=${after.coupon_overrides_other_promotions} | condition list unchanged: ${j(after.rules[0].condition) === j(before.rules[0].condition)}`);
  const ok = j(d.slice().sort()) === j(expected.slice().sort()) && j(after.rules[0].condition) === j(before.rules[0].condition) && after.coupon_overrides_other_promotions === true && after.can_be_used_with_other_promotions === false;
  if (ok) { log('RESULT OK: configuration applied exactly as planned. Run the checkout suite now.'); return; }
  log('UNEXPECTED DIFFERENCE -> AUTOMATIC ROLLBACK');
  await call('PUT', `/v3/promotions/${id}`, strip(before)); const rb = await get(id); log(`rollback differences vs original: ${j(diff(before, rb))}`); process.exitCode = 3;
})().catch((e) => { log('STOPPED: ' + sanitizeError(e).message); process.exitCode = 2; });
