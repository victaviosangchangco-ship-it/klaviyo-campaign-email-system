'use strict';

// Closing CTA bridge QA (SS+RDD Weekly Design Lock). Structural check only —
// copy content is governed by platform/ai/copy.js / theme-coherence, not here.
// Confirms the reusable conversion section (Templates/Weekly/weekly-skeleton.html's
// CTA-secondary marker, rendered via Components/CTA-secondary.<brand>.html) sits
// AFTER the last product card and BEFORE the trust strip — never missing when the
// package declares one, never duplicated, never out of position.

const { finding } = require('./validators');

function checkCtaBridge(html, pkg) {
  const wantsBridge = Boolean(pkg && pkg.closingCtaLabel);

  const bridgeMatches = html.match(/class="cta-bridge/g) || [];

  if (!wantsBridge) {
    if (bridgeMatches.length) {
      return [finding(
        'blocker', 'cta-bridge-unexpected',
        'A closing CTA bridge rendered but the package did not declare one (pkg.closingCtaLabel is empty) — the presentation override or default must set this intentionally, not implicitly.',
        'cta-bridge'
      )];
    }
    return [finding('pass', 'cta-bridge', 'No closing CTA bridge declared for this package — none rendered (expected).', 'cta-bridge')];
  }

  if (bridgeMatches.length === 0) {
    return [finding(
      'blocker', 'cta-bridge-missing',
      'pkg.closingCtaLabel is set but no closing CTA bridge rendered — Components/CTA-secondary.<brand>.html failed to load or the skeleton slot was skipped.',
      'cta-bridge'
    )];
  }
  if (bridgeMatches.length > 1) {
    return [finding(
      'blocker', 'cta-bridge-duplicate',
      `Closing CTA bridge rendered ${bridgeMatches.length} times — expected exactly one.`,
      'cta-bridge'
    )];
  }

  const bridgeIndex = html.indexOf('class="cta-bridge');
  const lastProductIndex = Math.max(html.lastIndexOf('class="ppc"'), html.lastIndexOf('class="pimg"'));
  const firstTrustIndex = html.indexOf('class="trust-card"');

  const findings = [];

  if (lastProductIndex === -1) {
    findings.push(finding('pass', 'cta-bridge-position', 'No product grid detected to anchor position against (non-product package) — bridge presence already confirmed.', 'cta-bridge'));
  } else if (bridgeIndex < lastProductIndex) {
    findings.push(finding(
      'blocker', 'cta-bridge-position-before-grid',
      'Closing CTA bridge rendered BEFORE the product grid — must come after the full grid.',
      'cta-bridge'
    ));
  }

  if (firstTrustIndex === -1) {
    findings.push(finding('pass', 'cta-bridge-trust-strip', 'No trust strip detected in this render — position against it not applicable.', 'cta-bridge'));
  } else if (bridgeIndex > firstTrustIndex) {
    findings.push(finding(
      'blocker', 'cta-bridge-position-after-trust',
      'Closing CTA bridge rendered AFTER the trust strip — must come before it.',
      'cta-bridge'
    ));
  }

  if (!findings.length) {
    findings.push(finding('pass', 'cta-bridge-position', 'Closing CTA bridge renders exactly once, after the product grid and before the trust strip.', 'cta-bridge'));
  }

  return findings;
}

module.exports = { checkCtaBridge };
