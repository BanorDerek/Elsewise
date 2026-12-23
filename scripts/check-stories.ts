// scripts/check-stories.ts
// npm run stories:check
//
// For every bundled story: validates the story graph, checks every
// background and face it uses has an image prompt, and lists which image
// files are still missing so you know exactly what to generate next.

import fs from 'fs';
import path from 'path';
import { BUNDLED_STORIES } from '../src/stories';
import { artUsedBy, validateStory } from '../src/engine/validateStory';
import { ART } from '../content/art';
import { STANDARD_EXPRESSIONS } from '../content/art/types';
import { SHARED_ART } from '../src/assets/shared';

const ROOT = path.resolve(__dirname, '..');
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp'];

function hasImage(base: string): boolean {
  return IMAGE_EXT.some((ext) => {
    const f = base + ext;
    return fs.existsSync(f) && fs.statSync(f).size >= 200;
  });
}

let failed = false;
const verbose = process.argv.includes('--missing');

for (const { story } of BUNDLED_STORIES) {
  const { errors, warnings } = validateStory(story);
  const art = ART[story.id];
  const used = artUsedBy(story);

  if (!art) errors.push(`${story.id}: no art manifest in content/art/`);
  else {
    for (const bg of used.backgrounds) {
      if (!art.backgrounds[bg]) errors.push(`${story.id}: background "${bg}" has no prompt in content/art/${story.id}.ts`);
    }
    for (const item of used.items) {
      if (!art.items?.[item]) errors.push(`${story.id}: close-up "${item}" has no prompt in content/art/${story.id}.ts`);
    }
    for (const charId of Object.keys(used.faces)) {
      if (!art.characters[charId]) errors.push(`${story.id}: character "${charId}" has no prompt in content/art/${story.id}.ts`);
    }
  }

  const ownDir = path.join(ROOT, 'assets', 'stories', story.id);
  const sharedDir = SHARED_ART[story.id] ? path.join(ROOT, 'assets', 'stories', SHARED_ART[story.id]) : null;
  // A sequel can use the earlier story's picture of the same thing.
  const exists = (rel: string) => hasImage(path.join(ownDir, rel)) || (!!sharedDir && hasImage(path.join(sharedDir, rel)));
  const missingBg = used.backgrounds.filter((bg) => !exists(path.join('backgrounds', bg)));
  const missingItems = used.items.filter((k) => !exists(path.join('items', k)));
  const missingFaces: string[] = [];
  for (const [charId, exprs] of Object.entries(used.faces)) {
    const extras = Object.keys(art?.characters[charId]?.extraExpressions ?? {});
    for (const e of new Set([...STANDARD_EXPRESSIONS, ...exprs, ...extras])) {
      if (!exists(path.join('characters', charId, e))) missingFaces.push(`${charId}/${e}`);
    }
  }  // Each outfit needs the full set of standard expressions.
  for (const [charId, outfits] of Object.entries(used.outfits)) {
    for (const o of outfits) {
      for (const e of STANDARD_EXPRESSIONS) {
        if (!exists(path.join('characters', charId, o, e))) missingFaces.push(`${charId}/${o}/${e}`);
      }
    }
  }
  // Wardrobe moments show each outfit full-length.
  for (const [charId, outfits] of Object.entries(used.wardrobeLooks)) {
    for (const o of outfits) {
      const rel = o === 'default' ? path.join('characters', charId, 'full') : path.join('characters', charId, o, 'full');
      if (!exists(path.join(rel))) missingFaces.push(o === 'default' ? `${charId}/full` : `${charId}/${o}/full`);
    }
  }


  const scenes = Object.keys(story.scenes).length;
  const beats = Object.values(story.scenes).reduce((n, s) => n + s.beats.length, 0);
  const words = Object.values(story.scenes)
    .flatMap((s) => s.beats.map((b) => b.text))
    .join(' ')
    .split(/\s+/).length;
  console.log(
    `\n${errors.length ? '✗' : '✓'} ${story.title} (${story.id}): ${scenes} scenes, ${beats} beats, ~${words} words, ` +
      `${Object.keys(story.endings).length} endings, ${story.chapters.length} chapters`,
  );
  const playable = Object.values(story.characters).filter((c) => c.playable).map((c) => c.name);
  console.log(`  playable: ${playable.join(', ')}`);
  console.log(
    `  art: ${used.backgrounds.length - missingBg.length}/${used.backgrounds.length} backgrounds, ` +
      `${missingFaces.length} face cards still to make` +
      (used.items.length ? `, close-ups ${used.items.length - missingItems.length}/${used.items.length}` : ''),
  );
  if (verbose) {
    missingBg.forEach((bg) => console.log(`    missing background: assets/stories/${story.id}/backgrounds/${bg}.png`));
    missingFaces.forEach((f) => console.log(`    missing face:       assets/stories/${story.id}/characters/${f}.png`));
    missingItems.forEach((k) => console.log(`    missing close-up:   assets/stories/${story.id}/items/${k}.png`));
  }
  warnings.forEach((w) => console.log(`  ⚠ ${w}`));
  errors.forEach((e) => console.log(`  ✗ ${e}`));
  if (errors.length) failed = true;
}

if (!verbose) console.log('\n(run with --missing to list every image file still to make)');
process.exit(failed ? 1 : 0);
