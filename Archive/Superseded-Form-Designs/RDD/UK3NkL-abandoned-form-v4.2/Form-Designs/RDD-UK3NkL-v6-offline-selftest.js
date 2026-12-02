/**
 * OFFLINE self-test for RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.js
 *
 * Isolation guarantees (by construction):
 * - The script under test is executed from its own source text inside a Node `vm`
 *   context. The context receives ONLY: an in-memory fake `fs`, a fake `https`
 *   that records calls and answers from synthetic in-memory state, and the real
 *   `path` / `crypto`. The real `fs`, real `https`, `net`, `child_process` and
 *   `process.env` are never passed in; any other require() throws.
 * - The fake `fs` answers the script's `.env` read with a synthetic dummy key and
 *   never touches the disk. No real `.env` is opened. No file is written.
 * - All fixtures are synthetic and built in this file. Production data is not read.
 * - The script's entrypoint guard (`require.main === module`) is false in the
 *   sandbox, so main() only runs when a test calls it against the fake https.
 *
 * Test seams (disclosed): (1) a footer appended IN MEMORY to expose internals;
 * (2) for positive-path tests only, the hard-pinned Live SHA-256 literal is
 * replaced IN MEMORY by the SHA of the synthetic Live (a synthetic object cannot
 * hash to the real pin). The unmodified source is separately tested to prove the
 * real pin rejects any non-matching Live.
 */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');
const crypto = require('crypto');

const SCRIPT = path.join(__dirname, 'RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.js');
const EXPECTED_SCRIPT_SHA = 'ed13bb5e29d1787937f6614df2ebe452fc9703957bb5563410835501302981d7';
const REAL_LIVE_PIN = '43af6d6a0d04fff31ed1fe9faa1b4b23f248f89ba2773afffe7706ac2de1119e';
const APPROVAL = 'UK3NkL:29241340:cta-be5800-v6';
const DRAFT_UPDATED_AT = '2026-10-29T01:08:56+00:00';

const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const clone = (v) => JSON.parse(JSON.stringify(v));

// ------------------------------------------------------------------ reporting
const results = [];
function record(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${detail}]` : ''}`);
}
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function expectStop(name, fn, pattern) {
  try {
    await fn();
    record(name, false, 'expected STOP but call succeeded');
  } catch (error) {
    const message = String(error && error.message);
    const good = message.startsWith('STOP:') && (!pattern || pattern.test(message));
    record(name, good, good ? message.slice(0, 90) : `unexpected error: ${message.slice(0, 120)}`);
  }
}

// ------------------------------------------------------------- sandbox + fakes
function makeIo(serverHandle) {
  const files = new Map();
  const log = { out: [], fsCalls: [], httpCalls: [], timeouts: [] };
  const fakeFs = {
    readFileSync(p) {
      log.fsCalls.push(['read', String(p)]);
      if (String(p).endsWith('.env')) return 'RDD_FORMS_API_KEY=pk_SYNTHETIC_DUMMY_KEY_NOT_REAL\n';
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
            const { status, data } = serverHandle(call);
            const res = {
              statusCode: status,
              on(evt, fn) {
                if (evt === 'data') Promise.resolve().then(() => fn(typeof data === 'string' ? data : JSON.stringify(data)));
                if (evt === 'end') Promise.resolve().then(() => Promise.resolve().then(() => fn()));
              },
            };
            cb(res);
          });
        },
      };
      return req;
    },
  };
  const consoleFake = {
    log: (...a) => log.out.push(a.join(' ')),
    error: (...a) => log.out.push(a.join(' ')),
  };
  return { files, log, fakeFs, fakeHttps, consoleFake };
}

const EXPOSE =
  'validateArguments,apiRequest,main,fingerprints,assertExpectations,buildDraftOnlyDefinition,' +
  'verifyContrast,contrast,contrastRatio,diffLeafPaths,assertIdentityAndStructure,assertPinnedPreImage,' +
  'privacyBlock,sha256Json,sha256Text,EXPECTED_LEAF_PATHS,EXPECTED_LIVE_SHA256,REQUIRED_APPROVAL_VALUE,' +
  'EYEBROW_BEFORE_CONTENT,EYEBROW_AFTER_CONTENT,COUPON_BEFORE_CONTENT,COUPON_AFTER_CONTENT,' +
  'CTA_BEFORE,CTA_AFTER,APPLY_DRAFT,EXPECT';

