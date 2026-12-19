// scripts/export-stories.ts
// npm run stories:export
//
// Writes every bundled story to backend/stories/<id>.json. The backend reads
// these to price premium choices and check endings, so the app can never set
// its own prices. Run it whenever you add or change a story, then redeploy.

import fs from 'fs';
import path from 'path';
import { BUNDLED_STORIES } from '../src/stories';

const OUT = path.resolve(__dirname, '..', 'backend', 'stories');
fs.mkdirSync(OUT, { recursive: true });
for (const { story } of BUNDLED_STORIES) {
  fs.writeFileSync(path.join(OUT, `${story.id}.json`), JSON.stringify(story, null, 2) + '\n');
  console.log(`exported ${story.id}`);
}
