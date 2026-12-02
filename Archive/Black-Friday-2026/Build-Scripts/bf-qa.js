// LOCAL QA for the 14 Nov 21-30 Black Friday drafts: static checks, live link/image checks, desktop+mobile renders.
// Usage: node Black-Friday-2026/Build-Scripts/bf-qa.js [--no-render] [--no-links]
'use strict';
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const ROOT = path.resolve(__dirname, '..', '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'Black-Friday-2026/Reports/data/bf2026-build-manifest.json'), 'utf8')).filter((m) => !process.env.BF_ONLY || m.key === process.env.BF_ONLY);
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'Black-Friday-2026/Reports/data/bf2026-nov21-30-selection.json'), 'utf8'));
const OUT = path.join(ROOT, 'Black-Friday-2026/Reports/Visual-Reviews/BF-Nov21-30');
fs.mkdirSync(OUT, { recursive: true });
const NO_RENDER = process.argv.includes('--no-render'), NO_LINKS = process.argv.includes('--no-links');

const CODES = { RDD: { early: 'RDDEARLY26', bf: 'RDDBF26' }, SS: { early: 'SSEARLY26', bf: 'SSBF26' }, SC: { early: 'SCEARLY26', bf: 'SCBF26' } };
const RULES = {
  // [mustContainEarly, mustContainBf, mayContainEarly, mayContainBf]
  '1121-EA': { early: true, bf: false, mayEarly: true, mayBf: false, text: [/21(?:&ndash;| to |–| and )22 November|21 and 22 November|today and tomorrow/i] },
  '1121-PREVIEW': { early: false, bf: true, mayEarly: false, mayBf: true, text: [/23 November/i, /not active yet|nothing to redeem|not yet|hold onto it|starts on 23 November/i] },
  '1124': { early: false, bf: true, mayEarly: false, mayBf: true, text: [/1 December/i] },
  '1127': { early: false, bf: true, mayEarly: false, mayBf: true, text: [/1 December/i] },
  '1130': { early: false, bf: true, mayEarly: false, mayBf: true, text: [/1 December/i, /tomorrow/i] },
};

async function check(url) {
  for (let i = 0; i < 2; i++) {
    try { const r = await fetch(url, { redirect: 'follow' }); const ct = r.headers.get('content-type') || ''; try { await r.body.cancel(); } catch (e) { /* */ } return { status: r.status, ct }; } catch (e) { if (i) return { status: 0, ct: '', err: e.message }; }
  }
}
async function pool(items, n, fn) { const out = new Array(items.length); let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } })); return out; }

