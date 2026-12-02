// BF2026 Nov 24 — create ONE Klaviyo DRAFT per brand (RDD, SS, SC) from the KLAVIYO-DRAFT-FINAL HTML.
// DRAFT ONLY: never schedules or sends (no send/schedule endpoint is referenced). Dry-run unless --apply.
//  - verifies account id per brand (brand isolation), verifies every audience id + expected name in THAT brand's account
//  - refuses if any Nov24 campaign already exists in the account (no duplicates; existing drafts are never touched)
//  - verifies every URL in the HTML is HTTP 200 before any write
// Usage: node Black-Friday-2026/Build-Scripts/bf-nov24-klaviyo-drafts.js [--apply] [--only RDD|SS|SC] [--skip-links]
// Credentials are loaded by the project loader (git-ignored .env); nothing secret is printed.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const K = path.join(ROOT, 'platform', 'integrations', 'klaviyo');
const { loadKlaviyoConfig, resolveKlaviyoCredential } = require(path.join(K, 'config'));
const { KlaviyoClient } = require(path.join(K, 'client'));
const { buildCampaignPayload, resolveSender, CAMPAIGNS_PATH, campaignUrl } = require(path.join(K, 'draft-campaign-service'));
const { syncCampaignDraft, listEmailCampaigns } = require(path.join(K, 'sync-campaign-draft'));
const { createRecipientEstimator } = require(path.join(K, 'recipient-estimation'));
const APPLY = process.argv.includes('--apply');
const SKIP_LINKS = process.argv.includes('--skip-links');
const ONLY = process.argv.indexOf('--only') > -1 ? process.argv[process.argv.indexOf('--only') + 1] : null;
const D = (b, f) => `Brands/${b}/Campaigns/Black-Friday-2026/Draft/${f}`;
const ACCOUNT = { RDD: 'XAUdQX', SS: 'T7SuPP', SC: 'W2Ua5v' };

// Audience ids verified 2026-11-24 against each brand's own account (names asserted at run time).
// SUBJECT lines are PROPOSED (no approved Nov 24 subject exists in repo or Klaviyo) and mirror each email's own on-page headline.
// PREVIEW text mirrors each approved HTML's hidden preheader (SS dash removed).
const PLAN = [
  { brand: 'RDD', name: 'RDD-BF2026-Nov24-MainBF', file: D('RDD', 'RDD-BF2026-Nov24-BFWeek-KLAVIYO-DRAFT-FINAL.html'),
    subject: 'Black Friday Week Is On', preview: 'Discover selected deals across RDD categories and product ranges.',
    code: 'RDDBF26', banner: 'rdd-bf2026-2026-11-24-main-bf-email-1200.jpg',
    included: [['Wvpc2B', 'G | 1/5'], ['RNVkpn', 'G | 2/5'], ['VBLCht', 'G | 3/5'], ['S9FRKS', 'G | 4/5'], ['YwikHq', 'G | 5/5'], ['SgePwp', 'Email List']],
    excluded: [['XYFRUs', 'RDD | BF 7-Day Purchaser Suppression']] },
  { brand: 'SS', name: 'SS-BF2026-Nov24-MainBF', file: D('SS', 'SS-BF2026-Nov24-KLAVIYO-DRAFT-FINAL.html'),
    subject: 'Black Friday Is Live', preview: 'Black Friday is live. Bollards, ramps and site essentials, 15% off with code SSBF26.',
    code: 'SSBF26', banner: 'ss-bf2026-2026-11-24-main-bf-email-1200.jpg',
    included: [['UuyeSE', '60D Active Customers'], ['TvB2sC', 'Email List']],
    excluded: [['RJ9SqN', 'SS | BF 7-Day Purchaser Suppression'], ['SNbT7E', 'unsuscribed list']] },
  { brand: 'SC', name: 'SC-BF2026-Nov24-GiftGuide', file: D('SC', 'SC-BF2026-Nov24-GiftGuide-BFWeek-KLAVIYO-DRAFT-FINAL.html'),
    subject: 'Our Black Friday Gift Guide Is Open', preview: 'Our Black Friday gift guide is open. Use SCBF26 for 15% off eligible products until 1 December.',
    code: 'SCBF26', banner: 'sc-bf2026-2026-11-24-black-friday-comfort-guide.webp',
    included: [['Vetxku', 'SC - All Subscribers']],
    excluded: [['Vy5qj7', 'SC | BF 7-Day Purchaser Suppression']] },
];

