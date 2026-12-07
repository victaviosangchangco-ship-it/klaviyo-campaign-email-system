'use strict';
// Shared helpers. Offline only: no network, no environment-file access, no child processes.
const crypto = require('crypto');
const fs = require('fs');

const num = (s) => (s === '' || s == null ? null : parseFloat(String(s).replace(/[$,]/g, '')));
const pct = (s) => (s === '' || s == null ? null : parseFloat(String(s).replace('%', '')));
const money = (n) => (n == null ? null : '$' + n.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const sha256Text = (t) => crypto.createHash('sha256').update(t).digest('hex');
const sha256File = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const isFiniteNum = (n) => typeof n === 'number' && Number.isFinite(n);
const round1 = (n) => Math.round(n * 10) / 10;

// xlsx is a read-only parsing dependency. Resolved from this workspace first, then from MDEAL_XLSX_PATH. Never installed or downloaded here.
function loadXlsx() {
  const tries = ['xlsx', process.env.MDEAL_XLSX_PATH].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* try next */ } }
  throw new Error('XLSX_DEPENDENCY_MISSING: place the xlsx package in node_modules or set MDEAL_XLSX_PATH to its folder');
}

class IngestError extends Error { constructor(code, message) { super(code + ': ' + message); this.code = code; } }

module.exports = { num, pct, money, sha256Text, sha256File, readJson, isFiniteNum, round1, loadXlsx, IngestError };
