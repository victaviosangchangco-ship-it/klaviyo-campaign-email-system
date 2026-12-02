/**
 * OFFLINE self-test for RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.1.js
 *
 * Isolation guarantees (by construction):
 * - The script under test is executed from its own source text inside a Node `vm`
 *   context. The context receives ONLY: an in-memory fake `fs`, a fake `https` that
 *   records calls and answers from synthetic in-memory state, and the real `path` /
 *   `crypto`. The real `fs`, real `https`, `net`, `child_process` and `process.env`
 *   are never passed in; any other require() throws.
 * - The fake `fs` answers the script's `.env` read with a synthetic dummy key and
 *   never touches the disk. No real `.env` is opened. No file is written.
 * - All fixtures are synthetic and built in this file. Production data is not read.
 * - The harness itself reads from disk ONLY the two script source files (v6 and v6.1).
 * - The entrypoint guard (`require.main === module`) is false in the sandbox, so
 *   main() only runs when a test calls it against the fake https.
 *
 * Test seams (disclosed): (1) a footer appended IN MEMORY to expose internals;
 * (2) for positive-path tests only, the hard-pinned Live SHA-256 literal is replaced
 * IN MEMORY by the SHA of the synthetic Live (a synthetic object cannot hash to the
 * real pin). The unmodified source is separately tested to prove the real pin rejects
 * any non-matching Live. (3) The fake network emulates Node's stream semantics:
 * Buffer chunks unless the script calls response.setEncoding(), a StringDecoder when it does.
 *
 * Negative control: the ORIGINAL v6 (sha ed13bb5e…) is loaded read-only and run through
 * the same chunked fake network to demonstrate that the harness detects defect F1.
 */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');
const crypto = require('crypto');
const { StringDecoder } = require('string_decoder');

const V6 = path.join(__dirname, 'RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.js');
const V61 = path.join(__dirname, 'RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.1.js');
const V6_SHA = 'ed13bb5e29d1787937f6614df2ebe452fc9703957bb5563410835501302981d7';
const PINNED_V61_SHA = 'd07e28795541d82f1129877f346046129e619f7d76aac3981f91cfc034e07d98'; // frozen v6.1
const REAL_LIVE_PIN = '43af6d6a0d04fff31ed1fe9faa1b4b23f248f89ba2773afffe7706ac2de1119e';
const APPROVAL = 'UK3NkL:29241340:cta-be5800-v6.1';
const DRAFT_UPDATED_AT = '2026-10-29T01:08:56+00:00';
const DUMMY_KEY = 'pk_SYNTHETIC_DUMMY_KEY_NOT_REAL';

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const clone = (v) => JSON.parse(JSON.stringify(v));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ------------------------------------------------------------------ reporting
const results = [];
function record(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${detail}]` : ''}`);
}
const tests = [];
const test = (name, fn) => tests.push({ name, fn });

async function expectStop(name, fn, pattern) {
  try { await fn(); record(name, false, 'expected STOP but call succeeded'); } catch (error) {
    const message = String(error && error.message);
    const good = message.startsWith('STOP:') && (!pattern || pattern.test(message));
    record(name, good, good ? message.slice(0, 100) : `unexpected error: ${message.slice(0, 140)}`);
    return error;
  }
  return null;
}

// ------------------------------------------------------------- sandbox + fakes
function makeIo({ serverHandle, chunkBytes, scriptPath, scriptBytes }) {
  const files = new Map();
  const log = { out: [], fsCalls: [], httpCalls: [], timeouts: [], envReads: 0 };
  const fakeFs = {
    readFileSync(p, enc) {
      log.fsCalls.push(['read', String(p)]);
      if (String(p).endsWith('.env')) { log.envReads += 1; return `RDD_FORMS_API_KEY=${DUMMY_KEY}\n`; }
      if (String(p) === scriptPath) return enc ? scriptBytes.toString(enc) : scriptBytes;
      if (files.has(p)) return files.get(p);
      const e = new Error(`ENOENT (fake fs): ${p}`); e.code = 'ENOENT'; throw e;
    },
    writeFileSync(p, content, opts) {
      log.fsCalls.push(['write', String(p)]);
      if (opts && opts.flag === 'wx' && files.has(p)) { const e = new Error('EEXIST'); e.code = 'EEXIST'; throw e; }
      files.set(p, content);
    },
    mkdirSync(p) { log.fsCalls.push(['mkdir', String(p)]); },
  };
  const fakeHttps = {
    request(options, cb) {
      const call = { hostname: options.hostname, path: options.path, method: options.method, headers: options.headers, body: null };
      log.httpCalls.push(call);
      const handlers = {};
      const req = {
        setTimeout(ms) { log.timeouts.push(ms); },
        on(evt, fn) { handlers[evt] = fn; },
        destroy() {},
        end(body) {
          call.body = body || null;
          Promise.resolve().then(() => {
            if (!serverHandle) { handlers.error && handlers.error(new Error('no server configured (blocked)')); return; }
            let result;
            try { result = serverHandle(call); } catch (serverError) { handlers.error && handlers.error(serverError); return; }
            if (result.error) { handlers.error && handlers.error(result.error); return; }
            const text = typeof result.data === 'string' ? result.data : JSON.stringify(result.data);
            const bytes = Buffer.from(text, 'utf8');
            const chunks = [];
            for (let i = 0; i < bytes.length; i += chunkBytes) chunks.push(bytes.subarray(i, Math.min(bytes.length, i + chunkBytes)));
            let encoding = null;
            const hs = {};
            const res = {
              statusCode: result.status,
              setEncoding(e) { encoding = e; },
              on(evt, fn) {
                hs[evt] = fn;
                if (evt === 'end') {
                  Promise.resolve().then(() => {
                    const decoder = encoding ? new StringDecoder(encoding) : null;
                    for (const c of chunks) hs.data && hs.data(decoder ? decoder.write(c) : c);   // Buffers unless setEncoding() was called
                    if (decoder) { const rest = decoder.end(); if (rest) hs.data && hs.data(rest); }
                    hs.end && hs.end();
                  });
                }
              },
            };
            cb(res);
          });
        },
      };
      return req;
    },
  };
  const consoleFake = { log: (...a) => log.out.push(a.join(' ')), error: (...a) => log.out.push(a.join(' ')) };
  return { files, log, fakeFs, fakeHttps, consoleFake };
}

const EXPOSE_NEW =
  'validateArguments,apiRequest,main,fingerprints,assertExpectations,buildDraftOnlyDefinition,' +
  'verifyContrast,contrast,contrastRatio,luminance,toHexColour,textColoursIn,diffLeafPaths,' +
  'assertIdentityAndStructure,assertPinnedPreImage,privacyBlock,sha256Json,sha256Text,computeScriptSha256,' +
  'exitCodeFor,diagnoseAfterPatchFailure,errorSummary,flagValues,' +
  'EXPECTED_LEAF_PATHS,EXPECTED_LIVE_SHA256,REQUIRED_APPROVAL_VALUE,' +
  'EYEBROW_BEFORE_CONTENT,EYEBROW_AFTER_CONTENT,COUPON_BEFORE_CONTENT,COUPON_AFTER_CONTENT,' +
  'CTA_BEFORE,CTA_AFTER,APPLY_DRAFT,EXPLICIT_DRY_RUN,EXPECT,ARGS';
const EXPOSE_V6 =
  'main,fingerprints,buildDraftOnlyDefinition,EXPECTED_LEAF_PATHS,EXPECTED_LIVE_SHA256,' +
  'EYEBROW_BEFORE_CONTENT,EYEBROW_AFTER_CONTENT,COUPON_BEFORE_CONTENT,COUPON_AFTER_CONTENT,CTA_BEFORE,CTA_AFTER';

function load({ script = V61, expose = null, argv = [], argv01 = ['node', null], liveSha = null,
  serverHandle = null, chunkBytes = 1 << 20, tamper = false } = {}) {
  let src = fs.readFileSync(script, 'utf8');
  const realBytes = fs.readFileSync(script);
  const diskBytes = tamper ? Buffer.concat([realBytes, Buffer.from('\n// tampered on disk\n')]) : realBytes;
  if (liveSha) {
    if (src.split(REAL_LIVE_PIN).length !== 2) throw new Error('harness: real Live pin literal not found exactly once');
    src = src.replace(REAL_LIVE_PIN, liveSha);
  }
  src += `\n;__expose({${expose || (script === V61 ? EXPOSE_NEW : EXPOSE_V6)}});`;
  const io = makeIo({ serverHandle, chunkBytes, scriptPath: script, scriptBytes: diskBytes });
  let api = null;
  const requireStub = (name) => {
    if (name === 'fs') return io.fakeFs;
    if (name === 'https') return io.fakeHttps;
    if (name === 'path') return path;
    if (name === 'crypto') return crypto;
    throw new Error(`harness: blocked require('${name}')`);
  };
  const sandbox = {
    module: { exports: {} }, require: requireStub, console: io.consoleFake, Buffer, __filename: script,
    process: { argv: [argv01[0], argv01[1] === null ? script : argv01[1], ...argv], exitCode: undefined },
    __expose: (x) => { api = x; },
  };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: path.basename(script) });
  return { api, io, sandbox };
}

