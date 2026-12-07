'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  assertUniqueCampaignIds,
  exportLarkCalendar,
} = require('../integrations/calendar/export-lark-json');

test('Lark exporter writes the governed JSON fallback without Excel metadata', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lark-export-'));
  const outputPath = path.join(dir, 'calendar.json');
  const provider = {
    lastSummary: null,
    async listCampaigns() {
      this.lastSummary = {
        brands: ['RDD', 'SS'], read: 2, written: 2, skipped: 0, foreign: 0,
        byBrand: {
          RDD: { label: 'RDD', read: 1, written: 1, pages: 1 },
          SS: { label: 'SS', read: 1, written: 1, pages: 1 },
        },
      };
      return [
        { campaign_id: 'RDD-2026-43', brand: 'RDD', send_date: '2026-10-13', status: 'sent' },
        { campaign_id: 'SS-2026-38', brand: 'SS', send_date: '2026-10-13', status: 'sent' },
      ];
    },
  };
  const result = await exportLarkCalendar({ provider, outputPath });
  const saved = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
  assert.strictEqual(result.doc._generatedFrom, 'Lark Base API (RDD + SS)');
  assert.strictEqual(saved._exporter, 'platform/integrations/calendar/export-lark-json.js');
  assert.strictEqual(saved._counts.written, 2);
  assert.ok(!JSON.stringify(saved).includes('.xlsx'));
});

test('Lark exporter refuses duplicate campaign ids', () => {
  assert.throws(
    () => assertUniqueCampaignIds([{ campaign_id: 'RDD-2026-43' }, { campaign_id: 'RDD-2026-43' }]),
    /duplicate campaign_id/i
  );
});
