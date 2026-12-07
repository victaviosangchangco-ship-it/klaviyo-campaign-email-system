'use strict';
const L = require('./lib3.js');
const { prod, PH, RO, holdNote, doc, legendText, img, imageTile, button, tabBadge, priceLine, nameLink, grid, swatches, heroImg, counts, headerRDD, footerRDD, DATA } = L;

const HEAD = "'Trebuchet MS',Arial,Helvetica,sans-serif", BODY = 'Arial,Helvetica,sans-serif';
const T = {
  body: BODY, head: HEAD, ink: '#2a2e34', muted: '#6f6f6f', accent: '#f47c20',
  btnBg: '#2a2e34', btnFg: '#ffffff', btnRadius: '4px', btnFont: `700 15px ${BODY}`, btnTrack: '.3px',
  badgeBg: '#f47c20', badgeFg: '#2a2e34', badgeFont: `700 12px ${BODY}`,
  strike: '#7a7a7a', price: '#2a2e34', priceFont: HEAD, priceWeight: 700, strikeSize: 14, nameFont: BODY, nameWeight: 700,
};
const HOME = 'https://www.retaildisplaydirect.com.au/';
const G = (s, o) => prod('RDD', s, o);
const FEATURED = G('CHAGTDV10BLA', { variant: 'feat' });
// Grid order: highest value / most representative first, accessories last. TVS60100 is held back (identity conflict) and not shown.
const GRID = ['CHA426BLA', 'CHA601GREY', 'TVSKL5080A', 'ZZA4A', 'SSDHPBLA'].map((s) => G(s));
const GIFTS = [G('SSDHPBLA'), G('SSDFR'), G('SSDDBBLA')];
// Six desk deal groups over live desk products. WORKING MAPPING ONLY, unconfirmed (see Reports). All desk cells are on hold.
const DESK = { wb: { 1400: G('SSDW14W'), 1600: G('SSDW16W'), 1800: G('SSDW18W') }, bam: { 1400: G('SSDBAM14W'), 1600: G('SSDBAM16W'), 1800: G('SSDBAM18W') } };
const WB_SW = ['#f4f4f2', '#1e1f22'], BAM_SW = ['#d8b97f'];
const DESK_NOTE = (DATA.source.notes.find((n) => /^Desks/.test(n)) || '').replace(/^Desks \(DESK-\*\):\s*/, '').replace(/Black Friday desk deal at the fixed price shown\.\s*/, '').trim();

function card(p) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #e9e7e2;">
<tr><td align="left">${tabBadge(T, p)}</td></tr>
<tr><td class="cardpad" style="padding:12px 14px 0 14px;">${imageTile(p, { w: 200, pad: 0 })}</td></tr>
<tr><td class="cardpad" style="padding:12px 16px 0 16px;">${nameLink(T, p, { size: 14, lines: 3 })}</td></tr>
<tr><td class="cardpad" style="padding:10px 16px 0 16px;">${priceLine(T, p, { size: 22, gstLine: true, cls: 'pr-sm' })}</td></tr>
<tr><td class="cardpad" style="padding:14px 16px 18px 16px;">${button(T, p.url, 'View deal')}</td></tr>
${holdNote(p) ? `<tr><td>${holdNote(p)}</td></tr>` : ''}</table>`;
}
function matrixCell(p) {
  return `<td valign="top" align="center" class="mx-pad" style="padding:14px 10px;border-top:1px solid #e9e7e2;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td bgcolor="#f47c20" style="background:#f47c20;color:#2a2e34;font:700 12px ${BODY};padding:5px 10px;letter-spacing:.5px;">${PH.pct()}</td></tr></table>
<div style="padding-top:8px;">${priceLine(T, p, { size: 20, align: 'center', gstLine: true, cls: 'pr-xs' })}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin-top:10px;"><tr><td bgcolor="#2a2e34" style="background:#2a2e34;border-radius:4px;"><a class="mx-btn" href="${p.url}" target="_blank" style="display:block;padding:15px 18px;font:700 13px ${BODY};color:#ffffff;text-decoration:none;">View desk</a></td></tr></table></td>`;
}

