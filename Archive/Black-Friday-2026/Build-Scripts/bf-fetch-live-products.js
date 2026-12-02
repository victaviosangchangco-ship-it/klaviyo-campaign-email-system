// READ-ONLY. Pulls live BigCommerce data for every BF2026SKUlist SKU that is eligible for email
// (Email 15% Code = Y AND Email Feature OK = Y) and writes a sanitized JSON snapshot.
// Credentials are loaded inside this script from the git-ignored brand .env files and are never printed.
// Usage: node Black-Friday-2026/Build-Scripts/bf-fetch-live-products.js
'use strict';
const fs = require('fs');
const path = require('path');
const X = require('xlsx');

const ROOT = path.resolve(__dirname, '..', '..');
const SKU_XLSX = path.join(ROOT, 'Black-Friday-2026', 'SKU-Lists', 'BF2026SKUlist (2).xlsx');
const OUT = path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-live-products.json');
const { loadEnv, parseStoreHashFromApiPath } = require(path.join(ROOT, 'Brands', 'RDD', 'integration', 'bigcommerce-client.js'));

const BRANDS = {
  RDD: { env: 'Brands/RDD/.env', domain: 'https://www.retaildisplaydirect.com.au' },
  SS: { env: 'Brands/_shared/.env', domain: 'https://www.safetysector.com.au' },
  SC: { env: 'Brands/_shared/.env', domain: 'https://sectorcare.com.au' },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeGet(brand) {
  const raw = loadEnv(path.join(ROOT, BRANDS[brand].env));
  const apiPath = raw['API PATH'] || raw['API_PATH'];
  const token = raw['ACCESS TOKEN'] || raw['ACCESS_TOKEN'];
  const hash = parseStoreHashFromApiPath(apiPath);
  if (!token || !hash) throw new Error(`BigCommerce credentials missing for ${brand}`);
  const base = `https://api.bigcommerce.com/stores/${hash}/v3`;
  return async function get(ep) {
    for (let i = 0; i < 5; i++) {
      const r = await fetch(base + ep, { headers: { 'X-Auth-Token': token, Accept: 'application/json' } });
      if (r.status === 429) { await sleep(2000 * (i + 1)); continue; }
      if (!r.ok) throw new Error(`BC GET ${ep.split('?')[0]} -> ${r.status}`);
      await sleep(120);
      return r.json();
    }
    throw new Error('BC rate-limited');
  };
}

(async () => {
  const wb = X.readFile(SKU_XLSX);
  const rows = X.utils.sheet_to_json(wb.Sheets['SKU List'], { defval: '' });
  const out = { generatedAt: new Date().toISOString(), skuListFile: path.basename(SKU_XLSX), skuListDataDate: '2026-10-19 (NetSuite On Hand as stated in the workbook Notes sheet)', brands: {} };

  for (const brand of Object.keys(BRANDS)) {
    const get = makeGet(brand);
    const list = rows.filter((r) => r.Site === brand);
    const q = list.filter((r) => r['Email 15% Code'] === 'Y' && r['Email Feature OK'] === 'Y' && r['Stock Status'] === 'Normal');
    console.log(`${brand}: list rows=${list.length} qualified(both Y, Normal)=${q.length}`);

    // categories (id -> name)
    const cats = {};
    for (let page = 1; ; page++) {
      const d = await get(`/catalog/categories?limit=250&page=${page}`);
      d.data.forEach((c) => { cats[c.id] = { name: c.name, tree: c.tree_id }; });
      if (page >= d.meta.pagination.total_pages) break;
    }

    // variants by SKU -> product ids
    const skuToProduct = {};
    for (let i = 0; i < q.length; i += 40) {
      const chunk = q.slice(i, i + 40).map((r) => r.SKU);
      const d = await get(`/catalog/variants?sku:in=${chunk.map(encodeURIComponent).join(',')}&limit=250`);
      for (const v of d.data) skuToProduct[v.sku] = { productId: v.product_id, variantInv: v.inventory_level, variantPrice: v.price, purchasingDisabled: v.purchasing_disabled };
    }
    const ids = [...new Set(Object.values(skuToProduct).map((x) => x.productId))];
    const prods = {};
    for (let i = 0; i < ids.length; i += 40) {
      const d = await get(`/catalog/products?id:in=${ids.slice(i, i + 40).join(',')}&include=images,variants&limit=250`);
      d.data.forEach((p) => { prods[p.id] = p; });
    }

    const recs = [];
    for (const r of q) {
      const m = skuToProduct[r.SKU];
      const rec = { sku: r.SKU, listDescription: r.Description, listBrand: r.Brand, itemTier: r['Item Tier'], listOnHand: r['NetSuite On Hand'], found: !!m };
      if (m) {
        const p = prods[m.productId];
        if (p) {
          const img = (p.images || []).find((i) => i.is_thumbnail) || (p.images || [])[0] || {};
          const cu = p.custom_url && p.custom_url.url;
          Object.assign(rec, {
            productId: p.id, name: p.name, productSku: p.sku,
            price: p.calculated_price != null ? Number(p.calculated_price) : Number(p.price),
            basePrice: Number(p.price), salePrice: Number(p.sale_price) > 0 ? Number(p.sale_price) : null,
            url: cu ? BRANDS[brand].domain + cu : null,
            imageUrl: img.url_standard || img.url_zoom || null,
            isVisible: p.is_visible, availability: p.availability, inventoryTracking: p.inventory_tracking,
            inventoryLevel: p.inventory_level, matchedVariantInventory: m.variantInv, purchasingDisabled: m.purchasingDisabled,
            variantCount: (p.variants || []).length,
            variantPrices: [...new Set((p.variants || []).map((v) => Number(v.calculated_price != null ? v.calculated_price : v.price)))],
            categoryIds: p.categories || [], categoryNames: (p.categories || []).map((c) => cats[c] && cats[c].name).filter(Boolean),
            categoryTrees: (p.categories || []).map((c) => cats[c] && cats[c].tree),
            brandId: p.brand_id, dateModified: p.date_modified,
          });
        }
      }
      recs.push(rec);
    }
    out.brands[brand] = recs;
    console.log(`${brand}: matched ${recs.filter((x) => x.productId).length}/${recs.length} to live BigCommerce products`);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log('written', path.relative(ROOT, OUT));
})().catch((e) => { console.error('FAILED:', String(e.message).slice(0, 300)); process.exitCode = 1; });
