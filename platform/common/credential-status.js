// ---------------------------------------------------------------------------
// credential-status.js — secret-safe credential inspection (CLAUDE.md §6A).
//
// WHY THIS EXISTS. A shell one-liner that assumed `KEY=value` (`cut -d= -f1`)
// was pointed at env files that actually use `KEY: value`; it printed whole
// lines, i.e. the secret values, into model-visible output. Names must be listed
// by a parser that understands every supported format and CANNOT emit a value.
//
// WHAT IT GIVES YOU
//   listKeyNames(file)                 -> string[]            names only
//   inspectCredentials(file, names)    -> [{name,status,source}]
//        status = PRESENT | MISSING | INVALID   (never a value, length, hash,
//        prefix or suffix; validators run in memory and only return a boolean)
//   resolveSecret(file, names)         -> SecretValue | null  (never serialises)
//   redactText / sanitizeError / safeStringify / assertNoSecrets
//   CLI:  node platform/common/credential-status.js [--root <dir>] [--file <path>]...
//
// FORMATS (same as platform/common/env.js): KEY=VALUE, KEY: VALUE, KEY := VALUE,
// optional `export ` prefix, optional surrounding quotes, # comments, blank lines,
// and key names containing spaces (e.g. "ACCESS TOKEN").
//
// LIMITS (documented, not hidden): this module cannot stop an arbitrary shell
// command or a script that deliberately prints a value. The PreToolUse guard in
// .claude/hooks/block-env-inspection.js blocks the known unsafe shell patterns;
// everything else relies on CLAUDE.md §6A discipline.
//
// Dependency-free on purpose: the same file is copied into sibling FRG projects.
// ---------------------------------------------------------------------------

'use strict';

const fs = require('fs');
const path = require('path');
const util = require('util');

const REDACTED = '[REDACTED]';
const STATUS = Object.freeze({ PRESENT: 'PRESENT', MISSING: 'MISSING', INVALID: 'INVALID' });

// ---- parsing (internal: values never leave this module via listKeyNames/inspect) ----

function parseEnvText(text) {
  const entries = [];
  for (const raw of String(text == null ? '' : text).split(/\r?\n/)) {
    let line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    line = line.replace(/^export\s+/i, '');
    // ":=" first so it is not split as a bare ":" leaving a stray "=".
    const m = line.match(/^([^:=]+?)\s*(?::=|[:=])\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (value.length >= 2 && ((value[0] === '"' && value.endsWith('"')) || (value[0] === "'" && value.endsWith("'")))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, ''); // inline comment on an unquoted value
    }
    entries.push({ key: m[1].trim(), value });
  }
  return entries;
}

