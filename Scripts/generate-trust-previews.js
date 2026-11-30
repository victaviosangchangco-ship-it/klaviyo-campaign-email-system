// Generates before/after Trust Benefits previews for RDD, SS, SC using the
// REAL current component files + REAL brand config (not a stale historical
// output, not invented data) — isolates exactly the icon change by rendering
// the same component twice: once with brand.trust.items' real icon field
// stripped (the prior glyph-only behaviour) and once as config stands today.
'use strict';

const fs = require('fs');
const path = require('path');

const { loadBrandConfig, REPO_ROOT } = require('../platform/common/config');
const { buildBrandTokens, buildTrustTokens } = require('../platform/render/renderer');
const { substitute, stripDescriptiveComments } = require('../platform/render/tokens');

const OUT_DIR = path.join(REPO_ROOT, 'Trust-Benefits-UI-Upgrade-2026-11', 'Previews');
fs.mkdirSync(OUT_DIR, { recursive: true });

function componentFile(code) {
  const variant = path.join(REPO_ROOT, 'Components', `trust-strip.${code.toLowerCase()}.html`);
  return fs.existsSync(variant) ? variant : path.join(REPO_ROOT, 'Components', 'trust-strip.html');
}

function renderTrustStrip(brand, { withIcons }) {
  const compPath = componentFile(brand.code);
  let raw = fs.readFileSync(compPath, 'utf8').replace(/\r\n?/g, '\n');
  raw = stripDescriptiveComments(raw);

  const brandForRender = withIcons
    ? brand
    : { ...brand, trust: { ...brand.trust, items: brand.trust.items.map((i) => ({ ...i, icon: undefined })) } };

  const tokens = { ...buildBrandTokens(brandForRender), ...buildTrustTokens(brandForRender) };
  return substitute(raw, tokens, { allowUnknownEmpty: true, componentName: `trust-strip.${brand.code}` });
}

function wrapPage(title, bodyHtml) {
  return `<!doctype html>
<html>
<head><meta charset="utf-8" /><title>${title}</title></head>
<body style="margin:0; padding:0;">
${bodyHtml}
</body>
</html>
`;
}

const results = [];
for (const code of ['RDD', 'SS', 'SC']) {
  const brand = loadBrandConfig(code);
  const before = renderTrustStrip(brand, { withIcons: false });
  const after = renderTrustStrip(brand, { withIcons: true });

  const beforePath = path.join(OUT_DIR, `${code}-trust-benefits-BEFORE.html`);
  const afterPath = path.join(OUT_DIR, `${code}-trust-benefits-AFTER.html`);
  fs.writeFileSync(beforePath, wrapPage(`${code} Trust Benefits — BEFORE (legacy glyphs)`, before));
  fs.writeFileSync(afterPath, wrapPage(`${code} Trust Benefits — AFTER (professional icons)`, after));

  const comparePath = path.join(OUT_DIR, `${code}-trust-benefits-COMPARE.html`);
  fs.writeFileSync(
    comparePath,
    wrapPage(
      `${code} Trust Benefits UI Upgrade — Before / After`,
      `<table width="100%" cellpadding="0" cellspacing="0"><tr>
        <td width="50%" valign="top" style="border-right:4px solid #ddd;">
          <p style="font:bold 14px Arial; text-align:center; padding:12px; background:#f0f0f0; margin:0;">BEFORE — legacy glyph</p>
          ${before}
        </td>
        <td width="50%" valign="top">
          <p style="font:bold 14px Arial; text-align:center; padding:12px; background:#f0f0f0; margin:0;">AFTER — professional icon</p>
          ${after}
        </td>
      </tr></table>`
    )
  );

  results.push({ code, beforePath, afterPath, comparePath });
}

console.log(JSON.stringify(results, null, 2));
