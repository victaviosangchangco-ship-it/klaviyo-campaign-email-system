// READ-ONLY (HTTP GET only). Builds the 20-product selection per Black Friday email from the live snapshot
// produced by bf-fetch-live-products.js. Never adds a product that fails a rule just to reach 20.
// Usage: node Black-Friday-2026/Build-Scripts/bf-select-products.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const IN = path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-live-products.json');
const OUT = path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-nov21-30-selection.json');
const TARGET = 20;
const GENERIC_CATS = new Set(['Deals', 'On Sale Now', 'Mobility Aids', 'Healthcare', 'Featured', 'Sale', 'New Arrivals']);

// email plan: key, date, audience variant, lead-product keyword (matches the supplied banner artwork), per-category cap
const PLAN = {
  RDD: [
    { key: 'RDD-1121-EA', date: '2026-11-21', variant: 'Early Access - Past Customers', lead: [/lockable notice|display case/i, /notice board|bulletin|cork/i] },
    { key: 'RDD-1121-PREVIEW', date: '2026-11-21', variant: 'BF Preview - Other Subscribers', lead: [/projector screen/i] },
    { key: 'RDD-1124', date: '2026-11-24', variant: 'Main BF', lead: [/brochure stand|literature|magazine stand/i, /brochure/i] },
    { key: 'RDD-1127', date: '2026-11-27', variant: 'BF Reminder', lead: [/freestanding whiteboard|mobile whiteboard/i, /whiteboard/i] },
    { key: 'RDD-1130', date: '2026-11-30', variant: 'Cyber Monday / Last Chance', lead: [/mobile pedestal|pedestal cabinet/i, /locker|storage cabinet/i, /cabinet/i] },
  ],
  SS: [
    { key: 'SS-1121-EA', date: '2026-11-21', variant: 'Early Access - Past Customers', lead: [/expandable|barrier/i] },
    { key: 'SS-1121-PREVIEW', date: '2026-11-21', variant: 'BF Preview - Other Subscribers', lead: [/bollard/i] },
    { key: 'SS-1124', date: '2026-11-24', variant: 'Main BF', lead: [/ramp/i] },
    { key: 'SS-1127', date: '2026-11-27', variant: 'BF Reminder', lead: [/cable protector/i] },
    { key: 'SS-1130', date: '2026-11-30', variant: 'Last Chance', lead: [/wheel chock/i, /wheel stop/i] },
  ],
  SC: [
    { key: 'SC-1121-EA', date: '2026-11-21', variant: 'Early Access - Past Customers', lead: [/commode/i, /walker/i] },
    { key: 'SC-1121-PREVIEW', date: '2026-11-21', variant: 'Gift Guide Preview - Other Subscribers', lead: [/rollator/i, /walker/i] },
    { key: 'SC-1124', date: '2026-11-24', variant: 'BF Gift Guide', lead: [/shower chair/i, /bath|shower/i] },
    { key: 'SC-1130', date: '2026-11-30', variant: 'Gentle Last Chance', lead: [/toilet safety frame/i, /toilet/i] },
  ],
};
const CAP = { RDD: 4, SS: 5, SC: 6 };
const CATCAP = { SC: { 'Manual Wheelchair': 2 } };
const ORDER = { SC: ['Walker Frame', 'Rollators', 'Walking Aid', 'Bath Aids', 'Toilet Aids', 'Bed Aids', 'Manual Wheelchair'] };

function label(x, brand) {
  const names = (x.categoryNames || []).filter((n) => !GENERIC_CATS.has(n));
  return (names[0] || (x.categoryNames || [])[0] || 'Featured range').trim();
}

async function head(url) {
  try {
    const r = await fetch(url, { method: 'GET', redirect: 'follow' });
    const ct = r.headers.get('content-type') || '';
    try { await r.body.cancel(); } catch (e) { /* ignore */ }
    return { status: r.status, ct };
  } catch (e) { return { status: 0, ct: '', err: e.message }; }
}
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

