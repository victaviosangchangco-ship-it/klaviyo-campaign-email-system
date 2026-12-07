'use strict';
// Input adapters. Excel is the initial approved source. The Lark adapter is the long-term interface: it is OFFLINE here (no transport is
// provided); a read-only transport must be injected by the integration step. Both feed the same validation (parseGrid + normalizeRows).
const { readWorkbook, parseGrid } = require('./workbook');
const HEADERS = require('../../config/headers.json');

class InputAdapter {
  async fetchList() { throw new Error('NOT_IMPLEMENTED'); }
}

class WorkbookAdapter extends InputAdapter {
  constructor(file, opts = {}) { super(); this.file = file; this.opts = opts; }
  async fetchList() { return readWorkbook(this.file, this.opts); }
}

// Lark Base records -> the same grid the workbook produces. `transport` must be a READ-ONLY function returning an array of
// { fields: { <header>: <display string> } } records. Without one, this adapter refuses to run (offline development).
class LarkAdapter extends InputAdapter {
  constructor({ transport = null, headers = HEADERS, label = 'lark' } = {}) { super(); this.transport = transport; this.headers = headers; this.label = label; }
  async fetchList() {
    if (typeof this.transport !== 'function') throw new Error('LARK_ADAPTER_OFFLINE: no read-only transport injected; this workspace has no network access by design');
    const records = await this.transport();
    const names = Object.values(this.headers.required);
    const aoa = [names, ...records.map((r) => names.map((n) => (r.fields && r.fields[n] != null ? String(r.fields[n]) : '')))];
    return { ...parseGrid(aoa, this.headers), provenance: { source: this.label, records: records.length, fixture: false } };
  }
}

module.exports = { InputAdapter, WorkbookAdapter, LarkAdapter };
