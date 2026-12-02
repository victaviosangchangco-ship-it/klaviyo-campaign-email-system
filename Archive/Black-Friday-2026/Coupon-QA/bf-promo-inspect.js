// READ-ONLY (GET only): print name, status, flags, condition/action summary for given promotion IDs. Redacted; no tokens printed.
// Usage: node Black-Friday-2026/Coupon-QA/bf-promo-inspect.js <RDD|SS_SC> <id> [id...]
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { resolveSecret, sanitizeError } = require(path.join(ROOT, 'platform', 'common', 'credential-status'));
const STORES = { RDD: { config: 'RDD.config.json', names: ['RDD_COUPON_MGR_V2_ACCESS_TOKEN'] }, SS_SC: { config: 'SS.config.json', names: ['SSSC_COUPON_MGR_V2_ACCESS_TOKEN'] } };
(async () => {
  const sd = STORES[process.argv[2]]; if (!sd) throw new Error('store must be RDD or SS_SC');
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'brands', sd.config), 'utf8'));
  const token = resolveSecret(path.join(ROOT, cfg.bigcommerce.envPath), sd.names); if (!token) throw new Error('credential MISSING');
  for (const id of process.argv.slice(3)) {
    const r = await fetch(`https://api.bigcommerce.com/stores/${cfg.bigcommerce.storeHashHint}/v3/promotions/${id}`, { headers: { 'X-Auth-Token': token.reveal(), Accept: 'application/json' } });
    if (!r.ok) { console.log(id, 'HTTP', r.status); continue; }
    const p = (await r.json()).data;
    console.log(`\n-- ${id} "${p.name}" ${p.status} ${p.redemption_type} combine=${p.can_be_used_with_other_promotions} channels=${JSON.stringify(p.channels)} uses=${p.current_uses} stop=${p.stop}`);
    console.log('   rules:', JSON.stringify(p.rules).slice(0, 900));
    await new Promise((x) => setTimeout(x, 200));
  }
})().catch((e) => { process.stderr.write(sanitizeError(e).message + '\n'); process.exitCode = 2; });
