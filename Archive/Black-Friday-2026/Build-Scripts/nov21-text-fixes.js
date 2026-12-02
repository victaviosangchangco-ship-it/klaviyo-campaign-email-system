// 2026-11-21 punctuation / copy corrections for the Nov 21 emails (RDD, SS). Text-only. Idempotent.
// Used both for the one-off in-place patch and by bf-build-emails.js so a rebuild cannot undo them.
'use strict';

function rep(html, from, to, label, optional) {
  if (html.includes(to) && !html.includes(from)) return html; // already applied
  if (!html.includes(from)) { if (optional) return html; throw new Error('text not found: ' + label); }
  return html.split(from).join(to);
}

module.exports = function fixNov21Text(html, key) {
  // test placeholder in <title>
  html = html.replace(/<title>DRAFT — /, '<title>');
  if (/^RDD-1121/.test(key)) {
    // category sub-title: em dash -> colon, bare ampersands escaped
    html = html.replace(/(Across Retail Display Direct(?: &amp; ERGO DC)?) — ([^<]*)</, (m, a, b) => `${a}: ${b.replace(/&(?!amp;)/g, '&amp;')}<`);
  }
  if (key === 'SS-1121-PREVIEW') {
    html = rep(html,
      'Have a look through our Black Friday range early — bollards, access ramps, barriers and site protection, before the offer opens to everyone.',
      'Have an early look at our Black Friday range, including bollards, access ramps, barriers and site protection, before the offer begins on 23 November.',
      'SS preview intro');
  }
  if (key === 'SS-1121-EA') {
    html = rep(html, 'Black Friday Starts Early — Several Categories, One Place', 'Black Friday Starts Early: Several Categories, One Place', 'SS EA headline');
    html = rep(html,
      'Our Black Friday range is open for an early look — bollards, access ramps, barriers and site protection, all in one place and all in stock.',
      'Explore our Black Friday range, including bollards, access ramps, barriers and site protection, all in one place.',
      'SS EA intro');
    // Early Access goes only to past customers: drop the sentence about everyone else
    html = rep(html, ' Everyone else: our Black Friday code goes live from 23 November — more on that soon.', '', 'SS EA everyone-else sentence');
    // hidden preheader: em dash
    html = rep(html, 'bollards, ramps, barriers and more — live 21&ndash;22 November.', 'bollards, ramps, barriers and more. Early access is live 21&ndash;22 November.', 'SS EA preheader');
  }
  return html;
};