// ------------------------------------------------------------------- fixtures
const IDS = {
  mainStep: '01M5Y8JM129B1G9ZY1P3AMCY74', tyStep: '01M5Y8JM0BKWX2V82VJH1RB35Z',
  rows: ['01M5Y8JM1C5G2HFN9514RATJZ6', '01M5Y8JM1N404FVWT1255FTM5H', '01M5Y8JM380G1W5TMG4ZV8T42T',
         '01M5Y8JM3HB645ZNKPQ3M0Z7KC', '01M5Y8JM3VJDCD8QWWTQ3WFEWX', '01M5Y8JM4GN78JMZK3JSX39VK2'],
  blocks: ['01M5Y8JM1ESCYF8QWVJB2HXGQJ', '01M5Y8JM31BQ73NHT7758M4Y4H', '01M5Y8JM3BHRZM32V9RBTBAVKK',
           '01M5Y8JM3MQV6SKA1868YDM3DY', '01M5Y8JM3Y2FFWMG5H025CCVCT', '01M5Y8JM4J04G2QQYXA9KZYHFJ'],
  tyRow: '01M5Y8JM0N4SR7D2XXGATN51DS', tyBlock: '01M5Y8JM0R49BFE8W8Z9D3JQGP',
};
// Editor-style privacy block (double quotes, rgb() colours) with unpinned multi-byte text: em dash, (c), CJK, emoji.
const SYNTH_PRIVACY = '<p style="text-align: center; line-height: 1.5; color: rgb(118, 118, 118); font-size: 14px;">SYNTHETIC privacy block — © 2026 — 日本語 😀 <a target="_blank" href="https://example.invalid/privacy" style="text-decoration: underline; color: rgb(89, 89, 89);"><span style="color: rgb(89, 89, 89);">Privacy Policy</span></a></p>';

function makeDraft(pins, privacy = SYNTH_PRIVACY) {
  const block = (id, type, extra) => ({ id, type, styles: {}, properties: {}, ...extra });
  return {
    id: 29241340, name: 'RDD Welcome 10% Popup v4.2', status: 'draft', ab_test: false, type: 'popup',
    steps: [
      { id: IDS.mainStep, name: 'Main', columns: [{ id: 'c1', rows: [
        { id: IDS.rows[0], blocks: [block(IDS.blocks[0], 'custom_html', { properties: { content: '<div></div>' } })] },
        { id: IDS.rows[1], blocks: [block(IDS.blocks[1], 'image', { properties: { image: { src: 'https://example.invalid/logo.png' } } })] },
        { id: IDS.rows[2], blocks: [block(IDS.blocks[2], 'html_text', { styles: { padding: { top: 10 } }, properties: { content: pins.EYEBROW_BEFORE_CONTENT } })] },
        { id: IDS.rows[3], blocks: [block(IDS.blocks[3], 'email', { properties: { placeholder: 'x' } })] },
        { id: IDS.rows[4], blocks: [{
          id: IDS.blocks[4], type: 'button',
          styles: {
            padding: { left: 0, right: 0, top: 12, bottom: 0 }, width: 'fill', height: 50, alignment: 'center',
            hover_background_color: '#e26f0d', hover_text_color: '#181818',
            border_styles: { radius: 6, color: '#181818', style: 'solid', thickness: 1 },
            text_styles: { font_family: 'Arial', font_size: 16, font_weight: 700, text_color: '#181818' },
            color: '#f47c20', drop_shadow: { enabled: false },
          },
          properties: { label: 'Claim My 10% Off' },
          action: { id: 'a1', submit: true, type: 'next_step', properties: { list_id: 'SgePwp' } },
        }] },
        { id: IDS.rows[5], blocks: [block(IDS.blocks[5], 'html_text', { properties: { content: privacy } })] },
      ] }] },
      { id: IDS.tyStep, name: 'Thank You', columns: [{ id: 'c2', rows: [
        { id: IDS.tyRow, blocks: [block(IDS.tyBlock, 'html_text', { styles: { padding: { left: 8, right: 8, top: 10, bottom: 10 } }, properties: { content: pins.COUPON_BEFORE_CONTENT } })] },
      ] }] },
    ],
    triggers: [
      { id: '01M5Y8JM56YY72G6JZEX0PHGT5', properties: {}, type: 'unidentified_profiles' },
      { id: '01M5Y8JM5EHPW4VZ8HW5GYMFVP', type: 'delay', properties: { seconds: 5 } },
    ],
    styles: { background_color: '#ffffff', rich_text_styles: { link: { color: '#595959', decoration: 'underline' } }, close_button: { color: '#FFFFFF' }, padding: { left: 36 } },
  };
}
function makeLive() {
  return { id: 29272589, name: 'RDD Welcome 10% Popup v4.2', status: 'live', ab_test: false, type: 'popup',
    steps: [{ id: 'LIVE-S1', name: 'Main', columns: [{ id: 'lc', rows: [{ id: 'lr', blocks: [{ id: 'lb', type: 'html_text', styles: {}, properties: { content: 'SYNTHETIC LIVE — ©' } }] }] }] }],
    triggers: [{ id: 'lt', type: 'unidentified_profiles', properties: {} }], styles: { synthetic: true } };
}
const defOf = (live, draft) => ({ versions: [live, draft] });
const formResponse = (definition, over = {}) => ({ status: 200, data: { data: { id: 'UK3NkL', type: 'form', attributes: {
  name: 'RDD Welcome 10% Popup v4.2', status: 'live', ab_test: false, updated_at: '2026-10-28T12:14:04+00:00', definition, ...over } } } });

function makeServer(live, draft, opts = {}) {
  const st = { live: clone(live), draft: clone(draft), draftUpdatedAt: DRAFT_UPDATED_AT, formGets: 0, versionGets: 0, patches: 0, calls: [], patchBodies: [] };
  const applyPatch = (call) => {
    const d = JSON.parse(call.body).data.attributes.definition;
    st.live = d.versions.find((v) => v.status === 'live');
    st.draft = d.versions.find((v) => v.status === 'draft');
    if (opts.normalize) opts.normalize(st);
    st.draftUpdatedAt = '2026-10-29T03:00:00+00:00';
  };
  st.handle = (call) => {
    st.calls.push(`${call.method} ${call.path}`);
    if (call.method === 'GET' && call.path.startsWith('/api/forms/UK3NkL?')) {
      st.formGets += 1;
      if (opts.onFormGet) { const o = opts.onFormGet(st, st.formGets); if (o) return o; }
      return formResponse(defOf(clone(st.live), clone(st.draft)));
    }
    if (call.method === 'GET' && call.path.startsWith('/api/form-versions/29241340?')) {
      st.versionGets += 1;
      if (opts.onVersionGet) { const o = opts.onVersionGet(st, st.versionGets); if (o) return o; }
      return { status: 200, data: { data: { id: '29241340', type: 'form-version', attributes: { status: 'draft', updated_at: st.draftUpdatedAt } } } };
    }
    if (call.method === 'PATCH' && call.path === '/api/forms/UK3NkL') {
      st.patches += 1; st.patchBodies.push(JSON.parse(call.body));
      if (opts.patchError) { if (opts.applyBeforeError) applyPatch(call); return { error: new Error(opts.patchError) }; }
      if (opts.patchStatus) { if (opts.applyOnStatus) applyPatch(call); return { status: opts.patchStatus, data: opts.patchBody || { errors: [{ detail: 'synthetic failure' }] } }; }
      applyPatch(call);
      return { status: 200, data: { data: {} } };
    }
    return { status: 404, data: { errors: ['not found (mock)'] } };
  };
  return st;
}

// --------------------------------------------------------- shared preparation
const V61_BYTES = fs.readFileSync(V61);
const V61_ACTUAL_SHA = sha256(V61_BYTES);
const baseline = load();                            // unmodified v6.1, real pin
const P = baseline.api;
const pins = { EYEBROW_BEFORE_CONTENT: P.EYEBROW_BEFORE_CONTENT, COUPON_BEFORE_CONTENT: P.COUPON_BEFORE_CONTENT };
const LIVE = makeLive();
const DRAFT = makeDraft(pins);
const LIVE_SHA = sha256(JSON.stringify(LIVE));
const seam = (opts = {}) => load({ ...opts, liveSha: LIVE_SHA });
const seamFp = () => { const s = seam().api; const plan = s.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(DRAFT))); return { ...s.fingerprints(plan.liveBefore, plan.draftBefore), plannedDraftSha256: s.sha256Json(plan.draftAfter) }; };
const FP = seamFp();
const applyArgv = (fp = FP, over = {}) => {
  const a = {
    '--apply-draft': null, '--approval': APPROVAL, '--expect-live-sha256': fp.liveSha256, '--expect-draft-sha256': fp.draftSha256,
    '--expect-privacy-sha256': fp.privacySha256, '--expect-draft-updated-at': DRAFT_UPDATED_AT,
    '--expect-planned-draft-sha256': fp.plannedDraftSha256, '--expect-script-sha256': V61_ACTUAL_SHA, ...over,
  };
  return Object.entries(a).filter(([, v]) => v !== undefined).map(([k, v]) => (v === null ? k : `${k}=${v}`));
};
const without = (argv, flag) => argv.filter((a) => a !== flag && !a.startsWith(`${flag}=`));

