// scripts/export-stories.ts
// npm run stories:export
//
// Writes every story to backend/stories/<id>.json, with its music map and the
// engine version it needs. On deploy the backend publishes a new version of
// any story that changed, and the app downloads it from there. The backend
// also prices premium choices from these files, so the app can never set its
// own prices. Run it whenever you add or change a story, then redeploy.

import fs from 'fs';
import path from 'path';
import { ALL_STORIES as BUNDLED_STORIES } from '../src/stories/all';
import { STORY_SOUND } from '../src/sound';
import { ENGINE_VERSION } from '../src/engine/version';

const OUT = path.resolve(__dirname, '..', 'backend', 'stories');
fs.mkdirSync(OUT, { recursive: true });
for (const { story } of BUNDLED_STORIES) {
  const out = { ...story, sound: STORY_SOUND[story.id], engine: ENGINE_VERSION };
  const json = JSON.stringify(out, null, 2);
  // A downloaded story is plain data: anything JSON can't carry (a function)
  // would silently go missing on readers' phones.
  const bad = notPlainData(out, story.id);
  if (bad) throw new Error(`${bad} isn't plain data, so it can't be downloaded`);
  fs.writeFileSync(path.join(OUT, `${story.id}.json`), json + '\n');
  console.log(`exported ${story.id}`);
}

function notPlainData(v: unknown, at: string): string | null {
  if (typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint') return at;
  if (typeof v === 'number' && !Number.isFinite(v)) return at;
  if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      const bad = notPlainData(x, `${at}.${k}`);
      if (bad) return bad;
    }
  }
  return null;
}
