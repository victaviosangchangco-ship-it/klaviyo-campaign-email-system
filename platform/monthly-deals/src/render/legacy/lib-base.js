'use strict';
// Shared helpers for the FRG Monthly Deals Phase 2 design mockups (LOCAL DESIGN SOURCE ONLY).
// Not production code. Nothing here syncs to Klaviyo or touches any store.
const D = require('./product-data.json');

const tidy = (n) => n.replace(/(\S)- /g, '$1 – ').replace(/\s+/g, ' ').trim();
const prod = (brand, sku) => {
  const p = D[brand][sku];
  if (!p || p.error) throw new Error('missing product ' + brand + ' ' + sku);
  return { sku, brand, name: tidy(p.name), url: p.url, img: '../' + p.local[0].file, img2: p.local[1] && p.local[1].file ? '../' + p.local[1].file : null };
};

// ---- placeholder marking (unresolved business values) ----
const PH_STYLE = 'outline:1.5px dashed #d6007e; outline-offset:2px;';
const ph = (text, field) => `<span class="ph" data-field="${field}" style="${PH_STYLE}">${text}</span>`;
const PH = {
  pct: (f = 'pct_off') => ph('XX% OFF', f),
  pctShort: () => ph('XX%', 'pct_off'),
  rrp: () => ph('$XXX.XX', 'rrp_strike'),
  deal: () => ph('$XXX.XX', 'deal_price'),
  month: () => ph('[MONTH]', 'month'),
  end: () => ph('[END DATE]', 'offer_end'),
  code: () => ph('[EMAIL CODE]', 'email_code'),
  upTo: () => ph('UP TO XX% OFF', 'headline_pct'),
  value: () => ph('[BUNDLE VALUE]', 'bundle_value'),
};