function build() {
  const c = counts('RDD');
  const hero = `${heroImg('RDD', 'Monthly Deals from Retail Display Direct: office chairs, TV stands and display essentials at special pricing', HOME)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f47c20" style="background:#f47c20;"><tr><td align="center" style="padding:12px 20px;font:700 13px ${BODY};letter-spacing:1.4px;color:#2a2e34;">${PH.month()} &middot; OFFER ENDS ${PH.end()}</td></tr></table>`;

  const intro = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:28px 36px 4px 36px;font:16px/1.6 ${BODY};color:#2a2e34;">A short list of RDD favourites at special pricing. Browse what is on this month and pick what suits your space.</td></tr></table>`;

  const f = FEATURED;
  const featured = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:20px 36px 6px 36px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e9e7e2;border-top:5px solid #f47c20;"><tr>
<td class="col" width="260" valign="middle" style="padding:20px 8px 20px 20px;">${imageTile(f, { w: 220, pad: 8, border: 'border:1px solid #ece9e3;', cap: true })}</td>
<td class="col" valign="middle" style="padding:20px 22px 22px 14px;">
  <div style="font:700 12px ${BODY};letter-spacing:1.6px;color:#c05809;">FEATURED DEAL</div>
  <div style="padding-top:8px;">${nameLink(T, f, { size: 19, lines: 3 })}</div>
  <div style="padding-top:12px;">${priceLine(T, f, { size: 30, gstLine: true, cls: 'pr-md' })}</div>
  <div style="padding-top:16px;">${button(T, f.url, 'Shop this deal')}</div>
</td></tr></table></td></tr></table>`;

  const more = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:22px 36px 0 36px;">
<div style="font:700 22px ${HEAD};color:#2a2e34;padding-bottom:12px;">More deals this month</div>
${grid(GRID, card, { mobile: 'two' })}</td></tr></table>`;

  const desks = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2f1ee" style="background:#f2f1ee;"><tr><td class="pad pad-s" style="padding:30px 30px 8px 30px;">
${RO('whole desk section on hold: desk prices, mapping and gift conditions unresolved')}
<div style="font:700 12px ${BODY};letter-spacing:1.6px;color:#c05809;padding-left:6px;">DESKS</div>
<div style="font:700 24px/1.2 ${HEAD};color:#2a2e34;padding:6px 6px 14px 6px;">Sit Stand Desk Deals</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
 <td class="half" width="50%" valign="top" style="padding:0 6px 6px 6px;">${imageTile(DESK.wb[1400], { w: 200, pad: 8 })}<div style="padding:8px 0 4px 0;">${swatches(WB_SW, 'White or Black top', '#2a2e34', BODY)}</div></td>
 <td class="half" width="50%" valign="top" style="padding:0 6px 6px 6px;">${imageTile(DESK.bam[1400], { w: 200, pad: 8 })}<div style="padding:8px 0 4px 0;">${swatches(BAM_SW, 'Bamboo top', '#2a2e34', BODY)}</div></td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e9e7e2;margin-top:10px;">
 <tr><td class="mx-w" width="90" style="padding:12px 10px;background:#ece9e3;font:700 12px ${BODY};letter-spacing:1px;color:#2a2e34;">WIDTH</td><td align="center" style="padding:12px 6px;background:#ece9e3;font:700 13px ${BODY};color:#2a2e34;">White or Black top</td><td align="center" style="padding:12px 6px;background:#ece9e3;font:700 13px ${BODY};color:#2a2e34;">Bamboo top</td></tr>
 ${[1400, 1600, 1800].map((w) => `<tr><td class="mx-w" valign="middle" style="padding:14px 10px;border-top:1px solid #e9e7e2;font:700 16px ${HEAD};color:#2a2e34;">${w}mm</td>${matrixCell(DESK.wb[w])}${matrixCell(DESK.bam[w])}</tr>`).join('')}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:16px 0 24px 0;">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:1px dashed #c9c5bc;"><tr><td style="padding:16px 16px 4px 16px;">
  <div style="font:700 12px ${BODY};letter-spacing:1.6px;color:#c05809;">FREE GIFT WITH YOUR DESK</div>
  <div style="font:15px/1.55 ${BODY};color:#2a2e34;padding-top:6px;">Every desk includes a free gift. ${PH.conditions(DESK_NOTE)}</div></td></tr>
 <tr><td style="padding:10px 12px 16px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${GIFTS.map((g) => `<td width="33%" align="center" valign="top" style="padding:0 4px;"><div style="background:#f7f6f3;padding:6px;">${img(g.plainImg, g.name, 100)}</div><div style="font:12px/1.35 ${BODY};color:#2a2e34;padding-top:6px;">${g.name}</div></td>`).join('')}</tr></table></td></tr></table>
</td></tr></table>
</td></tr></table>`;

  return doc({
    title: 'RDD Monthly Deals (REVIEW ONLY)', preheader: 'A short list of RDD favourites at special pricing this month.', bodyBg: '#ffffff', innerBg: '#ffffff',
    legend: legendText('RDD', c.held, c.total), body: [headerRDD(), hero, intro, featured, more, desks, footerRDD()].join('\n'),
  });
}
module.exports = { build, T, FEATURED, GRID, DESK, GIFTS, card };
