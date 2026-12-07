'use strict';
// Offline command surface. Deliberately has NO send, schedule, publish, deploy or sync command.
// Exit codes: 0 pass, 1 QA or gate failure, 2 needs a decision, 3 configuration or input problem.
const fs = require('fs');
const path = require('path');
const M = require('./index');
const { readJson } = require('./util');

const DENIED = ['send', 'schedule', 'publish', 'deploy', 'sync', 'upload'];
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (n, d = null) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const json = (f) => (f && fs.existsSync(f) ? readJson(f) : null);
const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o, null, 1)); };

(async () => {
  if (!cmd || DENIED.includes(cmd)) {
    console.error(DENIED.includes(cmd) ? `REFUSED: "${cmd}" does not exist in this module by design (REVIEW ONLY; no deployment).` : 'usage: ingest|classify|build|gates|diff|id  (see README)');
    process.exit(DENIED.includes(cmd) ? 3 : 2);
  }
  if (cmd === 'ingest') {
    const r = await M.ingest(opt('workbook'));
    if (opt('out')) write(opt('out'), r);
    console.log(JSON.stringify({ ok: r.ok, items: r.items.length, errors: r.issues.filter((i) => i.severity === 'error').length, warnings: r.issues.filter((i) => i.severity === 'warning').length, sha256: r.provenance.sha256 }, null, 1));
    process.exit(r.ok ? 0 : 3);
  }
  if (cmd === 'classify') {
    const ing = await M.ingest(opt('workbook'));
    if (!ing.ok) { console.error('INGEST FAILED: ' + ing.issues.filter((i) => i.severity === 'error').map((i) => i.code).join(', ')); process.exit(3); }
    const out = M.classify(ing.items, { live: json(opt('live')), deskPublic: json(opt('desk')) || [], products: json(opt('products')) || {}, decisions: json(opt('decisions')) || {}, pricing: M.pricing.pricingFromDecisions(json(opt('decisions')) || {}, json(opt('prices'))) });
    if (opt('out')) write(opt('out'), { provenance: ing.provenance, notes: ing.notes, items: out.items, summary: out.summary, priceEvidence: json(opt('prices')) });
    console.log(JSON.stringify(out.summary, null, 1));
    process.exit(0);
  }
  if (cmd === 'build') {
    const ds = json(opt('dataset')); const brands = (opt('brand') || 'RDD,SS,SC').split(',');
    const results = [];
    for (const b of brands) {
      const r = M.buildCampaign({ brand: b, items: ds.items, notes: ds.notes || [], products: json(opt('products')), hosted: json(opt('hosted')), decisions: json(opt('decisions')) || {}, provenance: ds.provenance || {}, priceEvidence: ds.priceEvidence || null, sample: args.includes('--sample'), requestReady: args.includes('--ready') });
      if (opt('outdir')) write(path.join(opt('outdir'), `${b}-MDEAL-REVIEW-ONLY.html`), r.html);
      results.push({ brand: b, reviewOnly: r.reviewOnly, mode: r.mode, applied: r.applied, gatesPassed: r.gates.filter((g) => g.pass).length, gatesTotal: r.gates.length });
    }
    console.log(JSON.stringify(results, null, 1));
    process.exit(0);
  }
  if (cmd === 'diff') {
    const d = M.diffLists(json(opt('prev')).items, json(opt('curr')).items, { goLiveDate: opt('golive') });
    if (opt('out')) write(opt('out'), d);
    console.log(JSON.stringify({ added: d.added.length, retained: d.retained.length, dropped: d.dropped.length, changed: d.changed.length, expiredOffers: d.expiredOffers }, null, 1));
    process.exit(0);
  }
  if (cmd === 'id') { console.log(JSON.stringify({ id: M.period.campaignId(opt('brand'), opt('month')), cadence: M.period.cadenceFromId(M.period.campaignId(opt('brand'), opt('month'))) })); process.exit(0); }
  console.error('unknown command ' + cmd); process.exit(2);
})().catch((e) => { console.error('ERROR: ' + String(e.message).slice(0, 400)); process.exit(3); });