function load({ argv = [], liveSha = null, serverHandle = null } = {}) {
  let src = fs.readFileSync(SCRIPT, 'utf8');            // reads the script text only
  if (liveSha) {
    if (src.split(REAL_LIVE_PIN).length !== 2) throw new Error('harness: real Live pin literal not found exactly once');
    src = src.replace(REAL_LIVE_PIN, liveSha);
  }
  src += `\n;__expose({${EXPOSE}});`;
  const io = makeIo(serverHandle);
  let api = null;
  const requireStub = (name) => {
    if (name === 'fs') return io.fakeFs;
    if (name === 'https') return io.fakeHttps;
    if (name === 'path') return path;
    if (name === 'crypto') return crypto;
    throw new Error(`harness: blocked require('${name}')`);
  };
  const sandbox = {
    module: { exports: {} },
    require: requireStub,
    process: { argv: ['node', 'v6.js', ...argv], exitCode: undefined },
    console: io.consoleFake,
    Buffer,
    __expose: (x) => { api = x; },
  };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: 'v6-under-test.js' });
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
const SYNTH_PRIVACY = '<p style="text-align: center;">SYNTHETIC privacy block for tests. <a href="https://example.invalid/privacy" style="color: rgb(89, 89, 89);">Privacy Policy</a></p>';

function makeDraft(pins) {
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
        { id: IDS.rows[5], blocks: [block(IDS.blocks[5], 'html_text', { properties: { content: SYNTH_PRIVACY } })] },
      ] }] },
      { id: IDS.tyStep, name: 'Thank You', columns: [{ id: 'c2', rows: [
        { id: IDS.tyRow, blocks: [block(IDS.tyBlock, 'html_text', { styles: { padding: { left: 8, right: 8, top: 10, bottom: 10 } }, properties: { content: pins.COUPON_BEFORE_CONTENT } })] },
      ] }] },
    ],
    triggers: [
      { id: '01M5Y8JM56YY72G6JZEX0PHGT5', properties: {}, type: 'unidentified_profiles' },
      { id: '01M5Y8JM5EHPW4VZ8HW5GYMFVP', type: 'delay', properties: { seconds: 5 } },
    ],
    styles: { rich_text_styles: { link: { color: '#595959', decoration: 'underline' } }, close_button: { color: '#FFFFFF' }, padding: { left: 36 } },
  };
}
function makeLive() {
  return { id: 29272589, name: 'RDD Welcome 10% Popup v4.2', status: 'live', ab_test: false, type: 'popup',
    steps: [{ id: 'LIVE-S1', name: 'Main', columns: [{ id: 'lc', rows: [{ id: 'lr', blocks: [{ id: 'lb', type: 'html_text', styles: {}, properties: { content: 'SYNTHETIC LIVE' } }] }] }] }],
    triggers: [{ id: 'lt', type: 'unidentified_profiles', properties: {} }], styles: { synthetic: true } };
}
const defOf = (live, draft) => ({ versions: [live, draft] });
const formResponse = (definition, over = {}) => ({ status: 200, data: { data: { id: 'UK3NkL', type: 'form', attributes: {
  name: 'RDD Welcome 10% Popup v4.2', status: 'live', ab_test: false, updated_at: '2026-10-28T12:14:04+00:00', definition, ...over } } } });

// Mock Klaviyo: answers only from synthetic in-memory state.
function makeServer(live, draft, opts = {}) {
  const st = { live: clone(live), draft: clone(draft), draftUpdatedAt: DRAFT_UPDATED_AT, formGets: 0, versionGets: 0, patches: 0, calls: [], patchBodies: [] };
  st.handle = (call) => {
    st.calls.push(`${call.method} ${call.path}`);
    if (call.method === 'GET' && call.path.startsWith('/api/forms/UK3NkL?')) {
      st.formGets += 1; if (opts.onFormGet) opts.onFormGet(st, st.formGets);
      return formResponse(defOf(clone(st.live), clone(st.draft)));
    }
    if (call.method === 'GET' && call.path.startsWith('/api/form-versions/29241340?')) {
      st.versionGets += 1; if (opts.onVersionGet) opts.onVersionGet(st, st.versionGets);
      return { status: 200, data: { data: { id: '29241340', type: 'form-version', attributes: { status: 'draft', updated_at: st.draftUpdatedAt } } } };
    }
    if (call.method === 'PATCH' && call.path === '/api/forms/UK3NkL') {
      st.patches += 1; st.patchBodies.push(JSON.parse(call.body));
      if (opts.patchStatus) return { status: opts.patchStatus, data: { errors: ['synthetic failure'] } };
      const d = JSON.parse(call.body).data.attributes.definition;
      st.live = d.versions.find((v) => v.status === 'live');
      st.draft = d.versions.find((v) => v.status === 'draft');
      if (opts.normalize) opts.normalize(st);
      st.draftUpdatedAt = '2026-10-29T03:00:00+00:00';
      return { status: 200, data: { data: {} } };
    }
    return { status: 404, data: { errors: ['not found (mock)'] } };
  };
  return st;
}

// --------------------------------------------------------- shared preparation
const baseline = load();                       // unmodified source, no seam
const P = baseline.api;                        // pinned strings & constants from the script itself
const pins = { EYEBROW_BEFORE_CONTENT: P.EYEBROW_BEFORE_CONTENT, COUPON_BEFORE_CONTENT: P.COUPON_BEFORE_CONTENT };
const LIVE = makeLive();
const DRAFT = makeDraft(pins);
const LIVE_SHA = sha256(JSON.stringify(LIVE));
const seam = (argv = [], serverHandle = null) => load({ argv, liveSha: LIVE_SHA, serverHandle });
const applyArgv = (fp) => ['--apply-draft', `--approval=${APPROVAL}`, `--expect-live-sha256=${fp.liveSha256}`,
  `--expect-draft-sha256=${fp.draftSha256}`, `--expect-privacy-sha256=${fp.privacySha256}`, `--expect-draft-updated-at=${DRAFT_UPDATED_AT}`];