// ======================================================================= TESTS
test('A. integrity & isolation', async () => {
  const v6 = sha256(fs.readFileSync(V6));
  record('A1 original v6 is unchanged (sha256 = approved value)', v6 === V6_SHA, v6.slice(0, 16) + '…');
  record('A2 v6.1 sha256 equals the value pinned in this harness', PINNED_V61_SHA === V61_ACTUAL_SHA, V61_ACTUAL_SHA.slice(0, 16) + '…');
  record('A3 v6.1 is a different file from v6', V61_ACTUAL_SHA !== v6);
  record('A4 loading v6.1 makes no http or fs call', baseline.io.log.httpCalls.length === 0 && baseline.io.log.fsCalls.length === 0);
  record('A5 main() did not auto-run in the sandbox (entrypoint guard)', baseline.sandbox.process.exitCode === undefined);
  const v6api = load({ script: V6 }).api;
  record('A6 v6.1 pins are identical to v6: leaf paths, before/after strings, CTA before/after, Live pin',
    eq(v6api.EXPECTED_LEAF_PATHS, P.EXPECTED_LEAF_PATHS) && v6api.EYEBROW_BEFORE_CONTENT === P.EYEBROW_BEFORE_CONTENT &&
    v6api.EYEBROW_AFTER_CONTENT === P.EYEBROW_AFTER_CONTENT && v6api.COUPON_BEFORE_CONTENT === P.COUPON_BEFORE_CONTENT &&
    v6api.COUPON_AFTER_CONTENT === P.COUPON_AFTER_CONTENT && eq(v6api.CTA_BEFORE, P.CTA_BEFORE) && eq(v6api.CTA_AFTER, P.CTA_AFTER) &&
    v6api.EXPECTED_LIVE_SHA256 === P.EXPECTED_LIVE_SHA256);
  record('A7 approval token is new (v6.1-specific), so the v6 token cannot be reused', P.REQUIRED_APPROVAL_VALUE === APPROVAL && P.REQUIRED_APPROVAL_VALUE !== 'UK3NkL:29241340:cta-be5800-v6');
});

test('B. nine-leaf exact diff + before/after values', async () => {
  const s = seam().api;
  const src = clone(defOf(LIVE, DRAFT));
  const plan = s.buildDraftOnlyDefinition(src);
  record('B1 source definition not mutated by the builder', eq(src, defOf(LIVE, DRAFT)));
  record('B2 allowlist == the 9 pinned literal paths', eq(plan.allowedDraftDiffs, [
    'steps.0.columns.0.rows.2.blocks.0.properties.content', 'steps.0.columns.0.rows.4.blocks.0.styles.color',
    'steps.0.columns.0.rows.4.blocks.0.styles.text_styles.text_color', 'steps.0.columns.0.rows.4.blocks.0.styles.hover_background_color',
    'steps.0.columns.0.rows.4.blocks.0.styles.hover_text_color', 'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.color',
    'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.style', 'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.thickness',
    'steps.1.columns.0.rows.0.blocks.0.properties.content']));
  const actual = s.diffLeafPaths(plan.draftBefore, plan.draftAfter);
  record('B3 actual changed leaves == allowlist exactly (9, no extra, none missing)', actual.length === 9 && eq([...actual].sort(), [...plan.allowedDraftDiffs].sort()));
  const d = plan.draftAfter; const cta = d.steps[0].columns[0].rows[4].blocks[0].styles;
  record('B4 CTA fill #be5800, text #ffffff', cta.color === '#be5800' && cta.text_styles.text_color === '#ffffff');
  record('B5 CTA hover #a64c08 / #ffffff', cta.hover_background_color === '#a64c08' && cta.hover_text_color === '#ffffff');
  record('B6 CTA border: color #f47c20, style null, thickness 0', cta.border_styles.color === '#f47c20' && cta.border_styles.style === null && cta.border_styles.thickness === 0);
  record('B7 CTA unrelated props unchanged', cta.border_styles.radius === 6 && cta.height === 50 && cta.width === 'fill' && cta.text_styles.font_size === 16 && cta.text_styles.font_weight === 700 && eq(cta.drop_shadow, { enabled: false }) && eq(cta.padding, { left: 0, right: 0, top: 12, bottom: 0 }));
  record('B8 CTA action/label/list unchanged', eq(d.steps[0].columns[0].rows[4].blocks[0].action, DRAFT.steps[0].columns[0].rows[4].blocks[0].action) && d.steps[0].columns[0].rows[4].blocks[0].properties.label === 'Claim My 10% Off');
  record('B9 eyebrow == pinned after-string (#ba5100, #bd5600 gone)', d.steps[0].columns[0].rows[2].blocks[0].properties.content === P.EYEBROW_AFTER_CONTENT);
  record('B10 coupon == pinned after-string', d.steps[1].columns[0].rows[0].blocks[0].properties.content === P.COUPON_AFTER_CONTENT);
  record('B11 Live byte-identical in payload', JSON.stringify(plan.definition.versions.find((v) => v.status === 'live')) === JSON.stringify(LIVE));
  record('B12 privacy block (incl. multi-byte text) byte-identical', s.privacyBlock(d).properties.content === SYNTH_PRIVACY);
  record('B13 triggers / list / ids / name / version order preserved', eq(d.triggers, DRAFT.triggers) && d.name === DRAFT.name && d.id === 29241340 && eq(plan.definition.versions.map((v) => v.id), [29272589, 29241340]));
  record('B14 coupon block padding 8/8/10/10 and Draft styles preserved', eq(d.steps[1].columns[0].rows[0].blocks[0].styles.padding, { left: 8, right: 8, top: 10, bottom: 10 }) && eq(d.styles, DRAFT.styles));
  const withExtra = clone(DRAFT); withExtra.steps[0].columns[0].rows[4].blocks[0].styles.unexpected_extra = 'keep-me';
  const p2 = s.buildDraftOnlyDefinition(defOf(clone(LIVE), withExtra));
  record('B15 unrelated extra property preserved and diff stays 9 leaves', p2.draftAfter.steps[0].columns[0].rows[4].blocks[0].styles.unexpected_extra === 'keep-me' && s.diffLeafPaths(p2.draftBefore, p2.draftAfter).length === 9);
  await expectStop('B16 applying again to the already-changed Draft is refused (pre-image gate)', () => s.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(plan.draftAfter))), /pinned pre-image|Coupon|Eyebrow|CTA styles/);
});

test('C. coupon CSS: weight 700, #ba5100, responsive CSS preserved', async () => {
  const decls = (html) => [...html.matchAll(/<(span|div|p|h2)[^>]*style='([^']*)'[^>]*>/g)].map((m) => ({ tag: m[1], decls: m[2].split(';').filter(Boolean) }));
  const before = decls(P.COUPON_BEFORE_CONTENT), after = decls(P.COUPON_AFTER_CONTENT);
  const changes = [];
  before.forEach((b, i) => b.decls.forEach((dcl, j) => { if (dcl !== after[i].decls[j]) changes.push(`${dcl} -> ${after[i].decls[j]}`); }));
  record('C1 declaration-level diff is exactly weight 800->700 and colour #b55409->#ba5100', eq(changes.sort(), ['color:#b55409 -> color:#ba5100', 'font-weight:800 -> font-weight:700']), changes.join(' | '));
  record('C2 same element and declaration counts', before.length === after.length && before.every((b, i) => b.decls.length === after[i].decls.length));
  const code = after.find((x) => x.decls.some((d) => d === 'color:#ba5100'));
  record('C3 code span: 700, #ba5100, 22px clamp + fallback, ls clamp + fallback, inline-block, max-width:100%, nowrap',
    ['font-weight:700', 'color:#ba5100', 'font-size:18px', 'font-size:clamp(17px,5vw,22px)', 'letter-spacing:1px', 'letter-spacing:clamp(0.5px,0.4vw,2px)', 'display:inline-block', 'max-width:100%', 'white-space:nowrap'].every((x) => code.decls.includes(x)) &&
    code.decls.indexOf('font-size:18px') < code.decls.indexOf('font-size:clamp(17px,5vw,22px)'));
  const box = after.find((x) => x.decls.some((d) => d.startsWith('border:2px dashed')));
  record('C4 dashed #f47c20 border, #fff8f0, 12px padding, border-box, max-width 260, auto margin, centred', ['border:2px dashed #f47c20', 'background:#fff8f0', 'padding:12px', 'box-sizing:border-box', 'max-width:260px', 'margin:0 auto 14px', 'text-align:center'].every((x) => box.decls.includes(x)));
  record('C5 exactly one RDDWELCOME10', P.COUPON_AFTER_CONTENT.split('RDDWELCOME10').length === 2);
});

