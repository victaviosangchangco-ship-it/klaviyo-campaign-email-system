// Delete the exact promotion authorised by Bruce (25 Nov 2026): shared store 498h0egvgn, promotion 35 "Bing Ads test purchase ...".
// DRY-RUN by default (GET only). Apply: --apply --approval "<text>".  The secret coupon code VALUE is never read, printed or stored.
// Steps: identity check -> usage/dependency check -> backup (promotion object + code metadata, no code value) -> DISABLE + verify
//        -> delete its code by id (BigCommerce cannot delete a promotion while codes are attached) -> delete promotion -> verify gone
//        -> verify every other promotion unchanged. If anything fails after DISABLE, the promotion is left disabled and the script stops.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
const APPLY = process.argv.includes('--apply');
const ai = process.argv.indexOf('--approval'); const APPROVAL = ai > -1 ? process.argv[ai + 1] : null;
const LOG = path.join(__dirname, 'scheduler-logs', `promo35-delete-${new Date().toISOString().slice(0, 10)}.log`);
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const j = (x) => JSON.stringify(x);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', 'SS.config.json'), 'utf8'));
  const HASH = cfg.bigcommerce.storeHashHint; if (HASH !== '498h0egvgn') throw new Error(`store identity mismatch (${HASH}) - STOP`);
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN']); if (!token) throw new Error('credential MISSING - STOP');
  const call = async (method, ep, body, okStatuses = [200]) => {
    const r = await fetch(`https://api.bigcommerce.com/stores/${HASH}${ep}`, { method, headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let o; try { o = JSON.parse(t); } catch (e) { o = t; }
    await sleep(250); return { status: r.status, body: o };
  };
  const listAll = async () => { const out = []; for (let pg = 1; ; pg++) { const r = await call('GET', `/v3/promotions?limit=250&page=${pg}`); if (r.status !== 200) throw new Error(`list ${r.status}`); out.push(...r.body.data); if (pg >= Number(r.body.meta.pagination.total_pages)) break; } return out; };
  const sum = (p) => ({ id: p.id, name: p.name, status: p.status, type: p.redemption_type, combine: p.can_be_used_with_other_promotions, overrides: p.coupon_overrides_automatic_when_offering_higher_discounts, parent: p.coupon_overrides_other_promotions, channels: p.channels, start: p.start_date, end: p.end_date, max: p.max_uses, rules: p.rules });

  // 1. identity
  const g = await call('GET', '/v3/promotions/35'); if (g.status !== 200) throw new Error(`promotion 35 not readable (${g.status}) - STOP`);
  const p = g.body.data;
  if (p.id !== 35 || !String(p.name).startsWith('Bing Ads test purchase') || !String(p.name).includes('SectorCare') || p.redemption_type !== 'COUPON') throw new Error('identity check failed - STOP');
  log(`IDENTITY OK: store ${HASH}, promotion 35, name "${p.name}", status ${p.status}, type ${p.redemption_type}, created_from ${p.created_from}, uses ${p.current_uses}, max_uses ${j(p.max_uses)}, channels ${j(p.channels)}`);
  // 2. usage + dependencies
  const codesR = await call('GET', '/v3/promotions/35/codes?limit=50'); if (codesR.status !== 200) throw new Error(`codes list ${codesR.status}`);
  const codes = codesR.body.data.map((c) => ({ id: c.id, max_uses: c.max_uses, max_uses_per_customer: c.max_uses_per_customer, current_uses: c.current_uses })); // code VALUE deliberately dropped
  log(`usage: promotion uses ${p.current_uses}; codes attached ${codes.length} ${j(codes)} (value not read into output)`);
  const before = await listAll();
  const mentions = before.filter((x) => x.id !== 35 && /"products":\[[^\]]*\b774\b/.test(j(x.rules))).map((x) => `${x.id} ${x.name}`);
  log(`dependencies: other promotions whose rules reference product 774: ${mentions.length ? mentions.join('; ') : 'none'}; promotions on store before: ${before.length}`);
  if (Number(p.current_uses) !== 0 || codes.some((c) => c.current_uses !== 0)) throw new Error('promotion has recorded uses - STOP (needs a decision)');
  if (!APPLY) { log('DRY-RUN only. Nothing written. Planned: backup -> DISABLE+verify -> delete code(s) -> delete promotion -> verify.'); return; }
  if (!APPROVAL || APPROVAL.length < 12) throw new Error('--approval "<text>" required - STOP');
  log(`APPROVAL RECORDED: ${APPROVAL}`);
  // 3. backup
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const bfile = path.join(__dirname, 'backups', `PRE-DELETE-promo35-${stamp}.json`);
  const snapshot = { at: new Date().toISOString(), approval: APPROVAL, note: 'Promotion object and code metadata only. The secret coupon code value is deliberately NOT stored; an administrator would need to re-enter it to rebuild.', promotion: p, codes };
  assertNoSecrets(snapshot); fs.writeFileSync(bfile, JSON.stringify(snapshot, null, 1)); log(`backup: ${path.relative(ROOT, bfile)}`);
  // 4. disable + verify
  const RO = ['id', 'current_uses', 'created_from'];
  const body = { ...p }; RO.forEach((k) => delete body[k]); body.status = 'DISABLED';
  if (p.status !== 'DISABLED') { const put = await call('PUT', '/v3/promotions/35', body); if (put.status !== 200) throw new Error(`disable PUT ${put.status} ${j(put.body).slice(0, 200)} - STOP`); } else log('already DISABLED (resume): skipping disable PUT');
  const v = (await call('GET', '/v3/promotions/35')).body.data;
  const d = [...new Set([...Object.keys(p), ...Object.keys(v)])].filter((k) => !['current_uses', 'created_from'].includes(k) && j(p[k]) !== j(v[k])); // created_from is rewritten to api by any API update (observed 25 Nov); harmless
  log(`DISABLE verify: status=${v.status}; fields changed: ${j(d)}`);
  if (v.status !== 'DISABLED' || (p.status !== 'DISABLED' && j(d) !== j(['status'])) || (p.status === 'DISABLED' && d.length)) throw new Error('disable verification failed - leaving as is and STOPPING');
  // 5. delete code(s), then the promotion
  for (const c of codes) {
    let r = await call('DELETE', `/v3/promotions/35/codes/${c.id}`);
    if (![200, 204].includes(r.status)) { log(`DELETE code by path returned ${r.status}; trying id:in form`); r = await call('DELETE', `/v3/promotions/35/codes?id:in=${c.id}`); }
    log(`delete code id ${c.id}: HTTP ${r.status}`);
    if (![200, 204].includes(r.status)) throw new Error(`code delete failed (${r.status}); promotion remains DISABLED - STOPPING`);
  }
  const left = (await call('GET', '/v3/promotions/35/codes?limit=50')).body;
  log(`codes remaining on 35: ${Array.isArray(left.data) ? left.data.length : 'n/a'}`);
  const del = await call('DELETE', '/v3/promotions/35');
  log(`delete promotion 35: HTTP ${del.status}`);
  if (![200, 204].includes(del.status)) throw new Error(`promotion delete failed (${del.status} ${j(del.body).slice(0, 200)}); promotion remains DISABLED - STOPPING`);
  // 6. verify gone + others unchanged
  const chk = await call('GET', '/v3/promotions/35');
  const after = await listAll();
  const stillThere = after.some((x) => x.id === 35);
  const changedOthers = before.filter((x) => x.id !== 35).filter((x) => { const y = after.find((z) => z.id === x.id); return !y || j(sum(x)) !== j(sum(y)); }).map((x) => x.id);
  log(`verify: GET /promotions/35 -> HTTP ${chk.status}; present in list: ${stillThere}; promotions before ${before.length} -> after ${after.length}; other promotions changed: ${changedOthers.length ? j(changedOthers) : 'none'}`);
  log(!stillThere && changedOthers.length === 0 && after.length === before.length - 1 ? 'RESULT OK: promotion 35 deleted; all other promotions unchanged.' : 'RESULT NEEDS REVIEW');
})().catch((e) => { log('STOPPED: ' + sanitizeError(e).message); process.exitCode = 2; });
