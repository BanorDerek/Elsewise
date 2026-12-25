#!/usr/bin/env node
// scripts/generate-asset-registry.js
//
// React Native can only bundle images through static require() calls, so
// every image needs one line of code. This script writes those lines for you.
//
// Drop art into:
//   assets/stories/<storyId>/backgrounds/<backgroundKey>.(png|jpg|jpeg|webp)
//   assets/stories/<storyId>/characters/<characterId>/<expression>.(png|jpg|jpeg|webp)
// then run:  npm run assets
// (npm start / ios / android run it for you).
//
// Only built-in stories (src/stories/builtin.json) are bundled; the others'
// art comes from R2 (`npm run art:upload`). ALL_ART=1 npm run assets bundles all.
//
// Missing art never crashes the app: it falls back to a placeholder and, in
// development builds, shows the file name it was looking for.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STORIES_DIR = path.join(ROOT, 'assets', 'stories');
// App-wide pictures that aren't tied to a story, e.g. assets/app/ui/curtain.png
const UI_DIR = path.join(ROOT, 'assets', 'app', 'ui');
const OUT = path.join(ROOT, 'src', 'assets', 'registry.generated.ts');
const IMAGE = /\.(png|jpe?g|webp)$/i;
const MIN_BYTES = 200; // anything smaller is a 1x1 placeholder, not real art

const unreadable = [];

function listImages(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => IMAGE.test(f))
    .filter((f) => {
      const file = path.join(dir, f);
      const size = fs.statSync(file).size;
      if (size < MIN_BYTES) {
        console.warn(`  skipped placeholder ${path.relative(ROOT, file)}`);
        return false;
      }
      // The app's bundler (Metro) can't read some files image tools produce
      // ("Invalid JPG, no size found") and the whole app fails to load. Leave
      // those out; repairImages() fixes them before this runs.
      if (!readableByBundler(file)) {
        unreadable.push(path.relative(ROOT, file));
        return false;
      }
      return true;
    })
    .sort();
}

/** Same check Metro does when it bundles an image. */
function readableByBundler(file) {
  try {
    const { imageSize } = require('image-size');
    const dims = imageSize(fs.readFileSync(file));
    return !!(dims && dims.width && dims.height);
  } catch {
    return false;
  }
}

function allImages(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) allImages(p, out);
    else if (IMAGE.test(name) && fs.statSync(p).size >= MIN_BYTES) out.push(p);
  }
  return out;
}

/**
 * Re-saves any image the bundler can't read, in the same format and with the
 * same name, so it just works. Needs sharp (a dev dependency); without it,
 * broken files are only reported.
 */
async function repairImages() {
  const broken = allImages(STORIES_DIR).filter((f) => !readableByBundler(f));
  if (!broken.length) return;
  let sharp;
  try {
    sharp = require('sharp');
  } catch {
    return;
  }
  for (const file of broken) {
    try {
      const ext = path.extname(file).toLowerCase();
      const img = sharp(fs.readFileSync(file), { failOn: 'none' }).rotate();
      const buf =
        ext === '.png' ? await img.png().toBuffer() : ext === '.webp' ? await img.webp({ quality: 90 }).toBuffer() : await img.jpeg({ quality: 92, mozjpeg: true }).toBuffer();
      fs.writeFileSync(file, buf);
      console.log(`  repaired ${path.relative(ROOT, file)} (re-saved so the app can read it)`);
    } catch (e) {
      console.warn(`  could not repair ${path.relative(ROOT, file)}: ${e.message}`);
    }
  }
}

/**
 * True for a PNG with see-through pixels (a cut-out character). The app shows
 * those as a standing figure; anything else is shown inside a portrait card.
 */
function hasTransparency(file) {
  if (!/\.png$/i.test(file)) return false;
  try {
    const fd = fs.openSync(file, 'r');
    const head = Buffer.alloc(64 * 1024);
    const n = fs.readSync(fd, head, 0, head.length, 0);
    fs.closeSync(fd);
    const colorType = head[25]; // IHDR colour type: 4 = grey+alpha, 6 = RGBA
    if (colorType === 4 || colorType === 6) return true;
    return head.subarray(0, n).includes(Buffer.from('tRNS'));
  } catch {
    return false;
  }
}

function keyOf(file) {
  return file.replace(IMAGE, '');
}

