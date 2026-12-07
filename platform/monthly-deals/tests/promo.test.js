'use strict';
const test = require('node:test');
const assert = require('node:assert');
const H = require('./helpers');
const { resolveMode, spendAndSaveMessage, lowestPriceMessage, eligibleForLowestPrice } = require('../src/promo/modes');
const { localToUtcMs, formatLocal, offsetMinutes } = require('../src/tz');
const PROMO = require('../config/promotions.json');

const utc = (s) => new Date(localToUtcMs(s)).toISOString();
const clone = () => JSON.parse(JSON.stringify(PROMO));

test('Australia/Sydney handling: summer (UTC+11), winter (UTC+10) and the daylight-saving boundary', () => {
  assert.strictEqual(utc('2026-12-01T23:59'), '2026-12-01T12:59:00.000Z');
  assert.strictEqual(utc('2026-07-01T00:00'), '2026-06-30T14:00:00.000Z');
  assert.strictEqual(offsetMinutes(Date.UTC(2026, 11, 1)), 660); assert.strictEqual(offsetMinutes(Date.UTC(2026, 6, 1)), 600);
  assert.strictEqual(formatLocal(Date.parse('2026-12-01T12:59:00Z')), '2026-12-01T23:59');
  assert.throws(() => localToUtcMs('2026-12-01'), /BAD_LOCAL_DATETIME/);
});

test('mode: a go-live inside the Spend and Save window resolves to SPEND_AND_SAVE', () => {
  const r = resolveMode({ goLiveDate: '2026-11-27', now: Date.parse('2026-11-26T00:00:00Z') });
  assert.strictEqual(r.mode, 'SPEND_AND_SAVE'); assert.strictEqual(r.event.id, 'BF-2026'); assert.strictEqual(r.expiredAtNow, false);
});

test('mode: expired promotion is detected when "now" is past the expiry', () => {
  const r = resolveMode({ goLiveDate: '2026-11-27', now: Date.parse('2026-12-03T00:00:00Z') });
  assert.strictEqual(r.mode, 'SPEND_AND_SAVE'); assert.strictEqual(r.expiredAtNow, true); assert.ok(r.reasons.includes('PROMOTION_EXPIRED_AT_NOW'));
});

test('mode: after the event ends, Lowest Price is NOT assumed; it needs the month to be confirmed', () => {
  const a = resolveMode({ goLiveDate: '2026-12-05', month: '2026-12' });
  assert.strictEqual(a.mode, 'NONE'); assert.ok(a.reasons.includes('LOWEST_PRICE_NOT_CONFIRMED_FOR_MONTH'));
  const cfg = clone(); cfg.lowestPrice.confirmedForMonths = ['2026-12'];
  assert.strictEqual(resolveMode({ goLiveDate: '2026-12-05', month: '2026-12', config: cfg }).mode, 'LOWEST_PRICE');
  assert.strictEqual(resolveMode({ goLiveDate: '2027-01-10', month: '2027-01', config: cfg }).mode, 'LOWEST_PRICE'.replace('LOWEST_PRICE', 'NONE'));
});

test('mode: missing or invalid go-live date, and a date before any event', () => {
  assert.ok(resolveMode({}).reasons.includes('GO_LIVE_DATE_MISSING'));
  assert.ok(resolveMode({ goLiveDate: 'nonsense' }).reasons.includes('GO_LIVE_DATE_INVALID'));
  assert.ok(resolveMode({ goLiveDate: '2026-06-01' }).reasons.includes('NO_EVENT_COVERS_GO_LIVE_DATE'));
});

test('dates are configuration, not hard-coded rules: a different event window changes the answer', () => {
  const cfg = clone(); cfg.events[0].startsAt = '2027-03-01T00:00'; cfg.events[0].endsAt = '2027-03-08T00:00';
  assert.strictEqual(resolveMode({ goLiveDate: '2026-11-27', config: cfg }).mode, 'NONE');
  assert.strictEqual(resolveMode({ goLiveDate: '2027-03-02', config: cfg, now: Date.parse('2027-03-02T00:00:00Z') }).mode, 'SPEND_AND_SAVE');
});

test('Spend and Save thresholds per brand; STACK has none', () => {
  const ev = PROMO.events[0];
  assert.strictEqual(spendAndSaveMessage({ brand: 'RDD', event: ev }).text, 'Spend $200, save $10 sitewide, applied automatically at checkout.');
  assert.strictEqual(spendAndSaveMessage({ brand: 'SS', event: ev }).text, 'Spend $500, save $30 sitewide, applied automatically at checkout.');
  assert.strictEqual(spendAndSaveMessage({ brand: 'SC', event: ev }).text, 'Spend $500, save $30 sitewide, applied automatically at checkout.');
  assert.strictEqual(spendAndSaveMessage({ brand: 'STACK', event: ev }), null);
});

test('Spend and Save exclusions: excluded SKUs shown add a note; the wording is proposed, not approved', () => {
  const ev = PROMO.events[0];
  const items = [H.item({ sku: 'A', ssExclude: true, status: 'OK', tier: 'PRICE_MATCHED' }), H.item({ sku: 'B', ssExclude: false, status: 'OK', tier: 'PRICE_MATCHED' })];
  const m = spendAndSaveMessage({ brand: 'RDD', event: ev, items });
  assert.deepStrictEqual(m.excludedShown, ['A']); assert.match(m.text, /excluded/); assert.strictEqual(m.approved, false);
  const none = spendAndSaveMessage({ brand: 'RDD', event: ev, items: [items[1]] });
  assert.doesNotMatch(none.text, /excluded/);
});

test('Lowest Price: requires approved wording AND a compliance approver AND eligible SKUs only', () => {
  const items = [H.item({ status: 'OK', lowestPriceLabel: true })];
  assert.strictEqual(lowestPriceMessage({ items }).usable, false); // no wording
  const cfg = clone(); cfg.lowestPrice.approvedWording = 'Lowest price for the month';
  assert.strictEqual(lowestPriceMessage({ items, config: cfg }).usable, false); // no compliance approver
  const dec = { _global: { complianceApproval: { approver: 'someone', wordingId: 'w1' } } };
  assert.strictEqual(lowestPriceMessage({ items, config: cfg, decisions: dec }).usable, true);
  const mixed = [...items, H.item({ sku: 'X', status: 'OK', lowestPriceLabel: false })];
  const m = lowestPriceMessage({ items: mixed, config: cfg, decisions: dec });
  assert.strictEqual(m.usable, false); assert.deepStrictEqual(m.ineligible, ['X']);
  assert.strictEqual(eligibleForLowestPrice(H.item({ maxDiscount: 0 })), false);
});

test('the shipped config does not mark the event verified or the copy approved', () => {
  assert.strictEqual(PROMO.events[0].verified, false); assert.strictEqual(PROMO.events[0].copy.approved, false);
  assert.strictEqual(PROMO.deployment.enabled, false);
});
