// PREPARED, NOT EXECUTED. Single-field live promotion change with backup, read-back diff and automatic rollback.
// DRY-RUN by default (GET only, prints the exact diff). Applying requires:  --apply --approval "<who/when approved this exact change>"
// Actions:
//   c1  SS BF coupon  (shared store promo 45): coupon_overrides_automatic_when_offering_higher_discounts false -> true
//   c2  SC BF coupon  (shared store promo 46): same
//   c3  RDD automatic promo 100: can_be_used_with_other_promotions true -> false          (RDD fix candidate, see report)
//   rollback <backup-file>: restores the saved object (PUT) and verifies
// Nothing else is changed: all other fields are sent back exactly as read; any other difference on read-back triggers rollback.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));

const ACTIONS = {
  c1: { store: 'SS_SC', hash: '498h0egvgn', promo: 45, field: 'coupon_overrides_automatic_when_offering_higher_discounts', from: false, to: true, coupled: ['coupon_overrides_other_promotions'], must: { name: 'SS BF2026 Main 15%', can_be_used_with_other_promotions: false, coupon_overrides_other_promotions: false, redemption_type: 'COUPON', channels: [{ id: 1 }], max_uses: 100 } },
  c2: { store: 'SS_SC', hash: '498h0egvgn', promo: 46, field: 'coupon_overrides_automatic_when_offering_higher_discounts', from: false, to: true, coupled: ['coupon_overrides_other_promotions'], must: { name: 'SC BF2026 Main 15%', can_be_used_with_other_promotions: false, coupon_overrides_other_promotions: false, redemption_type: 'COUPON', channels: [{ id: 1786273 }], max_uses: 100 } },
  c3: { store: 'RDD', hash: 'ugqmr0qfvf', promo: 100, field: 'can_be_used_with_other_promotions', from: true, to: false, must: { name: 'Black Friday Website promotions', redemption_type: 'AUTOMATIC' } },
};
const STORES = {
  RDD: { config: 'RDD.config.json', names: ['RDD_COUPON_MGR_V2_ACCESS_TOKEN'] },
  SS_SC: { config: 'SS.config.json', names: ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN'] },
};
const READ_ONLY_KEYS = ['id', 'current_uses', 'created_from', '_codes', '_keys'];
const APPLY = process.argv.includes('--apply');
const apIdx = process.argv.indexOf('--approval');
const APPROVAL = apIdx > -1 ? process.argv[apIdx + 1] : null;
const action = process.argv[2];
const LOG = path.join(__dirname, 'scheduler-logs', `promo-change-${new Date().toISOString().slice(0, 10)}.log`);
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(store, token, method, ep, body) {
  const r = await fetch(`https://api.bigcommerce.com/stores/${store.hash}${ep}`, { method, headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  if (!r.ok) throw new Error(`${method} ${ep} -> ${r.status} ${typeof j === 'string' ? j.slice(0, 200) : JSON.stringify(j).slice(0, 300)}`);
  await sleep(200); return j;
}
const strip = (o) => { const c = { ...o }; READ_ONLY_KEYS.forEach((k) => delete c[k]); return c; };
const diffKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !READ_ONLY_KEYS.includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b[k]));

(async () => {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  let spec, restoreFile = null;
  if (action === 'rollback') {
    restoreFile = process.argv[3]; if (!restoreFile) throw new Error('rollback needs a backup file');
    const bk = JSON.parse(fs.readFileSync(restoreFile, 'utf8')); spec = { ...ACTIONS[bk.action], backup: bk };
  } else spec = ACTIONS[action];
  if (!spec) throw new Error('usage: c1 | c2 | c3 | rollback <file>   [--apply --approval "<text>"]');
  const sdef = STORES[spec.store];
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', sdef.config), 'utf8'));
  const store = { hash: cfg.bigcommerce.storeHashHint };
  if (spec.hash && store.hash !== spec.hash) throw new Error(`store identity mismatch: configured ${store.hash}, expected ${spec.hash} - STOP`);
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), sdef.names);
  if (!token) throw new Error('credential unavailable (MISSING) - STOP');
  const ep = `/v3/promotions/${spec.promo}`;
  const before = (await call(store, token, 'GET', ep)).data;
  log(`${action} promo ${spec.promo} "${before.name}" status=${before.status} ${spec.field}=${before[spec.field]}`);

  let target;
  if (action === 'rollback') target = strip(spec.backup.before);
  else {
    if (before[spec.field] !== spec.from) throw new Error(`precondition failed: ${spec.field} is ${before[spec.field]}, expected ${spec.from} (already changed?) - STOP`);
    for (const [k, v] of Object.entries(spec.must)) if (JSON.stringify(before[k]) !== JSON.stringify(v)) throw new Error(`precondition failed: ${k}=${JSON.stringify(before[k])} expected ${JSON.stringify(v)} - STOP`);
    if (before.status !== 'ENABLED') throw new Error('promotion not ENABLED - STOP');
    target = { ...strip(before), [spec.field]: spec.to };
    if (process.argv.includes('--minimal')) {
      // request shape proven on these promotions by bf-coupon-scheduler.js (omitted fields were preserved); read-back diff still guards everything
      const MIN = ['name', 'redemption_type', 'channels', 'status', 'start_date', 'end_date', 'max_uses', 'rules', 'can_be_used_with_other_promotions'];
      target = Object.fromEntries([...MIN.map((k) => [k, before[k]]), [spec.field, spec.to]]);
    }
  }
  const planned = diffKeys(before, { ...before, ...target });
  log(`planned change: ${planned.join(', ') || '(none)'} -> ${JSON.stringify(planned.map((k) => target[k]))}`);
  if (!APPLY) { log('DRY-RUN only. Nothing written.'); return; }
  if (!APPROVAL || APPROVAL.length < 12) throw new Error('--approval "<text>" required to apply - STOP');
  log(`APPROVAL RECORDED: ${APPROVAL}`);

  let backupFile = restoreFile;
  if (action !== 'rollback') {
    backupFile = path.join(__dirname, 'backups', `PRE-${action.toUpperCase()}-promo${spec.promo}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    assertNoSecrets(before); fs.writeFileSync(backupFile, JSON.stringify({ action, promo: spec.promo, at: new Date().toISOString(), approval: APPROVAL, before }, null, 1));
    log(`backup written: ${path.relative(ROOT, backupFile)}`);
  }
  const put = await call(store, token, 'PUT', ep, target);
  const pd = put && put.data ? put.data : {};
  log(`PUT accepted. response ${spec.field || 'field'}=${JSON.stringify(pd[spec.field])}`);
  let after = null;
  for (let i = 0; i < 4; i++) {
    if (i) await sleep(2500);
    after = (await call(store, token, 'GET', ep)).data;
    if (action === 'rollback' || after[spec.field] === spec.to) break;
    log(`read-back poll ${i + 1}: ${spec.field}=${JSON.stringify(after[spec.field])} (expected ${spec.to})`);
  }
  const changed = diffKeys(before, after);
  log(`read-back differences vs before: ${changed.join(', ') || '(none)'}`);
  // BigCommerce couples coupon_overrides_other_promotions to the "when higher" flag: turning the flag on sets the parent toggle automatically (observed 25 Nov).
  const expected = action === 'rollback' ? diffKeys(before, strip(spec.backup.before)) : [spec.field, ...(spec.coupled || [])];
  if (action !== 'rollback' && spec.coupled) log(`coupled field values after change: ${spec.coupled.map((k) => `${k}=${JSON.stringify(after[k])}`).join(', ')}`);
  const ok = JSON.stringify(changed.sort()) === JSON.stringify(expected.sort()) && (action === 'rollback' || after[spec.field] === spec.to);
  if (ok) { log('RESULT OK: only the intended field changed. Run the checkout matrix next.'); return; }
  if (action !== 'rollback') {
    log('UNEXPECTED DIFFERENCE -> AUTOMATIC ROLLBACK');
    await call(store, token, 'PUT', ep, strip(before));
    const rb = (await call(store, token, 'GET', ep)).data;
    log(`rollback differences vs before: ${diffKeys(before, rb).join(', ') || '(none) - restored'}`);
  }
  process.exitCode = 3;
})().catch((e) => { log('STOPPED: ' + sanitizeError(e).message); process.exitCode = 2; });
