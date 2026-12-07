'use strict';

const path = require('node:path');
const { loadLarkConfig, resolveAppSecret } = require('./config');
const { LarkAuth } = require('./auth');
const { LarkBitableClient } = require('./bitable-client');

const DATE_FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit',
});

function trackerDate(value) {
  const instant = typeof value === 'number' && value > 1e12 ? new Date(value) : null;
  return instant && !Number.isNaN(instant.getTime()) ? DATE_FORMAT.format(instant) : null;
}

function summarizeProductLaunches(records, products) {
  const skus = new Set(products.map(product => String(product.sku || '').trim().toUpperCase()).filter(Boolean));
  const matched = [];
  for (const { fields, record_id: recordId } of records) {
    const sku = String(fields?.SKU || '').trim().toUpperCase();
    if (!skus.has(sku)) continue;
    matched.push({
      sku, recordId,
      listingDraftOn: trackerDate(fields['S08 Done Date']),
      activationOn: fields['S11 Set Active'] === 'Done' ? trackerDate(fields['S11 Done Date']) : null,
      launchEmailStage: fields['S13 Email Send'] || null,
    });
  }
  return { reviewed: records.length, matched };
}

async function reviewProductLaunchTracker({ repoRoot, products }) {
  const configPath = path.join(repoRoot, 'config', 'lark-calendar.json');
  const config = loadLarkConfig({ repoRoot, configPath });
  const tracker = config.productLaunchTracker;
  if (!tracker?.appToken || !tracker?.tableId || !config.hasAppId || !config.hasAppSecret) {
    throw new Error('The Product Launch Tracker or read-only Lark credentials are unavailable.');
  }
  const auth = new LarkAuth({ baseUrl: config.baseUrl, appId: config.appId,
    appSecret: resolveAppSecret({ repoRoot, configPath }) });
  const client = new LarkBitableClient({ baseUrl: config.baseUrl, auth });
  const { records } = await client.listRecords({ appToken: tracker.appToken, tableId: tracker.tableId });
  return summarizeProductLaunches(records, products);
}

module.exports = { reviewProductLaunchTracker, summarizeProductLaunches };
