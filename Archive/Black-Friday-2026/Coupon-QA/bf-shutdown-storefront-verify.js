#!/usr/bin/env node
// Non-transactional storefront verification that all 6 BF coupon codes are now
// unredeemable. Public Storefront API only (no auth tokens): creates a guest cart,
// attempts to apply each code, expects rejection, then deletes the cart. No order
// is ever placed.
'use strict';
const https = require('https');
const { URL } = require('url');

const SITES = [
  { brand: 'RDD', domain: 'www.retaildisplaydirect.com.au', productId: 839, codes: ['RDDBF26', 'RDDEARLY26'] },
  { brand: 'SS', domain: 'www.safetysector.com.au', productId: 113, codes: ['SSBF26', 'SSEARLY26'] },
  { brand: 'SC', domain: 'sectorcare.com.au', productId: 929, codes: ['SCBF26', 'SCEARLY26'] },
];

function request(domain, method, urlPath, { cookies = [], body = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request({
      hostname: domain, path: urlPath, method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Cookie: cookies.join('; '),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers,
      },
    }, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => {
        const setCookies = res.headers['set-cookie'] || [];
        let parsed = null;
        try { parsed = JSON.parse(data); } catch { parsed = data; }
        resolve({ status: res.statusCode, body: parsed, setCookies });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function mergeCookies(existing, setCookies) {
  const jar = new Map();
  for (const c of existing) { const [kv] = c.split(';'); const [k, v] = kv.split('='); jar.set(k.trim(), v); }
  for (const sc of setCookies) { const [kv] = sc.split(';'); const [k, v] = kv.split('='); jar.set(k.trim(), v); }
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`);
}

async function verifySite(site) {
  const out = { brand: site.brand, codes: {} };
  const create = await request(site.domain, 'POST', '/api/storefront/carts', {
    body: { lineItems: [{ quantity: 1, productId: site.productId }] },
  });
  let cookies = mergeCookies([], create.setCookies);
  if (create.status >= 400 || !create.body || !create.body.id) {
    out.cartError = `cart create failed: HTTP ${create.status} ${JSON.stringify(create.body).slice(0, 200)}`;
    for (const code of site.codes) out.codes[code] = { redeemable: 'UNKNOWN', reason: 'no cart' };
    return out;
  }
  const cartId = create.body.id;

  for (const code of site.codes) {
    // First attempt primes XSRF-TOKEN cookie (BigCommerce storefront CSRF pattern).
    const first = await request(site.domain, 'POST', `/api/storefront/checkouts/${cartId}/coupons`, {
      cookies, body: { couponCode: code },
    });
    cookies = mergeCookies(cookies, first.setCookies);
    const xsrfCookie = cookies.find((c) => c.startsWith('XSRF-TOKEN='));
    const xsrfToken = xsrfCookie ? decodeURIComponent(xsrfCookie.split('=')[1]) : null;
    const second = await request(site.domain, 'POST', `/api/storefront/checkouts/${cartId}/coupons`, {
      cookies, body: { couponCode: code }, headers: xsrfToken ? { 'X-XSRF-TOKEN': xsrfToken } : {},
    });
    const accepted = second.status >= 200 && second.status < 300;
    out.codes[code] = {
      redeemable: accepted ? 'STILL_REDEEMABLE' : 'REJECTED',
      httpStatus: second.status,
      detail: typeof second.body === 'string' ? second.body.slice(0, 150) : JSON.stringify(second.body).slice(0, 150),
    };
  }

  await request(site.domain, 'DELETE', `/api/storefront/carts/${cartId}`, { cookies });
  out.cartDeleted = true;
  return out;
}

(async () => {
  const report = [];
  for (const site of SITES) {
    try { report.push(await verifySite(site)); }
    catch (e) { report.push({ brand: site.brand, error: e.message }); }
  }
  console.log(JSON.stringify(report, null, 2));
})();