// ---- documents ----
const FONTS_LINK = '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">';
function doc({ title, bodyBg, innerBg, legend, fonts = '', body, extraCss = '' }) {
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
  .legend{font:600 11px/1.5 Arial,Helvetica,sans-serif;background:#111;color:#fff;text-align:center;padding:9px 14px;letter-spacing:.2px;}
  .legend .ph{background:#fff;color:#d6007e;padding:0 4px;}
  @media only screen and (max-width:520px){
    .container{width:100%!important;max-width:100%!important;}
    .col{display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;}
    .pad{box-sizing:border-box!important;}
    .half{display:inline-block!important;width:50%!important;box-sizing:border-box;vertical-align:top;}
    .pad{padding-left:20px!important;padding-right:20px!important;}
    .h1{font-size:34px!important;line-height:38px!important;}
    .h1b{font-size:40px!important;line-height:42px!important;}
    .pb{padding-bottom:16px!important;}
    .nopad-m{padding-left:12px!important;padding-right:12px!important;}
    .fluid{width:100%!important;height:auto!important;}
    .center-m{text-align:center!important;}
    .gap-m{padding-top:18px!important;}
    .hide-m{display:none!important;max-height:0!important;overflow:hidden!important;}
    .gut-m{padding-left:0!important;padding-right:0!important;}
  }
  ${extraCss}
</style>
</head>
<body>
<div class="legend">${legend}</div>
<!-- PRELIMINARY DESIGN CONCEPT: local mockup only. NOT approved for send. NOT synced to Klaviyo. Placeholders (dashed outline) are unresolved business values. -->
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
const legendText = (code, name) => `PRELIMINARY DESIGN CONCEPT &middot; ${code} &ldquo;${name}&rdquo; &middot; local mockup, not approved, not synced to Klaviyo &middot; <span class="ph" style="${PH_STYLE}">dashed pink</span> = unresolved placeholder`;

// ---- generic atoms ----
const spacer = (h, bg = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="${h}" style="height:${h}px;font-size:0;line-height:0;${bg ? 'background:' + bg + ';' : ''}" ${bg ? 'bgcolor="' + bg + '"' : ''}>&nbsp;</td></tr></table>`;
const img = (src, alt, w, extra = '') => `<img src="${src}" alt="${alt}" width="${w}" style="display:block;width:${w}px;max-width:100%;height:auto;border:0;${extra}" class="fluid">`;

function button(t, href, label, { full = true, bg, fg, radius, font, pad = '13px 22px', border = '' } = {}) {
  const b = bg || t.btnBg, f = fg || t.btnFg, r = radius !== undefined ? radius : t.btnRadius;
  return `<table role="presentation" ${full ? 'width="100%"' : ''} cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${b}" style="background:${b};border-radius:${r};${border}"><a href="${href}" target="_blank" style="display:block;padding:${pad};color:${f};font:${font || t.btnFont};text-decoration:none;letter-spacing:${t.btnTrack || '0'};">${label}</a></td></tr></table>`;
}
function badgeTab(t, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${t.badgeBg}" style="background:${t.badgeBg};color:${t.badgeFg};font:${t.badgeFont};padding:${t.badgePad || '7px 13px'};letter-spacing:.6px;${t.badgeRadius ? 'border-radius:' + t.badgeRadius + ';' : ''}">${label || PH.pct()}</td></tr></table>`;
}
function priceLine(t, { size = 24, stack = false, align = 'left', onDark = false, gstLine = false } = {}) {
  const strike = onDark ? t.strikeOnDark : t.strike;
  const main = onDark ? t.priceOnDark : t.price;
  const s = `<span style="font:400 ${t.strikeSize || 14}px ${t.body};color:${strike};text-decoration:line-through;">${PH.rrp()}</span>`;
  const m = `<span style="font:${t.priceWeight || 800} ${size}px ${t.priceFont || t.head};color:${main};line-height:1.1;">${PH.deal()}</span>`;
  const gstStyle = `font:400 11px ${t.body};color:${onDark ? t.mutedOnDark : t.muted};white-space:nowrap;`;
  const gst = gstLine ? `<div style="${gstStyle}padding-top:3px;text-align:${align};">inc GST</div>` : `<span style="${gstStyle}">&nbsp;inc GST</span>`;
  return stack
    ? `<div style="text-align:${align};">${s}</div><div style="text-align:${align};padding-top:3px;white-space:nowrap;">${m}${gstLine ? '' : gst}</div>${gstLine ? gst : ''}`
    : `<div style="text-align:${align};">${s}&nbsp;&nbsp;${m}${gst}</div>`;
}
function imageTile(t, p, { w = 240, pad = 12, bg = '#ffffff', radius, border = '' } = {}) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${bg}" style="background:${bg};padding:${pad}px;${radius ? 'border-radius:' + radius + ';' : ''}${border}"><a href="${p.url}" target="_blank" style="display:block;">${img(p.img, p.name, w)}</a></td></tr></table>`;
}
function nameLink(t, p, { size = 15, color, lines = 3, weight } = {}) {
  return `<a href="${p.url}" target="_blank" style="font:${weight || t.nameWeight || 700} ${size}px/1.35 ${t.nameFont || t.body};color:${color || t.ink};text-decoration:none;display:block;min-height:${Math.round(size * 1.35 * lines)}px;">${p.name}</a>`;
}

// ---- brand chrome (approved header/footer markup, local asset copies of the approved hosted images) ----
function headerRDD() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f47c20" style="background:#f47c20;"><tr><td align="center" bgcolor="#f47c20" style="padding:24px 40px;background:#f47c20;text-align:center;"><a href="https://www.retaildisplaydirect.com.au/" target="_blank" style="display:inline-block;"><img src="https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/19434473-b495-4540-8a3c-ffe9c37a879f.png" alt="Retail Display Direct" width="132" height="33" style="display:block;width:132px;height:auto;border:0;"></a></td></tr></table>`;
}
function headerSS() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border-bottom:1px solid #ececec;"><tr><td align="left" style="padding:18px 22px;"><a href="https://www.safetysector.com.au/" target="_blank"><img src="https://d3k81ch9hvuctc.cloudfront.net/company/T7SuPP/images/f4045d61-0ee2-41a3-8fbf-6281da7b3891.gif" alt="Safety Sector" width="122" height="31" style="display:block;width:122px;height:auto;border:0;"></a></td></tr></table>`;
}
function headerSC() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;"><tr><td align="left" style="padding:22px 32px;background:#ffffff;"><a href="https://sectorcare.com.au/" target="_blank"><img src="https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/f7015926-fe41-4710-8b2f-d8ec95626866.png" alt="SectorCare" width="200" height="32" style="display:block;width:200px;max-width:100%;height:auto;border:0;"></a></td></tr></table>`;
}
const social = (name, fb, ig) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr><td style="padding:0 8px;"><a href="${fb}" target="_blank"><img src="https://d3k81ch9hvuctc.cloudfront.net/company/T7SuPP/images/729d0170-4d85-4e78-8191-5c95b43dcff8.png" alt="${name} on Facebook" width="28" height="28" style="display:block;border:0;"></a></td><td style="padding:0 8px;"><a href="${ig}" target="_blank"><img src="https://d3k81ch9hvuctc.cloudfront.net/company/T7SuPP/images/3d16ee5f-c347-4841-ba03-2228f4d70bb4.png" alt="${name} on Instagram" width="28" height="28" style="display:block;border:0;"></a></td></tr></table>`;
function footerRDD() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ece9e3" style="background:#ece9e3;">
<tr><td align="center" style="padding:32px 30px 16px 30px;"><p style="margin:0 0 10px 0;font:800 16px 'Trebuchet MS',Arial,Helvetica,sans-serif;color:#2a2e34;">Got questions? We're here to help.</p>
<p style="margin:0 0 16px 0;font:13px/1.7 Arial,Helvetica,sans-serif;color:#555555;"><a href="mailto:sales@retaildisplaydirect.com.au" style="color:#F58220;font-weight:700;text-decoration:none;">sales@retaildisplaydirect.com.au</a><br><a href="https://www.retaildisplaydirect.com.au/" target="_blank" style="color:#F58220;font-weight:700;text-decoration:none;">www.retaildisplaydirect.com.au</a><br>(02) 9708 5288</p></td></tr>
<tr><td align="center" style="padding:0 30px 14px 30px;">${social('Retail Display Direct', 'https://www.facebook.com/retaildisplaydirect', 'https://www.instagram.com/retaildisplaydirect/')}</td></tr>
<tr><td align="center" style="padding:0 30px 24px 30px;"><p style="margin:0 0 14px 0;font:12px/1.6 Arial,Helvetica,sans-serif;color:#8a8a8a;">Retail Display Direct Pty Ltd<br>3 Wordie Place, Padstow, NSW 2211, Australia</p>
<p style="margin:0 0 12px 0;font:12px/1.6 Arial,Helvetica,sans-serif;"><a href="{% unsubscribe_link %}" style="color:#777777;text-decoration:underline;">Unsubscribe</a>&nbsp;&middot;&nbsp;<a href="https://www.retaildisplaydirect.com.au/privacy-policy/" target="_blank" style="color:#777777;text-decoration:underline;">Privacy Policy</a></p>
<p style="margin:0;font:11px Arial,Helvetica,sans-serif;color:#a0a0a0;">&copy; 2026 Retail Display Direct. All rights reserved.</p></td></tr></table>`;
}
function footerSS() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;"><tr><td align="center" style="padding:26px 24px 28px 24px;"><p style="margin:0 0 8px 0;font:800 16px 'Arial Black',Arial,Helvetica,sans-serif;color:#000000;">Got a question? We're here to help.</p>
<p style="margin:0;font:14px/1.6 Arial,Helvetica,sans-serif;color:#000;"><a href="tel:+61297902182" style="color:#e11b22;font-weight:700;text-decoration:none;">02 9790 2182</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="mailto:sales@safetysector.com.au" style="color:#e11b22;font-weight:700;text-decoration:none;">sales@safetysector.com.au</a></p></td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f7f7f7" style="background:#f7f7f7;">
<tr><td align="center" style="padding:26px 30px 8px 30px;"><p style="margin:0 0 10px 0;font:12px/1.6 Arial,Helvetica,sans-serif;"><a href="{% unsubscribe_link %}" style="color:#777777;text-decoration:underline;">Unsubscribe</a>&nbsp;&middot;&nbsp;<a href="https://www.safetysector.com.au/privacy-policy/" target="_blank" style="color:#777777;text-decoration:underline;">Privacy Policy</a></p></td></tr>
<tr><td align="center" style="padding:4px 30px 14px 30px;">${social('Safety Sector', 'https://www.facebook.com/safetysectorau/', 'https://www.instagram.com/safetysector.au/')}</td></tr>
<tr><td align="center" style="padding:0 30px 30px 30px;"><p style="margin:0;font:11px/1.6 Arial,Helvetica,sans-serif;color:#9a9a9a;">Safety Sector Pty Ltd&nbsp;&middot;&nbsp;3 Wordie Place, Padstow, NSW 2211, Australia</p></td></tr></table>`;
}
function footerSC() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f0eb" style="background:#f3f0eb;">
<tr><td align="center" style="padding:32px 30px 16px 30px;"><p style="margin:0 0 10px 0;font:600 16px 'Poppins',Arial,Helvetica,sans-serif;color:#465669;">Here when you need us</p>
<p style="margin:0 0 16px 0;font:13px/1.7 'Poppins',Arial,Helvetica,sans-serif;color:#232323;"><a href="mailto:sales@sectorcare.com.au" style="color:#465669;font-weight:700;text-decoration:none;">sales@sectorcare.com.au</a><br><a href="https://sectorcare.com.au/" target="_blank" style="color:#465669;font-weight:700;text-decoration:none;">www.sectorcare.com.au</a><br><a href="tel:+61291725607" style="color:#465669;font-weight:700;text-decoration:none;">02 9172 5607</a></p></td></tr>
<tr><td align="center" style="padding:0 30px 18px 30px;">${social('SectorCare', 'https://www.facebook.com/sectorcare', 'https://www.instagram.com/sectorcare.au')}</td></tr>
<tr><td align="center" style="padding:0 30px 26px 30px;"><p style="margin:0 0 14px 0;font:12px/1.6 'Poppins',Arial,Helvetica,sans-serif;color:#8d8a83;">SectorCare<br>3 Wordie Place, Padstow NSW 2211, Australia</p>
<p style="margin:0 0 12px 0;font:12px/1.6 'Poppins',Arial,Helvetica,sans-serif;"><a href="{% unsubscribe_link %}" style="color:#77736c;text-decoration:underline;">Unsubscribe</a>&nbsp;&middot;&nbsp;<a href="https://sectorcare.com.au/privacy-policy/" target="_blank" style="color:#77736c;text-decoration:underline;">Privacy Policy</a></p>
<p style="margin:0;font:11px 'Poppins',Arial,Helvetica,sans-serif;color:#8d8a83;">&copy; 2026 SectorCare. All rights reserved.</p></td></tr></table>`;
}

module.exports = { D, tidy, prod, ph, PH, doc, legendText, FONTS_LINK, spacer, img, button, badgeTab, priceLine, imageTile, nameLink, headerRDD, headerSS, headerSC, footerRDD, footerSS, footerSC, PH_STYLE };