(async () => {
  const d = JSON.parse(fs.readFileSync(IN, 'utf8'));
  const result = { generatedAt: new Date().toISOString(), basis: d.skuListFile + ' (data date ' + d.skuListDataDate + ') + live BigCommerce ' + d.generatedAt, rejected: {}, pools: {}, emails: [] };

  for (const brand of ['RDD', 'SS', 'SC']) {
    const rej = [];
    const seenPid = new Set();
    const cands = [];
    for (const x of d.brands[brand]) {
      const why = [];
      if (!x.productId) why.push('not found in live catalog');
      else {
        if (!x.isVisible) why.push('hidden');
        if (x.availability !== 'available') why.push('availability=' + x.availability);
        if (x.purchasingDisabled) why.push('purchasing disabled');
        if (x.inventoryTracking !== 'none') { const lvl = x.inventoryTracking === 'variant' ? x.matchedVariantInventory : x.inventoryLevel; const numSeries = /^d/.test(x.sku); const min = numSeries ? 25 : 10; if (!(lvl >= min)) why.push('live stock ' + lvl + ' (below feature threshold ' + min + ': SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25)'); }
        if (!(x.price >= 10)) why.push('price under $10 (' + x.price + ')');
        if (!x.url) why.push('no product URL'); if (!x.imageUrl) why.push('no image');
        if (x.salePrice) why.push('has BC sale price - treatment unverified');
        if ((x.variantPrices || []).length > 1) why.push('variants with differing prices - single price unverified');
        if (brand === 'SC' && (/infinity/i.test(x.listBrand) || /scooter|electric wheelchair/i.test(x.name))) why.push('excluded by instruction: scooter / electric wheelchair');
        if (x.productId && seenPid.has(x.productId) && !why.length) why.push('duplicate product page (' + x.productId + ')');
      }
      if (why.length) rej.push({ sku: x.sku, name: x.name || x.listDescription, reasons: why });
      else { seenPid.add(x.productId); cands.push(x); }
    }
    // HTTP verification of every candidate (product page + image)
    const ver = await pool(cands, 8, async (x) => ({ x, p: await head(x.url), i: await head(x.imageUrl) }));
    const good = [];
    for (const v of ver) {
      const ok = v.p.status === 200 && v.i.status === 200 && /^image\//.test(v.i.ct);
      if (ok) good.push({ ...v.x, category: label(v.x, brand), verifiedPage: 200, verifiedImage: 200 });
      else rej.push({ sku: v.x.sku, name: v.x.name, reasons: [`HTTP check failed: page ${v.p.status}, image ${v.i.status} ${v.i.ct}`] });
    }
    result.rejected[brand] = rej;
    result.pools[brand] = { qualifiedInList: d.brands[brand].length, verifiedPool: good.length };
    console.log(`${brand}: list-qualified ${d.brands[brand].length} -> live+HTTP verified pool ${good.length}; rejected ${rej.length}`);

    // selection
    const used = new Map(good.map((g) => [g.sku, 0]));
    for (const plan of PLAN[brand]) {
      const chosen = [];
      const inEmail = new Set();
      const catCount = {};
      const take = (g) => { chosen.push(g); inEmail.add(g.sku); catCount[g.category] = (catCount[g.category] || 0) + 1; used.set(g.sku, used.get(g.sku) + 1); };
      // lead: banner-theme match, least used, then highest price
      let leads = []; for (const re of plan.lead) { leads = good.filter((g) => re.test(g.name) && !/wheelchair/i.test(g.name)).sort((a, b) => used.get(a.sku) - used.get(b.sku) || b.price - a.price); if (leads.length) break; }
      if (leads.length) take(leads[0]);
      // fill: round-robin over categories, least-used first
      for (let relax = 0; chosen.length < TARGET && relax < 2; relax++) {
        let progress = true;
        while (chosen.length < TARGET && progress) {
          progress = false;
          const cats = [...new Set(good.map((g) => g.category))]
            .map((c) => ({ c, left: good.filter((g) => g.category === c && !inEmail.has(g.sku)).length }))
            .filter((o) => o.left > 0 && (catCount[o.c] || 0) < ((CATCAP[brand] && CATCAP[brand][o.c]) || (relax ? 99 : CAP[brand])))
            .sort((a, b) => (catCount[a.c] || 0) - (catCount[b.c] || 0) || b.left - a.left);
          for (const { c } of cats) {
            if (chosen.length >= TARGET) break;
            const opts = good.filter((g) => g.category === c && !inEmail.has(g.sku)).sort((a, b) => used.get(a.sku) - used.get(b.sku) || b.price - a.price);
            if (opts.length) { take(opts[0]); progress = true; }
          }
        }
      }
      // SC layout: two sections (Walking & Mobility | Bathroom, Toilet & Bedroom). Keep both at an even count so no lone card is left.
      if (brand === 'SC') {
        const MOVE = new Set(['Walker Frame', 'Rollators', 'Walking Aid', 'Manual Wheelchair']);
        if (chosen.filter((g) => MOVE.has(g.category)).length % 2 === 1) {
          const leadItem = chosen[0];
          const pick = (pred) => good.filter((g) => !inEmail.has(g.sku) && pred(g)).sort((a, b) => used.get(a.sku) - used.get(b.sku) || b.price - a.price)[0];
          const drop = (g) => { chosen.splice(chosen.indexOf(g), 1); inEmail.delete(g.sku); catCount[g.category]--; used.set(g.sku, used.get(g.sku) - 1); };
          const careItems = chosen.filter((g) => !MOVE.has(g.category) && g !== leadItem).sort((a, b) => used.get(b.sku) - used.get(a.sku) || a.price - b.price);
          const addMove = pick((g) => MOVE.has(g.category) && !(g.category === 'Manual Wheelchair' && (catCount['Manual Wheelchair'] || 0) >= 2));
          if (addMove && careItems.length) { drop(careItems[0]); take(addMove); }
          else {
            const moveItems = chosen.filter((g) => MOVE.has(g.category) && g !== leadItem).sort((a, b) => used.get(b.sku) - used.get(a.sku) || a.price - b.price);
            const addCare = pick((g) => !MOVE.has(g.category));
            if (addCare && moveItems.length) { drop(moveItems[0]); take(addCare); }
          }
        }
      }
      // ordering: lead first, then category groups by highest price, within group price desc
      const lead = leads.length ? chosen[0] : null;
      const rest = chosen.filter((g) => g !== lead);
      const groups = {}; rest.forEach((g) => (groups[g.category] = groups[g.category] || []).push(g));
      const ord = ORDER[brand]; const ordered = Object.entries(groups).sort((a, b) => ord ? ord.indexOf(a[0]) - ord.indexOf(b[0]) : Math.max(...b[1].map((x) => x.price)) - Math.max(...a[1].map((x) => x.price))).flatMap(([, g]) => g.sort((x, y) => y.price - x.price));
      const finalList = lead ? [lead, ...ordered] : ordered;
      result.emails.push({
        key: plan.key, brand, date: plan.date, variant: plan.variant, target: TARGET, count: finalList.length, shortage: Math.max(0, TARGET - finalList.length),
        leadMatchedBannerTheme: !!lead,
        categories: [...new Set(finalList.map((g) => g.category))],
        products: finalList.map((g) => ({ sku: g.sku, listBrand: g.listBrand, productId: g.productId, name: g.name, price: g.price, url: g.url, imageUrl: g.imageUrl, category: g.category, inventoryLevel: g.inventoryLevel, listOnHandAt1019: g.listOnHand })),
      });
      console.log(`  ${plan.key}: ${finalList.length}/${TARGET} products, ${new Set(finalList.map((g) => g.category)).size} categories, lead=${lead ? lead.sku : 'none'}`);
    }
    const reuse = [...used.values()].filter((n) => n > 1).length;
    console.log(`  ${brand}: products reused across dates = ${reuse} of ${good.length} (pool is smaller than ${PLAN[brand].length}x20)`);
  }
  fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
  console.log('written', path.relative(ROOT, OUT));
})().catch((e) => { console.error('FAILED:', e.message); process.exitCode = 1; });
