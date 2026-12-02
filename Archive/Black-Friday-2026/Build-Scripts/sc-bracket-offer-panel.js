// Email-safe bracket-style offer panel for the SC Nov 21 Other Subscribers / Gift Guide Preview email.
// Built only from nested <table>/<td> with inline styles: the "brackets" are td borders (left cell = top+left+bottom,
// right cell = top+right+bottom), which render in Outlook (Word engine), Gmail and mobile clients. No border-radius,
// pseudo-elements, background images or CSS-only effects. Text colours: #232323 / #465669 / #4a4a46 on #f5f3ef or #ffffff
// (all >= 5:1 contrast).
'use strict';
const POP = "'Poppins',Arial,Helvetica,sans-serif";
const GEO = "Georgia,'Times New Roman',Times,serif";
const BR = '#7b8da1'; // subtle slate blue-grey for the brackets
const BG = '#f5f3ef'; // warm off-white (matches the weekly template panels)

function arm(side) {
  const border = side === 'left'
    ? `border-top:2px solid ${BR}; border-left:2px solid ${BR}; border-bottom:2px solid ${BR};`
    : `border-top:2px solid ${BR}; border-right:2px solid ${BR}; border-bottom:2px solid ${BR};`;
  return `<td width="16" bgcolor="${BG}" style="width:16px; background:${BG}; ${border} font-size:0; line-height:0; mso-line-height-rule:exactly;">&nbsp;</td>`;
}

module.exports = function bracketOfferPanel() {
  return `<tr><td class="mp" align="center" bgcolor="#ffffff" style="background:#ffffff; padding:6px 30px 0;">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;"><tr>`
    + arm('left')
    + `<td align="center" bgcolor="${BG}" style="background:${BG}; padding:22px 8px 20px;">`
    + `<p style="margin:0 0 8px 0; font-family:${POP}; font-size:12px; font-weight:700; letter-spacing:2px; line-height:1.4; color:#465669; text-align:center;">OFFER STARTS 23 NOVEMBER</p>`
    + `<p style="margin:0 0 14px 0; font-family:${GEO}; font-size:20px; font-weight:700; line-height:1.3; color:#232323; text-align:center;">15% off eligible products</p>`
    + `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 14px auto;"><tr><td align="center" bgcolor="#ffffff" style="background:#ffffff; border:1px solid #d9d4c9; padding:10px 28px;">`
    + `<p style="margin:0 0 2px 0; font-family:${POP}; font-size:10px; font-weight:700; letter-spacing:2px; line-height:1.4; color:#4a4a46; text-align:center;">COUPON CODE</p>`
    + `<p style="margin:0; font-family:${GEO}; font-size:32px; font-weight:700; line-height:1.2; letter-spacing:4px; color:#465669; text-align:center;">SCBF26</p>`
    + `</td></tr></table>`
    + `<p style="margin:0 0 6px 0; font-family:${POP}; font-size:13px; font-weight:700; line-height:1.5; color:#232323; text-align:center;">Valid 23 November &ndash; 1 December 2026 (AEDT)</p>`
    + `<p style="margin:0; font-family:${POP}; font-size:12px; line-height:1.6; color:#4a4a46; text-align:center;">The code is not active on 21 November, so there is nothing to redeem today.</p>`
    + `</td>`
    + arm('right')
    + `</tr></table></td></tr>`;
};
