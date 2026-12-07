
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { finding } = require('../qa/validators');

const MASTER_FILES = Object.freeze({
  RDD: 'Templates/Weekly/Masters/RDD-v1.html',
  SS: 'Templates/Weekly/Masters/SS-v1.html',
  SC: 'Templates/Weekly/Masters/SC-v1.html',
});

const SPECIAL_TYPES = /\b(?:promo|promotion|seasonal|holiday|clearance|launch|monthly|automation|black friday|cyber monday)\b/i;
const TOKEN = /\[\[([A-Z_]+)\]\]/g;
const FRAGMENT = /\n?<!-- WEEKLY:(card|pair|odd|stock)\r?\n([\s\S]*?)\r?\n-->/g;
const LABEL_COLOURS = { RDD: ['#F47C20', '#222222'], SC: ['#465669', '#FFFFFF'] };

// A "regular Weekly" campaign: weekly cadence, no special/promotional type or promotion fields.
function isRegularWeekly(campaign) {
  if (!campaign || campaign.cadence !== 'weekly') return false;
  const type = [campaign.campaign_type, campaign.topic_category_slug]
    .filter(Boolean).join(' ').replaceAll('_', ' ').replaceAll('-', ' ');
  return !SPECIAL_TYPES.test(type) && !campaign.promo_code && !campaign.promo_text;
}

function resolveWeeklyMaster({ brand, campaign, pkg }) {
  const file = Object.hasOwn(MASTER_FILES, brand.code) ? MASTER_FILES[brand.code] : null;
  const type = [campaign?.campaign_type, campaign?.topic_category_slug]
    .filter(Boolean).join(' ').replaceAll('_', ' ').replaceAll('-', ' ');
  if (
    !file || campaign?.cadence !== 'weekly' || SPECIAL_TYPES.test(type) ||
    pkg?.promotion || pkg?.coupon
  ) return null;
  if (campaign.brand && String(campaign.brand).toUpperCase() !== brand.code) {
    throw new Error('Weekly master brand does not match the campaign record.');
  }
  if (campaign.campaign_id && !campaign.campaign_id.startsWith(brand.code + '-')) {
    throw new Error('Weekly master brand does not match the campaign ID.');
  }
  return file;
}

function escape(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function verifiedUrl(value, label) {
  let url;
  try { url = new URL(value); } catch { throw new Error('Missing verified ' + label + '.'); }
  if (url.protocol !== 'https:' || url.username || url.password || /^(localhost|127\.)/.test(url.hostname)) {
    throw new Error('Invalid verified ' + label + '.');
  }
  return escape(value);
}

function fill(fragment, values) {
  return fragment.replace(TOKEN, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error('Weekly master requires ' + key + '.');
    return values[key];
  });
}

function arrivalRow(brand, product) {
  const palette = LABEL_COLOURS[brand.code];
  const evidence = product.newArrival;
  if (!palette || evidence?.eligible !== true || !evidence.firstPublicDate || !evidence.source) return '';
  const [background, colour] = palette;
  const alignment = brand.code === 'SC' ? 'left' : 'center';
  return '<tr><td align="' + alignment + '" style="padding:2px 12px 6px;">' +
    '<table role="presentation" border="0" cellpadding="0" cellspacing="0" align="' + alignment + '"><tr>' +
    '<td bgcolor="' + background + '" style="background:' + background + ';color:' + colour +
    ';border-radius:3px;padding:4px 6px;font:700 10px Arial,sans-serif;">NEW ARRIVAL</td></tr></table></td></tr>';
}

function formattedCard(template, brand, product) {
  const minimum = Number(product.minimumOrderQty ?? product.minOrderQty ?? product.orderQuantityMinimum ?? product.minimumOrderQuantity ?? product.minimum_order_quantity ?? 1);
  const detail = [product.cardDescription || product.desc, minimum > 1 ? 'Minimum order: ' + minimum : '']
    .filter(Boolean).join(' · ');
  if (!(product.sku || product.id) || !product.name || !product.priceLabel) {
    throw new Error('Weekly master requires a verified product identity, title and price for each product.');
  }
  // Variant-based parents can have a real catalog product ID and a blank base
  // SKU. Keep the catalog identity verbatim without manufacturing a SKU.
  const markup = product.sku ? template : template.replace('data-sku="[[SKU]]"', 'data-product-id="[[SKU]]"');
  return fill(markup, {
    SKU: escape(product.sku || product.id), NAME: escape(product.name), DETAIL: escape(detail), PRICE: escape(product.priceLabel),
    PHOTO: verifiedUrl(product.imageUrl, 'product image'),
    PRODUCT_URL: verifiedUrl(product.url, 'product destination'),
    ARRIVAL_ROW: arrivalRow(brand, product),
  });
}