test('D. contrast gates read from the Draft (F6) and are finite-safe (F7)', async () => {
  const s = seam().api;
  const plan = s.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(DRAFT)));
  const after = plan.draftAfter;
  const c = (a, b) => Number(s.contrastRatio(a, b).toFixed(2));
  record('D1 sanity ratios: black/white 21, same colour 1, #777777/white 4.48', c('#000000', '#ffffff') === 21 && c('#ffffff', '#ffffff') === 1 && c('#777777', '#ffffff') === 4.48);
  const gates = s.verifyContrast(after);
  const find = (frag) => gates.find((g) => g.label.includes(frag));
  const r2 = (g) => Number(g.ratio.toFixed(2));
  record('D2 every gate passes its minimum', gates.length >= 15 && gates.every((g) => g.ratio >= g.minimum), `${gates.length} gates`);
  record('D3 CTA text 4.58, hover text 5.74 (raw >= 4.5)', r2(find('CTA text on fill')) === 4.58 && r2(find('CTA hover text')) === 5.74);
  record('D4 eyebrow #ba5100 on white 4.92', r2(find('Eyebrow text')) === 4.92 && find('Eyebrow text').foreground === '#ba5100');
  record('D5 coupon code #ba5100 on its #fff8f0 box 4.67', r2(find('Coupon code on its')) === 4.67 && find('Coupon code on its').background === '#fff8f0');
  record('D6 privacy colours READ from the Draft: rgb(118,118,118)=#767676 4.54 and rgb(89,89,89)=#595959 7.00',
    r2(find('Privacy block text colour #767676')) === 4.54 && r2(find('Privacy block text colour #595959')) === 7);
  record('D7 rich-text link colour read from Draft styles (7.00)', r2(find('Rich-text link colour')) === 7);
  await expectStop('D8 gate refuses the original white on #f47c20 (2.71)', () => s.contrast('orig CTA', '#ffffff', '#f47c20', 4.5), /2\.7\d*:1, below 4\.5/);
  await expectStop('D9 gate refuses #bd5600 on #fff8f0 (4.44)', () => s.contrast('v5 eyebrow', '#bd5600', '#fff8f0', 4.5), /4\.4\d*:1, below 4\.5/);
  // F7
  await expectStop('D10 F7: malformed hex stops (not NaN-passes)', () => s.contrast('x', '#zzzzzz', '#ffffff', 4.5), /Invalid hex colour/);
  await expectStop('D11 F7: undefined colour stops', () => s.contrast('x', undefined, '#ffffff', 4.5), /Invalid hex colour/);
  await expectStop('D12 F7: 3-digit hex handed to contrast() stops (must be normalised first)', () => s.contrast('x', '#fff', '#ffffff', 4.5), /Invalid hex colour/);
  await expectStop('D13 F7: NaN minimum stops', () => s.contrast('x', '#000000', '#ffffff', NaN), /not a finite number/);
  await expectStop('D14 F7: Infinity minimum stops', () => s.contrast('x', '#000000', '#ffffff', Infinity), /not a finite number/);
  await expectStop('D15 F7: non-number minimum stops', () => s.contrast('x', '#000000', '#ffffff', '4.5'), /not a finite number/);
  await expectStop('D16 F7: luminance() rejects malformed input directly', () => s.luminance('rgb(1,2,3)'), /Invalid hex colour/);
  // F6 parsing
  record('D17 toHexColour: #abc, RGB(1, 2, 3), #FFF8F0, rgb(118,118,118)', s.toHexColour('#abc') === '#aabbcc' && s.toHexColour('RGB(1, 2, 3)') === '#010203' && s.toHexColour('#FFF8F0') === '#fff8f0' && s.toHexColour('rgb(118,118,118)') === '#767676');
  for (const bad of ['red', 'rgba(0,0,0,.5)', 'hsl(0,0%,0%)', 'var(--x)', '#12345', '', 'inherit', 'rgb(256,0,0)']) {
    await expectStop(`D18 toHexColour refuses unsupported/invalid "${bad}"`, () => s.toHexColour(bad), /Cannot verify colour|out of range/);
  }
  record('D19 textColoursIn ignores background-color and border-color, keeps color (any case)',
    eq(s.textColoursIn("style='background-color:#000000;border-color:#111111;color:#222222;COLOR: rgb(1, 2, 3)'"), ['#222222', '#010203']));
  // F6 end-to-end through verifyContrast
  const mutate = (fn) => { const d = clone(after); fn(d); return () => s.verifyContrast(d); };
  const privacyOf = (d) => d.steps[0].columns[0].rows[5].blocks[0].properties;
  await expectStop('D20 F6: low-contrast privacy text (rgb(200,200,200)) is caught', mutate((d) => { privacyOf(d).content = privacyOf(d).content.replace('rgb(118, 118, 118)', 'rgb(200, 200, 200)'); }), /Privacy block text colour #c8c8c8.*below 4\.5/);
  await expectStop('D21 F6: low-contrast privacy link (#aaaaaa) is caught', mutate((d) => { privacyOf(d).content = privacyOf(d).content.split('rgb(89, 89, 89)').join('#aaaaaa'); }), /Privacy block text colour #aaaaaa/);
  await expectStop('D22 F6: rgba() privacy colour cannot be verified -> STOP', mutate((d) => { privacyOf(d).content = privacyOf(d).content.replace('rgb(118, 118, 118)', 'rgba(118, 118, 118, 0.9)'); }), /Cannot verify colour/);
  await expectStop('D23 F6: named privacy colour -> STOP', mutate((d) => { privacyOf(d).content = privacyOf(d).content.replace('rgb(118, 118, 118)', 'gray'); }), /Cannot verify colour/);
  await expectStop('D24 F6: privacy block with no colour -> STOP (cannot verify)', mutate((d) => { privacyOf(d).content = '<p>Privacy Policy only</p>'; }), /No text colour found in the privacy block/);
  await expectStop('D25 F6: rich-text link colour low contrast (#999999) is caught', mutate((d) => { d.styles.rich_text_styles.link.color = '#999999'; }), /Rich-text link colour.*below 4\.5/);
  await expectStop('D26 F6: popup background missing -> STOP', mutate((d) => { delete d.styles.background_color; }), /Popup background is not #ffffff/);
  await expectStop('D27 F6: popup background not white (#fafafa) -> STOP', mutate((d) => { d.styles.background_color = '#fafafa'; }), /Popup background is not #ffffff/);
  record('D28 F6: popup background rgb(255,255,255) is accepted', (() => { try { const d = clone(after); d.styles.background_color = 'rgb(255, 255, 255)'; s.verifyContrast(d); return true; } catch (e) { return false; } })());
  await expectStop('D29 F6: CTA hover colour null -> STOP (cannot verify)', mutate((d) => { d.steps[0].columns[0].rows[4].blocks[0].styles.hover_background_color = null; }), /Cannot verify colour/);
  await expectStop('D30 F6: eyebrow block colour made low-contrast (#ffff00) is caught', mutate((d) => { const b = d.steps[0].columns[0].rows[2].blocks[0].properties; b.content = b.content.replace('color:#ba5100', 'color:#ffff00'); }), /Eyebrow text.*below 4\.5/);
  await expectStop('D31 F6: coupon code colour made low-contrast on the cream box is caught', mutate((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0].properties; b.content = b.content.replace('color:#ba5100', 'color:#ff9955'); }), /Coupon code on its #fff8f0 box.*below 4\.5/);
  await expectStop('D32 F6: coupon element missing -> STOP', mutate((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0].properties; b.content = b.content.replace('Check your inbox', 'Look in your inbox'); }), /Coupon block element not found/);
  // plan-time enforcement: a low-contrast privacy block stops the builder itself
  const lowPrivacy = clone(DRAFT); lowPrivacy.steps[0].columns[0].rows[5].blocks[0].properties.content = SYNTH_PRIVACY.replace('rgb(118, 118, 118)', 'rgb(210, 210, 210)');
  await expectStop('D33 F6: low-contrast privacy colour stops the plan at build time (dry-run and apply)', () => s.buildDraftOnlyDefinition(defOf(clone(LIVE), lowPrivacy)), /Privacy block text colour #d2d2d2/);
});

test('E. negative: ids, triggers, coupon, structure', async () => {
  const s = seam().api;
  const run = (mut, liveMut) => { const d = clone(DRAFT); mut && mut(d); const l = clone(LIVE); liveMut && liveMut(l); return () => s.buildDraftOnlyDefinition(defOf(l, d)); };
  await expectStop('E1 Draft version id mismatch', run((d) => { d.id = 1111; }), /Expected Draft 29241340/);
  await expectStop('E2 Live version id mismatch', run(null, (l) => { l.id = 2222; }), /Expected Live 29272589/);
  await expectStop('E3 two Draft versions', () => s.buildDraftOnlyDefinition({ versions: [clone(LIVE), clone(DRAFT), clone(DRAFT)] }), /exactly one Live and one Draft/);
  await expectStop('E4 no Draft version', () => s.buildDraftOnlyDefinition({ versions: [clone(LIVE)] }), /exactly one Live and one Draft/);
  await expectStop('E5 extra top-level definition key', () => s.buildDraftOnlyDefinition({ ...defOf(clone(LIVE), clone(DRAFT)), extra: 1 }), /unexpected top-level keys/);
  await expectStop('E6 trigger delay changed 5 -> 6', run((d) => { d.triggers[1].properties.seconds = 6; }), /triggers mismatch/);
  await expectStop('E7 trigger removed', run((d) => { d.triggers.pop(); }), /triggers mismatch/);
  await expectStop('E8 trigger added', run((d) => { d.triggers.push({ id: 'x', type: 'delay', properties: { seconds: 1 } }); }), /triggers mismatch/);
  await expectStop('E9 trigger type changed', run((d) => { d.triggers[0].type = 'exit_intent'; }), /triggers mismatch/);
  await expectStop('E10 list routing changed', run((d) => { d.steps[0].columns[0].rows[4].blocks[0].action.properties.list_id = 'ZZZZZZ'; }), /list routing/);
  await expectStop('E11 coupon code text altered', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('>RDDWELCOME10<', '>RDDWELCOME11<'); }), /exactly one RDDWELCOME10/);
  await expectStop('E12 coupon CSS altered (nowrap removed)', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('white-space:nowrap;', ''); }), /Coupon content is not exactly the pinned pre-image/);
  await expectStop('E13 coupon weight already 700', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('font-weight:800;letter-spacing:1px', 'font-weight:700;letter-spacing:1px'); }), /Coupon content is not exactly the pinned pre-image/);
  await expectStop('E14 coupon fine-print colour altered', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('color:#767676', 'color:#999999'); }), /Coupon content is not exactly the pinned pre-image/);
  await expectStop('E15 coupon block padding changed', run((d) => { d.steps[1].columns[0].rows[0].blocks[0].styles.padding.left = 6; }), /padding is not 8\/8\/10\/10/);
  await expectStop('E16 eyebrow already changed', run((d) => { const b = d.steps[0].columns[0].rows[2].blocks[0]; b.properties.content = b.properties.content.replace('#bd5600', '#ba5100'); }), /Eyebrow content is not exactly the pinned pre-image/);
  await expectStop('E17 CTA colour not the pinned pre-image', run((d) => { d.steps[0].columns[0].rows[4].blocks[0].styles.color = '#be5800'; }), /CTA styles are not the pinned pre-image/);
  await expectStop('E18 CTA border thickness unexpected (2)', run((d) => { d.steps[0].columns[0].rows[4].blocks[0].styles.border_styles.thickness = 2; }), /CTA styles are not the pinned pre-image/);
  await expectStop('E19 CTA label changed', run((d) => { d.steps[0].columns[0].rows[4].blocks[0].properties.label = 'Buy Now'; }), /CTA identity\/label/);
  await expectStop('E20 CTA no longer submits', run((d) => { d.steps[0].columns[0].rows[4].blocks[0].action.submit = false; }), /submit\/action\/list/);
  await expectStop('E21 extra block added to Main step', run((d) => { d.steps[0].columns[0].rows.push({ id: 'rX', blocks: [{ id: 'bX', type: 'html_text', styles: {}, properties: { content: 'x' } }] }); }), /block inventory mismatch/);
  await expectStop('E22 extra step added', run((d) => { d.steps.push({ id: 'sX', name: 'Extra', columns: [{ id: 'cX', rows: [] }] }); }), /step inventory mismatch/);
  await expectStop('E23 step renamed', run((d) => { d.steps[1].name = 'Success'; }), /step inventory mismatch/);
  await expectStop('E24 Draft name changed', run((d) => { d.name = 'Renamed'; }), /Draft name is not exactly/);
  await expectStop('E25 Draft A/B flag true', run((d) => { d.ab_test = true; }), /A\/B test flag/);
  await expectStop('E26 rich-text link colour changed', run((d) => { d.styles.rich_text_styles.link.color = '#777777'; }), /link colou?r/);
  await expectStop('E27 privacy block missing "Privacy Policy"', run((d) => { d.steps[0].columns[0].rows[5].blocks[0].properties.content = '<p>nothing</p>'; }), /Privacy block content/);
  await expectStop('E28 privacy block type changed', run((d) => { d.steps[0].columns[0].rows[5].blocks[0].type = 'custom_html'; }), /block inventory mismatch/);
});

