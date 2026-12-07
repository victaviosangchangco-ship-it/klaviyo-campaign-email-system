'use strict';
// Test helpers: synthetic workbooks (no business data, no credentials) and golden fixture loaders.
const fs = require('fs');
const os = require('os');
const path = require('path');
// xlsx must resolve from node_modules (the integrated baseline) or from MDEAL_XLSX_PATH (the standalone dev folder); no machine path is hard-coded here.
try { require.resolve('xlsx'); } catch (e) { if (!process.env.MDEAL_XLSX_PATH) throw new Error('xlsx not found: set MDEAL_XLSX_PATH to the xlsx package folder'); }
const { loadXlsx } = require('../src/util');
const HEADERS = require('../config/headers.json');

const GOLDEN = path.join(__dirname, '..', 'fixtures', 'golden');
const J = (f) => JSON.parse(fs.readFileSync(path.join(GOLDEN, f), 'utf8'));
const HEAD_ROW = Object.values(HEADERS.required);

const row = (o = {}) => ({ Item: 'T-001', Description: 'Synthetic test product', Brand: 'TestBrand', Site: 'RDD', deal: '$100.00', rrp: '$120.00', max: '10%', label: '10%', email: '', ss: 'No', lp: 'Yes', ...o });
const toCells = (r) => [r.Item, r.Description, r.Brand, r.Site, r.deal, r.rrp, r.max, r.label, r.email, r.ss, r.lp];

function makeWorkbook(rows, { headers = HEAD_ROW, sheet = 'Monthly Deals', notes = [] } = {}) {
  const X = loadXlsx();
  const aoa = [headers, ...rows.map(toCells), [], ['Notes'], ...notes.map((n) => [n])];
  const ws = X.utils.aoa_to_sheet(aoa);
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, sheet);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mdeal-test-')), 'synthetic.xlsx');
  X.writeFile(wb, f);
  return f;
}

// A minimal classified item for unit tests (no workbook needed).
const item = (o = {}) => ({ sku: 'T-001', brand: 'RDD', kind: 'single', deal: 100, rrp: 120, maxDiscount: 10, label: 10, emailCode: null, ssExclude: false, lowestPriceLabel: true, dealText: '$100.00', rrpText: '$120.00', labelText: '10% OFF', reasons: [], flags: [], excludeReason: null, ...o });

// Live evidence in the md-live-v2 shape for one SKU.
const liveRow = (sku, o = {}) => ({ sku, products: [{ id: 1, name: 'Live name', calculatedPrice: 100, inventoryLevel: 50, availability: 'available', isVisible: true, url: 'https://example.invalid/p/', assignedToSite: true, ...(o.product || {}) }], storefront: { status: 200, price: 100, ...(o.storefront || {}) } });

module.exports = { GOLDEN, J, row, makeWorkbook, item, liveRow, HEAD_ROW, HEADERS };
