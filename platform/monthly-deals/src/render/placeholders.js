'use strict';
// Placeholder and review-annotation detection and stripping.
const TOKENS = ['[MONTH]', '[END DATE]', '[REF PRICE]', '[ON HOLD]', 'XX% OFF', 'XX%'];

function stripReviewOnly(html) {
  return html
    .replace(/<div class="legend">[\s\S]*?<\/div>\n?/, '')
    .replace(/<div class="ro"[\s\S]*?<\/div>/g, '')
    .replace(/<!-- MONTHLY DEALS: REVIEW COPY[\s\S]*?-->\n?/, '');
}

function detectPlaceholders(html) {
  const count = (re) => (html.match(re) || []).length;
  const r = {
    phSpans: count(/<span class="ph"/g), reviewOnlyTags: count(/<div class="ro"/g), legend: count(/<div class="legend">/g),
    hashLinks: count(/href="#"/g), emptyHrefs: count(/href=""/g), localhost: count(/localhost|127\.0\.0\.1/g),
    localPaths: count(/(?:src|href)="(?:\.\.?\/|file:|[A-Za-z]:[\\/])/g),
    unresolvedTokens: TOKENS.filter((t) => html.includes(t)),
  };
  r.total = r.phSpans + r.reviewOnlyTags + r.legend + r.hashLinks + r.emptyHrefs + r.localhost + r.localPaths + r.unresolvedTokens.length;
  return r;
}

module.exports = { stripReviewOnly, detectPlaceholders, TOKENS };
