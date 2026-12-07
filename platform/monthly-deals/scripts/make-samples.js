'use strict';
// Generates sample offline outputs from the golden fixtures. Nothing is sent, uploaded or synced. All dates in the BF sample are FIXTURE dates.
process.env.MDEAL_XLSX_PATH = process.env.MDEAL_XLSX_PATH || 'C:/Users/Win11/Desktop/Klaviyo Campaign Email System/node_modules/xlsx';
const fs = require('fs'), path = require('path');
const M = require('../src');
const G = path.join(__dirname, '..', 'fixtures', 'golden'), OUT = path.join(__dirname, '..', 'out', 'sample');
const J = (f) => JSON.parse(fs.readFileSync(path.join(G, f), 'utf8'));
const w = (rel, c) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof c === 'string' ? c : JSON.stringify(c, null, 1)); };
(async () => {
  const ing = await M.ingest(path.join(G, 'FRG_Monthly_Deals_Staff.xlsx'));
  const cl = M.classify(ing.items, { live: J('md-live-v2.json'), deskPublic: J('desk-public.json'), products: J('product-data.json'), decisions: { _global: { playbookCrosscheck: true } } });
  const base = { items: cl.items, products: J('product-data.json'), hosted: J('hosted-assets.json'), notes: ing.notes, provenance: ing.provenance };
  const report = { generatedAt: new Date().toISOString(), summary: cl.summary, brands: {} };
  const fixtureDecisions = { _global: { month: '2026-11', goLiveDate: '2026-11-27', offerEnd: '2026-11-30' }, brands: {} };
  for (const b of ['RDD', 'SS', 'SC']) {
    const a = M.buildCampaign({ brand: b, ...base, decisions: {} });
    w(`01-review-as-approved/${b}-MDEAL-REVIEW-ONLY.html`, a.html);
    const s = M.buildCampaign({ brand: b, ...base, decisions: fixtureDecisions, now: Date.parse('2026-11-26T00:00:00Z'), sample: true });
    w(`02-spend-and-save-mode-FIXTURE-DATES/${b}-MDEAL-SAMPLE-REVIEW-ONLY.html`, s.html);
    report.brands[b] = { reviewOnly: s.reviewOnly, mode: s.mode, applied: s.applied, placeholders: s.placeholders, gates: s.gates.map((g) => ({ id: g.id, pass: g.pass, detail: g.detail })) };
  }
  w('gate-report.json', report);
  // Rollover sample: this month's approved list against a synthetic next month (drop 1 SKU, add 1, change 1 price, 1 label)
  const next = JSON.parse(JSON.stringify(cl.items)).filter((i) => i.sku !== 'ZZA4A');
  next.push({ ...cl.items[0], sku: 'SAMPLE-NEW-SKU' }); next.find((i) => i.sku === 'EMSLB2').deal = 1249; next.find((i) => i.sku === 'EMSLB3').label = 14;
  w('03-rollover-sample.json', M.diffLists(cl.items, next, { goLiveDate: '2026-12-05' }));
  console.log(JSON.stringify({ written: 'out/sample', gatesPassedPerBrand: Object.fromEntries(Object.entries(report.brands).map(([k, v]) => [k, v.gates.filter((g) => g.pass).map((g) => g.id.slice(0, 3))])) }));
})();