const fpOf = (live, draft) => seam().api.fingerprints(live, draft);

// ======================================================================= TESTS
test('A. integrity & isolation', async () => {
  const actual = sha256(fs.readFileSync(SCRIPT, 'utf8'));
  record('A1 script SHA-256 equals the approved value', actual === EXPECTED_SCRIPT_SHA, actual.slice(0, 16) + '…');
  record('A2 loading the script makes no http or fs call', baseline.io.log.httpCalls.length === 0 && baseline.io.log.fsCalls.length === 0);
  record('A3 main() did not auto-run in the sandbox (entrypoint guard)', baseline.sandbox.process.exitCode === undefined);
});

test('B. nine-leaf exact diff + before/after values', async () => {
  const s = seam().api;
  const src = clone(defOf(LIVE, DRAFT));
  const plan = s.buildDraftOnlyDefinition(src);
  record('B1 source definition not mutated by the builder', eq(src, defOf(LIVE, DRAFT)));
  record('B2 allowlist == the 9 pinned literal paths', eq(plan.allowedDraftDiffs, [
    'steps.0.columns.0.rows.2.blocks.0.properties.content',
    'steps.0.columns.0.rows.4.blocks.0.styles.color',
    'steps.0.columns.0.rows.4.blocks.0.styles.text_styles.text_color',
    'steps.0.columns.0.rows.4.blocks.0.styles.hover_background_color',
    'steps.0.columns.0.rows.4.blocks.0.styles.hover_text_color',
    'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.color',
    'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.style',
    'steps.0.columns.0.rows.4.blocks.0.styles.border_styles.thickness',
    'steps.1.columns.0.rows.0.blocks.0.properties.content']));
  const actual = s.diffLeafPaths(plan.draftBefore, plan.draftAfter);
  record('B3 actual changed leaves == allowlist exactly (9, no extra, none missing)', actual.length === 9 && eq([...actual].sort(), [...plan.allowedDraftDiffs].sort()));
  const d = plan.draftAfter;
  const cta = d.steps[0].columns[0].rows[4].blocks[0].styles;
  record('B4 CTA fill #be5800', cta.color === '#be5800');
  record('B5 CTA text #ffffff', cta.text_styles.text_color === '#ffffff');
  record('B6 CTA hover bg #a64c08 / hover text #ffffff', cta.hover_background_color === '#a64c08' && cta.hover_text_color === '#ffffff');
  record('B7 CTA border: color #f47c20, style null, thickness 0', cta.border_styles.color === '#f47c20' && cta.border_styles.style === null && cta.border_styles.thickness === 0);
  record('B8 CTA unrelated props unchanged (radius, height, width, font, shadow, padding)',
    cta.border_styles.radius === 6 && cta.height === 50 && cta.width === 'fill' && cta.text_styles.font_size === 16 && cta.text_styles.font_weight === 700 && eq(cta.drop_shadow, { enabled: false }) && eq(cta.padding, { left: 0, right: 0, top: 12, bottom: 0 }));
  record('B9 CTA action/label/list unchanged', eq(d.steps[0].columns[0].rows[4].blocks[0].action, DRAFT.steps[0].columns[0].rows[4].blocks[0].action) && d.steps[0].columns[0].rows[4].blocks[0].properties.label === 'Claim My 10% Off');
  const eyebrow = d.steps[0].columns[0].rows[2].blocks[0].properties.content;
  record('B10 eyebrow colour #ba5100 (and #bd5600 gone)', eyebrow.includes('color:#ba5100') && !eyebrow.includes('#bd5600'));
  record('B11 eyebrow == pinned after-string', eyebrow === P.EYEBROW_AFTER_CONTENT);
  record('B12 coupon == pinned after-string', d.steps[1].columns[0].rows[0].blocks[0].properties.content === P.COUPON_AFTER_CONTENT);
  record('B13 Live version byte-identical in payload', JSON.stringify(plan.definition.versions.find((v) => v.status === 'live')) === JSON.stringify(LIVE));
  record('B14 privacy block byte-identical', s.privacyBlock(d).properties.content === SYNTH_PRIVACY);
  record('B15 triggers / list / ids / name / version order preserved', eq(d.triggers, DRAFT.triggers) && d.name === DRAFT.name && d.id === 29241340 && eq(plan.definition.versions.map((v) => v.id), [29272589, 29241340]));
  record('B16 coupon block padding 8/8/10/10 preserved', eq(d.steps[1].columns[0].rows[0].blocks[0].styles.padding, { left: 8, right: 8, top: 10, bottom: 10 }));
  record('B17 other Draft styles (close_button, padding, link colour) preserved', eq(d.styles, DRAFT.styles));
  // an unrelated extra property is preserved, not touched, and does not widen the diff
  const withExtra = clone(DRAFT); withExtra.steps[0].columns[0].rows[4].blocks[0].styles.unexpected_extra = 'keep-me';
  const p2 = s.buildDraftOnlyDefinition(defOf(clone(LIVE), withExtra));
  record('B18 unrelated extra property preserved and diff stays 9 leaves', p2.draftAfter.steps[0].columns[0].rows[4].blocks[0].styles.unexpected_extra === 'keep-me' && s.diffLeafPaths(p2.draftBefore, p2.draftAfter).length === 9);
  await expectStop('B19 applying again to the already-changed Draft is refused (pre-image gate)', () => s.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(plan.draftAfter))), /pinned pre-image|Coupon|Eyebrow|CTA styles/);
});

