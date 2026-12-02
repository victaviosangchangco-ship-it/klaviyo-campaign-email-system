#!/usr/bin/env node
// BF2026 Coupon Activation/Deactivation Scheduler
// Idempotent, timezone-aware, with retry and readback verification.
//
// Schedule (Australia/Sydney = AEDT UTC+11):
//   Nov 22, 2026 23:59 AEDT → Deactivate EARLY codes (RDDEARLY26, SSEARLY26, SCEARLY26)
//   Nov 23, 2026 00:00 AEDT → Activate BF codes (RDDBF26, SSBF26, SCBF26)
//   Dec  2, 2026 00:00 AEDT → Deactivate BF codes (RDDBF26, SSBF26, SCBF26)
//
// Usage:
//   node bf-coupon-scheduler.js deactivate-early
//   node bf-coupon-scheduler.js activate-bf
//   node bf-coupon-scheduler.js deactivate-bf
//   node bf-coupon-scheduler.js check-ssjoin20
//   node bf-coupon-scheduler.js --dry-run <action>
//
// Requires: Brands/RDD/.env (RDD_COUPON_MGR_V2_ACCESS_TOKEN), Brands/_shared/.env (SSSC_COUPON_MGR_V2_ACCESS_TOKEN)
'use strict';
const path = require('path');
const fs = require('fs');
const https = require('https');

const REPO = process.env.REPO_ROOT || 'c:/Users/Win11/Desktop/Klaviyo Campaign Email System';
const { loadEnv, parseStoreHashFromApiPath } = require(path.join(REPO, 'Brands/RDD/integration/bigcommerce-client.js'));

const DRY_RUN = process.argv.includes('--dry-run');
const ACTION = process.argv.find(a => !a.startsWith('-') && a !== process.argv[0] && a !== process.argv[1]) || '';

const LOG_DIR = path.join(REPO, 'Black-Friday-2026/Coupon-QA/scheduler-logs');
fs.mkdirSync(LOG_DIR, { recursive: true });

function log(msg) {
  const ts = new Date().toISOString();
  const line = `[${ts}] ${msg}`;
  console.log(line);
  fs.appendFileSync(path.join(LOG_DIR, `${ACTION}-${ts.slice(0, 10)}.log`), line + '\n', 'utf8');
}

function loadStore(label, envPath, couponTokenKey) {
  const raw = loadEnv(path.join(REPO, envPath));
  const apiPath = raw['API PATH'] || raw['API_PATH'] || '';
  const catalogToken = raw['ACCESS TOKEN'] || raw['ACCESS_TOKEN'] || '';
  const couponToken = raw[couponTokenKey] || catalogToken;
  const storeHash = raw['STORE HASH'] || raw['STORE_HASH'] || parseStoreHashFromApiPath(apiPath) || '';
  if (!couponToken || !storeHash) { log(`ERROR: ${label} MISSING credentials`); return null; }
  return { label, storeHash, token: couponToken };
}