function readEntries(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    return parseEnvText(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

// A key NAME is only echoed if it looks like a name. A malformed line whose
// "key" part is actually a secret must never be printed as a name.
const SAFE_NAME = /^[A-Za-z][A-Za-z0-9_. -]{0,79}$/;
const SECRETISH_NAME = /^(?:pk_|sk_|eyJ)|[A-Za-z0-9]{32,}/;
function safeName(name) {
  if (typeof name !== 'string' || !SAFE_NAME.test(name) || SECRETISH_NAME.test(name)) return '<unparseable-key>';
  return name;
}

function listKeyNames(filePath) {
  const entries = readEntries(filePath);
  if (!entries) return [];
  return [...new Set(entries.map((e) => safeName(e.key)))];
}

// ---- validation (boolean only) ----

const PLACEHOLDER = /^(?:<.*>|\$\{.*\}|\{\{.*\}\}|your[_ -].*|change[_-]?me|replace[_-]?me|todo|tbd|none|null|undefined|xxx+|\*+|\.{3}|\[?redacted\]?|example.*|placeholder.*)$/i;
const SECRET_LIKE_NAME = /(?:TOKEN|SECRET|PASSWORD|API[_ ]?KEY|PRIVATE[_ ]?KEY|CREDENTIAL)/i;

const validators = Object.freeze({
  klaviyoPrivateKey: (v) => /^pk_[A-Za-z0-9_]+$/.test(v),
  bigcommerceApiPath: (v) => /^https:\/\/api\.bigcommerce\.com\/stores\/[a-z0-9]+\/v[23]\/?$/i.test(v.trim()),
  opaqueToken: (v) => /^[A-Za-z0-9._~+/=-]{8,}$/.test(v),
});

function isInvalid(name, value, validator) {
  if (PLACEHOLDER.test(value)) return true;
  if (/[\s\u0000-\u001f]/.test(value)) return true; // a credential never contains whitespace/control chars
  if (SECRET_LIKE_NAME.test(name) && value.length < 8) return true;
  if (typeof validator === 'function') {
    try {
      return !validator(value);
    } catch {
      return true; // a throwing validator must not leak the value via its exception
    }
  }
  return false;
}

// Returns [{ name, status, source }]. `source` is 'env' | 'file' | null (non-secret).
function inspectCredentials(filePath, names, { validators: custom = {}, env = process.env } = {}) {
  const entries = readEntries(filePath);
  const map = new Map();
  if (entries) for (const e of entries) map.set(e.key, e.value);
  return names.map((name) => {
    let value = null;
    let source = null;
    if (env && env[name]) { value = String(env[name]); source = 'env'; }
    else if (map.has(name) && map.get(name) !== '') { value = map.get(name); source = 'file'; }
    if (value == null || value === '') return { name: safeName(name), status: STATUS.MISSING, source: null };
    return { name: safeName(name), status: isInvalid(name, value, custom[name]) ? STATUS.INVALID : STATUS.PRESENT, source };
  });
}

// ---- secret wrapper ----

class SecretValue {
  #v;
  constructor(value) { this.#v = value; }
  reveal() { return this.#v; }
  toString() { return REDACTED; }
  toJSON() { return REDACTED; }
  [Symbol.toPrimitive]() { return REDACTED; }
  [util.inspect.custom]() { return `SecretValue(${REDACTED})`; }
}

function resolveSecret(filePath, names, { env = process.env } = {}) {
  const list = Array.isArray(names) ? names : [names];
  for (const n of list) if (env && env[n]) return new SecretValue(String(env[n]));
  const entries = readEntries(filePath) || [];
  for (const n of list) {
    const hit = entries.find((e) => e.key === n && e.value !== '');
    if (hit) return new SecretValue(hit.value);
  }
  return null;
}

// ---- redaction ----

const PATTERNS = [
  [/(\b(?:access[_ -]?token|auth[_ -]?token|api[_ -]?key|client[_ -]?secret|app[_ -]?secret|private[_ -]?key|password|passwd|refresh[_ -]?token|id[_ -]?token|disposable[_ -]?login[_ -]?token|login[_ -]?token|secret|token)\b["']?\s*[:=]\s*)["']?(?!(?:PRESENT|MISSING|INVALID|PASS|FAIL|NOT RUN)\b)(?!\[REDACTED\])[^\s"',;&}]+/gi, `$1${REDACTED}`],
  [/(X-Auth-Token["'\s:=]+)[^\s"']+/gi, `$1${REDACTED}`],
  [/(Authorization["'\s:=]+(?:Bearer|Basic|Klaviyo-API-Key|Token)\s+)[^\s"']+/gi, `$1${REDACTED}`],
  [/(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, `$1${REDACTED}`],
  [/(Klaviyo-API-Key\s+)\S+/gi, `$1${REDACTED}`],
  [/\bpk_[A-Za-z0-9_]{6,}/g, REDACTED],
  [/\bsk_(?:live|test)_[A-Za-z0-9]+/g, REDACTED],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}(?:\.[A-Za-z0-9_-]*)?/g, REDACTED],
  [/([?&](?:token|access_token|api_key|apikey|key|secret|sig|signature|disposable_login_token|login_token)=)[^&\s"']+/gi, `$1${REDACTED}`],
];
// Mixed letters+digits, no separators, long: opaque-token shaped. Opt-in because it can
// also hit legitimate long identifiers.
const AGGRESSIVE = /\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{28,}\b/g;

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function redactText(text, { secrets = [], aggressive = false } = {}) {
  if (typeof text !== 'string') return text;
  let out = text;
  const known = secrets
    .map((s) => (s instanceof SecretValue ? s.reveal() : s))
    .filter((s) => typeof s === 'string' && s.length >= 6)
    .sort((a, b) => b.length - a.length);
  for (const s of known) out = out.replace(new RegExp(escapeRe(s), 'g'), REDACTED);
  for (const [re, rep] of PATTERNS) out = out.replace(re, rep);
  if (aggressive) out = out.replace(AGGRESSIVE, REDACTED);
  return out;
}

// Reduce an error to name/status/message only. Never the stack, headers, config,
// request body, `details`, or `cause` — those are where secrets hide.
function sanitizeError(err, { secrets = [] } = {}) {
  const e = err || {};
  const out = {
    name: typeof e.name === 'string' ? e.name : 'Error',
    message: redactText(String(e.message != null ? e.message : e), { secrets, aggressive: true }),
  };
  const status = e.status != null ? e.status : e.details && e.details.status;
  if (Number.isFinite(Number(status))) out.status = Number(status);
  return out;
}

const SENSITIVE_KEY = /token|secret|password|passwd|api[_-]?key|authorization|credential|private[_-]?key|cookie|session/i;

function safeStringify(value, { secrets = [], space = 2 } = {}) {
  const seen = new WeakSet();
  const walk = (key, v) => {
    if (key && SENSITIVE_KEY.test(key) && v != null && typeof v !== 'boolean') return REDACTED;
    if (v instanceof SecretValue) return REDACTED;
    if (v instanceof Error) return sanitizeError(v, { secrets });
    if (typeof v === 'string') return redactText(v, { secrets });
    if (v && typeof v === 'object') {
      if (seen.has(v)) return '[Circular]';
      seen.add(v);
    }
    return v;
  };
  return JSON.stringify(value, walk, space);
}

// Throws (without echoing the offending value) if text contains a known secret or
// anything shaped like one. Use on reports/logs before writing them.
function assertNoSecrets(text, { secrets = [], aggressive = true } = {}) {
  const t = String(text);
  if (redactText(t, { secrets, aggressive }) !== t) {
    throw new Error('Secret-shaped content detected in output; refusing to emit it.');
  }
  return true;
}

// ---- reporting / CLI ----

function formatStatusLines(results) {
  return results.map((r) => `  ${r.name}: ${r.status}${r.source ? ` (${r.source})` : ''}`);
}

function discoverEnvFiles(root) {
  const files = [];
  const rootEnv = path.join(root, '.env');
  if (fs.existsSync(rootEnv)) files.push(rootEnv);
  const brands = path.join(root, 'Brands');
  if (fs.existsSync(brands)) {
    for (const d of fs.readdirSync(brands, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const f = path.join(brands, d.name, '.env');
      if (fs.existsSync(f)) files.push(f);
    }
  }
  return files;
}

// True only if the OS process environment holds a non-empty value for `name`.
// Boolean only — this never reads or reports the value itself.
function processEnvShadows(name) {
  return Boolean(process.env && Object.prototype.hasOwnProperty.call(process.env, name) && process.env[name] !== '');
}

// Sanitised status only. Returns the lines it printed (for tests).
// Also flags (name only, never a value) when the OS process environment holds
// the same variable name as a file: loadBoundSecret()-style resolution checks
// process.env before the file, so a stray User/System/shell env var silently
// overrides whatever the file contains, regardless of the file's mtime.
function runStatus({ root = process.cwd(), files = null, write = (s) => process.stdout.write(`${s}\n`) } = {}) {
  const targets = files && files.length ? files : discoverEnvFiles(root);
  const lines = [];
  const out = (s) => { lines.push(s); write(s); };
  out('Credential configuration status (names and status only; values are never read into output)');
  if (!targets.length) out('  No env files found.');
  for (const f of targets) {
    const rel = path.relative(root, f) || f;
    const names = listKeyNames(f);
    out(`\n${rel}: ${names.length} key(s)`);
    const results = inspectCredentials(f, names, { env: {} });
    for (const r of results) {
      const [l] = formatStatusLines([r]);
      out(processEnvShadows(r.name) ? `${l}  [ALSO SET IN THE OS PROCESS ENVIRONMENT — this takes precedence over the file at runtime; verify this is intentional]` : l);
    }
  }
  out('\nAuthentication: NOT RUN (use the brand verify script; it reports PASS/FAIL only)');
  return lines;
}

function main(argv) {
  const args = argv.slice(2);
  let root = process.cwd();
  const files = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
    else if (args[i] === '--file' && args[i + 1]) files.push(path.resolve(args[++i]));
  }
  runStatus({ root, files });
}

module.exports = {
  STATUS, REDACTED, SecretValue, validators,
  parseEnvText, listKeyNames, inspectCredentials, resolveSecret,
  redactText, sanitizeError, safeStringify, assertNoSecrets,
  formatStatusLines, discoverEnvFiles, runStatus, processEnvShadows,
};

if (require.main === module) main(process.argv);
