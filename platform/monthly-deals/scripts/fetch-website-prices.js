'use strict';
// READ-ONLY website price retrieval. Public storefront pages only (HTTP GET). No credentials, no environment access, no writes except the evidence file.
// Bruce Guo, 26 Nov 2026: always use the newest website prices. Run this before every build; evidence older than 24 hours fails gate G17.
//   node scripts/fetch-website-prices.js --products <product-data.json> --out <price-evidence.json> [--brands RDD,SS,SC] [--skus A,B,C]
// product-data.json maps BRAND -> SKU -> { url, ... } (the verified catalogue snapshot used by the builders).
const fs = require('fs');
const path = require('path');
const { StorefrontPriceProvider } = require('../src/pricing/provider');

const args = process.argv.slice(2);
const opt = (n, d = null) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const productsFile = opt('products'), outFile = opt('out');
if (!productsFile || !outFile) { console.error('usage: fetch-website-prices.js --products <product-data.json> --out <evidence.json> [--brands RDD,SS,SC] [--skus A,B]'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const brands = (opt('brands') || 'RDD,SS,SC').split(',');
const only = opt('skus') ? new Set(opt('skus').split(',')) : null;
const urls = {}; for (const b of brands) for (const [sku, p] of Object.entries(products[b] || {})) if (p && p.url && (!only || only.has(sku))) urls[sku] = p.url;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getOnly = async (u) => { await sleep(150); return fetch(u, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FRG-MDEAL-readonly-price-check)' } }); };
const provider = new StorefrontPriceProvider({ fetchImpl: getOnly, urlFor: (sku) => urls[sku] || null });

(async () => {
  const ev = await provider.getPrices(Object.keys(urls));
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(ev, null, 1));
  const bad = Object.entries(ev.skus).filter(([, e]) => e.httpStatus !== 200 || e.price == null).map(([s]) => s);
  console.log(JSON.stringify({ fetchedAt: ev.fetchedAt, skus: Object.keys(ev.skus).length, usable: Object.keys(ev.skus).length - bad.length, unusable: bad }));
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error('ERROR: ' + String(e.message).slice(0, 200)); process.exit(3); });