test('F. Live-version protection', async () => {
  await expectStop('F1 real hard pin rejects any Live whose SHA differs', () => baseline.api.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(DRAFT))), /Live version SHA-256 differs from the hard-pinned/);
  const s = seam().api;
  const l2 = clone(LIVE); l2.steps[0].columns[0].rows[0].blocks[0].properties.content += ' edited';
  await expectStop('F2 pin rejects a one-field Live edit', () => s.buildDraftOnlyDefinition(defOf(l2, clone(DRAFT))), /Live version SHA-256 differs/);
  const l3 = clone(LIVE); l3.triggers[0].properties = { x: 1 };
  await expectStop('F3 pin rejects a Live trigger edit', () => s.buildDraftOnlyDefinition(defOf(l3, clone(DRAFT))), /Live version SHA-256 differs/);
  record('F4 real Live pin literal equals the recorded 28 Oct value', baseline.api.EXPECTED_LIVE_SHA256 === REAL_LIVE_PIN);
  record('F5 builder returns Live untouched in the outgoing payload', eq(s.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(DRAFT))).definition.versions[0], LIVE));
});

test('G. arguments, approval gate (F3), duplicate flags (F8), request allowlist', async () => {
  const ok = (argv, opts = {}) => () => seam({ argv, ...opts }).api.validateArguments();
  const pass = async (name, argv, opts = {}) => { try { seam({ argv, ...opts }).api.validateArguments(); record(name, true); } catch (e) { record(name, false, e.message); } };
  await pass('G1 no flags (default dry-run) accepted', []);
  await pass('G2 explicit --dry-run accepted', ['--dry-run']);
  await pass('G3 full apply argument set (6 expect flags + token) accepted by the validator', applyArgv());
  await expectStop('G4 --apply-draft alone refused', ok(['--apply-draft']), /requires the exact scoped --approval token/);
  await expectStop('G5 wrong approval refused', ok(applyArgv(FP, { '--approval': 'UK3NkL:29241340:brand-orange-v5' })), /requires the exact scoped --approval token/);
  await expectStop('G6 the v6 token cannot be reused', ok(applyArgv(FP, { '--approval': 'UK3NkL:29241340:cta-be5800-v6' })), /requires the exact scoped --approval token/);
  const e1 = await expectStop('G7 F3: the stop message does NOT echo the token', ok(['--apply-draft']), /requires the exact scoped --approval token/);
  record('G8 F3: ...and the token text is absent from the message', !!e1 && !String(e1.message).includes('cta-be5800') && !String(e1.message).includes('UK3NkL:29241340'));
  await expectStop('G9 approval token in dry-run mode refused', ok([`--approval=${APPROVAL}`]), /not accepted in dry-run/);
  await expectStop('G10 --apply-draft + --dry-run mutually exclusive', ok(['--apply-draft', '--dry-run']), /mutually exclusive/);
  for (const flag of ['--expect-draft-sha256', '--expect-privacy-sha256', '--expect-live-sha256', '--expect-draft-updated-at', '--expect-planned-draft-sha256', '--expect-script-sha256']) {
    await expectStop(`G11 apply without ${flag} refused`, ok(without(applyArgv(), flag)), new RegExp(`requires ${flag}`));
  }
  for (const flag of ['--expect-draft-sha256', '--expect-privacy-sha256', '--expect-live-sha256', '--expect-planned-draft-sha256', '--expect-script-sha256']) {
    await expectStop(`G12 malformed (non-hex) ${flag} refused`, ok(applyArgv(FP, { [flag]: 'xyz' })), /64-character lowercase hex/);
    await expectStop(`G12b uppercase-hex ${flag} refused`, ok(applyArgv(FP, { [flag]: 'A'.repeat(64) })), /64-character lowercase hex/);
  }
  await expectStop('G13 unknown argument refused', ok(['--force']), /Unknown command-line arguments/);
  await expectStop('G14 --publish refused as unknown', ok(['--publish']), /Unknown command-line arguments/);
  await expectStop('G15 space-separated flag value is refused as unknown', ok(['--expect-live-sha256', 'a'.repeat(64)]), /Unknown command-line arguments/);
  // F8 duplicates
  for (const flag of ['--approval', '--expect-draft-sha256', '--expect-privacy-sha256', '--expect-live-sha256', '--expect-draft-updated-at', '--expect-planned-draft-sha256', '--expect-script-sha256']) {
    const base = applyArgv();
    const first = base.find((a) => a.startsWith(`${flag}=`));
    await expectStop(`G16 F8: duplicate ${flag} (identical value) refused`, ok([...base, first]), new RegExp(`Duplicate flag: ${flag}`));
    await expectStop(`G17 F8: duplicate ${flag} (different value) refused`, ok([...base, `${flag}=${'b'.repeat(64)}`]), new RegExp(`Duplicate flag: ${flag}`));
  }
  await expectStop('G18 F8: duplicate --apply-draft refused', ok([...applyArgv(), '--apply-draft']), /Duplicate flag: --apply-draft/);
  await expectStop('G19 F8: duplicate --dry-run refused', ok(['--dry-run', '--dry-run']), /Duplicate flag: --dry-run/);
  await expectStop('G20 F8: duplicate hex flag in dry-run rehearsal also refused', ok([`--expect-live-sha256=${'a'.repeat(64)}`, `--expect-live-sha256=${'a'.repeat(64)}`]), /Duplicate flag/);
  // F8 argv slicing
  const a1 = seam({ argv01: ['node', '--apply-draft'] }).api;
  record('G21 F8: a flag-like argv[1] does NOT enable apply mode', a1.APPLY_DRAFT === false && a1.ARGS.length === 0);
  const a2 = seam({ argv01: ['--dry-run', null] }).api;
  record('G22 F8: a flag-like argv[0] is ignored', a2.EXPLICIT_DRY_RUN === false && a2.ARGS.length === 0);
  const a3 = seam({ argv01: ['node', `--approval=${APPROVAL}`] }).api;
  record('G23 F8: a token-like argv[1] is ignored (dry-run still accepted)', (() => { try { a3.validateArguments(); return a3.EXPECT.scriptSha256 === undefined; } catch (e) { return false; } })());
  await expectStop('G24 empty --approval= in dry-run refused', ok(['--approval=']), /not accepted in dry-run/);
  await expectStop('G25 empty hex flag refused', ok(['--expect-live-sha256=']), /64-character lowercase hex/);
  // request allowlist (unchanged behaviour)
  const dry = seam({ serverHandle: () => ({ status: 200, data: {} }) });
  await expectStop('G26 PATCH in dry-run mode refused before any request', () => dry.api.apiRequest('PATCH', 'forms/UK3NkL', 'k', {}), /dry-run mode/);
  await expectStop('G27 non-allowlisted GET refused', () => dry.api.apiRequest('GET', 'forms/OTHER?fields[form]=id', 'k'), /not allowlisted/);
  await expectStop('G28 GET with broader fields refused', () => dry.api.apiRequest('GET', 'forms/UK3NkL?fields[form]=id,definition,extra', 'k'), /not allowlisted/);
  for (const m of ['POST', 'PUT', 'DELETE']) await expectStop(`G29 ${m} refused`, () => dry.api.apiRequest(m, 'forms/UK3NkL', 'k', {}), /not allowlisted/);
  await expectStop('G30 form-actions/publish path refused', () => dry.api.apiRequest('POST', 'form-actions/publish', 'k', {}), /not allowlisted/);
  await expectStop('G31 PATCH to another form refused', () => dry.api.apiRequest('PATCH', 'forms/OTHER', 'k', {}), /not allowlisted/);
  const na = seam({ argv: ['--apply-draft'], serverHandle: () => ({ status: 200, data: {} }) });
  await expectStop('G32 PATCH with --apply-draft but no approval refused at transport', () => na.api.apiRequest('PATCH', 'forms/UK3NkL', 'k', {}), /exact scoped approval token/);
  record('G33 zero requests reached the fake network for all refused calls', dry.io.log.httpCalls.length === 0 && na.io.log.httpCalls.length === 0);
  record('G34 exitCodeFor: 1 for ordinary failures, 2 when a write may have happened', P.exitCodeFor(new Error('x')) === 1 && P.exitCodeFor({ patchAttempted: true }) === 2 && P.exitCodeFor(null) === 1);
});