// Push-copy only: drop internal review comments (local file untouched). Conditional comments are left alone.
const pushHtml = (h) => h.replace(/<!--(?:(?!-->)[^])*?-->\n?/g, (c) => (/LOCAL DRAFT FOR REVIEW|BF2026SKUlist|Reports\/|PLACEHOLDER/.test(c) && !/^<!--\[if|^<!--<!/.test(c) ? '' : c));
const visibleText = (h) => h.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
const hasDash = (s) => /—|–|&mdash;|&ndash;|&#8212;|&#8211;/.test(s);

async function checkLinks(html) {
  const urls = [...new Set([...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')))].filter((u) => !/[{}]/.test(u));
  const bad = []; let i = 0;
  async function worker() {
    while (i < urls.length) {
      const u = urls[i++];
      try {
        const r = await fetch(u, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (compatible; FRG-link-check)' } });
        if (r.status !== 200) bad.push(`${r.status} ${u}`);
        else if (/\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(u) && !/^image\//.test(r.headers.get('content-type') || '')) bad.push(`not-image ${u}`);
        await r.arrayBuffer().catch(() => {});
      } catch (e) { bad.push(`ERR ${String(e.message).slice(0, 60)} ${u}`); }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  return { total: urls.length, bad };
}

async function checkAudience(client, id, expectedName) {
  for (const [p, k] of [['/segments/', 'segment'], ['/lists/', 'list']]) {
    try {
      const j = await client.get(`${p}${id}/?fields[${k}]=name`);
      const name = j.data.attributes.name;
      if (name !== expectedName) throw new Error(`audience ${id} is "${name}", expected "${expectedName}" — STOP`);
      return { id, kind: k, name };
    } catch (e) { if (/STOP/.test(String(e.message))) throw e; }
  }
  throw new Error(`audience ${id} not found in this brand's account — STOP`);
}

(async () => {
  const results = [];
  for (const c of PLAN.filter((p) => !ONLY || p.brand === ONLY)) {
    try {
      const cfg = loadKlaviyoConfig(c.brand);
      const client = new KlaviyoClient({ apiBaseUrl: cfg.apiBaseUrl, revision: cfg.revision, apiKey: resolveKlaviyoCredential(cfg, 'campaign'), timeoutMs: 30000 });
      const accountId = (await client.get('/accounts/')).data[0].id;
      if (accountId !== ACCOUNT[c.brand]) throw new Error(`${c.brand}: account ${accountId} != expected ${ACCOUNT[c.brand]} (brand isolation) — STOP`);
      console.log(`\n=== ${c.brand} (${accountId}) ${APPLY ? 'APPLY' : 'DRY-RUN'} ===`);

      const local = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
      const html = pushHtml(local);
      if (!html.includes(c.code)) throw new Error(`coupon ${c.code} not in HTML — STOP`);
      if (!html.includes(c.banner)) throw new Error(`approved banner ${c.banner} not in HTML — STOP`);
      if (/localhost|127\.0\.0\.1|coming soon|PLACEHOLDER|\[DRAFT/i.test(html)) throw new Error('placeholder/local text in HTML — STOP');
      if (!html.includes('{% unsubscribe_link %}')) throw new Error('unsubscribe merge tag missing — STOP');
      if (hasDash(c.subject) || hasDash(c.preview) || hasDash(visibleText(html).replace(/Cane\s+[–—]\s+(Black|Bronze)/g, ''))) throw new Error('dash found in subject/preview/visible text — STOP');
      console.log(`  html ok: ${html.length} bytes (local ${local.length}); subject "${c.subject}" | preview "${c.preview}"`);

      const existing = (await listEmailCampaigns(client)).filter((x) => /Nov-?24/i.test(x.attributes.name));
      if (existing.length) throw new Error(`existing Nov24 campaign(s) found (${existing.map((x) => x.id + ':' + x.attributes.status).join(', ')}) — not creating a duplicate — STOP`);
      console.log('  no existing Nov24 campaign in this account');

      const inc = []; for (const [id, n] of c.included) inc.push(await checkAudience(client, id, n));
      const exc = []; for (const [id, n] of c.excluded) exc.push(await checkAudience(client, id, n));
      console.log('  include (OR):', inc.map((a) => `${a.id} ${a.kind} "${a.name}"`).join('; '));
      console.log('  exclude:', exc.map((a) => `${a.id} ${a.kind} "${a.name}"`).join('; '));
      const sender = await resolveSender(cfg, client);
      console.log(`  sender: ${sender.fromLabel} <${sender.fromEmail}> reply-to ${sender.replyToEmail} (${sender.source})`);

      if (!SKIP_LINKS) {
        const lk = await checkLinks(html);
        console.log(`  links/images checked: ${lk.total}, non-200: ${lk.bad.length}`);
        lk.bad.slice(0, 12).forEach((b) => console.log('    ' + b));
        if (lk.bad.length) throw new Error('non-200 URLs in HTML — STOP');
      }
      if (!APPLY) { results.push({ brand: c.brand, dry: true }); continue; }

      const payload = buildCampaignPayload({ name: c.name, includedAudienceIds: inc.map((a) => a.id), excludedAudienceIds: exc.map((a) => a.id), subject: c.subject, previewText: c.preview, fromEmail: sender.fromEmail, fromLabel: sender.fromLabel, replyToEmail: sender.replyToEmail, label: c.name });
      const res = await client.post(CAMPAIGNS_PATH, payload);
      const draftId = res.data.id;
      console.log('  created draft:', draftId, 'status', res.data.attributes.status);
      const r = await syncCampaignDraft({ brand: c.brand, campaignId: c.name, filePath: c.file, html, subject: c.subject, previewText: c.preview });
      console.log(`  template ${r.templateName} -> ${r.assignedTemplateId} | ${r.htmlBytes} bytes | status ${r.status} | dup drafts ${r.duplicateDraftCount} | verified ${r.verified}`);
      results.push({ brand: c.brand, name: c.name, draftId: r.draftId, templateId: r.assignedTemplateId, status: r.status, verified: r.verified, url: campaignUrl(r.draftId) });
    } catch (e) { console.log(`  STOPPED ${c.brand}: ${String(e.message).slice(0, 400)}`); results.push({ brand: c.brand, error: String(e.message).slice(0, 400) }); }
  }
  if (APPLY) {
    const out = path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-nov24-klaviyo-drafts.json');
    let prev = []; try { prev = JSON.parse(fs.readFileSync(out, 'utf8')).results || []; } catch (e) { /* none */ }
    fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), results: prev.filter((p) => !results.some((r) => r.brand === p.brand)).concat(results) }, null, 1));
  }
})().catch((e) => { console.error('STOPPED:', String(e.message).slice(0, 400)); process.exitCode = 1; });