function renderWeeklyMaster({ repoRoot, brand, pkg, campaign, inventoryVerified = false }) {
  const file = resolveWeeklyMaster({ brand, campaign, pkg });
  if (!file) return null;
  let template;
  try { template = fs.readFileSync(path.join(repoRoot, file), 'utf8'); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    throw new Error('Approved Weekly master is missing: ' + file);
  }
  const fragments = {};
  const document = template.replace(FRAGMENT, (_, key, value) => {
    if (Object.hasOwn(fragments, key)) throw new Error('Duplicate Weekly master fragment: ' + key);
    fragments[key] = value.trim();
    return '';
  });
  if (!fragments.card || !fragments.pair || !fragments.odd || !Object.hasOwn(fragments, 'stock')) {
    throw new Error('The approved Weekly master is incomplete: ' + file);
  }
  const products = pkg.groups?.length ? pkg.groups.flatMap(group => group.products) : pkg.products;
  if (!Array.isArray(products) || products.length < 2) throw new Error('Weekly master needs at least two verified products.');
  const identities = products.map(product => product.sku
    ? 'sku:' + String(product.sku).toUpperCase()
    : 'product:' + product.id);
  if (new Set(identities).size !== products.length) {
    throw new Error('Weekly master received duplicate product identities.');
  }
  const leadSku = pkg.heroProduct?.sku ?? pkg.heroImage?.productSku;
  const leadIndex = brand.code === 'SC' && leadSku ? products.findIndex(p => p.sku === leadSku) : -1;
  const ordered = leadIndex > 0 ? [products[leadIndex], ...products.filter((_, i) => i !== leadIndex)] : products;
  const hero = pkg.heroImage;
  if (!hero?.alt || !(Number(hero.height) > 0)) throw new Error('Weekly master needs a verified hero with alt text and display height.');
  const heading = pkg.sectionTitle || pkg.heroHeading;
  const intro = (pkg.introParas || []).filter(Boolean).join(' ') || pkg.heroBody;
  if (!pkg.subject || !pkg.preheader || !heading || !intro) throw new Error('Weekly master needs fresh subject, preview and introduction copy.');
  const cards = ordered.map(product => formattedCard(fragments.card, brand, product));
  const rows = [];
  for (let n = 0; n < cards.length; n += 2) {
    const right = cards[n + 1];
    rows.push(right
      ? fill(fragments.pair, { CARDS: cards[n] + right })
      : fill(fragments.odd, { CARD: cards[n].replace(/width="50%"/, 'width="100%"') }));
  }
  const campaignDate = campaign.scheduled_date ?? campaign.send_date;
  const parsedDate = campaignDate == null ? new Date() : new Date(campaignDate);
  if (Number.isNaN(parsedDate.getTime())) throw new Error("Weekly master requires a valid campaign date.");
  const html = fill(document, {
    SUBJECT: escape(pkg.subject), PREVIEW: escape(pkg.preheader), HEADING: escape(heading), INTRO: escape(intro),
    HERO_IMAGE: verifiedUrl(hero.url, 'hero image'),
    HERO_URL: verifiedUrl(hero.link || brand.identity?.website?.value, 'hero destination'),
    HERO_ALT: escape(hero.alt), HERO_HEIGHT: escape(hero.height), PRODUCT_ROWS: rows.join('\n'),
    COPYRIGHT_YEAR: String(parsedDate.getUTCFullYear()),
    STOCK_ROW: inventoryVerified ? fragments.stock : '',
  });
  if (/\[\[[A-Z_]+\]\]/.test(html)) throw new Error('Unfilled slot in approved Weekly master.');
  return { html, meta: { master: file, productsRendered: cards.length, rows: rows.length, groups: 1, trimmedFrom: products.length } };
}

function checkWeeklyMasterVisualContract({ repoRoot, brand, rendered }) {
  const master = MASTER_FILES[brand.code];
  if (!master || rendered.meta.master !== master) {
    return finding('blocker', 'weekly-master-identity', 'The rendered master does not match the campaign brand.', 'Weekly masters');
  }
  const fixedSegments = fs.readFileSync(path.join(repoRoot, master), 'utf8')
    .replace(FRAGMENT, '').split(/\[\[[A-Z_]+\]\]/g);
  let position = 0;
  for (const fixed of fixedSegments) {
    const match = rendered.html.indexOf(fixed, position);
    if (match < 0) {
      return finding('blocker', 'weekly-master-visual', 'Approved Weekly master structure changed.', 'Weekly masters');
    }
    position = match + fixed.length;
  }
  return finding('pass', 'weekly-master-visual', 'Approved brand master structure and closing CTA are intact.', 'Weekly masters');
}

module.exports = { MASTER_FILES, isRegularWeekly, resolveWeeklyMaster, renderWeeklyMaster, checkWeeklyMasterVisualContract };