const ALLOWED_PATHS = [
  '/api/forms/UK3NkL?fields[form]=id,name,status,ab_test,created_at,updated_at,definition',
  '/api/form-versions/29241340?fields[form-version]=id,status,updated_at',
  '/api/forms/UK3NkL',
];
const auditCalls = (name, ctx) => {
  const bad = ctx.io.log.httpCalls.filter((c) => c.hostname !== 'a.klaviyo.com' || !ALLOWED_PATHS.includes(c.path) || !['GET', 'PATCH'].includes(c.method));
  record(name, bad.length === 0, bad.length ? JSON.stringify(bad.map((b) => `${b.method} ${b.path}`)) : `${ctx.io.log.httpCalls.length} request(s), all allowlisted`);
};
const keyOnlyInHeader = (name, ctx) => record(name, !ctx.io.log.out.some((l) => l.includes('pk_SYNTHETIC')) && ctx.io.log.httpCalls.every((c) => c.headers.Authorization === `Klaviyo-API-Key ${DUMMY_KEY}`));

test('H. end-to-end flows against a synthetic in-memory Klaviyo', async () => {
  { // dry-run
    const st = makeServer(LIVE, DRAFT); const ctx = seam({ serverHandle: st.handle });
    await ctx.api.main();
    const out = ctx.io.log.out.join('\n');
    record('H1 dry-run: 0 PATCH, 2 GETs, server state unchanged', st.patches === 0 && st.formGets === 1 && st.versionGets === 1 && eq(st.draft, DRAFT) && eq(st.live, LIVE));
    record('H2 dry-run prints all six apply values incl. planned-draft hash and script hash', [`--expect-live-sha256=${FP.liveSha256}`, `--expect-draft-sha256=${FP.draftSha256}`, `--expect-privacy-sha256=${FP.privacySha256}`, `--expect-draft-updated-at=${DRAFT_UPDATED_AT}`, `--expect-planned-draft-sha256=${FP.plannedDraftSha256}`, `--expect-script-sha256=${V61_ACTUAL_SHA}`].every((x) => out.includes(x)));
    record('H3 dry-run prints the nine leaves, "no Klaviyo write", and the script name', out.includes('9. steps.1.columns.0.rows.0.blocks.0.properties.content') && out.includes('no Klaviyo write was attempted') && out.includes('fix-v6.1.js'));
    record('H4 dry-run: one in-memory backup via exclusive create (v6.1 label), nothing on real disk', ctx.io.files.size === 1 && ctx.io.log.fsCalls.some((c) => c[0] === 'write' && /v6\.1-dry-run-snapshot/.test(c[1])));
    record('H5 dry-run prints contrast lines read from the Draft (privacy 4.54 / 7.00)', /4\.542:1 #767676 on #ffffff.*Privacy block text colour #767676/.test(out) && /7\.005:1 #595959 on #ffffff/.test(out));
    auditCalls('H6 dry-run request audit', ctx); keyOnlyInHeader('H7 dry-run: key only in Authorization header', ctx);
    record('H8 request timeout configured (30s)', ctx.io.log.timeouts.length > 0 && ctx.io.log.timeouts.every((t) => t === 30000));
  }
  { // apply success
    const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: applyArgv(), serverHandle: st.handle });
    await ctx.api.main();
    const out = ctx.io.log.out.join('\n'); const patch = st.patchBodies[0];
    record('H9 apply: exactly 1 PATCH and 5 reads (initial 2, pre-PATCH re-read 2, post-write 1)', st.patches === 1 && st.formGets === 3 && st.versionGets === 2, st.calls.map((c) => c.split(' ')[0] + (c.includes('form-versions') ? ':ver' : '')).join(','));
    record('H10 apply: PATCH body targets UK3NkL with both versions, Live unchanged', patch.data.id === 'UK3NkL' && patch.data.attributes.definition.versions.length === 2 && eq(patch.data.attributes.definition.versions.find((v) => v.status === 'live'), LIVE));
    record('H11 apply: stored Draft differs from the original in exactly 9 leaves', ctx.api.diffLeafPaths(DRAFT, st.draft).length === 9);
    record('H12 apply: success banner, nothing published', out.includes('DRAFT PATCH VERIFIED') && out.includes('Nothing was published'));
    record('H13 apply: pre-PATCH backup (v6.1 label) written before the PATCH', ctx.io.log.fsCalls.some((c) => /pre-cta-be5800-v6\.1/.test(c[1])) && st.calls.indexOf('PATCH /api/forms/UK3NkL') > 3);
    record('H14 apply: server Live untouched, privacy block untouched', eq(st.live, LIVE) && ctx.api.privacyBlock(st.draft).properties.content === SYNTH_PRIVACY);
    auditCalls('H15 apply request audit (2 GET shapes + 1 PATCH only)', ctx); keyOnlyInHeader('H16 apply: key not printed', ctx);
    record('H17 only GET and PATCH used, exactly one PATCH', ctx.io.log.httpCalls.every((c) => c.method === 'GET' || c.method === 'PATCH') && ctx.io.log.httpCalls.filter((c) => c.method === 'PATCH').length === 1);
  }
  const refuse = async (name, argvFn, serverOpts, pattern, mutDraft) => {
    const d = clone(DRAFT); if (mutDraft) mutDraft(d);
    const st = makeServer(LIVE, d, serverOpts || {});
    const ctx = seam({ argv: argvFn ? argvFn(applyArgv()) : applyArgv(), serverHandle: st.handle });
    const err = await expectStop(name, () => ctx.api.main(), pattern);
    record(`${name} -> zero PATCH, message does not claim a write`, st.patches === 0 && !!err && !/PATCH ATTEMPTED/.test(err.message) && !err.patchAttempted && P.exitCodeFor(err) === 1, `${st.calls.length} request(s)`);
  };
  const rep = (flag, value) => (a) => a.map((x) => (x.startsWith(`${flag}=`) ? `${flag}=${value}` : x));
  await refuse('H18 drift: Draft sha differs from reviewed (unrelated colour edited)', null, null, /--expect-draft-sha256 mismatch.*changed since review/, (d) => { d.styles.close_button.color = '#000000'; });
  await refuse('H19 drift: privacy block edited since review', null, null, /--expect-(draft|privacy)-sha256 mismatch/, (d) => { d.steps[0].columns[0].rows[5].blocks[0].properties.content += ' '; });
  await refuse('H20 privacy hash flag wrong', rep('--expect-privacy-sha256', '0'.repeat(64)), null, /--expect-privacy-sha256 mismatch/);
  await refuse('H21 Draft updated_at flag wrong', rep('--expect-draft-updated-at', '2026-10-29T00:00:00+00:00'), null, /--expect-draft-updated-at mismatch/);
  await refuse('H22 Live fingerprint flag wrong', rep('--expect-live-sha256', '1'.repeat(64)), null, /--expect-live-sha256 mismatch/);
  await refuse('H23 F3: planned post-change Draft hash flag wrong', rep('--expect-planned-draft-sha256', '2'.repeat(64)), null, /--expect-planned-draft-sha256 mismatch/);
  await refuse('H24 concurrent edit between initial read and pre-PATCH re-read', null, { onFormGet: (st, n) => { if (n === 2) st.draft.styles.close_button.color = '#123456'; } }, /changed between the initial read and the pre-PATCH re-read/);
  await refuse('H25 concurrent save between reads (only version updated_at moved)', null, { onVersionGet: (st, n) => { if (n === 2) st.draftUpdatedAt = '2026-10-29T02:00:00+00:00'; } }, /changed between the initial read and the pre-PATCH re-read/);
  await refuse('H26 Live changed between reads', null, { onFormGet: (st, n) => { if (n === 2) st.live.styles.synthetic = false; } }, /Live version SHA-256 differs|changed between/);
  await refuse('H27 triggers changed server-side before apply', null, null, /--expect-draft-sha256 mismatch|triggers mismatch/, (d) => { d.triggers[1].properties.seconds = 9; });
  { const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: [`--approval=${APPROVAL}`], serverHandle: st.handle });
    await expectStop('H28 dry-run with an approval token stops before any request', () => ctx.api.main(), /not accepted in dry-run/);
    record('H29 ...zero requests and no .env read', ctx.io.log.httpCalls.length === 0 && ctx.io.log.envReads === 0); }
  { const st = makeServer(LIVE, DRAFT); const c2 = load({ serverHandle: st.handle });
    await expectStop('H30 dry-run against synthetic Live with the REAL pin stops', () => c2.api.main(), /Live version SHA-256 differs/);
    record('H31 ...zero PATCH', st.patches === 0); }
  const wrap = (mut) => { const st = makeServer(LIVE, DRAFT); st.handle = ((orig) => (call) => { const r = orig(call); if (call.path.startsWith('/api/forms/UK3NkL?')) mut(r); return r; })(st.handle); return st; };
  { const st = wrap((r) => { r.data.data.attributes.status = 'draft'; }); await expectStop('H32 form overall status not live -> stop', () => seam({ serverHandle: st.handle }).api.main(), /overall status live/); }
  { const st = wrap((r) => { r.data.data.attributes.ab_test = true; }); await expectStop('H33 form A/B test enabled -> stop', () => seam({ serverHandle: st.handle }).api.main(), /A\/B-tested forms/); }
  { const st = wrap((r) => { r.data.data.attributes.name = 'Other form'; }); await expectStop('H34 form name mismatch -> stop', () => seam({ serverHandle: st.handle }).api.main(), /Expected form name/); }
  { const st = makeServer(LIVE, DRAFT, { onVersionGet: () => ({ status: 200, data: { data: { id: '29241340', type: 'form-version', attributes: { status: 'live', updated_at: 'x' } } } }) });
    await expectStop('H35 form-version is not a draft -> stop', () => seam({ serverHandle: st.handle }).api.main(), /not a draft/); }
  { const st = makeServer(LIVE, DRAFT, { onVersionGet: () => ({ status: 403, data: {} }) }); const ctx = seam({ serverHandle: st.handle });
    await expectStop('H36 form-version GET HTTP 403 -> stop (no write path reached)', () => ctx.api.main(), /Form-version GET failed with HTTP 403/);
    record('H37 ...zero PATCH', st.patches === 0); }
});

