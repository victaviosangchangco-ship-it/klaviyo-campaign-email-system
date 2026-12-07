// Credential-status helper tests (CLAUDE.md §6A). SYNTHETIC values only — never a real credential.
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const util = require('util');
const { spawnSync } = require('child_process');
const cs = require('../common/credential-status');

// Obviously synthetic; shaped like real tokens so shape-based redaction is exercised.
const S_BC = 'SYNTHbctoken1234567890abcdefghij9';      // opaque, mixed alnum, 33 chars
const S_KL = 'pk_SYNTH_0000TESTONLY_zzzzzzzzzzzz';
const S_FORM = 'SYNTHcoupon9876543210zyxwvutsrqpon8';
const SECRETS = [S_BC, S_KL, S_FORM];

function tmpEnv(content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frg-cred-test-'));
  const file = path.join(dir, '.env');
  fs.writeFileSync(file, content);
  return { dir, file };
}

const MIXED = [
  '# comment line',
  '',
  `API PATH: https://api.bigcommerce.com/stores/synthhash1/v3/`,
  `ACCESS TOKEN: ${S_BC}`,
  `KLAVIYO_API_KEY=${S_KL}`,
  `export SYNTH_COUPON_TOKEN := ${S_FORM}`,
  'QUOTED_SECRET_TOKEN="quotedsecretvalue123"',
  'EMPTY_API_KEY=',
  'PLACEHOLDER_API_KEY=your_api_key_here',
  'SPACED_SECRET_TOKEN=has a space inside',
  'SHORT_TOKEN=abc',
  'INLINE_API_KEY=inlinevalue12345 # trailing comment',
].join('\n');

test('parses KEY=value, KEY: value, KEY := value, export, quotes, comments, spaced names', () => {
  const m = Object.fromEntries(cs.parseEnvText(MIXED).map((e) => [e.key, e.value]));
  assert.strictEqual(m['ACCESS TOKEN'], S_BC);
  assert.strictEqual(m['API PATH'], 'https://api.bigcommerce.com/stores/synthhash1/v3/');
  assert.strictEqual(m.KLAVIYO_API_KEY, S_KL);
  assert.strictEqual(m.SYNTH_COUPON_TOKEN, S_FORM);
  assert.strictEqual(m.QUOTED_SECRET_TOKEN, 'quotedsecretvalue123');
  assert.strictEqual(m.INLINE_API_KEY, 'inlinevalue12345');
  assert.strictEqual(Object.keys(m).includes('# comment line'), false);
});

test('value containing "=" and ":" is preserved (first delimiter wins)', () => {
  const m = Object.fromEntries(cs.parseEnvText('A=b=c:d\nB: https://x.test/?a=b').map((e) => [e.key, e.value]));
  assert.strictEqual(m.A, 'b=c:d');
  assert.strictEqual(m.B, 'https://x.test/?a=b');
});

test('listKeyNames returns names only — no value from either delimiter style', () => {
  const { file } = tmpEnv(MIXED);
  const names = cs.listKeyNames(file);
  assert.ok(names.includes('ACCESS TOKEN') && names.includes('KLAVIYO_API_KEY') && names.includes('API PATH'));
  const dump = JSON.stringify(names);
  for (const s of SECRETS) assert.strictEqual(dump.includes(s), false);
});

test('a malformed line whose "key" is itself a secret is never echoed as a name', () => {
  const { file } = tmpEnv(`${S_KL}=whatever\n${S_BC}: whatever\nGOOD_NAME=1`);
  const names = cs.listKeyNames(file);
  assert.deepStrictEqual(names.sort(), ['<unparseable-key>', 'GOOD_NAME'].sort());
});

test('PRESENT / MISSING / INVALID classification, no values in the result', () => {
  const { file } = tmpEnv(MIXED);
  const r = Object.fromEntries(
    cs.inspectCredentials(
      file,
      ['ACCESS TOKEN', 'KLAVIYO_API_KEY', 'SYNTH_COUPON_TOKEN', 'ABSENT_API_KEY', 'EMPTY_API_KEY', 'PLACEHOLDER_API_KEY', 'SPACED_SECRET_TOKEN', 'SHORT_TOKEN', 'API PATH'],
      { env: {}, validators: { KLAVIYO_API_KEY: cs.validators.klaviyoPrivateKey, 'API PATH': cs.validators.bigcommerceApiPath } }
    ).map((x) => [x.name, x.status])
  );
  assert.strictEqual(r['ACCESS TOKEN'], 'PRESENT');
  assert.strictEqual(r.KLAVIYO_API_KEY, 'PRESENT');
  assert.strictEqual(r.SYNTH_COUPON_TOKEN, 'PRESENT');
  assert.strictEqual(r['API PATH'], 'PRESENT');
  assert.strictEqual(r.ABSENT_API_KEY, 'MISSING');
  assert.strictEqual(r.EMPTY_API_KEY, 'MISSING');
  assert.strictEqual(r.PLACEHOLDER_API_KEY, 'INVALID');
  assert.strictEqual(r.SPACED_SECRET_TOKEN, 'INVALID');
  assert.strictEqual(r.SHORT_TOKEN, 'INVALID');
});

