'use strict';
// FRG Monthly Deals production library (data driven). Email-safe: tables + inline CSS. No calc(), no inline-table.
// Price, RRP and % label are copied VERBATIM from data/monthly-deals.json (Bruce's workbook). Nothing is calculated here.
// Status OK   -> real values shown. Status HOLD/EXCLUDE -> pink placeholders only; the real values are never rendered as customer copy.
const fs = require('fs');
const path = require('path');
const base = require('./lib-base.js');
const { ph, PH_STYLE, headerRDD, headerSS, headerSC, footerRDD, footerSS, footerSC, FONTS_LINK } = base;
const D = require('./product-data.json');
const DATA = require('./data/monthly-deals.json');
const HOSTED_FILE = path.join(__dirname, 'data', 'hosted-assets.json');
const HOSTED = fs.existsSync(HOSTED_FILE) ? JSON.parse(fs.readFileSync(HOSTED_FILE, 'utf8')) : { labels: {}, heroes: {} };

const IT = {};
DATA.items.forEach((i) => { IT[i.sku] = i; });
const tidy = (n) => n.replace(/(\S)- /g, '$1 - ').replace(/\s+/g, ' ').trim(); // plain hyphens only, no en or em dashes introduced

// A product for rendering. brand products come from the verified catalogue snapshot; `it` is the workbook row (if any).
function prod(brand, sku, { variant = '' } = {}) {
  const p = D[brand][sku];
  if (!p || p.error) throw new Error('missing product ' + brand + ' ' + sku);
  const it = IT[sku] || null;
  const key = variant ? sku + ':' + variant : sku;
  // A baked % label image is used only when the label claim is not withheld (labelOk is set only under website price authority; absent means as before).
  const baked = it && it.status === 'OK' && it.labelOk !== false ? HOSTED.labels[key] || null : null;
  return { sku, brand, name: tidy(p.name), url: p.url, img: baked || p.local[0].source, plainImg: p.local[0].source, baked: !!baked, it, ok: !!(it && it.status === 'OK') };
}
const isOK = (p) => p && p.it && p.it.status === 'OK';

const PH = {
  pct: () => ph('XX% OFF', 'pct_off'),
  pctShort: () => ph('XX%', 'pct_off'),
  rrp: () => ph('[REF PRICE]', 'rrp_strike'),
  deal: () => ph('[ON HOLD]', 'deal_price'),
  month: () => ph('[MONTH]', 'month'),
  end: () => ph('[END DATE]', 'offer_end'),
  conditions: (t) => ph(t, 'desk_conditions'),
};
const real = (text, field) => `<span data-field="${field}">${text}</span>`;
const RO = (txt) => `<div class="ro" style="padding:0 0 6px 0;"><span style="display:inline-block;border:1px dashed #d6007e;background:#ffffff;color:#d6007e;font:700 10px/1.3 Arial,Helvetica,sans-serif;letter-spacing:.4px;padding:3px 7px;">REVIEW ONLY: ${txt}</span></div>`;
// Review-only note explaining why an item is on hold. Never ships.
function holdNote(p) {
  const it = p.it;
  // Price verified but a discount claim is withheld (website price authority): a review-only tag, never shipped.
  if (it && it.status === 'OK' && (it.labelOk === false || it.strikeOk === false)) {
    const parts = [it.strikeOk === false ? 'REFERENCE PRICE WITHHELD' : '', it.labelOk === false ? `% LABEL WITHHELD (list ${it.label}% vs visible ${it.rrpImpliedPct == null ? 'n/a' : it.rrpImpliedPct + '%'})` : ''].filter(Boolean).join(', ');
    return `<div class="ro" style="padding:6px 8px 8px 8px;"><span style="display:inline-block;border:1px dashed #d6007e;background:#ffffff;color:#d6007e;font:700 10px/1.3 Arial,Helvetica,sans-serif;padding:3px 6px;">CLAIM PENDING: ${parts}</span></div>`;
  }
  if (!it || it.status === 'OK') return '';
  const parts = it.reasons.map((r) => r.split(':')[0].replace(/_/g, ' ')).join(', ');
  const nums = it.live ? `list ${it.dealText}, live ${'$' + it.live.price.toFixed(2)}` : `list ${it.dealText}`;
  return `<div class="ro" style="padding:6px 8px 8px 8px;"><span style="display:inline-block;border:1px dashed #d6007e;background:#ffffff;color:#d6007e;font:700 10px/1.3 Arial,Helvetica,sans-serif;padding:3px 6px;">ON HOLD: ${parts}. ${nums}</span></div>`;
}

