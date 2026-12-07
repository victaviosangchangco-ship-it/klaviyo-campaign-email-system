'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { checkRddWeeklyVisualContract } = require('../qa/brand-visual');

const brand = { code: 'RDD', designTokens: { FOOTER_CONTACT_COLOR: '#F58220' } };
const approvedFooter = `
  <table class="rdd-weekly-header"><tr><td align="center"><table align="center"><tr><td>Logo</td></tr></table></td></tr></table>
  <table class="rdd-weekly-intro"><tr><td><table><tr><td width="40" height="3" style="background:#f47c20;">&nbsp;</td></tr></table></td></tr></table>
  <table class="rdd-weekly-trust"><tr><td align="center">
    <p>We've got you covered</p>
    <td class="trust-card" width="25%">Australia-Wide Shipping Fast dispatch nationwide</td>
    <td class="trust-card" width="25%">Quality Displays Built for business</td>
    <td class="trust-card" width="25%">Easy Returns Hassle-free process</td>
    <td class="trust-card" width="25%">Expert Support (02) 9708 5288</td>
  </td></tr></table>
  <table class="rdd-weekly-footer dm-foot"><tr><td align="center">
    <p>Got questions? We're here to help.</p>
    <a href="mailto:sales@retaildisplaydirect.com.au" style="color:#F58220;">sales@retaildisplaydirect.com.au</a>
    <a href="https://www.retaildisplaydirect.com.au/" style="color:#F58220;">www.retaildisplaydirect.com.au</a>
    <span>(02) 9708 5288</span>
    <a href="https://www.facebook.com/retaildisplaydirect"><img alt="Retail Display Direct on Facebook" /></a>
    <a href="https://www.instagram.com/retaildisplaydirect/"><img alt="Retail Display Direct on Instagram" /></a>
    <p>Retail Display Direct Pty Ltd<br />3 Wordie Place, Padstow, NSW 2211, Australia</p>
    <a href="{% unsubscribe_link %}">Unsubscribe</a><a href="https://www.retaildisplaydirect.com.au/privacy-policy/">Privacy Policy</a>
  </td></tr></table>`;

test('RDD approved footer passes the reusable visual contract', () => {
  const findings = checkRddWeeklyVisualContract(approvedFooter, brand);
  assert.ok(findings.length >= 16);
  assert.ok(findings.every((f) => f.severity === 'pass'), JSON.stringify(findings));
});

test('RDD generic legal-only footer is a blocker', () => {
  const findings = checkRddWeeklyVisualContract(
    '<table><tr><td align="center"><a href="{% unsubscribe_link %}">Unsubscribe</a></td></tr></table>', brand
  );
  assert.ok(findings.some((f) => f.rule === 'rdd-visual-footer-component' && f.severity === 'blocker'));
  assert.ok(findings.some((f) => f.rule === 'rdd-visual-header-centred' && f.severity === 'blocker'));
  assert.ok(findings.some((f) => f.rule === 'rdd-visual-trust-component' && f.severity === 'blocker'));
  assert.ok(findings.some((f) => f.rule === 'rdd-visual-footer-contact-heading' && f.severity === 'blocker'));
});