function apiCall(store, method, apiPath, body, retries = 3) {
  return new Promise((resolve, reject) => {
    const url = `https://api.bigcommerce.com/stores/${store.storeHash}${apiPath}`;
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(url, {
      method,
      headers: { 'X-Auth-Token': store.token, Accept: 'application/json', 'Content-Type': 'application/json' },
    }, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => {
        if (res.statusCode === 429 && retries > 0) {
          const wait = parseInt(res.headers['x-retry-after'] || '5', 10) * 1000;
          log(`  Rate limited, retrying in ${wait}ms (${retries} left)`);
          setTimeout(() => apiCall(store, method, apiPath, body, retries - 1).then(resolve, reject), wait);
          return;
        }
        if (res.statusCode >= 500 && retries > 0) {
          log(`  Server error ${res.statusCode}, retrying in 5s (${retries} left)`);
          setTimeout(() => apiCall(store, method, apiPath, body, retries - 1).then(resolve, reject), 5000);
          return;
        }
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode} ${method} ${apiPath}: ${data.slice(0, 500)}`));
          return;
        }
        try { resolve(JSON.parse(data)); } catch { resolve(data); }
      });
    });
    req.on('error', (e) => {
      if (retries > 0) {
        log(`  Network error, retrying in 3s (${retries} left): ${e.message}`);
        setTimeout(() => apiCall(store, method, apiPath, body, retries - 1).then(resolve, reject), 3000);
      } else reject(e);
    });
    if (payload) req.write(payload);
    req.end();
  });
}

// ─── V2 enable/disable ───
async function setV2Enabled(store, couponId, code, enabled) {
  log(`  ${enabled ? 'ENABLE' : 'DISABLE'} V2 ${code} (ID ${couponId}) on ${store.label}`);
  const c = await apiCall(store, 'GET', `/v2/coupons/${couponId}`);

  if (c.enabled === enabled) {
    log(`    Already ${enabled ? 'enabled' : 'disabled'}. Idempotent — no change.`);
    return { code, id: couponId, action: 'NO_CHANGE', enabled: c.enabled };
  }

  // Safety: check usage hasn't exceeded limit
  if (enabled && c.max_uses > 0 && c.num_uses >= c.max_uses) {
    log(`    ⚠ HOLD: ${c.num_uses}/${c.max_uses} uses exhausted. Not enabling.`);
    return { code, id: couponId, action: 'HOLD_EXHAUSTED', num_uses: c.num_uses };
  }

  if (DRY_RUN) { log('    [DRY RUN]'); return { code, id: couponId, action: 'DRY_RUN' }; }

  const putBody = {
    name: c.name, type: c.type, amount: c.amount, min_purchase: c.min_purchase,
    enabled, code: c.code, applies_to: c.applies_to,
    max_uses: c.max_uses, max_uses_per_customer: c.max_uses_per_customer,
  };
  if (c.expires && c.expires !== '' && !c.expires.includes('never')) putBody.expires = c.expires;

  await apiCall(store, 'PUT', `/v2/coupons/${couponId}`, putBody);
  const rb = await apiCall(store, 'GET', `/v2/coupons/${couponId}`);

  if (rb.enabled !== enabled) {
    log(`    ✗ READBACK FAILED: enabled=${rb.enabled}`);
    return { code, id: couponId, action: 'FAILED', enabled: rb.enabled };
  }
  log(`    ✓ Readback: enabled=${rb.enabled}, uses=${rb.num_uses}/${rb.max_uses}`);
  return { code, id: couponId, action: enabled ? 'ENABLED' : 'DISABLED', enabled: rb.enabled };
}

// ─── V3 enable/disable ───
async function setV3Status(store, promoId, codeId, code, status) {
  log(`  ${status} V3 ${code} (Promo ${promoId}) on ${store.label}`);
  const pResp = await apiCall(store, 'GET', `/v3/promotions/${promoId}`);
  const p = pResp.data || pResp;
  const cResp = await apiCall(store, 'GET', `/v3/promotions/${promoId}/codes/${codeId}`);
  const c = cResp.data || cResp;

  if (p.status === status) {
    log(`    Already ${status}. Idempotent — no change.`);
    return { code, promoId, codeId, action: 'NO_CHANGE', status: p.status };
  }

  // Safety: check usage
  if (status === 'ENABLED' && c.max_uses > 0 && c.current_uses >= c.max_uses) {
    log(`    ⚠ HOLD: ${c.current_uses}/${c.max_uses} uses exhausted. Not enabling.`);
    return { code, promoId, codeId, action: 'HOLD_EXHAUSTED', current_uses: c.current_uses };
  }

  if (DRY_RUN) { log('    [DRY RUN]'); return { code, promoId, codeId, action: 'DRY_RUN' }; }

  const putBody = {
    name: p.name, redemption_type: p.redemption_type, channels: p.channels,
    status, start_date: p.start_date, end_date: p.end_date,
    max_uses: p.max_uses, rules: p.rules,
    can_be_used_with_other_promotions: p.can_be_used_with_other_promotions,
  };
  const updated = await apiCall(store, 'PUT', `/v3/promotions/${promoId}`, putBody);

  const rbResp = await apiCall(store, 'GET', `/v3/promotions/${promoId}`);
  const rb = rbResp.data || rbResp;
  if (rb.status !== status) {
    log(`    ✗ READBACK FAILED: status=${rb.status}`);
    return { code, promoId, codeId, action: 'FAILED', status: rb.status };
  }
  log(`    ✓ Readback: status=${rb.status}, uses=${c.current_uses}/${c.max_uses}`);
  return { code, promoId, codeId, action: status, status: rb.status };
}

// ─── ACTIONS ───
async function deactivateEarly() {
  log('=== DEACTIVATE EARLY ACCESS CODES ===');
  const rdd = loadStore('RDD', 'Brands/RDD/.env', 'RDD_COUPON_MGR_V2_ACCESS_TOKEN');
  const shared = loadStore('SS/SC', 'Brands/_shared/.env', 'SSSC_COUPON_MGR_V2_ACCESS_TOKEN');
  const results = [];
  if (rdd) results.push(await setV2Enabled(rdd, 91, 'RDDEARLY26', false));
  if (shared) results.push(await setV3Status(shared, 43, 69, 'SSEARLY26', 'DISABLED'));
  if (shared) results.push(await setV3Status(shared, 44, 70, 'SCEARLY26', 'DISABLED'));
  log('Results: ' + JSON.stringify(results.map(r => `${r.code}:${r.action}`)));
  return results;
}

async function activateBf() {
  log('=== ACTIVATE MAIN BF CODES ===');
  const rdd = loadStore('RDD', 'Brands/RDD/.env', 'RDD_COUPON_MGR_V2_ACCESS_TOKEN');
  const shared = loadStore('SS/SC', 'Brands/_shared/.env', 'SSSC_COUPON_MGR_V2_ACCESS_TOKEN');
  const results = [];
  if (rdd) results.push(await setV2Enabled(rdd, 92, 'RDDBF26', true));
  if (shared) results.push(await setV3Status(shared, 45, 71, 'SSBF26', 'ENABLED'));
  if (shared) results.push(await setV3Status(shared, 46, 72, 'SCBF26', 'ENABLED'));
  log('Results: ' + JSON.stringify(results.map(r => `${r.code}:${r.action}`)));
  return results;
}

async function deactivateBf() {
  log('=== DEACTIVATE MAIN BF CODES ===');
  const rdd = loadStore('RDD', 'Brands/RDD/.env', 'RDD_COUPON_MGR_V2_ACCESS_TOKEN');
  const shared = loadStore('SS/SC', 'Brands/_shared/.env', 'SSSC_COUPON_MGR_V2_ACCESS_TOKEN');
  const results = [];
  if (rdd) results.push(await setV2Enabled(rdd, 92, 'RDDBF26', false));
  if (shared) results.push(await setV3Status(shared, 45, 71, 'SSBF26', 'DISABLED'));
  if (shared) results.push(await setV3Status(shared, 46, 72, 'SCBF26', 'DISABLED'));
  log('Results: ' + JSON.stringify(results.map(r => `${r.code}:${r.action}`)));
  return results;
}

async function checkSsjoin20() {
  log('=== SSJOIN20 USAGE CHECK ===');
  const shared = loadStore('SS/SC', 'Brands/_shared/.env', 'SSSC_COUPON_MGR_V2_ACCESS_TOKEN');
  if (!shared) return;
  const cResp = await apiCall(shared, 'GET', '/v3/promotions/36/codes/64');
  const c = cResp.data || cResp;
  const remaining = c.max_uses - c.current_uses;
  log(`  SSJOIN20: ${c.current_uses}/${c.max_uses} used, ${remaining} remaining`);
  if (c.current_uses >= 100) log('  🚨 ALERT: EXHAUSTED (100/100)');
  else if (c.current_uses >= 90) log('  ⚠ ALERT: 90+ redemptions');
  else if (c.current_uses >= 75) log('  ⚠ ALERT: 75+ redemptions');
  return { current_uses: c.current_uses, max_uses: c.max_uses, remaining };
}

async function main() {
  if (DRY_RUN) log('MODE: DRY RUN');
  log(`Action: ${ACTION}`);

  switch (ACTION) {
    case 'deactivate-early': await deactivateEarly(); break;
    case 'activate-bf': await activateBf(); break;
    case 'deactivate-bf': await deactivateBf(); break;
    case 'check-ssjoin20': await checkSsjoin20(); break;
    default:
      log(`Unknown action: "${ACTION}". Use: deactivate-early | activate-bf | deactivate-bf | check-ssjoin20`);
      process.exitCode = 1;
  }
}

main().catch(e => { log(`FATAL: ${e.message}`); process.exitCode = 1; });