test('validator failure is INVALID; a throwing validator is INVALID and does not leak', () => {
  const { file } = tmpEnv(`KLAVIYO_API_KEY=${S_BC}\nCUSTOM_API_KEY=${S_FORM}`);
  const r = cs.inspectCredentials(file, ['KLAVIYO_API_KEY', 'CUSTOM_API_KEY'], {
    env: {},
    validators: {
      KLAVIYO_API_KEY: cs.validators.klaviyoPrivateKey,
      CUSTOM_API_KEY: (v) => { throw new Error(`boom ${v}`); },
    },
  });
  assert.deepStrictEqual(r.map((x) => x.status), ['INVALID', 'INVALID']);
  const dump = JSON.stringify(r);
  for (const s of SECRETS) assert.strictEqual(dump.includes(s), false);
});

test('missing file => every name MISSING; no throw', () => {
  const r = cs.inspectCredentials(path.join(os.tmpdir(), 'frg-does-not-exist', '.env'), ['A_TOKEN', 'B_KEY'], { env: {} });
  assert.deepStrictEqual(r.map((x) => x.status), ['MISSING', 'MISSING']);
  assert.deepStrictEqual(cs.listKeyNames(path.join(os.tmpdir(), 'frg-does-not-exist', '.env')), []);
});

test('process.env injection wins and is labelled by source only', () => {
  const { file } = tmpEnv('INJECT_TOKEN=filevalue12345');
  const [r] = cs.inspectCredentials(file, ['INJECT_TOKEN'], { env: { INJECT_TOKEN: S_BC } });
  assert.strictEqual(r.status, 'PRESENT');
  assert.strictEqual(r.source, 'env');
  assert.strictEqual(JSON.stringify(r).includes(S_BC), false);
});

test('SecretValue never serialises or stringifies, but reveal() works', () => {
  const s = new cs.SecretValue(S_BC);
  assert.strictEqual(String(s), '[REDACTED]');
  assert.strictEqual(`${s}`, '[REDACTED]');
  assert.strictEqual(JSON.stringify({ k: s }), '{"k":"[REDACTED]"}');
  assert.strictEqual(util.inspect(s).includes(S_BC), false);
  assert.strictEqual(util.inspect({ nested: { s } }, { depth: 5 }).includes(S_BC), false);
  assert.strictEqual(s.reveal(), S_BC);
});

test('resolveSecret returns a SecretValue (file and env) or null', () => {
  const { file } = tmpEnv(`A_TOKEN: ${S_BC}`);
  const got = cs.resolveSecret(file, ['A_TOKEN'], { env: {} });
  assert.ok(got instanceof cs.SecretValue);
  assert.strictEqual(String(got), '[REDACTED]');
  assert.strictEqual(cs.resolveSecret(file, ['NOPE_TOKEN'], { env: {} }), null);
});

test('redactText: known values, token shapes, headers, key lines, URL params, JWT', () => {
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzeW50aCJ9.c2lnbmF0dXJl';
  const text = [
    `plain ${S_BC} value`,
    `ACCESS TOKEN: ${S_BC}`,
    `curl -H "X-Auth-Token: ${S_BC}" https://x.test`,
    `Authorization: Bearer ${S_BC}`,
    `Klaviyo-API-Key ${S_KL}`,
    `https://x.test/login?disposable_login_token=${S_BC}&a=1`,
    `jwt ${jwt}`,
    `{"api_key": "${S_FORM}"}`,
  ].join('\n');
  const out = cs.redactText(text, { secrets: [S_BC], aggressive: true });
  for (const s of [...SECRETS, jwt]) assert.strictEqual(out.includes(s), false, 'leaked a synthetic secret');
  assert.ok(out.includes('[REDACTED]'));
  assert.ok(out.includes('a=1'), 'non-secret URL params survive');
});

test('redactText leaves ordinary long slugs and prose intact', () => {
  const t = 'sectorcare-folding-shopping-rollator-seat-bag-136kg is live';
  assert.strictEqual(cs.redactText(t, { aggressive: true }), t);
});

