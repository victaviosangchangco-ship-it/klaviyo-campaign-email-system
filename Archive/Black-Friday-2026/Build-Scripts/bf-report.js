// Generates Black-Friday-2026/Reports/BF2026-Nov21-30-Product-Selection.md from the selection + QA JSON.
'use strict';
const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'Black-Friday-2026/Reports/data', p), 'utf8'));
const sel = J('bf2026-nov21-30-selection.json'); const qa = J('bf2026-qa-results.json'); const live = J('bf2026-live-products.json');
const liveBy = {}; for (const b of Object.keys(live.brands)) for (const r of live.brands[b]) liveBy[b + ':' + r.sku] = r;
let md = `# BF2026 — Nov 21–30 product selection (local record)\n\nGenerated ${new Date().toISOString()} by \`Black-Friday-2026/Build-Scripts/bf-select-products.js\`.\n\n**Basis:** \`BF2026SKUlist (2).xlsx\` (Notes sheet: NetSuite On Hand as at **19 Oct 2026**; the v2 13 Nov / v3 19 Nov lists referenced in the BF CLAUDE.md are NOT in the repo) filtered to *Email 15% Code = Y AND Email Feature OK = Y AND Stock Status = Normal*, then re-checked LIVE against BigCommerce on 2026-11-20.\n\n**Live rules applied (a SKU failing any is excluded, never substituted to reach 20):** product visible; availability = available; purchasing not disabled; live stock >= 10 (>= 25 for number-series SKUs) — mirrors the SKU-list Notes rule "9 or fewer = do not feature"; price >= AUD $10; no BC sale price and no differing variant prices (promo/price treatment unverified); one product page per SKU; product page and image URL return HTTP 200 with an image content-type. SC only: Infinity-brand scooters / electric wheelchairs excluded per instruction.\n\n**Price source:** BigCommerce \`calculated_price\` (live, 2026-11-20). No promotional/discounted price is calculated or shown; the 15% code is stated in text only.\n\n`;
for (const brand of ['RDD', 'SS', 'SC']) {
  const p = sel.pools[brand];
  md += `## ${brand}\n\nSKU-list qualified: ${p.qualifiedInList} → live + HTTP verified pool: **${p.verifiedPool}**. Rejected: ${sel.rejected[brand].length}.\n\n`;
  for (const e of sel.emails.filter((x) => x.brand === brand)) {
    const q = qa.find((r) => r.key === e.key);
    md += `### ${e.key} — ${e.date} — ${e.variant}\n\n${e.count}/20 products · ${e.categories.length} categories · QA: ${q && !q.issues.length ? 'PASS' : 'SEE ISSUES'} · lead product matches banner theme: ${e.leadMatchedBannerTheme ? 'yes' : 'NO (see notes)'}\n\n| # | SKU | Product | Category | AUD | Live stock |\n|---|-----|---------|----------|-----|-----------|\n`;
    e.products.forEach((x, i) => { md += `| ${i + 1} | ${x.sku} | ${x.name.replace(/\|/g, '/')} | ${x.category} | ${x.price.toFixed(2)} | ${x.inventoryLevel} |\n`; });
    md += '\n';
  }
  const reuse = {}; for (const e of sel.emails.filter((x) => x.brand === brand)) for (const x of e.products) reuse[x.sku] = (reuse[x.sku] || 0) + 1;
  md += `Products appearing in more than one ${brand} email: ${Object.values(reuse).filter((n) => n > 1).length} of ${Object.keys(reuse).length} distinct (pool is smaller than emails × 20; no product repeats inside a single email).\n\n#### ${brand} SKUs excluded (list-qualified but failed a live rule)\n\n| SKU | Product | Reason |\n|-----|---------|--------|\n`;
  for (const r of sel.rejected[brand]) md += `| ${r.sku} | ${String(r.name || '').replace(/\|/g, '/')} | ${r.reasons.join('; ')} |\n`;
  md += '\n';
}
fs.writeFileSync(path.join(ROOT, 'Black-Friday-2026/Reports/BF2026-Nov21-30-Product-Selection.md'), md);
console.log('written Black-Friday-2026/Reports/BF2026-Nov21-30-Product-Selection.md', md.length, 'chars');
