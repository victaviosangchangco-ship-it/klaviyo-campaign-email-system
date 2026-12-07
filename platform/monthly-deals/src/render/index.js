'use strict';
// Campaign generation. The three approved Phase 2.2 / final review layouts are reused UNCHANGED as vendored builders (src/render/legacy),
// so structure-locked architecture is preserved byte for byte. This layer adds: data injection, text-only decision/promotion post-processing,
// placeholder detection, and the READY TO SEND gate. Output is always REVIEW ONLY unless every gate passes.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { detectPlaceholders, stripReviewOnly } = require('./placeholders');
const { resolveMode, spendAndSaveMessage, lowestPriceMessage, MODES } = require('../promo/modes');
const { campaignId } = require('../period');
const { evaluateOffer, injectOffer } = require('../offers/emailOffer');
const BRANDS = require('../../config/brands.json');

const LEGACY = path.join(__dirname, 'legacy');
const FILES = ['lib-base.js', 'lib3.js', 'rdd3.js', 'ss3.js', 'sc3.js'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function renderLegacy(brand, { items, products, hosted, notes = [] }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdeal-render-'));
  try {
    fs.mkdirSync(path.join(dir, 'data'));
    for (const f of FILES) fs.copyFileSync(path.join(LEGACY, f), path.join(dir, f));
    fs.writeFileSync(path.join(dir, 'product-data.json'), JSON.stringify(products));
    fs.writeFileSync(path.join(dir, 'data', 'monthly-deals.json'), JSON.stringify({ source: { notes }, items }));
    fs.writeFileSync(path.join(dir, 'data', 'hosted-assets.json'), JSON.stringify(hosted || { labels: {}, heroes: {} }));
    const mod = require(path.join(dir, brand.toLowerCase() + '3.js'));
    return mod.build();
  } finally {
    for (const k of Object.keys(require.cache)) if (k.startsWith(dir)) delete require.cache[k];
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const monthLabel = (key) => { const m = /^(\d{4})-(\d{2})$/.exec(key || ''); return m ? `${MONTHS[+m[2] - 1]} ${m[1]}` : null; };
const dateLabel = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]}` : null; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const validUrl = (u) => /^https:\/\/[^\s"'<>#]+$/.test(String(u || ''));

// Text-only post-processing. Each step runs only when its decision exists; with no decisions the output equals the vendored builder output.
function applyDecisions(html, { brand, decisions = {}, hosted = {}, promo = null, offer = null, sample = false }) {
  let out = html; const applied = [];
  const g = decisions._global || {};
  const ml = monthLabel(g.month), el = dateLabel(g.offerEnd);
  if (ml) { const n = out.length; out = out.replace(/<span class="ph" data-field="month"[^>]*>\[MONTH\]<\/span>/g, '<span data-field="month">' + esc(ml) + '</span>'); if (out.length !== n) applied.push('month'); }
  if (el) { const n = out.length; out = out.replace(/<span class="ph" data-field="offer_end"[^>]*>\[END DATE\]<\/span>/g, '<span data-field="offer_end">' + esc(el) + '</span>'); if (out.length !== n) applied.push('offer_end'); }
  const deal = decisions.brands && decisions.brands[brand] && decisions.brands[brand].dealPageUrl;
  // The Deal page must be https AND on the brand's own site (brand isolation); anything else is ignored, never applied.
  const homeHost = new URL(BRANDS[brand].home).host;
  if (validUrl(deal) && new URL(deal).host === homeHost) {
    const home = BRANDS[brand].home, hero = hosted.heroes && hosted.heroes[brand];
    if (hero) { const re = new RegExp('<a href="' + home.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '"( target="_blank" style="display:block;"><img src="' + hero.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '")'); if (re.test(out)) { out = out.replace(re, '<a href="' + deal + '"$1'); applied.push('deal_page_hero'); } }
    const reB = new RegExp('<a href="' + home.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '"([^>]*>See this month&rsquo;s deals)'); if (reB.test(out)) { out = out.replace(reB, '<a href="' + deal + '"$1'); applied.push('deal_page_button'); }
  }
  if (promo && promo.text) {
    const i = out.indexOf('data-field="offer_end"');
    // A new full-width text row directly after the offer banner table (the first </table> after the offer end). No card or product block is touched.
    const close = i >= 0 ? out.indexOf('</table>', i) : -1;
    if (close >= 0) { const at = close + 8; out = out.slice(0, at) + `\n<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" data-field="promo_message" style="padding:12px 24px 0 24px;font:600 14px/1.5 Arial,Helvetica,sans-serif;color:#2a2e34;">${esc(promo.text)}</td></tr></table>` + out.slice(at); applied.push('promo_message'); }
  }
  if (offer && offer.visible) { const r = injectOffer(out, offer.record); out = r.html; if (r.applied) applied.push('email_offer'); }
  if (sample) out = out.replace('REVIEW ONLY, NOT READY TO SEND', 'REVIEW ONLY, NOT READY TO SEND &middot; SAMPLE WITH FIXTURE DATES');
  return { html: out, applied };
}

function buildCampaign({ brand, items, products, hosted, notes = [], decisions = {}, provenance = {}, config, now = Date.now(), sample = false, requestReady = false, qa = null, priceEvidence = null }) {
  if (!BRANDS[brand] || !BRANDS[brand].inScope) throw new Error('BRAND_OUT_OF_SCOPE: ' + brand);
  const gates = require('../gates');
  const brandItems = items.filter((i) => i.brand === brand);
  const g = decisions._global || {};
  const modeInfo = resolveMode({ goLiveDate: g.goLiveDate, month: g.month, now, config });
  let promo = null;
  if (modeInfo.mode === MODES.SPEND_AND_SAVE) promo = spendAndSaveMessage({ brand, event: modeInfo.event, items: brandItems });
  else if (modeInfo.mode === MODES.LOWEST_PRICE) { const m = lowestPriceMessage({ items: brandItems, config, decisions }); promo = m.usable ? m : null; }
  const offer = evaluateOffer({ brand, items: brandItems, decisions });
  let html = renderLegacy(brand, { items, products, hosted, notes });
  const post = applyDecisions(html, { brand, decisions, hosted, promo, offer, sample });
  html = post.html;
  const gateResult = gates.evaluateGates({ brand, items: brandItems, html, decisions, provenance: sample ? { ...provenance, fixture: true } : provenance, modeInfo, promo, config, qa, now, hosted, offer, applied: post.applied, priceEvidence });
  const ready = gateResult.every((x) => x.pass);
  if (requestReady && !ready) { const e = new Error('GATE_BLOCKED: ' + gateResult.filter((x) => !x.pass).map((x) => x.id).join(', ')); e.code = 'GATE_BLOCKED'; e.gates = gateResult; throw e; }
  const finalHtml = requestReady && ready ? stripReviewOnly(html) : html;
  return { brand, campaignId: campaignId(brand, g.month), html: finalHtml, reviewOnly: !(requestReady && ready), ready, gates: gateResult, mode: modeInfo.mode, modeReasons: modeInfo.reasons, applied: post.applied, offer: { visible: offer.visible, reasons: offer.reasons }, placeholders: detectPlaceholders(html) };
}

module.exports = { buildCampaign, renderLegacy, applyDecisions, monthLabel, dateLabel };
