// Guards the permanent Trust Benefits icon standard (FRG UI Upgrade, 2026-11-30):
// every brand's trust items must carry a hosted icon (never fall back to a bare
// glyph in production), every icon URL must be a real ImageKit path for that
// brand's own folder (never another brand's, never a placeholder), and no
// component HTML may contain a colour emoji (CLAUDE.md §6.21 — monochrome
// outline icons only, never emoji).
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { loadBrandConfig, REPO_ROOT } = require('../common/config');

const BRANDS = ['RDD', 'SS', 'SC'];

// Matches common colour-emoji code points. Deliberately narrow (not every
// Unicode symbol) so it doesn't flag the approved monochrome fallback glyphs
// (e.g. &#9992;&#xFE0E;), which are plain text-presentation entities, not emoji.
const EMOJI_PATTERN = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

for (const code of BRANDS) {
  test(`${code}: every trust item has a hosted icon (no silent emoji/glyph fallback)`, () => {
    const brand = loadBrandConfig(code);
    assert.ok(brand.trust && Array.isArray(brand.trust.items) && brand.trust.items.length === 4,
      `${code} brand config must define exactly 4 trust.items`);
    for (const item of brand.trust.items) {
      assert.ok(item.icon && item.icon.url, `${code} trust item "${item.label}" is missing icon.url`);
      assert.match(item.icon.url, /^https:\/\/ik\.imagekit\.io\/5jjsemhse\//,
        `${code} trust item "${item.label}" icon.url is not a hosted ImageKit URL: ${item.icon.url}`);
      assert.match(item.icon.url, new RegExp(`/${code.toLowerCase()}/trust-icons/`),
        `${code} trust item "${item.label}" icon.url does not live under this brand's own trust-icons folder: ${item.icon.url}`);
      assert.ok(Number(item.icon.width) > 0 && Number(item.icon.height) > 0,
        `${code} trust item "${item.label}" icon is missing explicit width/height`);
      assert.ok(item.icon.alt && String(item.icon.alt).trim().length > 0,
        `${code} trust item "${item.label}" icon is missing alt text`);
    }
  });
}

test('no colour emoji in any shared or brand-override component HTML (rendered output, not doc comments)', () => {
  const componentsDir = path.join(REPO_ROOT, 'Components');
  const htmlFiles = fs.readdirSync(componentsDir).filter((f) => f.endsWith('.html'));
  const offenders = [];
  for (const file of htmlFiles) {
    const text = fs.readFileSync(path.join(componentsDir, file), 'utf8');
    // Strip HTML comments first — a dev-facing doc comment (e.g. a "⚠️" note in
    // hero.html) is stripped before send (renderer.js stripDescriptiveComments)
    // and never reaches a customer, so it's not a production icon to flag.
    const rendered = text.replace(/<!--[\s\S]*?-->/g, '');
    if (EMOJI_PATTERN.test(rendered)) offenders.push(file);
  }
  assert.deepStrictEqual(offenders, [], `Colour emoji found in: ${offenders.join(', ')}`);
});