test('C. coupon CSS: weight 700, #ba5100, responsive CSS preserved', async () => {
  const decls = (html) => [...html.matchAll(/<(span|div|p|h2)[^>]*style='([^']*)'[^>]*>/g)].map((m) => ({ tag: m[1], decls: m[2].split(';').filter(Boolean) }));
  const before = decls(P.COUPON_BEFORE_CONTENT), after = decls(P.COUPON_AFTER_CONTENT);
  record('C1 same number of styled elements', before.length === after.length, `${before.length}`);
  const changes = [];
  before.forEach((b, i) => b.decls.forEach((dcl, j) => { if (dcl !== after[i].decls[j]) changes.push(`${dcl} -> ${after[i].decls[j]}`); }));
  record('C2 declaration-level diff is exactly weight 800->700 and colour #b55409->#ba5100', eq(changes.sort(), ['color:#b55409 -> color:#ba5100', 'font-weight:800 -> font-weight:700']), changes.join(' | '));
  record('C3 declaration counts unchanged per element', before.every((b, i) => b.decls.length === after[i].decls.length));
  const codeSpan = after.find((x) => x.decls.some((d) => d === 'color:#ba5100'));
  record('C4 code span: font-weight 700, colour #ba5100', codeSpan.decls.includes('font-weight:700') && codeSpan.decls.includes('color:#ba5100'));
  record('C5 22px cap + fallback order preserved', codeSpan.decls.indexOf('font-size:18px') < codeSpan.decls.indexOf('font-size:clamp(17px,5vw,22px)') && codeSpan.decls.indexOf('font-size:18px') >= 0);
  record('C6 letter-spacing clamp + fallback preserved', codeSpan.decls.includes('letter-spacing:1px') && codeSpan.decls.includes('letter-spacing:clamp(0.5px,0.4vw,2px)'));
  record('C7 inline-block / max-width:100% / nowrap preserved', ['display:inline-block', 'max-width:100%', 'white-space:nowrap'].every((x) => codeSpan.decls.includes(x)));
  const box = after.find((x) => x.decls.some((d) => d.startsWith('border:2px dashed')));
  record('C8 dashed #f47c20 border, cream #fff8f0, 12px padding, border-box, max-width 260, auto margin, centred', ['border:2px dashed #f47c20', 'background:#fff8f0', 'padding:12px', 'box-sizing:border-box', 'max-width:260px', 'margin:0 auto 14px', 'text-align:center'].every((x) => box.decls.includes(x)));
  record('C9 exactly one RDDWELCOME10', P.COUPON_AFTER_CONTENT.split('RDDWELCOME10').length === 2);
});

test('D. WCAG contrast calculations and gates', async () => {
  const s = seam().api;
  const c = (a, b) => Number(s.contrastRatio(a, b).toFixed(2));
  record('D1 sanity: black on white = 21', c('#000000', '#ffffff') === 21);
  record('D2 sanity: identical colours = 1', c('#ffffff', '#ffffff') === 1);
  record('D3 sanity: #777777 on white = 4.48 (known sub-AA)', c('#777777', '#ffffff') === 4.48);
  const gates = s.verifyContrast();
  record('D4 verifyContrast returns 9 gates, all >= their minimum', gates.length === 9 && gates.every((g) => g.ratio >= g.minimum));
  // the script reports 3 decimals (e.g. 4.924); compare at 2 decimals, and also check the raw >= min
  const get = (frag) => gates.find((g) => g.label.includes(frag));
  const r2 = (g) => Number(g.ratio.toFixed(2));
  record('D5 CTA white on #be5800 = 4.58 (>=4.5)', r2(get('CTA text on fill')) === 4.58, `raw ${get('CTA text on fill').ratio}`);
  record('D6 hover white on #a64c08 = 5.74', r2(get('hover text on hover fill')) === 5.74, `raw ${get('hover text on hover fill').ratio}`);
  record('D7 eyebrow #ba5100 on white = 4.92', r2(get('Eyebrow')) === 4.92, `raw ${get('Eyebrow').ratio}`);
  record('D8 coupon #ba5100 on #fff8f0 = 4.67', r2(get('on #fff8f0')) === 4.67, `raw ${get('on #fff8f0').ratio}`);
  await expectStop('D9 gate refuses the original white on #f47c20 (2.71)', () => s.contrast('orig CTA', '#ffffff', '#f47c20', 4.5), /2\.7\d*:1, below 4\.5/);
  await expectStop('D10 gate refuses #bd5600 on #fff8f0 (the v5 eyebrow colour on the coupon box, 4.44)', () => s.contrast('v5 eyebrow on coupon', '#bd5600', '#fff8f0', 4.5), /4\.4\d*:1, below 4\.5/);
});