function req(file) {
  const rel = path.relative(path.dirname(OUT), file).split(path.sep).join('/');
  return `require('${rel}')`;
}

function build() {
  // Only built-in stories' art goes inside the app; every other story's art
  // downloads from R2 with the story. ALL_ART=1 bundles everything, for trying
  // out new art on a simulator before it's uploaded.
  const builtin = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'stories', 'builtin.json'), 'utf8')));
  const stories = fs.existsSync(STORIES_DIR)
    ? fs
        .readdirSync(STORIES_DIR)
        .filter((d) => fs.statSync(path.join(STORIES_DIR, d)).isDirectory())
        .filter((d) => process.env.ALL_ART === '1' || builtin.has(d))
        .sort()
    : [];

  let backgroundCount = 0;
  let faceCount = 0;
  const lines = [];

  for (const storyId of stories) {
    const bgDir = path.join(STORIES_DIR, storyId, 'backgrounds');
    const charDir = path.join(STORIES_DIR, storyId, 'characters');
    const seen = new Set();

    lines.push(`  '${storyId}': {`);
    lines.push('    backgrounds: {');
    for (const file of listImages(bgDir)) {
      const key = keyOf(file);
      if (seen.has(key)) {
        console.warn(`  duplicate background "${key}" in ${storyId} (two file types?) - using the first`);
        continue;
      }
      seen.add(key);
      lines.push(`      ${JSON.stringify(key)}: ${req(path.join(bgDir, file))},`);
      backgroundCount++;
    }
    lines.push('    },');
    const cutouts = [];
    lines.push('    faces: {');
    const chars = fs.existsSync(charDir)
      ? fs.readdirSync(charDir).filter((d) => fs.statSync(path.join(charDir, d)).isDirectory()).sort()
      : [];
    // characters/<id>/<expression>.png          → their usual clothes
    // characters/<id>/<outfit>/<expression>.png → an outfit, registered as "<id>/<outfit>"
    const sets = [];
    for (const charId of chars) {
      sets.push([charId, path.join(charDir, charId)]);
      const sub = fs
        .readdirSync(path.join(charDir, charId))
        .filter((d) => fs.statSync(path.join(charDir, charId, d)).isDirectory())
        .sort();
      for (const outfit of sub) sets.push([`${charId}/${outfit}`, path.join(charDir, charId, outfit)]);
    }
    for (const [setId, dir] of sets) {
      const files = listImages(dir);
      if (!files.length) continue;
      lines.push(`      ${JSON.stringify(setId)}: {`);
      const seenExpr = new Set();
      for (const file of files) {
        const expr = keyOf(file);
        if (seenExpr.has(expr)) continue;
        seenExpr.add(expr);
        lines.push(`        ${JSON.stringify(expr)}: ${req(path.join(dir, file))},`);
        if (hasTransparency(path.join(dir, file))) cutouts.push(`${setId}/${expr}`);
        faceCount++;
      }
      lines.push('      },');
    }
    lines.push('    },');
    lines.push(`    cutouts: ${JSON.stringify(cutouts)},`);
    lines.push('  },');
  }

  const ui = listImages(UI_DIR).map((file) => `  ${JSON.stringify(keyOf(file))}: ${req(path.join(UI_DIR, file))},`);

  const out = `// AUTO-GENERATED by scripts/generate-asset-registry.js - do not edit.
// Add or replace images under assets/stories/ or assets/app/ui/, then run: npm run assets
/* eslint-disable */
import type { AssetRegistry } from './types';

export const ASSETS: AssetRegistry = {
${lines.join('\n')}
};

/** App-wide pictures from assets/app/ui/ (e.g. "curtain"). Missing ones are simply absent. */
export const UI_ASSETS: Record<string, any> = {
${ui.join('\n')}
};
`;

  const previous = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (previous !== out) fs.writeFileSync(OUT, out);
  console.log(
    `asset registry: ${stories.length} stories, ${backgroundCount} backgrounds, ${faceCount} face cards` +
      (previous === out ? ' (unchanged)' : ' (updated)'),
  );
  if (unreadable.length) {
    console.warn('\nThese images could not be read and were left out (the app uses a placeholder):');
    for (const f of unreadable) console.warn(`  ${f}`);
    console.warn('Open each in Preview and export it again as PNG or JPEG, or make it again.\n');
  }
}

repairImages()
  .catch(() => {})
  .then(build);
