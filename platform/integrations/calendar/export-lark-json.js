#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('../../common/config');
const { LarkCalendarProvider } = require('./providers/lark-provider');

const DEFAULT_OUTPUT = path.join(REPO_ROOT, 'config', 'campaign-calendar.generated.json');

function assertUniqueCampaignIds(campaigns) {
  const byId = new Map();
  for (const campaign of campaigns) {
    const id = campaign && campaign.campaign_id;
    if (!id) continue;
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(campaign);
  }
  const duplicates = [...byId.entries()].filter(([, rows]) => rows.length > 1).map(([id]) => id);
  if (duplicates.length) throw new Error(`Lark export refused duplicate campaign_id values: ${duplicates.join(', ')}`);
}

async function exportLarkCalendar({ provider = null, outputPath = DEFAULT_OUTPUT, write = true } = {}) {
  const source = provider || new LarkCalendarProvider({ brands: ['RDD', 'SS'], cacheTtlMs: 0 });
  const campaigns = await source.listCampaigns();
  assertUniqueCampaignIds(campaigns);

  const summary = source.lastSummary || {
    brands: [...new Set(campaigns.map((campaign) => campaign.brand).filter(Boolean))],
    read: campaigns.length,
    written: campaigns.length,
    skipped: 0,
    foreign: 0,
    byBrand: {},
  };
  const doc = {
    _doc:
      'GENERATED runtime calendar — do not edit by hand. Derived directly from the authoritative RDD and SS Lark Base APIs. ' +
      'This file is an explicit offline fallback only; normal campaign operations read live Lark.',
    _generatedFrom: 'Lark Base API (RDD + SS)',
    _generatedAt: new Date().toISOString(),
    _exporter: 'platform/integrations/calendar/export-lark-json.js',
    _counts: {
      read: summary.read,
      written: campaigns.length,
      skipped: summary.skipped || 0,
      foreign: summary.foreign || 0,
    },
    _sources: Object.fromEntries(
      Object.entries(summary.byBrand || {}).map(([brand, value]) => [brand, {
        label: value.label || null,
        records_read: value.read,
        campaigns_written: value.written,
        pages: value.pages,
      }])
    ),
    campaigns,
  };

  if (write) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    const tempPath = `${outputPath}.tmp`;
    fs.writeFileSync(tempPath, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    fs.renameSync(tempPath, outputPath);
  }
  return { doc, outputPath, summary };
}

async function main() {
  const result = await exportLarkCalendar();
  const rel = path.relative(REPO_ROOT, result.outputPath).split(path.sep).join('/');
  console.log(`Lark calendar export complete: ${result.doc.campaigns.length} campaigns -> ${rel}`);
  console.log(`Rows read: ${result.doc._counts.read}; skipped: ${result.doc._counts.skipped}; foreign: ${result.doc._counts.foreign}`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Lark calendar export failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { DEFAULT_OUTPUT, assertUniqueCampaignIds, exportLarkCalendar };