test('E. negative: ids, triggers, coupon, structure, form identity', async () => {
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
  await expectStop('E10 list routing changed (SgePwp -> other)', run((d) => { d.steps[0].columns[0].rows[4].blocks[0].action.properties.list_id = 'ZZZZZZ'; }), /list routing/);
  await expectStop('E11 coupon code text altered (RDDWELCOME10 -> RDDWELCOME11)', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('>RDDWELCOME10<', '>RDDWELCOME11<'); }), /exactly one RDDWELCOME10/);
  await expectStop('E12 coupon CSS altered (nowrap removed)', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('white-space:nowrap;', ''); }), /Coupon content is not exactly the pinned pre-image/);
  await expectStop('E13 coupon weight already 700 (partially applied by someone)', run((d) => { const b = d.steps[1].columns[0].rows[0].blocks[0]; b.properties.content = b.properties.content.replace('font-weight:800;letter-spacing:1px', 'font-weight:700;letter-spacing:1px'); }), /Coupon content is not exactly the pinned pre-image/);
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
  // Unmodified source (real pin): a synthetic Live must be rejected.
  await expectStop('F1 real hard pin rejects any Live whose SHA differs', () => baseline.api.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(DRAFT))), /Live version SHA-256 differs from the hard-pinned/);
  const s = seam().api;
  const l2 = clone(LIVE); l2.steps[0].columns[0].rows[0].blocks[0].properties.content = 'SYNTHETIC LIVE (edited by someone)';
  await expectStop('F2 pin rejects a one-field Live edit', () => s.buildDraftOnlyDefinition(defOf(l2, clone(DRAFT))), /Live version SHA-256 differs/);
  const l3 = clone(LIVE); l3.triggers[0].properties = { x: 1 };
  await expectStop('F3 pin rejects a Live trigger edit', () => s.buildDraftOnlyDefinition(defOf(l3, clone(DRAFT))), /Live version SHA-256 differs/);
  record('F4 real Live pin literal in the script equals the recorded 28 Oct value', baseline.api.EXPECTED_LIVE_SHA256 === REAL_LIVE_PIN);
  const plan = s.buildDraftOnlyDefinition(defOf(clone(LIVE), clone(DRAFT)));
  record('F5 builder returns Live untouched in the outgoing payload', eq(plan.definition.versions[0], LIVE));
});

test('G. approval gate, argument validation, request allowlist', async () => {
  const fp = fpOf(LIVE, DRAFT);
  const ok = (argv) => () => seam(argv).api.validateArguments();
  const pass = async (name, argv) => { try { seam(argv).api.validateArguments(); record(name, true); } catch (e) { record(name, false, e.message); } };
  await pass('G1 no flags (default dry-run) accepted', []);
  await pass('G2 explicit --dry-run accepted', ['--dry-run']);
  await pass('G3 full apply argument set accepted by the validator', applyArgv(fp));
  await expectStop('G4 --apply-draft alone refused', ok(['--apply-draft']), /requires --approval=/);
  await expectStop('G5 --apply-draft with wrong approval refused', ok(['--apply-draft', '--approval=UK3NkL:29241340:brand-orange-v5']), /requires --approval=/);
  await expectStop('G6 v5 token cannot be reused', ok(applyArgv(fp).map((a) => a.startsWith('--approval=') ? '--approval=UK3NkL:29241340:brand-orange-v5' : a)), /requires --approval=/);
  await expectStop('G7 approval token in dry-run mode refused', ok([`--approval=${APPROVAL}`]), /not accepted in dry-run/);
  await expectStop('G8 --apply-draft + --dry-run mutually exclusive', ok(['--apply-draft', '--dry-run']), /mutually exclusive/);
  for (const flag of ['--expect-draft-sha256', '--expect-privacy-sha256', '--expect-live-sha256', '--expect-draft-updated-at']) {
    await expectStop(`G9 apply without ${flag} refused`, ok(applyArgv(fp).filter((a) => !a.startsWith(flag + '='))), new RegExp(`requires ${flag}`));
  }
  await expectStop('G10 malformed SHA-256 refused', ok(applyArgv(fp).map((a) => a.startsWith('--expect-draft-sha256=') ? '--expect-draft-sha256=xyz' : a)), /64-character lowercase hex/);
  await expectStop('G11 unknown argument refused', ok(['--force']), /Unknown command-line arguments/);
  await expectStop('G12 --publish refused as unknown', ok(['--publish']), /Unknown command-line arguments/);

  // request allowlist: nothing denied may reach the (fake) network
  const dry = seam([], () => ({ status: 200, data: {} }));
  const before = dry.io.log.httpCalls.length;
  await expectStop('G13 PATCH in dry-run mode refused before any request', () => dry.api.apiRequest('PATCH', 'forms/UK3NkL', 'k', {}), /dry-run mode/);
  await expectStop('G14 non-allowlisted GET refused', () => dry.api.apiRequest('GET', 'forms/OTHER?fields[form]=id', 'k'), /not allowlisted/);
  await expectStop('G15 GET form with broader fields refused', () => dry.api.apiRequest('GET', 'forms/UK3NkL?fields[form]=id,definition,extra', 'k'), /not allowlisted/);
  for (const m of ['POST', 'PUT', 'DELETE']) await expectStop(`G16 ${m} refused`, () => dry.api.apiRequest(m, 'forms/UK3NkL', 'k', {}), /not allowlisted/);
  await expectStop('G17 form-actions/publish path refused', () => dry.api.apiRequest('POST', 'form-actions/publish', 'k', {}), /not allowlisted/);
  await expectStop('G18 PATCH to a different form refused', () => dry.api.apiRequest('PATCH', 'forms/OTHER', 'k', {}), /not allowlisted/);
  const noApprovalApply = seam(['--apply-draft'], () => ({ status: 200, data: {} }));
  await expectStop('G19 PATCH with --apply-draft but no approval refused at the transport layer', () => noApprovalApply.api.apiRequest('PATCH', 'forms/UK3NkL', 'k', {}), /exact scoped approval token/);
  record('G20 zero requests reached the fake network for all refused calls', dry.io.log.httpCalls.length === before && noApprovalApply.io.log.httpCalls.length === 0);
});