test('sanitizeError keeps name/status/message only and strips secrets, stack and details', () => {
  const err = new Error(`Klaviyo rejected the key (401): Klaviyo-API-Key ${S_KL} for ${S_BC}`);
  err.name = 'IntegrationError';
  err.status = 401;
  err.details = { headers: { Authorization: `Bearer ${S_BC}` } };
  err.config = { token: S_BC };
  const out = cs.sanitizeError(err, { secrets: SECRETS });
  assert.deepStrictEqual(Object.keys(out).sort(), ['message', 'name', 'status']);
  assert.strictEqual(out.status, 401);
  assert.strictEqual(out.name, 'IntegrationError');
  assert.strictEqual(JSON.stringify(out).includes(S_BC), false);
  assert.strictEqual(JSON.stringify(out).includes(S_KL), false);
});

test('safeStringify redacts sensitive keys, SecretValue, errors and handles cycles', () => {
  const obj = { name: 'ok', accessToken: S_BC, nested: { Authorization: `Bearer ${S_BC}`, note: `value ${S_KL}`, s: new cs.SecretValue(S_FORM) }, e: new Error(`bad ${S_BC}`) };
  obj.self = obj;
  const out = cs.safeStringify(obj, { secrets: SECRETS });
  for (const s of SECRETS) assert.strictEqual(out.includes(s), false);
  assert.ok(out.includes('"name": "ok"'));
  assert.ok(out.includes('[Circular]'));
});

test('assertNoSecrets throws without echoing the value; passes on clean text', () => {
  assert.throws(() => cs.assertNoSecrets(`report ${S_BC}`, { secrets: [S_BC] }), (e) => !e.message.includes(S_BC));
  assert.strictEqual(cs.assertNoSecrets('Credential configuration: PRESENT\nAuthentication: NOT RUN'), true);
});

test('runStatus output and a generated report contain no values', () => {
  const { dir, file } = tmpEnv(MIXED);
  const lines = cs.runStatus({ root: dir, files: [file], write: () => {} });
  const text = lines.join('\n');
  for (const s of SECRETS) assert.strictEqual(text.includes(s), false);
  assert.ok(/ACCESS TOKEN: PRESENT/.test(text));
  assert.ok(/EMPTY_API_KEY: MISSING/.test(text));
  assert.ok(/PLACEHOLDER_API_KEY: INVALID/.test(text));
  assert.ok(/Authentication: NOT RUN/.test(text));
  // simulate a generated report built from the status lines
  const report = `# Credential report\n${text}\n`;
  assert.strictEqual(cs.assertNoSecrets(report, { secrets: SECRETS }), true);
});

test('CLI: stdout and stderr contain no secrets, even with debug/verbose env flags', () => {
  const { dir, file } = tmpEnv(MIXED);
  const script = path.join(__dirname, '..', 'common', 'credential-status.js');
  const res = spawnSync(process.execPath, [script, '--root', dir, '--file', file], {
    encoding: 'utf8',
    env: { ...process.env, DEBUG: '*', VERBOSE: '1', NODE_DEBUG: 'fs,http,net', LOG_LEVEL: 'debug' },
  });
  assert.strictEqual(res.status, 0);
  const all = `${res.stdout}\n${res.stderr}`;
  for (const s of SECRETS) assert.strictEqual(all.includes(s), false);
  assert.ok(/Authentication: NOT RUN/.test(res.stdout));
  assert.ok(/ACCESS TOKEN: PRESENT/.test(res.stdout));
});

test('logger redaction (shared helper) covers headers, key lines, URL tokens, pk_ keys', () => {
  const { redact } = require('../common/logger');
  const out = redact(`Authorization: Bearer ${S_BC} | ${S_KL} | ?login_token=${S_FORM}&x=1 | ACCESS TOKEN: ${S_BC}`);
  for (const s of SECRETS) assert.strictEqual(out.includes(s), false);
});

test('KlaviyoClient error path never carries the API key into message or details', async () => {
  const { KlaviyoClient } = require('../integrations/klaviyo/client');
  const res = { status: 401, ok: false, statusText: 'Unauthorized', headers: { get: () => null }, json: async () => ({ errors: [{ detail: 'Invalid API key' }] }) };
  const client = new KlaviyoClient({ apiBaseUrl: 'https://a.klaviyo.com/api', revision: '2024-10-15', apiKey: S_KL, maxRetries: 0, fetchImpl: async () => res, sleepImpl: async () => {} });
  await assert.rejects(() => client.get('/accounts/'), (e) => {
    const blob = `${e.message}${JSON.stringify(e.details || {})}${e.stack || ''}`;
    assert.strictEqual(blob.includes(S_KL), false);
    return true;
  });
});
