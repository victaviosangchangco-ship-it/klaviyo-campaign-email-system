// READ-ONLY (GET only): how coupon promotions on the shared store represent usage caps (promotion-level vs code-level). Code VALUES are never printed.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
(async () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', 'SS.config.json'), 'utf8'));
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN']); if (!token) throw new Error('credential MISSING');
  const get = async (ep) => { const r = await fetch(`https://api.bigcommerce.com/stores/${cfg.bigcommerce.storeHashHint}${ep}`, { headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json' } }); if (!r.ok) throw new Error(`${ep.split('?')[0]} ${r.status}`); await new Promise((x) => setTimeout(x, 200)); return r.json(); };
  const all = []; for (let pg = 1; ; pg++) { const d = await get(`/v3/promotions?limit=250&page=${pg}&redemption_type=COUPON`); all.push(...d.data); if (pg >= Number(d.meta.pagination.total_pages)) break; }
  console.log(`coupon promotions: ${all.length}`);
  console.log('id | status | created_from | promo.max_uses | promo.uses | code.max_uses | code.per_customer | code.uses  (code values not printed)');
  for (const p of all) {
    let cs = []; try { cs = (await get(`/v3/promotions/${p.id}/codes?limit=50`)).data; } catch (e) { cs = []; }
    const c = cs[0];
    console.log(`${p.id} | ${p.status} | ${p.created_from} | ${JSON.stringify(p.max_uses)} | ${p.current_uses} | ${c ? c.max_uses : '-'} | ${c ? c.max_uses_per_customer : '-'} | ${c ? c.current_uses : '-'} | codes:${cs.length}`);
  }
})().catch((e) => { process.stderr.write(sanitizeError(e).message + '\n'); process.exitCode = 2; });