test('H. end-to-end flows against a synthetic in-memory Klaviyo', async () => {
  const fp = fpOf(LIVE, DRAFT);
  const allowedPaths = [
    '/api/forms/UK3NkL?fields[form]=id,name,status,ab_test,created_at,updated_at,definition',
    '/api/form-versions/29241340?fields[form-version]=id,status,updated_at',
    '/api/forms/UK3NkL',
  ];
  const audit = (name, ctx) => {
    const bad = ctx.io.log.httpCalls.filter((c) => c.hostname !== 'a.klaviyo.com' || !allowedPaths.includes(c.path) || !['GET', 'PATCH'].includes(c.method));
    record(name, bad.length === 0, bad.length ? JSON.stringify(bad.map((b) => `${b.method} ${b.path}`)) : `${ctx.io.log.httpCalls.length} request(s), all allowlisted`);
  };
  const noKeyLeak = (name, ctx) => record(name, !ctx.io.log.out.some((l) => l.includes('pk_SYNTHETIC')) && ctx.io.log.httpCalls.every((c) => c.headers.Authorization === 'Klaviyo-API-Key pk_SYNTHETIC_DUMMY_KEY_NOT_REAL'));

  // H1 dry-run
  {
    const st = makeServer(LIVE, DRAFT); const ctx = seam([], st.handle);
    await ctx.api.main();
    const out = ctx.io.log.out.join('\n');
    record('H1 dry-run: 0 PATCH, 2 GETs, server state unchanged', st.patches === 0 && st.formGets === 1 && st.versionGets === 1 && eq(st.draft, DRAFT) && eq(st.live, LIVE), st.calls.join(' ; ').slice(0, 110));
    record('H2 dry-run: prints fingerprints, 9-leaf list, "no Klaviyo write"', out.includes(fp.draftSha256) && out.includes(fp.privacySha256) && out.includes(fp.liveSha256) && out.includes('9. steps.1.columns.0.rows.0.blocks.0.properties.content') && out.includes('no Klaviyo write was attempted'));
    record('H3 dry-run: in-memory backup created via exclusive create, none on real disk', [...ctx.io.files.keys()].length === 1 && ctx.io.log.fsCalls.some((c) => c[0] === 'write' && /v6-dry-run-snapshot/.test(c[1])));
    record('H4 dry-run prints contrast results', /4\.58:1 #ffffff on #be5800/.test(out));
    audit('H5 dry-run request audit', ctx); noKeyLeak('H6 dry-run: key only in Authorization header, never printed', ctx);
    record('H7 request timeout configured (30s)', ctx.io.log.timeouts.length > 0 && ctx.io.log.timeouts.every((t) => t === 30000));
  }
  // H8 apply success
  {
    const st = makeServer(LIVE, DRAFT); const ctx = seam(applyArgv(fp), st.handle);
    await ctx.api.main();
    const out = ctx.io.log.out.join('\n');
    const patch = st.patchBodies[0];
    record('H8 apply: exactly 1 PATCH, 5 GETs (2 reads, recheck, post-write)', st.patches === 1 && st.formGets === 3 && st.versionGets === 2, st.calls.map((c) => c.split(' ')[0] + (c.includes('form-versions') ? ':ver' : '')).join(','));
    record('H9 apply: PATCH body targets form UK3NkL with both versions, Live unchanged', patch.data.id === 'UK3NkL' && patch.data.type === 'form' && patch.data.attributes.definition.versions.length === 2 && eq(patch.data.attributes.definition.versions.find((v) => v.status === 'live'), LIVE));
    record('H10 apply: stored Draft differs from original in exactly 9 leaves', ctx.api.diffLeafPaths(DRAFT, st.draft).length === 9);
    record('H11 apply: success banner, nothing published', out.includes('DRAFT PATCH VERIFIED') && out.includes('Nothing was published'));
    record('H12 apply: pre-PATCH backup written (exclusive) before the PATCH', ctx.io.log.fsCalls.some((c) => /pre-cta-be5800-v6/.test(c[1])) && st.calls.indexOf('PATCH /api/forms/UK3NkL') > 3);
    record('H13 apply: server Live untouched, privacy block untouched', eq(st.live, LIVE) && ctx.api.privacyBlock(st.draft).properties.content === SYNTH_PRIVACY);
    audit('H14 apply request audit (only 2 GET shapes + 1 PATCH, host a.klaviyo.com)', ctx); noKeyLeak('H15 apply: key not printed', ctx);
    record('H16 no publish/unpublish/duplicate/delete call possible: methods used', ctx.io.log.httpCalls.every((c) => c.method === 'GET' || c.method === 'PATCH') && ctx.io.log.httpCalls.filter((c) => c.method === 'PATCH').length === 1);
  }
  // refusals: zero PATCH
  const refuse = async (name, argvMut, stateOpts, pattern, mutDraft) => {
    const d = clone(DRAFT); if (mutDraft) mutDraft(d);
    const st = makeServer(LIVE, d, stateOpts || {});
    const ctx = seam(argvMut ? argvMut(applyArgv(fp)) : applyArgv(fp), st.handle);
    await expectStop(`${name}`, () => ctx.api.main(), pattern);
    record(`${name} -> zero PATCH sent`, st.patches === 0, `${st.calls.length} request(s)`);
  };
  await refuse('H17 drift: Draft sha differs from reviewed (unrelated colour edited in editor)', null, null, /--expect-draft-sha256 mismatch.*changed since review/, (d) => { d.styles.close_button.color = '#000000'; });
  await refuse('H18 drift: privacy block edited since review', (a) => a, null, /--expect-(draft|privacy)-sha256 mismatch/, (d) => { d.steps[0].columns[0].rows[5].blocks[0].properties.content += ' '; });
  await refuse('H19 drift: privacy hash flag wrong', (a) => a.map((x) => x.startsWith('--expect-privacy-sha256=') ? `--expect-privacy-sha256=${'0'.repeat(64)}` : x), null, /--expect-privacy-sha256 mismatch/);
  await refuse('H20 drift: Draft updated_at differs from reviewed', (a) => a.map((x) => x.startsWith('--expect-draft-updated-at=') ? '--expect-draft-updated-at=2026-10-29T00:00:00+00:00' : x), null, /--expect-draft-updated-at mismatch/);
  await refuse('H21 Live fingerprint flag wrong', (a) => a.map((x) => x.startsWith('--expect-live-sha256=') ? `--expect-live-sha256=${'1'.repeat(64)}` : x), null, /--expect-live-sha256 mismatch/);
  await refuse('H22 concurrent edit between initial read and pre-PATCH re-read (Draft changed)', null, { onFormGet: (st, n) => { if (n === 2) st.draft.styles.close_button.color = '#123456'; } }, /changed between the initial read and the pre-PATCH re-read/);
  await refuse('H23 concurrent save between reads (only version updated_at moved)', null, { onVersionGet: (st, n) => { if (n === 2) st.draftUpdatedAt = '2026-10-29T02:00:00+00:00'; } }, /changed between the initial read and the pre-PATCH re-read/);
  await refuse('H24 Live changed between reads', null, { onFormGet: (st, n) => { if (n === 2) st.live.styles.synthetic = false; } }, /Live version SHA-256 differs|changed between/);
  await refuse('H25 triggers changed server-side before apply', null, null, /--expect-draft-sha256 mismatch|triggers mismatch/, (d) => { d.triggers[1].properties.seconds = 9; });
  // transport failure + post-write verification
  {
    const st = makeServer(LIVE, DRAFT, { patchStatus: 500 }); const ctx = seam(applyArgv(fp), st.handle);
    await expectStop('H26 PATCH HTTP 500 stops', () => ctx.api.main(), /Draft PATCH failed with HTTP 500/);
    record('H27 PATCH 500: exactly one attempt, no retry, no fallback endpoint, no post-GET', st.patches === 1 && st.formGets === 2);
  }
  {
    const st = makeServer(LIVE, DRAFT, { normalize: (s) => { s.draft.steps[0].columns[0].rows[5].blocks[0].properties.content = '<p>normalised Privacy Policy</p>'; } });
    const ctx = seam(applyArgv(fp), st.handle);
    await expectStop('H28 server re-normalises Draft after write -> verification fails loudly', () => ctx.api.main(), /PATCH WAS SENT but stored Draft differs/);
  }
  {
    const st = makeServer(LIVE, DRAFT, { normalize: (s) => { s.live.styles.synthetic = 'changed'; } });
    const ctx = seam(applyArgv(fp), st.handle);
    await expectStop('H29 Live changed by the write -> verification fails loudly', () => ctx.api.main(), /PATCH WAS SENT and Live now differs/);
  }
  {
    const st = makeServer(LIVE, DRAFT); const ctx = seam([`--approval=${APPROVAL}`], st.handle);
    await expectStop('H30 dry-run with an approval token stops before any request', () => ctx.api.main(), /not accepted in dry-run/);
    record('H31 ...and zero requests were made', ctx.io.log.httpCalls.length === 0);
  }
  {
    const st = makeServer(LIVE, DRAFT); const ctx = baseline.api; // unmodified source: real Live pin
    const c2 = load({ argv: [], serverHandle: st.handle });
    await expectStop('H32 dry-run against synthetic Live with the REAL pin stops (Live protection in the main flow)', () => c2.api.main(), /Live version SHA-256 differs/);
    record('H33 ...with zero PATCH', st.patches === 0);
  }
  {
    const st = makeServer(LIVE, DRAFT, { onFormGet: () => {} }); st.handle = ((orig) => (call) => { const r = orig(call); if (call.path.startsWith('/api/forms/UK3NkL?')) r.data.data.attributes.status = 'draft'; return r; })(st.handle);
    const ctx = seam([], st.handle);
    await expectStop('H34 form overall status not live -> stop', () => ctx.api.main(), /overall status live/);
  }
  {
    const st = makeServer(LIVE, DRAFT); st.handle = ((orig) => (call) => { const r = orig(call); if (call.path.startsWith('/api/forms/UK3NkL?')) r.data.data.attributes.ab_test = true; return r; })(st.handle);
    const ctx = seam([], st.handle);
    await expectStop('H35 form A/B test enabled -> stop', () => ctx.api.main(), /A\/B-tested forms/);
  }
  {
    const st = makeServer(LIVE, DRAFT); st.handle = ((orig) => (call) => { const r = orig(call); if (call.path.startsWith('/api/forms/UK3NkL?')) r.data.data.attributes.name = 'Other form'; return r; })(st.handle);
    const ctx = seam([], st.handle);
    await expectStop('H36 form name mismatch -> stop', () => ctx.api.main(), /Expected form name/);
  }
  {
    const st = makeServer(LIVE, DRAFT); st.handle = ((orig) => (call) => { if (call.path.startsWith('/api/form-versions/')) return { status: 200, data: { data: { id: '29241340', type: 'form-version', attributes: { status: 'live', updated_at: 'x' } } } }; return orig(call); })(st.handle);
    const ctx = seam([], st.handle);
    await expectStop('H37 form-version is not a draft -> stop', () => ctx.api.main(), /not a draft/);
  }
  {
    const st = makeServer(LIVE, DRAFT); st.handle = ((orig) => (call) => (call.path.startsWith('/api/form-versions/') ? { status: 403, data: {} } : orig(call)))(st.handle);
    const ctx = seam([], st.handle);
    await expectStop('H38 form-version GET HTTP 403 -> stop (no write path reached)', () => ctx.api.main(), /Form-version GET failed with HTTP 403/);
    record('H39 ...with zero PATCH', st.patches === 0);
  }
});

// ========================================================================= run
(async () => {
  // integrity gate FIRST: refuse to test a different file
  const sha = sha256(fs.readFileSync(SCRIPT, 'utf8'));
  if (sha !== EXPECTED_SCRIPT_SHA) { console.error(`ABORT: script SHA-256 ${sha} != approved ${EXPECTED_SCRIPT_SHA}`); process.exit(2); }
  console.log(`script sha256 verified: ${sha}\n`);
  for (const t of tests) {
    console.log(`\n--- ${t.name}`);
    try { await t.fn(); } catch (e) { record(`${t.name} (harness error)`, false, e.stack.split('\n').slice(0, 3).join(' | ')); }
  }
  const failed = results.filter((r) => !r.pass);
  console.log(`\nTOTAL ${results.length}  PASS ${results.length - failed.length}  FAIL ${failed.length}`);
  if (failed.length) { console.log('FAILED:'); failed.forEach((f) => console.log(`  - ${f.name} [${f.detail || ''}]`)); }
  const shaAfter = sha256(fs.readFileSync(SCRIPT, 'utf8'));
  console.log(`script sha256 after tests: ${shaAfter} ${shaAfter === EXPECTED_SCRIPT_SHA ? '(unchanged)' : '(CHANGED!)'}`);
  process.exitCode = failed.length ? 1 : 0;
})();
