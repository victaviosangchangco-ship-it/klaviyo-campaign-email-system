// Generates brand-coloured Trust Benefits PNG icons from the maintainable SVG
// sources in Components/icons/trust-benefits/. Output goes to the local
// ImageKit staging folder (Image kit hosting/<brand>/trust-icons/) for upload
// via Scripts/imagekit-upload.js — this script never talks to ImageKit itself.
'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const REPO_ROOT = path.join(__dirname, '..');
const SRC_DIR = path.join(REPO_ROOT, 'Components', 'icons', 'trust-benefits');
const SIZE = 128;

// concept -> which brands need it, each with its accent colour and the
// benefit-specific output filename (matches the actual label it illustrates).
const JOBS = [
  { concept: 'truck', brand: 'rdd', color: '#f47c20', file: 'delivery-truck.png' },
  { concept: 'truck', brand: 'ss', color: '#e11b22', file: 'delivery-truck.png' },
  { concept: 'truck', brand: 'sc', color: '#465669', file: 'delivery-truck.png' },

  { concept: 'quality-badge', brand: 'rdd', color: '#f47c20', file: 'quality-badge.png' },

  { concept: 'shield-check', brand: 'ss', color: '#e11b22', file: 'warranty-shield.png' },
  { concept: 'shield-check', brand: 'sc', color: '#465669', file: 'registered-provider.png' },

  { concept: 'package-return', brand: 'rdd', color: '#f47c20', file: 'package-return.png' },
  { concept: 'package-return', brand: 'ss', color: '#e11b22', file: 'package-return.png' },

  { concept: 'headset', brand: 'rdd', color: '#f47c20', file: 'customer-support.png' },
  { concept: 'headset', brand: 'sc', color: '#465669', file: 'customer-support.png' },

  { concept: 'people', brand: 'ss', color: '#e11b22', file: 'trusted-customers.png' },

  { concept: 'map-pin', brand: 'sc', color: '#465669', file: 'australian-owned.png' },
];

async function main() {
  const results = [];
  for (const job of JOBS) {
    const svgPath = path.join(SRC_DIR, `${job.concept}.svg`);
    const svgSrc = fs.readFileSync(svgPath, 'utf8').replace(/__COLOR__/g, job.color);

    const outDir = path.join(REPO_ROOT, 'Image kit hosting', job.brand, 'trust-icons');
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, job.file);

    const png = await sharp(Buffer.from(svgSrc), { density: 384 })
      .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    fs.writeFileSync(outPath, png);

    const meta = await sharp(png).metadata();
    results.push({
      brand: job.brand,
      file: job.file,
      concept: job.concept,
      path: path.relative(REPO_ROOT, outPath),
      width: meta.width,
      height: meta.height,
      hasAlpha: meta.hasAlpha,
      bytes: png.length,
    });
  }

  console.log(JSON.stringify(results, null, 2));
  const bad = results.filter((r) => r.width !== SIZE || r.height !== SIZE || !r.hasAlpha);
  if (bad.length) {
    console.error('VALIDATION FAILED for:', bad.map((b) => b.path));
    process.exitCode = 1;
  } else {
    console.log(`OK — ${results.length} icons generated at ${SIZE}x${SIZE}, all transparent.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