(async () => {
  const report = [];
  const allUrls = new Map();
  for (const m of manifest) {
    const html = fs.readFileSync(path.join(ROOT, m.file), 'utf8');
    const issues = []; const notes = [];
    const body = html.slice(html.indexOf('<body'));
    const textOnly = body.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&zwnj;|&#\d+;/g, ' ').replace(/&ndash;/g, '–').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
    // structure
    const tOpen = (html.match(/<table\b/gi) || []).length, tClose = (html.match(/<\/table>/gi) || []).length;
    if (tOpen !== tClose) issues.push(`table tags unbalanced (${tOpen} open / ${tClose} close)`);
    const trO = (html.match(/<tr\b/gi) || []).length, trC = (html.match(/<\/tr>/gi) || []).length; if (trO !== trC) issues.push(`tr tags unbalanced (${trO}/${trC})`);
    const tdO = (html.match(/<td\b/gi) || []).length, tdC = (html.match(/<\/td>/gi) || []).length; if (tdO !== tdC) issues.push(`td tags unbalanced (${tdO}/${tdC})`);
    const divO = (html.match(/<div\b/gi) || []).length, divC = (html.match(/<\/div>/gi) || []).length; if (divO !== divC) issues.push(`div tags unbalanced (${divO}/${divC})`);
    // forbidden strings
    for (const bad of [/localhost/i, /127\.0\.0\.1/, /file:\/\//i, /[A-Z]:\\Users/, /\\Desktop\\/, /href="#"/, /href=""/]) if (bad.test(html)) issues.push('forbidden pattern ' + bad);
    if (/HERO BANNER PENDING|FINAL ARTWORK TO FOLLOW|\[DRAFT/i.test(textOnly) && m.banner) issues.push('draft/placeholder text still visible');
    if (!m.banner) notes.push('HERO BANNER MISSING (no finalized banner supplied) - placeholder block present');
    // banner
    if (m.banner && !html.includes(`src="${m.banner}"`)) issues.push('expected banner URL not found in hero');
    // products
    const skus = [...html.matchAll(/data-sku="([^"]+)"/g)].map((x) => x[1]);
    const expected = sel.emails.find((e) => e.key === m.key).products.map((p) => p.sku);
    if (skus.length !== 20) issues.push(`product cards = ${skus.length}, expected 20`);
    if (new Set(skus).size !== skus.length) issues.push('duplicate product SKU inside email');
    if (JSON.stringify([...skus].sort()) !== JSON.stringify([...expected].sort())) issues.push('rendered SKUs differ from selection file');
    const prices = [...html.matchAll(/(?:AUD )?\$(\d[\d,]*\.\d{2})/g)].map((x) => Number(x[1].replace(',', '')));
    if (prices.some((p) => p < 10)) issues.push('price under $10 rendered: ' + prices.filter((p) => p < 10).join(','));
    // compliance / codes
    const brand = m.brand; const rule = RULES[m.key.replace(/^[A-Z]+-/, '')];
    const hasEarly = textOnly.includes(CODES[brand].early), hasBf = textOnly.includes(CODES[brand].bf);
    if (rule.early && !hasEarly) issues.push('early code missing'); if (!rule.mayEarly && hasEarly) issues.push('EARLY code shown in a non-early email');
    if (rule.bf && !hasBf) issues.push('BF code missing'); if (!rule.mayBf && hasBf) issues.push('BF code shown in the early-access email');
    for (const rx of rule.text) if (!rx.test(textOnly)) issues.push('required date/validity wording missing: ' + rx);
    if (brand !== 'RDD' ? false : /stack|EGC001/i.test(textOnly)) issues.push('mentions Stack');
    if (/(^|[^0-9])5% off|automatic|site-?wide/i.test(textOnly)) issues.push('mentions 5% / automatic discount');
    if (/welcome|first order|\$20 off|JOIN/i.test(textOnly)) issues.push('mentions welcome discount');
    if (brand === 'SC' && /countdown|hurry|last chance|don't miss|act now|limited time/i.test(textOnly.replace(/no countdown/i, ''))) issues.push('SC pressure wording');
    // compliance elements
    if (!/\{%\s*unsubscribe_link\s*%\}|\{\{\s*unsubscribe/i.test(html)) issues.push('unsubscribe variable missing');
    if (!/privacy/i.test(html)) issues.push('privacy link missing');
    // urls
    const urls = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((x) => x[1]);
    for (const u of urls) allUrls.set(u, (allUrls.get(u) || new Set()).add(m.key));
    const insecure = [...html.matchAll(/(?:src|href)="(http:\/\/[^"]+)"/g)]; if (insecure.length) issues.push('http (non-https) URLs: ' + insecure.length);
    report.push({ key: m.key, brand, file: m.file, banner: m.banner, products: skus.length, issues, notes, bytes: html.length, urlCount: urls.length });
  }

  // live link/image checks (unique)
  let linkBad = [];
  if (!NO_LINKS) {
    const list = [...allUrls.keys()].filter((u) => !/unsubscribe/i.test(u));
    console.log('checking', list.length, 'unique URLs...');
    const res = await pool(list, 10, async (u) => ({ u, r: await check(u) }));
    linkBad = res.filter((x) => x.r.status !== 200);
    for (const b of linkBad) for (const k of allUrls.get(b.u)) report.find((r) => r.key === k).issues.push(`URL not 200 (${b.r.status}): ${b.u}`);
    console.log('URLs checked:', res.length, 'non-200:', linkBad.length);
    linkBad.forEach((b) => console.log('   BAD', b.r.status, b.u));
  }

  // renders
  if (!NO_RENDER) {
    const browser = await puppeteer.launch({ headless: 'new' });
    for (const m of manifest) {
      const r = report.find((x) => x.key === m.key); const file = 'file:///' + path.join(ROOT, m.file).replace(/\\/g, '/');
      const page = await browser.newPage();
      for (const [name, w] of [['desktop-700', 700], ['mobile-375', 375]]) {
        await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
        await page.goto(file, { waitUntil: 'networkidle0', timeout: 60000 });
        const info = await page.evaluate(() => {
          const imgs = [...document.images]; const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.src.startsWith('http')).map((i) => i.src);
          const hero = document.querySelector('img.hero-img'); const hr = hero ? hero.getBoundingClientRect() : null;
          return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, broken, hero: hr ? { w: Math.round(hr.width), h: Math.round(hr.height), nw: hero.naturalWidth, nh: hero.naturalHeight } : null, height: document.documentElement.scrollHeight };
        });
        await page.screenshot({ path: path.join(OUT, `${m.key}-${name}.png`), fullPage: true });
        r[name] = info;
        if (info.sw > info.cw + 1) r.issues.push(`${name}: horizontal overflow (scrollWidth ${info.sw} > ${info.cw})`);
        if (info.broken.length) r.issues.push(`${name}: ${info.broken.length} broken image(s)`);
        if (info.hero && Math.abs(info.hero.w / info.hero.h - info.hero.nw / info.hero.nh) > 0.02) r.issues.push(`${name}: hero aspect distorted`);
      }
      await page.close();
    }
    await browser.close();
  }
  let toWrite = report;
  if (process.env.BF_ONLY) { // single-campaign re-check: merge into the existing full results
    const prev = JSON.parse(fs.readFileSync(path.join(ROOT, 'Black-Friday-2026/Reports/data/bf2026-qa-results.json'), 'utf8'));
    toWrite = prev.map((r) => report.find((x) => x.key === r.key) || r);
  }
  fs.writeFileSync(path.join(ROOT, 'Black-Friday-2026/Reports/data/bf2026-qa-results.json'), JSON.stringify(toWrite, null, 1));
  for (const r of report) console.log(`${r.issues.length ? 'FAIL' : 'PASS'}  ${r.key.padEnd(17)} cards=${r.products} ${r.issues.length ? '\n     - ' + r.issues.join('\n     - ') : ''}${r.notes.length ? '\n     * ' + r.notes.join('; ') : ''}`);
})().catch((e) => { console.error('QA FAILED:', e.stack); process.exitCode = 1; });
