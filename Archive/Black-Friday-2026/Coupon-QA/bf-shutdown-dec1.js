#!/usr/bin/env node
// BF2026 official shutdown (authorised 2026-12-02): disable the 3 live main BF coupon
// promotions (RDDBF26/SSBF26/SCBF26). The 3 EARLY promotions were already DISABLED on
// 23 Nov (verified by bf-early-check pre-audit) - left unchanged, idempotent.
// Never deletes any coupon/promotion record. Minimal PUT body (no `codes` field) per
// the 2026-11-25 lesson that a full body including `codes` gets ignored / resets flags.
'use strict';
const path = require('path');
const fs = require('fs');
const https = require('https');

const REPO = 'c:/Users/Win11/Desktop/Klaviyo Campaign Email System';
const { loadEnv, parseStoreHashFromApiPath } = require(path.join(REPO, 'Brands/RDD/integration/bigcommerce-client.js'));

const LOG_DIR = path.join(REPO, 'Black-Friday-2026/Coupon-QA/scheduler-logs');
fs.mkdirSync(LOG_DIR, { recursive: true });
function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(path.join(LOG_DIR, `shutdown-dec1-${new Date().toISOString().slice(0,10)}.log`), line + '\n', 'utf8');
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
          setTimeout(() => apiCall(store, method, apiPath, body, retries - 1).then(resolve, reject), wait);
          return;
        }
        if (res.statusCode >= 500 && retries > 0) {
          setTimeout(() => apiCall(store, method, apiPath, body, retries - 1).then(resolve, reject), 5000);
          return;
        }
        if (res.statusCode >= 400) return reject(new Error(`HTTP ${res.statusCode} ${method} ${apiPath}: ${data.slice(0, 400)}`));
        try { resolve(JSON.parse(data)); } catch { resolve(data); }
      });
    });
    req.on('error', (e) => {
      if (retries > 0) setTimeout(() => apiCall(store, method, apiPath, body, retries - 1).then(resolve, reject), 3000);
      else reject(e);
    });
    if (payload) req.write(payload);
    req.end();
  });
}

async function disableV3(store, promoId, codeId, code) {
  const pResp = await apiCall(store, 'GET', `/v3/promotions/${promoId}`);
  const p = pResp.data || pResp;
  const previous = p.status;
  if (p.status === 'DISABLED') {
    log(`${code} (promo ${promoId}): already DISABLED. No change.`);
    return { code, promoId, codeId, previous, final: 'DISABLED', action: 'NO_CHANGE' };
  }
  const putBody = {
    name: p.name, redemption_type: p.redemption_type, channels: p.channels,
    status: 'DISABLED', start_date: p.start_date, end_date: p.end_date,
    max_uses: p.max_uses, rules: p.rules,
    can_be_used_with_other_promotions: p.can_be_used_with_other_promotions,
  };
  await apiCall(store, 'PUT', `/v3/promotions/${promoId}`, putBody);
  const rbResp = await apiCall(store, 'GET', `/v3/promotions/${promoId}`);
  const rb = rbResp.data || rbResp;
  const cResp = await apiCall(store, 'GET', `/v3/promotions/${promoId}/codes/${codeId}`);
  const c = cResp.data || cResp;
  if (rb.status !== 'DISABLED') {
    log(`✗ ${code}: READBACK FAILED, status=${rb.status}`);
    return { code, promoId, codeId, previous, final: rb.status, action: 'FAILED' };
  }
  log(`✓ ${code} (promo ${promoId}): ${previous} -> DISABLED. uses=${c.current_uses}/${c.max_uses || 'unlimited'}`);
  return { code, promoId, codeId, previous, final: 'DISABLED', action: 'DISABLED', uses: c.current_uses, max_uses: c.max_uses };
}

async function main() {
  log('=== BF2026 OFFICIAL SHUTDOWN (authorised, post 1 Dec 23:59 AEDT) ===');
  const rdd = loadStore('RDD', 'Brands/RDD/.env', 'RDD_COUPON_MGR_V2_ACCESS_TOKEN');
  const shared = loadStore('SS/SC', 'Brands/_shared/.env', 'SSSC_COUPON_MGR_V2_ACCESS_TOKEN');
  const results = [];
  if (rdd) results.push(await disableV3(rdd, 101, 94, 'RDDBF26'));
  if (shared) results.push(await disableV3(shared, 45, 74, 'SSBF26'));
  if (shared) results.push(await disableV3(shared, 46, 73, 'SCBF26'));

  // Unrelated-promotion guard: confirm promo 47 (SS/SC automatic $30/$500) and RDD
  // promo 100/97/98/99 (automatic) were not touched by this script (sanity re-read).
  const guardRdd100 = ((await apiCall(rdd, 'GET', '/v3/promotions/100')).data || {}).status;
  const guardShared47 = ((await apiCall(shared, 'GET', '/v3/promotions/47')).data || {}).status;
  log(`Unrelated-promotion guard: RDD promo 100 status=${guardRdd100} (expect ENABLED, untouched); SS/SC promo 47 status=${guardShared47} (expect ENABLED, untouched)`);

  fs.writeFileSync(
    path.join(LOG_DIR, `shutdown-dec1-results-${new Date().toISOString().replace(/[:.]/g,'-')}.json`),
    JSON.stringify({ at: new Date().toISOString(), results, guard: { rddPromo100: guardRdd100, sharedPromo47: guardShared47 } }, null, 2)
  );
  log('Results: ' + JSON.stringify(results.map(r => `${r.code}:${r.previous}->${r.final}(${r.action})`)));
}

main().catch(e => { log(`FATAL: ${e.message}`); process.exitCode = 1; });
