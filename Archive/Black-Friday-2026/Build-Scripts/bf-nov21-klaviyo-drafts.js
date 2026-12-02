// BF2026 Nov 21 — prepare the six Klaviyo DRAFTS. DRAFT ONLY: never schedules or sends (no send endpoint is referenced).
//  - RDD: update the two EXISTING drafts (template + subject/preview); audiences are NOT changed.
//  - SS/SC: create the four missing drafts (only verified audience ids), then attach the HTML via the same tested services.
// Usage: node Black-Friday-2026/Build-Scripts/bf-nov21-klaviyo-drafts.js [--dry-run] [--only KEY]
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const K = path.join(ROOT, 'platform', 'integrations', 'klaviyo');
const { loadKlaviyoConfig, resolveKlaviyoCredential } = require(path.join(K, 'config'));
const { KlaviyoClient } = require(path.join(K, 'client'));
const { buildCampaignPayload, resolveSender, CAMPAIGNS_PATH, campaignIdMatchesName, campaignUrl } = require(path.join(K, 'draft-campaign-service'));
const { syncCampaignDraft, listEmailCampaigns } = require(path.join(K, 'sync-campaign-draft'));
const { createRecipientEstimator } = require(path.join(K, 'recipient-estimation'));
const DRY = process.argv.includes('--dry-run');
const ONLY = (process.argv.indexOf('--only') > -1) ? process.argv[process.argv.indexOf('--only') + 1] : null;
const D = (b, f) => `Brands/${b}/Campaigns/Black-Friday-2026/Draft/${f}`;

// Verified audience ids only (see the 2026-11-21 audit). null include = unresolved -> not configured.
const PLAN = [
  { key: 'RDD-EA', brand: 'RDD', exactName: true, id: 'RDD-BF2026-Nov21-EarlyAccess-PastCustomers', file: D('RDD', 'RDD-BF2026-Nov21-EarlyAccess-Customers-REVISED.html'),
    subject: 'Your Black Friday Early Access Is Live', preview: 'Use RDDEARLY26 for 15% off eligible products, today and tomorrow only.', code: 'RDDEARLY26', banner: 'rdd-bf2026-2026-11-21-early-access-past-customers',
    included: ['SrNMNT'], excluded: ['XYFRUs'] },
  { key: 'RDD-PREVIEW', brand: 'RDD', id: 'RDD-BF2026-Nov21-Preview-OtherSubscribers-AUDIENCE-PENDING', exactName: true, file: D('RDD', 'RDD-BF2026-Nov21-Preview-Subscribers-REVISED.html'),
    subject: 'Your Black Friday Preview', preview: 'A first look at Black Friday. Your code RDDBF26 starts on 23 November.', code: 'RDDBF26', banner: 'rdd-bf2026-2026-11-21-bf-preview-other-subscribers',
    included: ['SgePwp'], excluded: ['SrNMNT', 'XYFRUs'] },
  { key: 'SS-EA', brand: 'SS', id: 'SS-BF2026-Nov21-EarlyAccess-Customers', file: D('SS', 'SS-BF2026-Nov21-REVISED.html'),
    subject: 'Black Friday Early Access Is Open', preview: 'Use SSEARLY26 for 15% off eligible products on 21 and 22 November.', code: 'SSEARLY26', banner: 'ss-bf2026-2026-11-21-early-access-past-customers',
    included: ['RUu7bA'], excluded: ['RJ9SqN', 'SNbT7E'] },
  { key: 'SS-PREVIEW', brand: 'SS', id: 'SS-BF2026-Nov21-Preview-Subscribers', file: D('SS', 'SS-BF2026-Nov21-Preview-Subscribers-REVISED.html'),
    subject: 'Black Friday Is Almost Here', preview: 'Preview eligible products. Your SSBF26 code starts on 23 November.', code: 'SSBF26', banner: 'ss-bf2026-2026-11-21-bf-preview-other-subscribers',
    included: ['UuyeSE'], excluded: ['RUu7bA', 'RJ9SqN', 'SNbT7E'] },
  { key: 'SC-EA', brand: 'SC', id: 'SC November 21 Early Access - AUDIENCE PENDING', exactName: true, placeholderList: { id: 'Xy2wrD', name: 'Preview List', maxProfiles: 1 }, file: D('SC', 'SC-BF2026-Nov21-EarlyAccess-PastCustomers-REVISED.html'),
    subject: 'A Thank You: Early Access to Care Essentials', preview: 'Use SCEARLY26 for 15% off eligible products on 21 and 22 November.', code: 'SCEARLY26', banner: 'sc-bf2026-2026-11-21-early-access-past-customers',
    included: ['Xy2wrD'], excluded: ['Vy5qj7'] },
  { key: 'SC-PREVIEW', brand: 'SC', id: 'SC-BF2026-Nov21-GiftGuide-Preview-Subscribers', file: D('SC', 'SC-BF2026-Nov21-GiftGuide-Preview-Subscribers-REVISED.html'),
    subject: 'A Gentle Gift Guide Preview', preview: 'Browse gift ideas now. Your SCBF26 code starts on 23 November.', code: 'SCBF26', banner: 'sc-bf2026-2026-11-21-bf-preview-other-subscribers',
    included: ['Vetxku'], excluded: ['Vy5qj7'] },
];

