// scripts/build-sound-docs.ts — writes docs/stories/<story-id>-sound-prompts.md
// for every story that has a sound map: each file to make, the exact prompt
// to paste, where to save it and where it plays.

import fs from 'fs';
import path from 'path';
import { ALL_STORIES as BUNDLED_STORIES } from '../src/stories/all';
import { STORY_SOUND, StorySound } from '../src/sound';
import { SHARED_ART } from '../src/assets/shared';

const OUT = path.join(__dirname, '..', 'docs', 'stories');

function usedWhere(
  sound: StorySound,
  kind: 'music' | 'ambience',
  key: string,
): string {
  const byBg =
    kind === 'music' ? sound.musicByBackground : sound.ambienceByBackground;
  const byScene =
    (kind === 'music' ? sound.musicByScene : sound.ambienceByScene) ?? {};
  const bgs = Object.keys(byBg).filter(bg => byBg[bg] === key);
  const scenes = Object.keys(byScene).filter(id => byScene[id] === key);
  const parts: string[] = [];
  if (bgs.length)
    parts.push(`backgrounds: ${bgs.map(b => `\`${b}\``).join(', ')}`);
  if (scenes.length)
    parts.push(`scenes: ${scenes.map(s => `\`${s}\``).join(', ')}`);
  if (kind === 'music' && sound.defaultMusic === key)
    parts.push('any scene without its own music');
  return parts.length ? parts.join('; ') : 'not used yet';
}

function sheet(storyId: string, title: string, sound: StorySound): string {
  const lines: string[] = [
    `# ${title}: sound prompts`,
    '',
    'Make each file below, save it as **MP3** with exactly the file name shown, then run `npm run art:upload` to send it to R2.',
    'A file you have not made yet is simply silent in the app.',
    '',
    '## Music',
    '',
    'Paste each prompt into the main prompt box of an AI music tool (for example Eleven Music). Turn **Instrumental** on and leave the lyrics box empty. Set the length to about 1:30–2:00. If a track pulls your attention away from reading, generate it again.',
    '',
  ];
  for (const [key, track] of Object.entries(sound.music)) {
    lines.push(
      `### \`assets/stories/${storyId}/music/${key}.mp3\``,
      '',
      '```',
      track.prompt,
      '```',
      '',
      `Plays in ${usedWhere(sound, 'music', key)}.`,
      '',
    );
  }
  if (!sound.ambience || !Object.keys(sound.ambience).length)
    return lines.join('\n');
  lines.push(
    '## Ambience',
    '',
    'Paste each prompt into a sound-effects tool (for example ElevenLabs Sound Effects). Ambience plays quietly under the music.',
    '',
  );
  for (const [key, track] of Object.entries(sound.ambience)) {
    lines.push(
      `### \`assets/stories/${storyId}/ambience/${key}.mp3\``,
      '',
      '```',
      track.prompt,
      '```',
      '',
      `Plays in ${usedWhere(sound, 'ambience', key)}.`,
      '',
    );
  }
  return lines.join('\n');
}

fs.mkdirSync(OUT, { recursive: true });
for (const [storyId, sound] of Object.entries(STORY_SOUND)) {
  // A sequel that reuses the earlier story's music has nothing new to make.
  if (SHARED_ART[storyId] && STORY_SOUND[SHARED_ART[storyId]]?.music === sound.music) continue;
  const title =
    BUNDLED_STORIES.find(s => s.story.id === storyId)?.story.title ?? storyId;
  fs.writeFileSync(
    path.join(OUT, `${storyId}-sound-prompts.md`),
    sheet(storyId, title, sound),
  );
  console.log(`wrote ${storyId}-sound-prompts.md`);
}