test('I. F1: UTF-8 decoding across network chunk boundaries', async () => {
  // The coupon block (pinned) contains an em dash, and the synthetic privacy block contains 2/3/4-byte characters.
  const dryRun = async (script, chunkBytes) => {
    const st = makeServer(LIVE, DRAFT);
    const ctx = script === V61 ? seam({ serverHandle: st.handle, chunkBytes }) : load({ script, liveSha: LIVE_SHA, serverHandle: st.handle, chunkBytes });
    try { await ctx.api.main(); return { ok: true, out: ctx.io.log.out.join('\n'), ctx, st }; } catch (e) { return { ok: false, err: e.message, ctx, st }; }
  };
  const privOf = (out) => { const m = /--expect-privacy-sha256=([0-9a-f]{64})|privacy block sha256 \(protected\):\s+([0-9a-f]{64})/.exec(out); return m && (m[1] || m[2]); };
  const sizes = [1, 2, 3, 5, 7, 11, 13, 64, 97, 1000, 4096];
  let allGood = true; const details = [];
  for (const n of sizes) {
    const r = await dryRun(V61, n);
    const backup = [...r.ctx.io.files.values()][0];
    const good = r.ok && privOf(r.out) === FP.privacySha256 && backup && eq(JSON.parse(backup).data.attributes.definition.versions[1], DRAFT);
    if (!good) { allGood = false; details.push(`${n}:${r.ok ? 'bad-data' : r.err.slice(0, 40)}`); }
  }
  record('I1 v6.1: dry-run correct for every chunk size (1,2,3,5,7,11,13,64,97,1000,4096 bytes): fingerprints and backup byte-exact incl. multi-byte text', allGood, details.join(' | ') || `${sizes.length} sizes`);
  // negative control: the ORIGINAL v6 under the same chunked network
  let spurious = 0, silent = 0, clean = 0; const scan = [];
  for (let n = 2; n <= 120; n++) {
    const r = await dryRun(V6, n);
    if (!r.ok) spurious += 1;
    else if (privOf(r.out) !== FP.privacySha256) { silent += 1; scan.push(n); }
    else clean += 1;
  }
  record('I2 NEGATIVE CONTROL: original v6 is corrupted by chunking at some sizes (harness detects F1)', spurious + silent > 0, `chunk sizes 2..120 -> spurious STOP ${spurious}, SILENT privacy corruption ${silent}, correct ${clean}`);
  record('I3 NEGATIVE CONTROL: at least one chunk size makes v6 pass with a WRONG privacy fingerprint (the silent-corruption case)', silent > 0, silent ? `e.g. size ${scan[0]}` : 'none observed');
  const apply = async (n) => { const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: applyArgv(), serverHandle: st.handle, chunkBytes: n }); await ctx.api.main(); return { st, ctx }; };
  const a7 = await apply(7), a1 = await apply(1);
  record('I4 v6.1: full APPLY flow under 7-byte and 1-byte chunks verifies; stored Draft has 9 changed leaves and privacy intact',
    [a7, a1].every((x) => x.st.patches === 1 && x.ctx.api.diffLeafPaths(DRAFT, x.st.draft).length === 9 && x.ctx.api.privacyBlock(x.st.draft).properties.content === SYNTH_PRIVACY));
  const patchBodyOk = [a7, a1].every((x) => JSON.parse(x.st.patchBodies.length ? JSON.stringify(x.st.patchBodies[0]) : '{}').data.attributes.definition.versions[0].steps[0].columns[0].rows[0].blocks[0].properties.content.includes('—'));
  record('I5 v6.1: the PATCH payload carries the em dash intact (no U+FFFD) in the Live version', patchBodyOk && ![a7, a1].some((x) => JSON.stringify(x.st.patchBodies[0]).includes('�')));
});

