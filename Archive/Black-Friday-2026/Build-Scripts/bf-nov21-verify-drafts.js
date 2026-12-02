// READ-BACK verification of the Nov 21 Klaviyo drafts (GET + recipient-estimation jobs only). Prints no credentials / no HTML.
'use strict';
const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..'); const K = path.join(ROOT, 'platform', 'integrations', 'klaviyo');
const { loadKlaviyoConfig, resolveKlaviyoCredential } = require(path.join(K, 'config'));
const { KlaviyoClient } = require(path.join(K, 'client'));
const { createRecipientEstimator } = require(path.join(K, 'recipient-estimation'));
const D = [
  { key: 'RDD-EA', brand: 'RDD', id: '01M7ETQAZH1FAFDPGK8C38Q744', code: 'RDDEARLY26', banner: 'rdd-bf2026-2026-11-21-early-access-past-customers', tpl: 'Tq2MYB', skus: 20 },
  { key: 'RDD-PREVIEW', brand: 'RDD', id: '01M7ETQHN0G5HMAFB6ZSWBPSE1', code: 'RDDBF26', banner: 'rdd-bf2026-2026-11-21-bf-preview-other-subscribers', tpl: 'YnaaM6', skus: 20 },
  { key: 'SS-EA', brand: 'SS', id: '01M7XRVX95PF7QY8H1MZCT3T3C', code: 'SSEARLY26', banner: 'ss-bf2026-2026-11-21-early-access-past-customers', skus: 20 },
  { key: 'SS-PREVIEW', brand: 'SS', id: '01M7XRWDEJ7SFF9CW18XJB6W4H', code: 'SSBF26', banner: 'ss-bf2026-2026-11-21-bf-preview-other-subscribers', skus: 20 },
  { key: 'SC-EA', brand: 'SC', id: 'x', code: 'SCEARLY26', banner: 'sc-bf2026-2026-11-21-early-access-past-customers', skus: 20 },
  { key: 'SC-PREVIEW', brand: 'SC', id: '01M7XRWZMTT281571Y45HEFGMY', code: 'SCBF26', banner: 'sc-bf2026-2026-11-21-bf-preview-other-subscribers', skus: 20 },
];
const made = JSON.parse(fs.readFileSync(path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-nov21-klaviyo-drafts.json'), 'utf8')).results;
for (const d of D) { const m = made.find((x) => x.key === d.key); if (m && m.draftId && !d.tpl) d.id = m.draftId; }
const mk = (cfg, key) => new KlaviyoClient({ apiBaseUrl: cfg.apiBaseUrl, revision: cfg.revision, apiKey: key, timeoutMs: 30000 });
(async () => {
  const out = [];
  for (const d of D) {
    const cfg = loadKlaviyoConfig(d.brand);
    const camp = mk(cfg, resolveKlaviyoCredential(cfg, 'campaign'));
    const ver = mk(cfg, resolveKlaviyoCredential(cfg, 'verification'));
    const r = { key: d.key, id: d.id };
    const c = await camp.get(`/campaigns/${d.id}/?fields[campaign]=name,status,audiences,send_strategy,scheduled_at`);
    const a = c.data.attributes; r.name = a.name; r.status = a.status; r.scheduled_at = a.scheduled_at || null; r.included = a.audiences && a.audiences.included; r.excluded = a.audiences && a.audiences.excluded;
    const ml = await camp.get(`/campaigns/${d.id}/campaign-messages/`); const mid = ml.data[0].id;
    const m = await camp.get(`/campaign-messages/${mid}/`); const at = m.data.attributes; const content = (at.definition && at.definition.content) || at.content || {};
    r.subject = content.subject; r.preview = content.preview_text; r.from = `${content.from_label} <${content.from_email}>`; r.replyTo = content.reply_to_email; r.messageId = mid;
    // template id (verification key; RDD key lacks that scope -> fall back to id read via MCP earlier)
    let tid = d.tpl || null;
    if (!tid) { try { const t = await ver.get(`/campaign-messages/${mid}/relationships/template/`); tid = t.data && t.data.id; } catch (e) { r.templateIdError = String(e.message).slice(0, 80); } }
    r.templateId = tid;
    if (tid) {
      let html = null; for (const cl of [camp, ver]) { try { const t = await cl.get(`/templates/${tid}/?fields[template]=html`); html = t.data.attributes.html; break; } catch (e) { /* next */ } }
      if (html) {
        const body = html.replace(/<!--[\s\S]*?-->/g, '');
        r.html = { bytes: html.length, banner: html.includes(d.banner), code: html.includes(d.code), cards: (html.match(/data-sku="/g) || []).length, unsubscribe: /\{%\s*unsubscribe_link\s*%\}/.test(html), privacy: /privacy/i.test(html), comingSoon: /coming soon/i.test(body), draftText: /\bDRAFT\b|HERO BANNER|placeholder/i.test(body), freeGift: /free desk gift|desk gifts/i.test(html), emDashVisible: /—/.test(body.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')), localPaths: /localhost|file:\/\/|[A-Z]:\\/i.test(html), oldLocalDraftComment: /LOCAL DRAFT FOR REVIEW/.test(html) };
      } else r.html = 'template html not readable with available keys';
    }
    const est = await createRecipientEstimator({ client: camp, maxWaitMs: 60000 }).estimate(d.id); r.estimate = est;
    out.push(r); console.log(JSON.stringify(r));
  }
  fs.writeFileSync(path.join(ROOT, 'Black-Friday-2026', 'Reports', 'data', 'bf2026-nov21-klaviyo-verify.json'), JSON.stringify(out, null, 1));
})().catch((e) => { console.error('FAILED', String(e.message).slice(0, 300)); process.exitCode = 1; });