// Push-copy only: drop internal review comments (local file is untouched). Conditional comments are left alone.
const pushHtml = (h) => h.replace(/<!--(?:(?!-->)[^])*?-->\n?/g, (c) => (/LOCAL DRAFT FOR REVIEW|BF2026SKUlist|Reports\/|PLACEHOLDER/.test(c) && !/^<!--\[if|^<!--<!/.test(c) ? '' : c));

function clientsFor(cfg) {
  const mk = (apiKey) => new KlaviyoClient({ apiBaseUrl: cfg.apiBaseUrl, revision: cfg.revision, apiKey, timeoutMs: 30000 });
  return { campaign: mk(resolveKlaviyoCredential(cfg, 'campaign')) };
}

async function checkAudienceIds(client, ids) {
  const out = [];
  for (const id of ids) {
    let kind = null, name = null;
    for (const [p, k] of [['/segments/', 'segment'], ['/lists/', 'list']]) {
      try { const j = await client.get(`${p}${id}/?fields[${k}]=name`); name = j.data.attributes.name; kind = k; break; } catch (e) { /* try next */ }
    }
    if (!kind) throw new Error(`audience id ${id} not found in this brand's account (refusing)`);
    out.push({ id, kind, name });
  }
  return out;
}

(async () => {
  const results = [];
  for (const c of PLAN.filter((p) => !ONLY || p.key === ONLY)) {
    try {
    const cfg = loadKlaviyoConfig(c.brand);
    const { campaign: client } = clientsFor(cfg);
    const acct = await client.get('/accounts/');
    const accountId = acct.data[0].id;
    const expected = { RDD: 'XAUdQX', SS: 'T7SuPP', SC: 'W2Ua5v' }[c.brand];
    if (accountId !== expected) throw new Error(`${c.key}: account ${accountId} != expected ${expected} (brand isolation) — STOP`);
    const html = pushHtml(fs.readFileSync(path.join(ROOT, c.file), 'utf8'));
    if (!html.includes(c.code)) throw new Error(`${c.key}: coupon ${c.code} not in HTML — STOP`);
    if (/coming soon|HERO BANNER MISSING|Hero banner pending|\[DRAFT/i.test(html)) throw new Error(`${c.key}: placeholder text in HTML — STOP`);
    if (!html.includes(c.banner)) throw new Error(`${c.key}: expected hosted banner ${c.banner} not in HTML — STOP`);
    console.log(`\n=== ${c.key} (${c.brand} ${accountId}) ===`);
    let draftId = null;
    const existing = (await listEmailCampaigns(client)).filter((x) => campaignIdMatchesName(x.attributes.name, c.id));
    if (c.existing) {
      if (existing.length !== 1 || existing[0].attributes.status !== 'Draft') throw new Error(`${c.key}: expected exactly one Draft named ${c.id}, found ${existing.length}`);
      draftId = existing[0].id; console.log('  existing draft:', draftId, '(audience left unchanged)');
    } else if (existing.length) {
      if (existing.length > 1 || existing[0].attributes.status !== 'Draft') throw new Error(`${c.key}: existing campaign(s) for ${c.id} not a single Draft — STOP`);
      draftId = existing[0].id; console.log('  reusing existing draft:', draftId);
    } else {
      const sender = await resolveSender(cfg, client);
      console.log(`  sender: ${sender.fromLabel} <${sender.fromEmail}> reply-to ${sender.replyToEmail} (${sender.source})`);
      if (c.placeholderList) {
        const pl = await client.get(`/lists/${c.placeholderList.id}/?additional-fields[list]=profile_count&fields[list]=name,profile_count`);
        const pa = pl.data.attributes;
        if (pa.name !== c.placeholderList.name || !(pa.profile_count <= c.placeholderList.maxProfiles)) throw new Error(`placeholder list check failed: "${pa.name}" count ${pa.profile_count} — STOP`);
        console.log(`  placeholder audience verified: ${c.placeholderList.id} "${pa.name}" (${pa.profile_count} profile) — TEMPORARY, not a final audience`);
      }
      const inc = c.included ? await checkAudienceIds(client, c.included) : [];
      const exc = await checkAudienceIds(client, c.excluded || []);
      console.log('  include:', c.included ? inc.map((a) => `${a.id} ${a.kind} "${a.name}"`).join('; ') : '(UNRESOLVED — not configured)');
      console.log('  exclude:', exc.map((a) => `${a.id} ${a.kind} "${a.name}"`).join('; ') || '(none)');
      if (DRY) { console.log('  DRY RUN: would create draft', `${c.id}${c.nameTag || ''}: ${c.subject}`); results.push({ key: c.key, dry: true }); continue; }
      const name = c.exactName ? c.id : `${c.id}${c.nameTag || ''}: ${c.subject}`;
      const payload = buildCampaignPayload({ name, includedAudienceIds: c.included || ['__PLACEHOLDER__'], excludedAudienceIds: c.excluded || [], subject: c.subject, previewText: c.preview, fromEmail: sender.fromEmail, fromLabel: sender.fromLabel, replyToEmail: sender.replyToEmail, label: name });
      if (!c.included) {
        // unresolved audience: first try creating with NO included audience
        payload.data.attributes.audiences.included = [];
      }
      let res;
      try { res = await client.post(CAMPAIGNS_PATH, payload); }
      catch (e) {
        if (c.included) throw e;
        console.log('  empty-audience create rejected by Klaviyo:', String(e.message).slice(0, 200));
        throw new Error(`${c.key}: Klaviyo will not create a draft without an included audience — STOP (no guessed audience applied)`);
      }
      draftId = res.data.id; console.log('  created draft:', draftId, 'status', res.data.attributes.status);
    }
    if (DRY) { console.log('  DRY RUN: would attach template + set subject/preview'); results.push({ key: c.key, dry: true, draftId }); continue; }
    const r = await syncCampaignDraft({ brand: c.brand, campaignId: c.id, filePath: c.file, html, subject: c.subject, previewText: c.preview });
    console.log(`  template ${r.templateName} -> ${r.assignedTemplateId} | ${r.htmlBytes} bytes | draft status ${r.status} | dup drafts ${r.duplicateDraftCount} | verified ${r.verified}`);
    results.push({ key: c.key, brand: c.brand, draftId: r.draftId, verified: r.verified, name: r.draftName, url: campaignUrl(r.draftId) });
    } catch (e) { console.log(`  STOPPED ${c.key}: ${String(e.message).slice(0, 300)}`); results.push({ key: c.key, error: String(e.message).slice(0, 300) }); }
  }
  const outPath = path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-nov21-klaviyo-drafts.json');
  if (!DRY) {
    let prev = []; try { prev = JSON.parse(fs.readFileSync(outPath, 'utf8')).results || []; } catch (e) { /* none */ }
    const merged = prev.filter((p) => !results.some((r) => r.key === p.key)).concat(results);
    fs.writeFileSync(outPath, JSON.stringify({ at: new Date().toISOString(), dry: false, results: merged }, null, 1));
  }
})().catch((e) => { console.error('STOPPED:', String(e.message).slice(0, 400)); process.exitCode = 1; });
