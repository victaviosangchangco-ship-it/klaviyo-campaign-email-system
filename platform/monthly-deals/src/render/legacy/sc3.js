'use strict';
const L = require('./lib3.js');
const { prod, PH, holdNote, doc, legendText, imageTile, button, tabBadge, priceLine, nameLink, grid, heroImg, counts, headerSC, footerSC, FONTS_LINK } = L;

const POP = "'Poppins',Arial,Helvetica,sans-serif", GEO = "Georgia,'Times New Roman',Times,serif";
const SLATE = '#465669', CREAM = '#f5f3ef', BEIGE = '#f3f0eb', LINE = '#e2ddd3', SAGE = '#9fb3a3'; // sage is decoration only
const T = {
  body: POP, head: GEO, ink: '#232323', muted: '#5f5b54', accent: SLATE,
  btnBg: SLATE, btnFg: '#ffffff', btnRadius: '10px', btnFont: `600 16px ${POP}`, btnTrack: '0',
  badgeBg: '#ffffff', badgeFg: SLATE, badgeFont: `600 12px ${POP}`, badgePad: '6px 14px', badgeRadius: '14px', badgeBorder: '1.5px solid #8a97a6',
  strike: '#5f5b54', price: SLATE, priceFont: GEO, priceWeight: 700, strikeSize: 15, nameFont: POP, nameWeight: 600,
};
const G = (s, o) => prod('SC', s, o);
const P = { motion: G('EMSLB2'), wheelchair: G('EWCCF3BLA'), ultraLite: G('EMSLB1CHA'), flex: G('EMSLB3'), everyday: G('EMSLA1HDBLU'), shower: G('SBST36001MSIL'), rollator: G('RLT02CHA') };
const HOME = 'https://sectorcare.com.au/'; // interim target until a Monthly Deals landing page is confirmed (open item)
const sageRule = (w = 48) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="${w}" height="3" bgcolor="${SAGE}" style="background:${SAGE};font-size:0;line-height:0;border-radius:2px;">&nbsp;</td></tr></table>`;

function card(p) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${LINE};border-radius:20px;">
<tr><td style="padding:${p.baked ? 0 : 16}px 16px 0 16px;">${tabBadge(T, p)}</td></tr>
<tr><td style="padding:12px 16px 0 16px;">${imageTile(p, { w: 210, pad: 4, radius: '14px', cap: 's' })}</td></tr>
<tr><td style="padding:14px 18px 0 18px;">${nameLink(T, p, { size: 15, lines: 3, color: SLATE })}</td></tr>
<tr><td style="padding:10px 18px 0 18px;">${priceLine(T, p, { size: 28 })}</td></tr>
<tr><td style="padding:16px 18px 20px 18px;">${button(T, p.url, 'View this deal', { pad: '15px 22px' })}</td></tr>
${holdNote(p) ? `<tr><td style="padding:0 10px 10px 10px;">${holdNote(p)}</td></tr>` : ''}</table>`;
}

function build() {
  const c = counts('SC');
  const hero = `${heroImg('SC', 'SectorCare Monthly Deals: mobility and daily living favourites at special prices', HOME)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${CREAM}" style="background:${CREAM};"><tr><td class="pad" style="padding:18px 36px 30px 36px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${SLATE}" style="background:${SLATE};border-radius:10px;"><a href="${HOME}" target="_blank" style="display:block;padding:16px 30px;font:600 16px ${POP};color:#ffffff;text-decoration:none;">See this month&rsquo;s deals</a></td></tr></table>
<div style="font:14px ${POP};color:#5f5b54;padding-top:12px;">${PH.month()} &middot; Offers end ${PH.end()}</div></td></tr></table>`;

  const intro = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:30px 36px 4px 36px;font:16px/1.75 ${POP};color:#232323;">Each month we choose a few SectorCare and Infinity favourites and offer them at special prices. Take your time looking through what suits you or someone you care for.</td></tr></table>`;

  const f = P.motion;
  const featured = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:20px 30px 8px 30px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BEIGE}" style="background:${BEIGE};border:1px solid ${LINE};border-radius:22px;"><tr>
<td class="col" width="270" valign="middle" style="padding:22px 8px 22px 22px;">${imageTile(f, { w: 236, pad: 8, radius: '16px', cap: true })}</td>
<td class="col" valign="middle" style="padding:22px 24px 24px 16px;"><div style="font:600 12px ${POP};letter-spacing:2px;color:${SLATE};">FEATURED THIS MONTH</div><div style="padding-top:8px;">${nameLink(T, f, { size: 19, lines: 3, color: SLATE })}</div><div style="padding-top:12px;">${tabBadge(T, f)}</div><div style="padding-top:12px;">${priceLine(T, f, { size: 30, gstLine: true, cls: 'pr-md' })}</div><div style="padding-top:16px;">${button(T, f.url, 'View this deal', { full: false, pad: '16px 32px' })}</div></td></tr></table></td></tr></table>`;

  const more = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:26px 30px 8px 30px;">
<div style="font:400 26px ${GEO};color:${SLATE};">More from this month&rsquo;s collection</div><div style="padding:10px 0 16px 0;">${sageRule(36)}</div>
${grid([P.ultraLite, P.flex, P.everyday, P.wheelchair, P.rollator, P.shower], card, { mobile: 'one' })}</td></tr></table>`;

  return doc({
    title: 'SC Monthly Deals (REVIEW ONLY)', preheader: 'A few SectorCare and Infinity favourites at special prices this month.', bodyBg: '#e7e3db', innerBg: '#ffffff', fonts: FONTS_LINK,
    legend: legendText('SC', c.held, c.total), body: [headerSC(), hero, intro, featured, more, footerSC()].join('\n'),
  });
}
module.exports = { build, T, P, card };