function doc({ title, preheader, bodyBg, innerBg, legend, fonts = '', body }) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>${title}</title>
${fonts}
<style>
  html,body{margin:0;padding:0;}
  body{background:${bodyBg};-webkit-text-size-adjust:100%;}
  img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;}
  table{border-collapse:collapse;}
  a{text-decoration:none;}
  .legend{font:600 11px/1.5 Arial,Helvetica,sans-serif;background:#111;color:#fff;text-align:center;padding:9px 14px;}
  .legend .ph{background:#fff;color:#d6007e;padding:0 4px;}
  @media only screen and (max-width:520px){
    .container{width:100%!important;max-width:100%!important;}
    .col{display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;}
    .half{display:inline-block!important;width:50%!important;box-sizing:border-box!important;vertical-align:top;}
    .pad{padding-left:20px!important;padding-right:20px!important;box-sizing:border-box!important;}
    .pad-s{padding-left:12px!important;padding-right:12px!important;box-sizing:border-box!important;}
    .cardpad{padding-left:10px!important;padding-right:10px!important;}
    .h1{font-size:36px!important;line-height:40px!important;}
    .fluid{width:100%!important;height:auto!important;}
    .cap{width:100%!important;max-width:230px!important;height:auto!important;margin:0 auto!important;}
    .cap-s{width:100%!important;max-width:190px!important;height:auto!important;margin:0 auto!important;}
    .pr-sm{font-size:19px!important;}
    .pr-md{font-size:25px!important;}
    .pr-xs{font-size:17px!important;}
    .hide-m{display:none!important;max-height:0!important;overflow:hidden!important;}
    .gap-m{padding-top:16px!important;}
    .mx-pad{padding-left:6px!important;padding-right:6px!important;}
    .mx-w{width:56px!important;padding-left:6px!important;padding-right:4px!important;}
    .mx-btn{padding-left:8px!important;padding-right:8px!important;}
  }
</style>
</head>
<body>
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${preheader}</div>
<div class="legend">${legend}</div>
<!-- MONTHLY DEALS: REVIEW COPY. Not approved for send. Not synced to Klaviyo. The black bar above, dashed pink outlines and REVIEW ONLY tags never ship. -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${bodyBg};"><tr><td align="center" style="padding:0;">
<table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${innerBg};">
<tr><td>
${body}
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
}
const legendText = (brand, held, total) => `REVIEW ONLY, NOT READY TO SEND &middot; ${brand} Monthly Deals &middot; ${held} of ${total} listed items on hold &middot; <span class="ph" style="${PH_STYLE}">dashed pink</span> = pending, not approved &middot; not synced to Klaviyo`;

// ---- atoms ----
const img = (src, alt, w, cap = false) => `<img src="${src}" alt="${alt.replace(/"/g, '&quot;')}" width="${w}" class="${cap === 's' ? 'cap-s' : cap ? 'cap' : 'fluid'}" style="display:block;width:${w}px;max-width:100%;height:auto;border:0;${cap ? 'margin:0 auto;' : ''}">`;
const altFor = (p) => (p.baked && p.it ? `${p.it.label}% off: ${p.name}` : p.name);
function imageTile(p, { w = 220, pad = 8, bg = '#ffffff', radius, border = '', cap = false } = {}) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${bg}" style="background:${bg};padding:${pad}px;${radius ? 'border-radius:' + radius + ';' : ''}${border}"><a href="${p.url}" target="_blank" style="display:block;">${img(p.img, altFor(p), w, cap)}</a></td></tr></table>`;
}
function button(t, href, label, { full = true, bg, fg, radius, pad = '15px 22px', border = '' } = {}) {
  const b = bg || t.btnBg, f = fg || t.btnFg, r = radius !== undefined ? radius : t.btnRadius;
  return `<table role="presentation" ${full ? 'width="100%"' : ''} cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${b}" style="background:${b};border-radius:${r};${border}"><a href="${href}" target="_blank" style="display:block;padding:${pad};color:${f};font:${t.btnFont};text-decoration:none;letter-spacing:${t.btnTrack || '0'};">${label}</a></td></tr></table>`;
}
// % label as a live-text tab. Used ONLY when the label is not baked onto the product image (held items show a placeholder).
function tabBadge(t, p) {
  if (p && p.baked) return '';
  const label = isOK(p) && p.it.labelOk !== false ? real(p.it.labelText, 'pct_off') : PH.pct();
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${t.badgeBg}" style="background:${t.badgeBg};color:${t.badgeFg};font:${t.badgeFont};padding:${t.badgePad || '7px 13px'};letter-spacing:.6px;${t.badgeBorder ? 'border:' + t.badgeBorder + ';' : ''}${t.badgeRadius ? 'border-radius:' + t.badgeRadius + ';' : ''}">${label}</td></tr></table>`;
}
// Price block: strike-through reference price, promotional price, GST. All text 12px or larger.
function priceLine(t, p, { size = 24, align = 'left', gstLine = false, cls = '' } = {}) {
  const ok = isOK(p);
  const strikeOk = ok && p.it.strikeOk !== false; // strikeOk is set only under website price authority; absent means as before
  const rrp = strikeOk ? real(p.it.rrpText, 'rrp_strike') : PH.rrp();
  const deal = ok ? real(p.it.dealText, 'deal_price') : PH.deal();
  const s = `<span style="font:400 ${t.strikeSize || 14}px ${t.body};color:${t.strike};${strikeOk ? 'text-decoration:line-through;' : ''}">${rrp}</span>`;
  const m = `<span class="${cls}" style="font:${t.priceWeight || 700} ${size}px ${t.priceFont || t.head};color:${t.price};line-height:1.1;">${deal}</span>`;
  const gstCss = `font:400 12px ${t.body};color:${t.muted};white-space:nowrap;`;
  const gst = gstLine ? `<div style="${gstCss}padding-top:4px;text-align:${align};">inc GST</div>` : `<span style="${gstCss}">&nbsp;inc GST</span>`;
  return `<div style="text-align:${align};">${s}</div><div style="text-align:${align};padding-top:4px;white-space:nowrap;">${m}${gstLine ? '' : gst}</div>${gstLine ? gst : ''}`;
}
function nameLink(t, p, { size = 15, color, lines = 3, weight } = {}) {
  return `<a href="${p.url}" target="_blank" style="font:${weight || t.nameWeight || 700} ${size}px/1.35 ${t.nameFont || t.body};color:${color || t.ink};text-decoration:none;display:block;min-height:${Math.round(size * 1.35 * lines)}px;">${p.name}</a>`;
}
// Flexible product grid: any quantity. Rows of two; a single leftover item is centred at card width.
function grid(items, cardFn, { mobile = 'two', gutter = 7 } = {}) {
  const cls = mobile === 'one' ? 'col' : 'half';
  let rows = '';
  for (let i = 0; i < items.length; i += 2) {
    const a = items[i], b = items[i + 1];
    if (b) rows += `<tr><td class="${cls}" width="50%" valign="top" style="padding:0 ${gutter}px 14px 0;">${cardFn(a)}</td><td class="${cls}" width="50%" valign="top" style="padding:0 0 14px ${gutter}px;">${cardFn(b)}</td></tr>`;
    else rows += `<tr><td colspan="2" align="center" style="padding:0 0 14px 0;"><table role="presentation" width="50%" ${mobile === 'one' ? 'class="col"' : ''} cellpadding="0" cellspacing="0" border="0"><tr><td>${cardFn(a)}</td></tr></table></td></tr>`;
  }
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`;
}
const swatches = (cols, label, color, font) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${cols.map((c) => `<td width="12" height="12" style="width:12px;height:12px;background:${c};border:1px solid #9a9a9a;font-size:0;line-height:0;">&nbsp;</td><td width="5" style="font-size:0;">&nbsp;</td>`).join('')}<td style="font:600 13px ${font};color:${color};">${label}</td></tr></table>`;

// Hero: one fluid hosted image (hero architecture is locked). Falls back to the local render until it has been hosted.
function heroImg(brand, alt, href) {
  const h = HOSTED.heroes[brand];
  const src = h || `../Assets/heroes/${brand}-monthly-deals-hero.png`;
  return `<a href="${href}" target="_blank" style="display:block;"><img src="${src}" alt="${alt.replace(/"/g, '&quot;')}" width="600" class="fluid" style="display:block;width:600px;max-width:100%;height:auto;border:0;"></a>`;
}
const counts = (brand) => { const l = DATA.items.filter((i) => i.brand === brand); return { total: l.length, held: l.filter((i) => i.status !== 'OK').length }; };

module.exports = { D, DATA, IT, HOSTED, tidy, prod, isOK, ph, PH, real, RO, holdNote, doc, legendText, FONTS_LINK, img, imageTile, button, tabBadge, priceLine, nameLink, grid, swatches, heroImg, counts, headerRDD, headerSS, headerSC, footerRDD, footerSS, footerSC };
