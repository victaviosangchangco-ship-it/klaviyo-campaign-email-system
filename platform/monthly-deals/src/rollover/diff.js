'use strict';
// Monthly rollover: added, retained and dropped SKUs; changed prices, labels, eligibility and bundle conditions; expired offers.
// Dropped SKUs go on a suppression list and are removed from future Monthly Deals materials. Historical campaigns and archives are never touched.
const { events, bounds } = require('../promo/modes');
const PROMO = require('../../config/promotions.json');
const { dayStart } = require('../tz');

const TRACKED = [
  ['deal', 'price'], ['rrp', 'reference price'], ['label', 'discount label'], ['maxDiscount', 'discount tier'],
  ['lowestPriceLabel', 'promotional eligibility'], ['ssExclude', 'promotional eligibility'], ['emailCode', 'email code'], ['listName', 'bundle conditions / description'],
];

function diffLists(prev = [], curr = [], { goLiveDate = null, now = Date.now(), config = PROMO, prevNotes = [], currNotes = [] } = {}) {
  const key = (i) => `${i.brand}|${i.sku}`;
  const pm = new Map(prev.map((i) => [key(i), i])), cm = new Map(curr.map((i) => [key(i), i]));
  const added = [], retained = [], dropped = [], changed = [];
  for (const [k, c] of cm) {
    if (!pm.has(k)) { added.push({ sku: c.sku, brand: c.brand }); continue; }
    retained.push({ sku: c.sku, brand: c.brand });
    const p = pm.get(k);
    for (const [f, cat] of TRACKED) if (JSON.stringify(p[f] ?? null) !== JSON.stringify(c[f] ?? null)) changed.push({ sku: c.sku, brand: c.brand, field: f, category: cat, from: p[f] ?? null, to: c[f] ?? null });
  }
  for (const [k, p] of pm) if (!cm.has(k)) dropped.push({ sku: p.sku, brand: p.brand });
  const at = goLiveDate ? dayStart(goLiveDate) : now;
  const expiredOffers = events(config, 'spend-and-save').filter((e) => at >= bounds(e, config.timezone).end).map((e) => e.id);
  return { added, retained, dropped, changed, notesChanged: JSON.stringify(prevNotes) !== JSON.stringify(currNotes), expiredOffers, suppression: dropped.map((d) => d.sku) };
}

function applySuppression(items, suppression = []) {
  const s = new Set(suppression);
  return { kept: items.filter((i) => !s.has(i.sku)), removed: items.filter((i) => s.has(i.sku)).map((i) => i.sku) };
}

module.exports = { diffLists, applySuppression };
