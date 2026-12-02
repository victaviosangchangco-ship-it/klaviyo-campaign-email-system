// LOCAL ONLY. Rebuilds the 14 Nov 21-30 Black Friday HTML drafts from their pre-edit backups:
//  - RDD / SS: keep the approved structure + copy; replace the hero placeholder with the verified ImageKit banner,
//    replace the product grid with the 20 live-verified, SKU-list-eligible products, fix draft-only text.
//  - SC: rebuild from the approved weekly reference (SC-2026-Weekly-Products-draft-v3.html) blocks.
// Never writes to Klaviyo, never touches the banners or the SKU list. Idempotent (always reads the backups).
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const sel = JSON.parse(rd('Black-Friday-2026/Reports/data/bf2026-nov21-30-selection.json'));
const verified = JSON.parse(fs.readFileSync(process.env.BF_VERIFIED_URLS || path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-banner-urls-verified.json'), 'utf8'));
const IK = 'https://ik.imagekit.io/5jjsemhse/';
const BK = '_backups/2026-11-20-pre-banner-20products/';

const esc = (s) => String(s).replace(/\s+/g, ' ').trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => Number(n).toFixed(2);
const productsFor = (key) => sel.emails.find((e) => e.key === key).products;

// ---------- banner registry (hosted + verified in Phase 2) ----------
function banner(brand, date, base, alt, href) {
  const url = `${IK}${brand.toLowerCase()}/black-friday-2026/${date}/${base}-email-1200.jpg`;
  const v = verified.find((x) => x.u === url);
  if (!v || v.status !== 200) throw new Error('Banner URL not verified: ' + url);
  return { url, alt, href };
}
const H = { RDD: 'https://www.retaildisplaydirect.com.au/', SS: 'https://www.safetysector.com.au/', SC: 'https://sectorcare.com.au/' };
const BANNERS = {
  'RDD-1121-EA': banner('RDD', '2026-11-21', 'rdd-bf2026-2026-11-21-early-access-past-customers', 'Early Access Black Friday. Be the first to save on selected display, notice and workspace essentials. Use code RDDEARLY26. Shop Early Access.', H.RDD),
  'RDD-1121-PREVIEW': banner('RDD', '2026-11-21', 'rdd-bf2026-2026-11-21-bf-preview-other-subscribers', 'Black Friday preview: 15% off selected products with code RDDBF26, valid from 23 November. Shop now.', H.RDD),
  'RDD-1124': banner('RDD', '2026-11-24', 'rdd-bf2026-2026-11-24-main-bf', 'Black Friday special deals. 15% off selected products with code RDDBF26. Shop Black Friday deals.', H.RDD),
  'RDD-1127': banner('RDD', '2026-11-27', 'rdd-bf2026-2026-11-27-bf-reminder', 'Black Friday. Upgrade your workspace with essential display picks. 15% off with code RDDBF26. Shop Black Friday deals.', H.RDD),
  'RDD-1130': banner('RDD', '2026-11-30', 'rdd-bf2026-2026-11-30-cyber-monday-last-chance', 'Cyber Monday workspace storage essentials. 15% off with code RDDBF26. Shop Cyber Monday deals.', H.RDD),
  'SS-1121-EA': banner('SS', '2026-11-21', 'ss-bf2026-2026-11-21-early-access-past-customers', 'Early Access Black Friday. Secure your space with selected safety essentials. 15% off with code SSEARLY26. Shop Early Access.', H.SS),
  'SS-1121-PREVIEW': banner('SS', '2026-11-21', 'ss-bf2026-2026-11-21-bf-preview-other-subscribers', 'Black Friday preview: site safety essentials, 15% off with code SSBF26 from 23 November.', H.SS),
  'SS-1124': banner('SS', '2026-11-24', 'ss-bf2026-2026-11-24-main-bf', 'Black Friday heavy-duty access solutions. 15% off with code SSBF26. Shop Black Friday deals.', H.SS),
  'SS-1127': banner('SS', '2026-11-27', 'ss-bf2026-2026-11-27-bf-reminder', 'Black Friday site access solutions. Smarter protection for busy access points. 15% off with code SSBF26.', H.SS),
  'SS-1130': banner('SS', '2026-11-30', 'ss-bf2026-2026-11-30-last-chance', 'Cyber Monday industrial wheel chock. Secure vehicles across garages, loading bays and worksites. Code SSBF26. Shop Cyber Monday deals.', H.SS),
  'SC-1121-EA': banner('SC', '2026-11-21', 'sc-bf2026-2026-11-21-early-access-past-customers', 'Early Access: thoughtful care essentials for everyday comfort. Past customers can enjoy early access with code SCEARLY26. Explore the guide.', H.SC),
  'SC-1121-PREVIEW': banner('SC', '2026-11-21', 'sc-bf2026-2026-11-21-bf-preview-other-subscribers', 'Black Friday Preview: Support Every Step. Browse our Black Friday picks and save 15% from 23 November. Use code SCBF26, valid from 23 November. Shop Black Friday deals.', H.SC),
  // SC-1124, SC-1130: NO banner supplied -> hero stays a clearly marked placeholder (reported as a blocker)
};

// ---------- helpers ----------
function matchTable(html, openIdx) { // returns index just after the </table> matching the <table at openIdx
  const re = /<(\/?)table\b[^>]*>/gi; re.lastIndex = openIdx; let d = 0, m;
  while ((m = re.exec(html))) { if (m[1]) { d--; if (d === 0) return m.index + m[0].length; } else d++; }
  throw new Error('unbalanced table');
}
function heroImg(b, cls) {
  return `<a href="${b.href}" target="_blank" style="text-decoration:none;"><img src="${b.url}" alt="${esc(b.alt)}" width="600" height="338" border="0" class="${cls}" style="display:block; width:100%; max-width:600px; height:auto; margin:0 auto; border:0; outline:none; text-decoration:none;" /></a>`;
}
function categoryLine(products, brandExtra) {
  const cats = [...new Set(products.map((p) => p.category))].slice(0, 5);
  return cats.join(', ') + ' &amp; more';
}

// ---------- RDD ----------
// fixed-height image + name regions (product-grid contract) so buttons align across a row; name region sized to the longest name (max 3 lines)
const RDD_CARD = (p, nameH) => `      <td class="pc" data-sku="${esc(p.sku)}" width="50%" valign="top" style="padding:0 6px 12px 6px;" bgcolor="#f2f1ee"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff; border:1px solid #e9e7e2; border-radius:6px; height:100%;"><tr><td class="pimg" align="center" valign="middle" height="190" style="height:190px; padding:14px 14px 6px 14px;"><a href="${p.url}" target="_blank"><img src="${p.imageUrl}" width="160" alt="${esc(p.name)}" style="display:block; width:auto; height:auto; max-width:160px; max-height:176px; margin:0 auto;" /></a></td></tr><tr><td class="pnc" align="center" valign="top" height="${nameH}" style="height:${nameH}px; padding:0 12px;"><p style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:13px; font-weight:700; color:#2a2e34; text-align:center;">${esc(p.name)}</p></td></tr><tr><td align="center" style="padding:4px 12px 16px 12px;"><p style="margin:0 0 8px 0; font-family:Arial,Helvetica,sans-serif; font-size:14px; font-weight:800; color:#2a2e34; text-align:center;">$${money(p.price)}</p><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td align="center" bgcolor="#f47c20" style="background:#f47c20; border-radius:4px;"><a href="${p.url}" target="_blank" class="pricebtn" style="display:inline-block; font-family:Arial,Helvetica,sans-serif; font-size:13px; font-weight:800; color:#ffffff; padding:11px 22px;">Shop Now</a></td></tr></table></td></tr></table></td>`;
function rddGrid(products, key) {
  let rows = '';
  const nameH = Math.min(3, Math.max(...products.map((p) => Math.ceil(p.name.length / 28)))) * 18 + 2;
  for (let i = 0; i < products.length; i += 2) rows += `<tr>\n${RDD_CARD(products[i], nameH)}\n${products[i + 1] ? RDD_CARD(products[i + 1], nameH) : '      <td class="pc" width="50%" valign="top" style="padding:0 6px 12px 6px;" bgcolor="#f2f1ee">&nbsp;</td>'}\n</tr>\n`;
  return `<!-- BF product grid: ${products.length} SKUs. Source: BF2026SKUlist (Email 15% Code = Y AND Email Feature OK = Y) + live BigCommerce check 2026-11-20 (visible, available, live stock >= feature threshold, price >= $10, page + image HTTP 200). See Reports/BF2026-Nov21-30-Product-Selection.md -->\n<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="dm-panel" bgcolor="#f2f1ee" style="width:100%; background:#f2f1ee;">\n  <tr><td style="padding:14px 18px 6px 18px;" bgcolor="#f2f1ee">\n    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2f1ee">\n${rows}    </table>\n  </td></tr>\n</table>\n`;
}
function buildRDD(html, key) {
  const b = BANNERS[key]; const products = productsFor(key);
  // hero
  const hs = html.lastIndexOf('<!-- ====', html.indexOf('2. HERO BANNER'));
  const ts = html.indexOf('<table', html.indexOf('Insert final <a href><img></a>'));
  const he = matchTable(html, ts);
  const hero = `<!-- ============================================================ -->\n<!-- 2. HERO BANNER — final supplied artwork (ImageKit, 1200px JPG derivative of the finalized banner; not edited/cropped) -->\n<!-- ============================================================ -->\n<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%; background:#ffffff;">\n  <tr><td align="center" style="padding:0; font-size:0; line-height:0;">${heroImg(b, 'hero-img g-img')}</td></tr>\n</table>`;
  html = html.slice(0, hs) + hero + html.slice(he);
  // grid
  const gc = html.indexOf('<!-- BF product grid');
  const gt = html.indexOf('<table', gc); const ge = matchTable(html, gt);
  html = html.slice(0, gc) + rddGrid(products, key) + html.slice(ge);
  // draft-only text
  html = html.replace(/ ?\[DRAFT — FINAL HERO BANNER PENDING\]/g, '');
  html = html.replace(/<!-- INTERNAL DRAFT[^>]*-->/, '<!-- LOCAL DRAFT FOR REVIEW — banner + 20-product grid integrated 2026-11-20. NOT synced to Klaviyo. NOT approved for send. -->');
  html = html.replace(/<!-- Product grid: 10 SKUs[^>]*-->\n?/, '').replace(/<!-- Desk-bundle sub-promo[^>]*-->\n?/, '');
  // section sub-title lists the categories actually shown
  const hasErgo = products.some((p) => /ergodc/i.test(p.listBrand || ''));
  html = html.replace(/(<p style="margin:5px 0 0 0;[^>]*>)Across Retail Display Direct[\s\S]*?(<\/p>)/, `$1Across Retail Display Direct${hasErgo ? ' &amp; ERGO DC' : ''} — ${categoryLine(products)}$2`);
  // 2026-11-20: ambiguous "Coming Soon" badge -> date-specific offer label (Preview email)
  html = html.replace(/padding:6px 13px; (font-family:Arial,Helvetica,sans-serif; font-size:10px; font-weight:700;) letter-spacing:1\.5px; text-transform:uppercase;">Coming Soon<\/span>/, 'padding:6px 11px; $1 letter-spacing:1px; text-transform:uppercase; white-space:nowrap;">Offer Starts 23 Nov</span>');
  if (/1121/.test(key)) html = require('./nov21-text-fixes')(html, key); // 2026-11-21 punctuation fixes (Nov 21 emails only)
  return html;
}

// ---------- SS ----------
const SS_CARD = (p) => `  <div class="col-2" style="display:inline-block; width:100%; max-width:280px; box-sizing:border-box; vertical-align:top; padding:0 6px 16px 6px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="dm-bg" bgcolor="#ffffff" data-sku="${esc(p.sku)}" style="border:1px solid #e6e6e6; border-radius:12px; background:#ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.05); height:100%;">
      <tr><td class="pimg" align="center" valign="middle" height="188" style="height:188px; padding:16px 14px 6px 14px;" bgcolor="#ffffff"><a href="${p.url}" target="_blank" style="text-decoration:none;"><img src="${p.imageUrl}" alt="${esc(p.name)}" width="160" height="160" style="display:block; width:auto; height:auto; max-width:160px; max-height:160px; border:0; line-height:100%; border-radius:6px; margin:0 auto;" /></a></td></tr>
      <tr><td class="pnc" align="center" valign="top" height="40" style="height:40px; padding:2px 12px 0 12px;" bgcolor="#ffffff"><a href="${p.url}" target="_blank" style="text-decoration:none;"><p class="dm-text" style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:14px; font-weight:700; line-height:1.3; color:#000000; text-align:center;">${esc(p.name)}</p></a></td></tr>
      <tr><td class="pdc" align="center" valign="top" height="32" style="height:32px; padding:3px 12px 0 12px;" bgcolor="#ffffff"><p class="dm-sub" style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:11px; line-height:1.4; color:#6f6f6f; text-align:center;">${esc(p.category)}</p></td></tr>
      <tr><td class="ppc" align="center" valign="bottom" height="30" style="height:30px; padding:8px 12px 16px 12px;" bgcolor="#ffffff"><a href="${p.url}" target="_blank" style="text-decoration:none;"><p class="dm-price" style="margin:0; font-family:'Arial Black',Arial,Helvetica,sans-serif; font-size:17px; font-weight:800; color:#e11b22; text-align:center;">AUD $${money(p.price)}</p></a></td></tr>
    </table>
  </div>`;
function ssGrid(products) {
  let out = '';
  for (let i = 0; i < products.length; i += 2) {
    const a = products[i], b = products[i + 1];
    out += `<!-- PRODUCTS: ${esc(a.name)}${b ? ' | ' + esc(b.name) : ''} -->\n<tr><td bgcolor="#ffffff" style="background:#ffffff;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;"><tr><td style="padding:0 18px 0 18px;">\n  <div style="font-size:0; text-align:center;">\n  <!--[if mso]><table role="presentation" width="564" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td width="282" valign="top"><![endif]-->\n${SS_CARD(a)}\n${b ? `  <!--[if mso]></td><td width="282" valign="top"><![endif]-->\n${SS_CARD(b)}\n` : ''}  <!--[if mso]></td></tr></table><![endif]-->\n  </div>\n</td></tr></table></td></tr>\n\n`;
  }
  return out;
}
function buildSS(html, key) {
  const b = BANNERS[key]; const products = productsFor(key);
  const hs = html.indexOf('<!-- HERO BANNER');
  const tdS = html.indexOf('<tr><td bgcolor="#1a1a1a"', hs); const he = html.indexOf('</td></tr>', tdS) + '</td></tr>'.length;
  const hero = `<!-- HERO BANNER — final supplied artwork (ImageKit, 1200px JPG derivative of the finalized banner; not edited/cropped) -->\n<tr><td bgcolor="#ffffff" align="center" style="padding:0; background:#ffffff; font-size:0; line-height:0;">${heroImg(b, 'hero-img g-img')}</td></tr>`;
  html = html.slice(0, hs) + hero + html.slice(he);
  const gs = html.indexOf('<!-- PRODUCTS:');
  const ge = ['<!-- EXPLORE CTA -->', '<!-- PREVIEW CTA -->'].map((mk) => html.indexOf(mk)).filter((i) => i > gs).sort((a, b) => a - b)[0];
  if (gs < 0 || ge === undefined) throw new Error('SS grid markers not found for ' + key);
  html = html.slice(0, gs) + `<!-- ${products.length} SKUs. Source: BF2026SKUlist (Email 15% Code = Y AND Email Feature OK = Y) + live BigCommerce check 2026-11-20 (visible, available, live stock >= feature threshold, price >= $10, page + image HTTP 200). -->\n` + ssGrid(products) + html.slice(ge);
  html = html.replace(/<!-- INTERNAL DRAFT[^>]*-->/, '<!-- LOCAL DRAFT FOR REVIEW — banner + 20-product grid integrated 2026-11-20. NOT synced to Klaviyo. NOT approved for send. -->');
  html = html.replace(/<!--(?:(?!-->)[^])*?-->\n?/g, (c) => (/PLACEHOLDER ONLY|Products: 10 SKUs reused/.test(c) ? '' : c));
  // "Black Friday pricing" could read as an automatic discount; the promotion is the 15% email code only
  html = html.replace(/Black Friday pricing is now active/g, 'Our Black Friday 15% email offer is now live').replace(/our Black Friday pricing is still running/g, 'our Black Friday 15% email offer is still running').replace(/Black Friday pricing across/g, 'the Black Friday 15% email offer across').replace(/Black Friday savings are active/g, 'your Black Friday 15% email offer is active').replace(/Black Friday pricing/g, 'the Black Friday offer');
  // 2026-11-20: ambiguous "Coming Soon" badge -> date-specific offer label (Preview email)
  html = html.replace('white-space:nowrap;">Coming Soon</span>', 'white-space:nowrap;">Offer Starts 23 Nov</span>');
  if (/1121/.test(key)) html = require('./nov21-text-fixes')(html, key); // 2026-11-21 punctuation fixes (Nov 21 emails only)
  return html;
}

// ---------- SC (rebuilt from the approved weekly reference) ----------
const SCREF = rd('Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-2026-Weekly-Products-draft-v3.html');
function scRows() {
  const start = SCREF.indexOf('class="email-container"'); const openEnd = SCREF.indexOf('>', start) + 1;
  const re = /<(\/?)(table|tr)\b[^>]*>/gi; re.lastIndex = openEnd; let m, tdep = 1, rs = null; const rows = [];
  while ((m = re.exec(SCREF))) {
    const close = m[1] === '/', tag = m[2].toLowerCase();
    if (tag === 'table') { if (!close) tdep++; else { tdep--; if (tdep === 0) break; } }
    else if (!close && tdep === 1) rs = m.index;
    else if (close && tdep === 1 && rs !== null) { rows.push(SCREF.slice(rs, m.index + m[0].length)); rs = null; }
  }
  if (rows.length !== 17) throw new Error('SC reference structure changed: ' + rows.length + ' rows');
  return rows;
}
function scCardTemplate(rows) {
  const r = rows[6]; const a = r.indexOf('<td class="pc"'); const b = r.indexOf('<td class="pc"', a + 10);
  return r.slice(a, b);
}
function scCard(tpl, p) {
  // swap only the product-specific values of reference card #1
  return tpl
    .split('RLT07WHI').join(esc(p.sku))
    .split('https://sectorcare.com.au/foldable-4-wheel-rollator-walker-with-seat-136kg-white/').join(p.url)
    .split('https://cdn11.bigcommerce.com/s-498h0egvgn/products/967/images/5275/1__07914.1788318406.386.513.jpg?c=2').join(p.imageUrl)
    .split('SectorCare Foldable 4 Wheel Rollator Walker with Seat 136kg White').join(esc(p.name))
    .split('Foldable frame with a seat and 136kg capacity.').join(esc(p.category))
    .split('AUD $129.99').join('AUD $' + money(p.price));
}
const SC_BUCKETS = [
  { id: 'move', title: 'Walking and Mobility Support', cats: ['Walker Frame', 'Rollators', 'Walking Aid', 'Manual Wheelchair'] },
  { id: 'care', title: 'Bathroom, Toilet and Bedroom Support', cats: ['Bath Aids', 'Toilet Aids', 'Bed Aids'] },
];
const SC_COPY = {
  'SC-1121-EA': { pre: 'Thank you for shopping with us. Your early access to care essentials is open on 21 and 22 November.', eyebrow: 'EARLY ACCESS FOR OUR CUSTOMERS', h2: 'A thank you for shopping with us', p: 'As someone who has shopped with SectorCare before, you can browse selected care essentials a little early. Use code <strong>SCEARLY26</strong> for 15% off eligible products on 21 and 22 November.', notice: ['Your early access code', 'SCEARLY26', '15% off eligible products. Valid 21 to 22 November 2026 (AEDT), for past SectorCare customers.'], title: 'Everyday Comfort, Thoughtfully Chosen | SectorCare Early Access', cta: ['Browse the full SectorCare range.', 'Explore the Guide'] },
  'SC-1121-PREVIEW': { pre: 'A gentle first look at our gift guide. Our Black Friday code starts on 23 November.', eyebrow: 'GIFT GUIDE PREVIEW', h2: 'Thoughtful gift ideas, to browse at your own pace', p: 'Here is an early look at gift ideas for someone you care about, across mobility, bathroom safety and everyday comfort. Our Black Friday code, <strong>SCBF26</strong>, starts on 23 November, so there is nothing to redeem today.', notice: ['Coming on 23 November', 'SCBF26', '15% off eligible products. Not active yet. Valid 23 November to 1 December 2026 (AEDT).'], title: 'A Gentle Gift Guide Preview | SectorCare', cta: ['Browse the full SectorCare range.', 'Explore the Guide'] },
  'SC-1124': { pre: 'Our Black Friday gift guide is open. Use SCBF26 for 15% off eligible products until 1 December.', eyebrow: 'BLACK FRIDAY GIFT GUIDE', h2: 'Gift ideas for comfort, support and independence', p: 'Whether you are choosing a gift or something for yourself, here are practical care products across walking, bathroom and bedroom support. Use code <strong>SCBF26</strong> for 15% off eligible products through 1 December.', notice: ['Your Black Friday code', 'SCBF26', '15% off eligible products. Valid 23 November to 1 December 2026 (AEDT).'], title: 'Black Friday Gift Guide | SectorCare', cta: ['Browse the full SectorCare range.', 'Explore the Gift Guide'] },
  'SC-1130': { pre: 'A gentle reminder: your SCBF26 code ends tomorrow, 1 December.', eyebrow: 'A GENTLE REMINDER', h2: 'Still here if you need us', p: 'In case it is useful, code <strong>SCBF26</strong> for 15% off eligible products ends tomorrow, 1 December, at 11:59pm AEDT. No rush, just a few comfort and support picks below, whenever suits you.', notice: ['Offer ends 1 December', 'SCBF26', '15% off eligible products. Ends 1 December 2026 at 11:59pm AEDT.'], title: 'A Gentle Reminder | SectorCare', cta: ['Browse the full SectorCare range.', 'Explore the Range'] },
};
function buildSC(key) {
  const rows = scRows(); const tpl = scCardTemplate(rows); const c = SC_COPY[key]; const b = BANNERS[key]; const products = productsFor(key);
  // head (everything before <body) from the reference, with campaign title
  const bodyIdx = SCREF.indexOf('<body');
  const head = SCREF.slice(0, bodyIdx).replace(/<title>[^<]*<\/title>/, `<title>${esc(c.title)}</title>`);
  const bodyOpen = SCREF.slice(bodyIdx, SCREF.indexOf('>', bodyIdx) + 1);
  const pre = `<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:#e7e3db; opacity:0;">${esc(c.pre)}</div>`;
  const wrapOpen = SCREF.slice(SCREF.indexOf('<table', SCREF.indexOf(pre.slice(0, 20)) > -1 ? bodyIdx : bodyIdx), SCREF.indexOf('class="email-container"'));
  // reference wrapper up to and including the container table open tag
  const wStart = SCREF.indexOf('<table role="presentation" width="100%"', bodyIdx);
  const cEnd = SCREF.indexOf('>', SCREF.indexOf('class="email-container"')) + 1;
  const wrapper = SCREF.slice(wStart, cEnd);
  const tail = SCREF.slice(SCREF.lastIndexOf('</table><!--[if mso]></td></tr></table><![endif]-->'));
  // hero
  let hero;
  if (b) hero = rows[1].replace(/<a href="[^"]*"/, `<a href="${b.href}"`).replace(/<img src="[^"]*"[^>]*\/>/, `<img src="${b.url}" alt="${esc(b.alt)}" width="600" height="338" border="0" class="hero-img g-img" style="display:block; width:100%; max-width:600px; height:auto; margin:0 auto; border:0; outline:none; text-decoration:none; font-family:'Poppins',Arial,Helvetica,sans-serif; font-size:15px; line-height:20px; color:#465669; background:#f5f3ef;" />`);
  else hero = `<!-- HERO BANNER MISSING: no finalized SC banner was supplied for this send (only the Nov 21 Early Access banner exists). Do NOT send with this block. Insert <a><img></a> here when the correct banner is provided. -->\n<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f3ef" style="width:100%; background:#f5f3ef;"><tr><td align="center" bgcolor="#f5f3ef" style="padding:64px 30px; background:#f5f3ef; text-align:center;"><p style="margin:0; font-family:'Poppins',Arial,Helvetica,sans-serif; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#465669;">Hero banner pending</p><p style="margin:8px 0 0 0; font-family:'Poppins',Arial,Helvetica,sans-serif; font-size:12px; color:#77736c;">Final SectorCare banner for this send has not been supplied.</p></td></tr></table></td></tr>`;
  // intro
  let intro = rows[3]
    .replace(/SUPPORT FOR EVERYDAY LIVING/, esc(c.eyebrow)).replace(/Everyday Comfort, Thoughtfully Chosen/, esc(c.h2))
    .replace(/Explore practical products designed to make daily routines easier, safer and more comfortable\./, c.p);
  // offer notice (same palette/typography as the reference)
  const notice = `<tr><td class="mp" align="center" bgcolor="#ffffff" style="background:#ffffff; padding:6px 30px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; background:#f5f3ef; border:1px solid #e2ddd3; border-radius:10px;"><tr><td align="center" style="padding:16px 18px;"><p style="margin:0 0 6px 0; font-family:'Poppins',Arial,Helvetica,sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#465669;">${esc(c.notice[0])}</p><p style="margin:0 0 6px 0; font-family:Georgia,'Times New Roman',Times,serif; font-size:22px; font-weight:700; color:#232323; letter-spacing:1px;">${esc(c.notice[1])}</p><p style="margin:0; font-family:'Poppins',Arial,Helvetica,sans-serif; font-size:12px; line-height:1.6; color:#6b6862;">${esc(c.notice[2])}</p></td></tr></table></td></tr>`;
  // product sections
  const bucketOf = (p) => SC_BUCKETS.find((x) => x.cats.includes(p.category)) || SC_BUCKETS[0];
  const leadBucket = bucketOf(products[0]).id;
  const secs = SC_BUCKETS.map((bk) => ({ bk, items: products.filter((p) => bucketOf(p).id === bk.id).sort((a, b2) => (a === products[0] ? -1 : b2 === products[0] ? 1 : 0)) })).filter((s) => s.items.length);
  secs.sort((a, b2) => (a.bk.id === leadBucket ? -1 : b2.bk.id === leadBucket ? 1 : 0));
  let sections = '';
  for (const s of secs) {
    let grid = '';
    for (let i = 0; i < s.items.length; i += 2) grid += `<tr>${scCard(tpl, s.items[i])}${s.items[i + 1] ? scCard(tpl, s.items[i + 1]) : '<td class="pc" width="50%" valign="top" style="padding:0 6px 14px;">&nbsp;</td>'}</tr>`;
    sections += rows[5].replace('New Product Arrivals', esc(s.bk.title)) + `<tr><td data-section="${s.bk.id}" bgcolor="#ffffff" style="background:#ffffff; padding:0 16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${grid}</table></td></tr>`;
  }
  // closing CTA (reference rows 11-12), copy adapted; link stays on the reference's verified Daily Living page
  const cta1 = rows[11].replace('Practical support, every&nbsp;day.', 'Practical support, every&nbsp;day.').replace('Browse the full range of shower, bathroom, bedroom and daily living products from SectorCare.', esc(c.cta[0]).replace('Browse', 'Browse'));
  const cta2 = rows[12].replace(/EXPLORE DAILY LIVING ESSENTIALS/g, esc(c.cta[1]).toUpperCase()).replace(/Explore Daily Living Essentials/g, esc(c.cta[1]));
  const body = bodyOpen + pre + wrapper + rows[0] + hero + rows[2] + intro + rows[2].replace('height="24"', 'height="12"').replace('height:24px', 'height:12px') + (key === 'SC-1121-PREVIEW' ? require('./sc-bracket-offer-panel')() : notice) + rows[4] + sections + cta1 + cta2 + rows[13] + rows[14] + rows[15] + rows[16] + tail;
  const marker = `<!-- SC Black Friday 2026 — ${key}. Built from the approved weekly reference SC-2026-Weekly-Products-draft-v3.html (header, hero, intro, 2-up product cards, CTA, trust strip, contact/footer). LOCAL DRAFT FOR REVIEW: NOT synced to Klaviyo, NOT approved for send. ${products.length} SKUs: BF2026SKUlist (Email 15% Code = Y AND Email Feature OK = Y) + live BigCommerce check 2026-11-20. -->\n`;
  return head + marker + body;
}

// ---------- run ----------
const MAP = [
  ['RDD-1121-EA', 'RDD', 'Brands/RDD/Campaigns/Black-Friday-2026/Draft/', 'RDD-BF2026-Nov21-EarlyAccess-Customers-REVISED.html'],
  ['RDD-1121-PREVIEW', 'RDD', 'Brands/RDD/Campaigns/Black-Friday-2026/Draft/', 'RDD-BF2026-Nov21-Preview-Subscribers-REVISED.html'],
  ['RDD-1124', 'RDD', 'Brands/RDD/Campaigns/Black-Friday-2026/Draft/', 'RDD-BF2026-Nov24-BFWeek-REVISED.html'],
  ['RDD-1127', 'RDD', 'Brands/RDD/Campaigns/Black-Friday-2026/Draft/', 'RDD-BF2026-Nov27-BlackFriday-REVISED.html'],
  ['RDD-1130', 'RDD', 'Brands/RDD/Campaigns/Black-Friday-2026/Draft/', 'RDD-BF2026-Nov30-CyberMonday-REVISED.html'],
  ['SS-1121-EA', 'SS', 'Brands/SS/Campaigns/Black-Friday-2026/Draft/', 'SS-BF2026-Nov21-REVISED.html'],
  ['SS-1121-PREVIEW', 'SS', 'Brands/SS/Campaigns/Black-Friday-2026/Draft/', 'SS-BF2026-Nov21-Preview-Subscribers-REVISED.html'],
  ['SS-1124', 'SS', 'Brands/SS/Campaigns/Black-Friday-2026/Draft/', 'SS-BF2026-Nov24-REVISED.html'],
  ['SS-1127', 'SS', 'Brands/SS/Campaigns/Black-Friday-2026/Draft/', 'SS-BF2026-Nov27-REVISED.html'],
  ['SS-1130', 'SS', 'Brands/SS/Campaigns/Black-Friday-2026/Draft/', 'SS-BF2026-Nov30-REVISED.html'],
  ['SC-1121-EA', 'SC', 'Brands/SC/Campaigns/Black-Friday-2026/Draft/', 'SC-BF2026-Nov21-EarlyAccess-PastCustomers-REVISED.html'],
  ['SC-1121-PREVIEW', 'SC', 'Brands/SC/Campaigns/Black-Friday-2026/Draft/', 'SC-BF2026-Nov21-GiftGuide-Preview-Subscribers-REVISED.html'],
  ['SC-1124', 'SC', 'Brands/SC/Campaigns/Black-Friday-2026/Draft/', 'SC-BF2026-Nov24-GiftGuide-BFWeek-REVISED.html'],
  ['SC-1130', 'SC', 'Brands/SC/Campaigns/Black-Friday-2026/Draft/', 'SC-BF2026-Nov30-GentleReminder-REVISED.html'],
];
const manifest = [];
for (const [key, brand, dir, file] of MAP) {
  const backup = path.join(ROOT, dir, BK, file);
  if (!fs.existsSync(backup)) throw new Error('missing backup ' + backup);
  const src = fs.readFileSync(backup, 'utf8');
  const out = brand === 'RDD' ? buildRDD(src, key) : brand === 'SS' ? buildSS(src, key) : buildSC(key);
  fs.writeFileSync(path.join(ROOT, dir, file), out);
  manifest.push({ key, brand, file: dir + file, banner: BANNERS[key] ? BANNERS[key].url : null, products: productsFor(key).length, bytes: out.length });
  console.log(`${key.padEnd(17)} ${String(productsFor(key).length).padStart(2)} products  banner=${BANNERS[key] ? 'yes' : 'MISSING'}  -> ${file}`);
}
fs.writeFileSync(path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-build-manifest.json'), JSON.stringify(manifest, null, 1));
