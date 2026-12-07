'use strict';
const L = require('./lib3.js');
const { prod, PH, holdNote, doc, legendText, imageTile, button, tabBadge, priceLine, nameLink, grid, heroImg, counts, headerSS, footerSS } = L;

const HEAD = "'Arial Black',Arial,Helvetica,sans-serif", BODY = 'Arial,Helvetica,sans-serif';
const T = {
  body: BODY, head: HEAD, ink: '#000000', muted: '#555555', accent: '#e11b22',
  btnBg: '#000000', btnFg: '#ffffff', btnRadius: '0', btnFont: `400 14px ${HEAD}`, btnTrack: '1px',
  badgeBg: '#e11b22', badgeFg: '#ffffff', badgeFont: `400 13px ${HEAD}`, badgePad: '8px 14px',
  strike: '#6f6f6f', price: '#000000', priceFont: HEAD, priceWeight: 400, strikeSize: 14, nameFont: HEAD, nameWeight: 400,
};
const HOME = 'https://www.safetysector.com.au/';
const G = (s) => prod('SS', s);
const RAMP = G('TRARAM32038HD3T'), BAR75 = G('EXPBAR04GRE'), BAR3 = G('EXPBAR01BY');
const SPECS = { TRARAM32038HD3T: ['3000KG', '3.2M', 'PAIR'], EXPBAR04GRE: ['7.5 METRE'], EXPBAR01BY: ['3 METRE'] }; // taken from verified product names only
const chips = (arr) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${arr.map((c) => `<td style="padding:0 6px 6px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border:1.5px solid #000000;padding:4px 8px;font:700 12px ${BODY};letter-spacing:.6px;color:#000000;white-space:nowrap;">${c}</td></tr></table></td>`).join('')}</tr></table>`;

function ticket(p) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:2px solid #000000;">
<tr><td align="left">${tabBadge(T, p)}</td></tr>
<tr><td class="cardpad" style="padding:12px 12px 0 12px;">${imageTile(p, { w: 180, pad: 0 })}</td></tr>
<tr><td class="cardpad" style="padding:12px 14px 0 14px;">${nameLink(T, p, { size: 14, lines: 2 })}</td></tr>
<tr><td class="cardpad" style="padding:10px 14px 12px 14px;">${chips(SPECS[p.sku] || [])}</td></tr>
<tr><td class="cardpad" style="padding:12px 14px 0 14px;border-top:2px dashed #b5b5b5;">${priceLine(T, p, { size: 24, gstLine: true, cls: 'pr-sm' })}</td></tr>
<tr><td class="cardpad" style="padding:12px 14px 16px 14px;">${button(T, p.url, 'VIEW DEAL', { pad: '15px 10px' })}</td></tr>
${holdNote(p) ? `<tr><td>${holdNote(p)}</td></tr>` : ''}</table>`;
}

function build() {
  const c = counts('SS');
  const hero = `${heroImg('SS', 'Safety Sector Monthly Deals: heavy duty site and safety lines at special pricing', HOME)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#292d33" style="background:#292d33;"><tr><td align="center" style="padding:13px 16px;font:700 13px ${BODY};letter-spacing:1.6px;color:#ffffff;">${PH.month()} &middot; OFFER ENDS ${PH.end()}</td></tr></table>`;

  const intro = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:28px 30px 6px 30px;font:16px/1.6 ${BODY};color:#000000;">Selected site and safety lines at special pricing this month. Check the range and order what your crew needs.</td></tr></table>`;

  const f = RAMP;
  const featured = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:18px 28px 8px 28px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:3px solid #000000;"><tr><td bgcolor="#000000" style="background:#000000;padding:9px 16px;font:700 12px ${BODY};letter-spacing:2px;color:#ffffff;">FEATURED DEAL</td></tr>
<tr><td style="padding:18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="col" width="250" valign="middle" style="padding-right:16px;">${imageTile(f, { w: 230, pad: 6, border: 'border:1px solid #e6e6e6;', cap: true })}</td>
<td class="col gap-m" valign="middle">${nameLink(T, f, { size: 18, lines: 3 })}<div style="padding-top:12px;">${chips(SPECS[f.sku])}</div><div style="padding-top:6px;">${tabBadge(T, f)}</div><div style="padding-top:12px;">${priceLine(T, f, { size: 32 })}</div><div style="padding-top:16px;">${button(T, f.url, 'SHOP THIS DEAL', { full: false, pad: '15px 32px' })}</div></td>
</tr></table></td></tr></table></td></tr></table>`;

  const more = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:20px 28px 22px 28px;">${grid([BAR75, BAR3], ticket, { mobile: 'two' })}</td></tr></table>`;

  return doc({
    title: 'SS Monthly Deals (REVIEW ONLY)', preheader: 'Selected site and safety lines at special pricing this month.', bodyBg: '#f0f0f0', innerBg: '#ffffff',
    legend: legendText('SS', c.held, c.total), body: [headerSS(), hero, intro, featured, more, footerSS()].join('\n'),
  });
}
module.exports = { build, T, RAMP, BAR75, BAR3, ticket, SPECS };
