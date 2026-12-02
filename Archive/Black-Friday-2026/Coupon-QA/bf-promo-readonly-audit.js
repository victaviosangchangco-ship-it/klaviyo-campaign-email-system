// READ-ONLY (GET only) audit of the BF promotion objects. Tokens are loaded inside this script via resolveSecret
// (never printed). Output is redacted. Also writes a full pre-change snapshot to Coupon-QA/backups/ (baseline for rollback).
// Usage: node Black-Friday-2026/Coupon-QA/bf-promo-readonly-audit.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError, assertNoSecrets } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));

const STORES = [
  { key: 'RDD', config: 'RDD.config.json', names: ['RDD_COUPON_MGR_V2_ACCESS_TOKEN'], promos: [97, 98, 99, 100, 101], v2: [92] },
  { key: 'SS_SC', config: 'SS.config.json', names: ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN'], promos: [45, 46, 47], v2: [] },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(store, token, ep) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`https://api.bigcommerce.com/stores/${store.hash}${ep}`, { headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json' } });
    if (r.status === 429) { await sleep(2000 * (i + 1)); continue; }
    if (!r.ok) throw new Error(`GET ${ep.split('?')[0]} -> ${r.status}`);
    await sleep(150);
    return r.json();
  }
  throw new Error('rate limited');
}

(async () => {
  const snap = { at: new Date().toISOString(), note: 'READ-ONLY pre-change snapshot (no tokens). Coupon code values for non-BF promotions are not fetched.', stores: {} };
  for (const s of STORES) {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', s.config), 'utf8'));
    const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), s.names);
    s.hash = cfg.bigcommerce.storeHashHint;
    console.log(`\n===== ${s.key}: token ${token ? 'PRESENT' : 'MISSING'} =====`);
    if (!token) { snap.stores[s.key] = { error: 'credential unavailable' }; continue; }
    const out = { promotions: {}, v2: {}, allPromotionsSummary: [] };
    try {
      // full list summary
      const all = [];
      for (let page = 1; ; page++) {
        const d = await get(s, token, `/v3/promotions?limit=250&page=${page}`);
        all.push(...d.data);
        if (page >= Number((d.meta && d.meta.pagination && d.meta.pagination.total_pages) || 1)) break;
      }
      out.allPromotionsSummary = all.map((p) => ({ id: p.id, name: p.name, status: p.status, redemption_type: p.redemption_type, can_combine: p.can_be_used_with_other_promotions, overrides: p.coupon_overrides_automatic_when_offering_higher_discounts, channels: p.channels, start: p.start_date, end: p.end_date, uses: p.current_uses, max: p.max_uses, created_from: p.created_from }));
      console.log(`promotions on store: ${all.length}; ENABLED automatic: ${all.filter((p) => p.status === 'ENABLED' && p.redemption_type === 'AUTOMATIC').length}; ENABLED coupon: ${all.filter((p) => p.status === 'ENABLED' && p.redemption_type === 'COUPON').length}`);
      // look for a literal 6% promotion anywhere
      const sixes = all.filter((p) => JSON.stringify(p.rules || []).match(/"percentage_amount":"?6(\.0+)?"?[,}]/));
      console.log('promotions with a 6% percentage rule:', sixes.length ? sixes.map((p) => `${p.id} ${p.name}`).join('; ') : 'NONE');
      for (const id of s.promos) {
        const d = (await get(s, token, `/v3/promotions/${id}`)).data;
        out.promotions[id] = d;
        let codes = null;
        if (id !== 35) { try { codes = (await get(s, token, `/v3/promotions/${id}/codes?limit=50`)).data.map((c) => ({ id: c.id, code: c.code, max_uses: c.max_uses, max_uses_per_customer: c.max_uses_per_customer, current_uses: c.current_uses })); } catch (e) { codes = 'n/a ' + e.message; } out.promotions[id]._codes = codes; }
        console.log(`\n-- promo ${id} "${d.name}" status=${d.status} type=${d.redemption_type} created_from=${d.created_from}`);
        console.log(`   can_combine=${d.can_be_used_with_other_promotions} overrides_automatic_when_higher=${d.coupon_overrides_automatic_when_offering_higher_discounts} channels=${JSON.stringify(d.channels)} customer=${JSON.stringify(d.customer)}`);
        console.log(`   window ${d.start_date} -> ${d.end_date} uses ${d.current_uses}/${d.max_uses} currency=${d.currency_code} stop=${d.stop}`);
        if (id !== 35) console.log(`   rules: ${JSON.stringify(d.rules).slice(0, 700)}`);
        if (codes && id !== 35) console.log(`   codes: ${JSON.stringify(codes)}`);
        out.promotions[id]._keys = Object.keys(d);
      }
      for (const id of s.v2) {
        const c = await get(s, token, `/v2/coupons/${id}`);
        out.v2[id] = c;
        console.log(`\n-- V2 coupon ${id} "${c.name}" code=${c.code} enabled=${c.enabled} type=${c.type} amount=${c.amount} uses ${c.num_uses}/${c.max_uses} per_customer=${c.max_uses_per_customer} expires=${c.expires} min_purchase=${c.min_purchase}`);
        console.log(`   applies_to=${JSON.stringify(c.applies_to)} (products listed: see snapshot) channel_ids=${JSON.stringify(c.channel_ids)} date_created=${c.date_created}`);
        console.log(`   V2 coupon fields (stacking controls would appear here): ${Object.keys(c).join(', ')}`);
      }
      // other enabled automatic promotions summary (name/threshold only)
      const autos = all.filter((p) => p.status === 'ENABLED' && p.redemption_type === 'AUTOMATIC');
      console.log(`\nENABLED automatic promotions (${autos.length}):`);
      autos.forEach((p) => console.log(`   ${p.id} | ${p.name} | combine=${p.can_be_used_with_other_promotions} | channels=${JSON.stringify(p.channels)} | ${String(p.start_date).slice(0, 10)} -> ${String(p.end_date || 'none').slice(0, 10)} | uses ${p.current_uses}`));
    } catch (e) { console.log('ERROR', sanitizeError(e, { secrets: [token] }).message); out.error = sanitizeError(e, { secrets: [token] }).message; }
    snap.stores[s.key] = out;
  }
  assertNoSecrets(snap);
  const ts = snap.at.replace(/[:.]/g, '-');
  const file = path.join(__dirname, 'backups', `PRE-CHANGE-SNAPSHOT-${ts}.json`);
  fs.writeFileSync(file, JSON.stringify(snap, null, 1));
  console.log('\nsnapshot written:', path.relative(ROOT, file));
})().catch((e) => { process.stderr.write(sanitizeError(e).message + '\n'); process.exitCode = 2; });