test('J. F2: failures after the PATCH was attempted', async () => {
  const run = async (serverOpts, argvOver) => {
    const st = makeServer(LIVE, DRAFT, serverOpts); const ctx = seam({ argv: applyArgv(FP, argvOver), serverHandle: st.handle });
    let err = null; try { await ctx.api.main(); } catch (e) { err = e; }
    return { st, ctx, err };
  };
  const common = (name, r, expectDiag) => {
    const m = r.err ? r.err.message : '';
    record(`${name}: STOP, "PATCH ATTEMPTED", "DO NOT RE-RUN", names the backup, patchAttempted flag, exit code 2`,
      !!r.err && m.startsWith('STOP: PATCH ATTEMPTED - OUTCOME UNCONFIRMED') && m.includes('DO NOT RE-RUN') && /pre-cta-be5800-v6\.1/.test(m) && r.err.patchAttempted === true && r.ctx.api.exitCodeFor(r.err) === 2, m.slice(0, 90));
    record(`${name}: exactly one PATCH (no retry)`, r.st.patches === 1);
    if (expectDiag) record(`${name}: diagnostic read says "${expectDiag}"`, m.includes(expectDiag), m.slice(m.indexOf('Diagnostic read:'), m.indexOf('Diagnostic read:') + 150));
  };
  let r = await run({ patchError: 'socket hang up' });
  common('J1 network error during PATCH (nothing applied)', r, 'stored Draft is UNCHANGED');
  record('J2 J1: one diagnostic GET only (3 form reads: initial, recheck, diagnostic) and cause is reported', r.st.formGets === 3 && /Cause: socket hang up/.test(r.err.message));
  r = await run({ patchError: 'Request timed out after 30s', applyBeforeError: true });
  common('J3 timeout during PATCH but the server DID apply it', r, 'stored Draft EQUALS the planned post-change Draft');
  r = await run({ patchStatus: 500 });
  common('J4 PATCH HTTP 500 (nothing applied)', r, 'stored Draft is UNCHANGED');
  record('J5 J4: error detail summarised without form content', /Cause: Draft PATCH returned HTTP 500: synthetic failure/.test(r.err.message));
  r = await run({ patchStatus: 202, applyOnStatus: true });
  common('J6 non-200 success-class reply (202) while the server applied it', r, 'stored Draft EQUALS the planned post-change Draft');
  r = await run({ patchStatus: 204, applyOnStatus: false });
  common('J7 HTTP 204 with nothing applied', r, 'stored Draft is UNCHANGED');
  r = await run({ patchStatus: 400, patchBody: { huge: 'SYNTHETIC LIVE'.repeat(500), definition: { versions: [LIVE] } } });
  record('J8 error body without an errors[] list is NOT echoed (no form content in the message)', !!r.err && !r.err.message.includes('SYNTHETIC LIVE') && r.err.message.length < 1200, `${r.err ? r.err.message.length : 0} chars`);
  r = await run({ patchStatus: 422, patchBody: { errors: [{ detail: 'x'.repeat(2000) }] } });
  record('J9 errors[] detail is truncated (<=300 chars)', !!r.err && r.err.message.length < 1500);
  r = await run({ onFormGet: (st, n) => (n === 3 ? { status: 503, data: {} } : null) });
  common('J10 post-write GET fails (503) after a successful PATCH', r, 'stored Draft EQUALS the planned post-change Draft');
  record('J11 J10: cause names the failed read', /GET failed with HTTP 503/.test(r.err.message));
  r = await run({ onFormGet: (st, n) => { if (n === 3) { const x = formResponse(defOf(clone(st.live), clone(st.draft))); x.data.data.attributes.status = 'draft'; return x; } return null; } });
  common('J12 post-write read reports overall status draft', r, 'stored Draft EQUALS the planned post-change Draft');
  r = await run({ normalize: (st) => { st.draft.steps[0].columns[0].rows[5].blocks[0].properties.content = '<p>normalised Privacy Policy</p>'; } });
  common('J13 server re-normalises the Draft after the write', r, 'matches NEITHER');
  record('J14 J13: cause says the stored Draft differs', /stored Draft differs from the reviewed Draft/.test(r.err.message));
  r = await run({ normalize: (st) => { st.live.styles.synthetic = 'changed'; } });
  common('J15 the write changed Live (must be loudly flagged)', r, 'LIVE DOES NOT MATCH ITS PINNED HASH');
  r = await run({ patchStatus: 500, onFormGet: (st, n) => (n === 3 ? { status: 500, data: {} } : null) });
  common('J16 PATCH 500 and the diagnostic read also fails', r, 'diagnostic GET unusable');
  r = await run({ patchError: 'boom', onFormGet: (st, n) => { if (n === 3) throw new Error('mock network down'); return null; } });
  record('J17 diagnostic GET that throws is caught and reported', !!r.err && /diagnostic GET failed: .*mock network down/.test(r.err.message) && r.err.patchAttempted === true);
  r = await run({ onFormGet: (st, n) => { if (n === 3) return { status: 200, data: 'not json at all' }; return null; } });
  common('J18 post-write read returns non-JSON garbage (the diagnostic read then works)', r, 'stored Draft EQUALS the planned post-change Draft');
  // success still works and is exit-clean
  const ok = await run({});
  record('J20 control: a clean apply still verifies and raises no error', ok.err === null && ok.st.patches === 1);
  // errors BEFORE the PATCH never claim a write
  const pre = await run({ onFormGet: (st, n) => { if (n === 2) st.draft.styles.close_button.color = '#654321'; return null; } });
  record('J21 a failure before the PATCH does not claim a write and has exit code 1', !!pre.err && !/PATCH ATTEMPTED/.test(pre.err.message) && !pre.err.patchAttempted && pre.ctx.api.exitCodeFor(pre.err) === 1 && pre.st.patches === 0);
  record('J22 errorSummary: bounded, ignores non-errors bodies', P.errorSummary({ errors: [{ detail: 'a' }, { title: 'b' }] }) === ': a; b' && P.errorSummary('text') === '' && P.errorSummary(null) === '' && P.errorSummary({ errors: [{ detail: 'x'.repeat(999) }] }).length <= 302);
});

test('K. F3: approval bound to the exact script and the exact payload', async () => {
  { // wrong script hash: nothing at all happens
    const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: applyArgv(FP, { '--expect-script-sha256': 'c'.repeat(64) }), serverHandle: st.handle });
    await expectStop('K1 wrong --expect-script-sha256 stops', () => ctx.api.main(), /--expect-script-sha256 mismatch/);
    record('K2 ...before the key is read and before any request', ctx.io.log.envReads === 0 && ctx.io.log.httpCalls.length === 0);
  }
  { // tampered file on disk (hash flag is the REVIEWED hash, file differs)
    const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: applyArgv(), serverHandle: st.handle, tamper: true });
    await expectStop('K3 a script file modified after review is refused (reviewed hash no longer matches the file)', () => ctx.api.main(), /--expect-script-sha256 mismatch.*differs from the reviewed version/);
    record('K4 ...zero requests, no .env read, no PATCH', ctx.io.log.httpCalls.length === 0 && ctx.io.log.envReads === 0 && st.patches === 0);
  }
  { // dry-run rehearsal with the right/wrong script hash
    const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: [`--expect-script-sha256=${V61_ACTUAL_SHA}`], serverHandle: st.handle });
    await ctx.api.main();
    record('K5 dry-run rehearsal with the correct script hash succeeds', ctx.io.log.out.join('\n').includes('DRY-RUN VERIFIED'));
    const ctx2 = seam({ argv: [`--expect-script-sha256=${'d'.repeat(64)}`], serverHandle: makeServer(LIVE, DRAFT).handle });
    await expectStop('K6 dry-run rehearsal with a wrong script hash stops', () => ctx2.api.main(), /--expect-script-sha256 mismatch/);
  }
  { // planned-hash binding
    const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: applyArgv(FP, { '--expect-planned-draft-sha256': FP.draftSha256 }), serverHandle: st.handle });
    await expectStop('K7 supplying the PRE-change Draft hash as the planned hash is refused', () => ctx.api.main(), /--expect-planned-draft-sha256 mismatch/);
    record('K8 ...zero PATCH', st.patches === 0);
  }
  { const st = makeServer(LIVE, DRAFT); const ctx = seam({ argv: applyArgv(), serverHandle: st.handle }); await ctx.api.main();
    record('K9 the Draft stored after apply hashes to the reviewed planned hash', ctx.api.sha256Json(st.draft) === FP.plannedDraftSha256); }
  record('K10 computeScriptSha256 hashes the file bytes (fake fs returned the real v6.1 bytes)', seam().api.computeScriptSha256() === V61_ACTUAL_SHA);
});

test('L. F6 end-to-end: the privacy block colours are gated in the real flow', async () => {
  const lowDraft = clone(DRAFT); lowDraft.steps[0].columns[0].rows[5].blocks[0].properties.content = SYNTH_PRIVACY.replace('rgb(118, 118, 118)', 'rgb(190, 190, 190)');
  const st = makeServer(LIVE, lowDraft); const ctx = seam({ serverHandle: st.handle });
  await expectStop('L1 dry-run stops when the stored privacy text would fail AA', () => ctx.api.main(), /Privacy block text colour #bebebe.*below 4\.5/);
  record('L2 ...no backup written, no PATCH', ctx.io.files.size === 0 && st.patches === 0);
  const rgba = clone(DRAFT); rgba.steps[0].columns[0].rows[5].blocks[0].properties.content = SYNTH_PRIVACY.replace('rgb(118, 118, 118)', 'rgba(118,118,118,1)');
  const st2 = makeServer(LIVE, rgba); const ctx2 = seam({ serverHandle: st2.handle });
  await expectStop('L3 an unverifiable (rgba) privacy colour stops the dry-run (fail closed)', () => ctx2.api.main(), /Cannot verify colour/);
  const hexDraft = clone(DRAFT); hexDraft.steps[0].columns[0].rows[5].blocks[0].properties.content = SYNTH_PRIVACY.split('rgb(118, 118, 118)').join('#767676').split('rgb(89, 89, 89)').join('#595959');
  const st3 = makeServer(LIVE, hexDraft); const ctx3 = seam({ serverHandle: st3.handle });
  await ctx3.api.main();
  record('L4 the original hex-style privacy block (pre-editor form) also verifies', ctx3.io.log.out.join('\n').includes('DRY-RUN VERIFIED'));
});

// ========================================================================= run
(async () => {
  const v6 = sha256(fs.readFileSync(V6));
  if (v6 !== V6_SHA) { console.error(`ABORT: v6 sha256 ${v6} != approved ${V6_SHA}`); process.exit(2); }
  console.log(`v6   sha256 verified unchanged: ${v6}`);
  console.log(`v6.1 sha256 (file under test) : ${V61_ACTUAL_SHA}  ${PINNED_V61_SHA === '__PIN__' ? '(harness pin not set yet)' : (PINNED_V61_SHA === V61_ACTUAL_SHA ? '(matches harness pin)' : '(DOES NOT MATCH harness pin)')}\n`);
  for (const t of tests) {
    console.log(`\n--- ${t.name}`);
    try { await t.fn(); } catch (e) { record(`${t.name} (harness error)`, false, e.stack.split('\n').slice(0, 3).join(' | ')); }
  }
  const failed = results.filter((r) => !r.pass);
  console.log(`\nTOTAL ${results.length}  PASS ${results.length - failed.length}  FAIL ${failed.length}`);
  if (failed.length) { console.log('FAILED:'); failed.forEach((f) => console.log(`  - ${f.name} [${f.detail || ''}]`)); }
  const after = sha256(fs.readFileSync(V61)); const v6after = sha256(fs.readFileSync(V6));
  console.log(`v6   sha256 after tests: ${v6after} ${v6after === V6_SHA ? '(unchanged)' : '(CHANGED!)'}`);
  console.log(`v6.1 sha256 after tests: ${after} ${after === V61_ACTUAL_SHA ? '(unchanged)' : '(CHANGED!)'}`);
  process.exitCode = failed.length ? 1 : 0;
})();
