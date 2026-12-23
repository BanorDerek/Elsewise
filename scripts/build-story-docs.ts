// scripts/build-story-docs.ts
// npm run stories:docs
//
// For every bundled story, writes to docs/stories/:
//   <Story Title>.docx       the story bible: synopsis, characters, stats,
//                            endings, the full branching script, and every
//                            image prompt with the exact file name to save as
//   <story-id>-image-prompts.md   the same prompts as a plain checklist
//
// The documents are generated from the story files, so they are always in
// step with what the app plays. Re-run after any story change.

import fs from 'fs';
import path from 'path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { BUNDLED_STORIES } from '../src/stories';
import { artUsedBy } from '../src/engine/validateStory';
import { Choice, Condition, Scene, Story } from '../src/engine/types';
import { ART } from '../content/art';
import { SHARED_ART } from '../src/assets/shared';
import {
  ArtManifest,
  BACKGROUND_FRAMING,
  FACE_FRAMING,
  IMAGE_SPECS,
  STANDARD_EXPRESSIONS,
  backgroundPrompt,
  itemPrompt,
  facePrompt,
  fullLookPrompt,
} from '../content/art/types';

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'stories');

const FONT = 'Arial';
const PAGE_WIDTH = 12240; // US Letter
const MARGIN = 1080; // 0.75"
const CONTENT = PAGE_WIDTH - MARGIN * 2;
const ACCENT = '8A4B1F';
const MUTED = '6B6B6B';

// ── text helpers ─────────────────────────────────────────────────────────────

function statLabel(story: Story, id: string): string {
  return story.stats.find((s) => s.id === id)?.label ?? id;
}

function describeCondition(story: Story, c: Condition): string {
  if ('all' in c) return c.all.map((x) => describeCondition(story, x)).join(' and ');
  if ('any' in c) return '(' + c.any.map((x) => describeCondition(story, x)).join(' or ') + ')';
  if ('not' in c) return `not (${describeCondition(story, c.not)})`;
  const label = statLabel(story, c.stat);
  const parts: string[] = [];
  if (c.equals !== undefined) parts.push(`${label} = ${c.equals}`);
  if (c.min !== undefined) parts.push(`${label} ≥ ${c.min}`);
  if (c.max !== undefined) parts.push(`${label} ≤ ${c.max}`);
  return parts.join(' and ') || label;
}

function describeEffects(story: Story, choice: Choice): string {
  const parts: string[] = [];
  for (const [k, v] of Object.entries(choice.effects ?? {})) {
    const def = story.stats.find((s) => s.id === k);
    if (def?.hidden) continue;
    parts.push(`${statLabel(story, k)} ${v > 0 ? '+' : ''}${v}`);
  }
  for (const [k, v] of Object.entries(choice.set ?? {})) {
    parts.push(`sets ${statLabel(story, k)} = ${v}`);
  }
  return parts.join(', ');
}

// ── docx building blocks ─────────────────────────────────────────────────────

const p = (text: string, opts: { italic?: boolean; color?: string; bold?: boolean; size?: number; after?: number } = {}) =>
  new Paragraph({
    spacing: { after: opts.after ?? 120 },
    children: [new TextRun({ text, italics: opts.italic, color: opts.color, bold: opts.bold, size: opts.size })],
  });

const runs = (parts: { text: string; bold?: boolean; italic?: boolean; color?: string; size?: number }[], after = 100) =>
  new Paragraph({
    spacing: { after },
    children: parts.map((r) => new TextRun({ text: r.text, bold: r.bold, italics: r.italic, color: r.color, size: r.size })),
  });

const h1 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
const h2 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
const h3 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(text)] });
const bullet = (parts: { text: string; bold?: boolean; italic?: boolean; color?: string }[]) =>
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: 60 },
    children: parts.map((r) => new TextRun({ text: r.text, bold: r.bold, italics: r.italic, color: r.color })),
  });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: 'D9D2C5' };
const borders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };

function table(headers: string[] | null, rows: string[][], widths: number[]): Table {
  const total = widths.reduce((a, b) => a + b, 0);
  const cell = (text: string, width: number, header = false) =>
    new TableCell({
      borders,
      width: { size: width, type: WidthType.DXA },
      shading: header ? { fill: 'F3ECE2', type: ShadingType.CLEAR, color: 'auto' } : undefined,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: text.split('\n').map(
        (line) => new Paragraph({ children: [new TextRun({ text: line, bold: header, size: header ? 20 : 19 })] }),
      ),
    });
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      ...(headers ? [new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], true)) })] : []),
      ...rows.map((r) => new TableRow({ children: r.map((t, i) => cell(t, widths[i])) })),
    ],
  });
}

// ── story order: walk from the start so the script reads top to bottom ───────

function sceneOrder(story: Story): Scene[] {
  const seen = new Set<string>();
  const order: Scene[] = [];
  // Chapter by chapter, each walked from its first scene.
  for (const chapter of story.chapters) {
    const inChapter = (id: string) => (story.scenes[id]?.chapter ?? 1) === chapter.number;
    const queue = [chapter.startSceneId];
    while (queue.length) {
      const id = queue.shift()!;
      if (seen.has(id) || !story.scenes[id] || !inChapter(id)) continue;
      seen.add(id);
      const s = story.scenes[id];
      order.push(s);
      const next = [
        ...(s.choices ?? []).map((c) => c.nextSceneId),
        ...(s.branches ?? []).map((b) => b.nextSceneId),
        s.nextSceneId,
      ].filter(Boolean) as string[];
      queue.push(...next);
    }
    for (const s of Object.values(story.scenes)) if (!seen.has(s.id) && inChapter(s.id)) { seen.add(s.id); order.push(s); }
  }
  for (const s of Object.values(story.scenes)) if (!seen.has(s.id)) order.push(s);
  return order;
}

function chapterTitle(story: Story, n: number): string {
  const c = story.chapters.find((x) => x.number === n);
  return c ? `Chapter ${c.number}: ${c.title}` : `Chapter ${n}`;
}

function charName(story: Story, id: string): string {
  return story.characters[id]?.name ?? id;
}

function sceneTitle(scene: Scene, index: number): string {
  return `${index + 1}. ${scene.id}`;
}

// ── sections ─────────────────────────────────────────────────────────────────

function titlePage(story: Story): Paragraph[] {
  return [
    new Paragraph({ spacing: { before: 2400, after: 240 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'ELSEWISE · STORY BIBLE', color: MUTED, size: 20 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: story.title, bold: true, size: 64, color: ACCENT })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: story.tagline, italics: true, size: 28 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: story.genre.join(' · '), size: 22 })] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: `${story.chapters.length} chapters  ·  about ${story.estimatedPlayTime} minutes a playthrough  ·  story id: ${story.id}`, size: 20, color: MUTED })],
    }),
    pageBreak(),
  ];
}

function overview(story: Story): (Paragraph | Table)[] {
  const scenes = Object.values(story.scenes);
  const premium = scenes.flatMap((s) => s.choices ?? []).filter((c) => c.premium);
  const choicePoints = scenes.filter((s) => s.choices?.length).length;
  const out: (Paragraph | Table)[] = [
    h1('Overview'),
    h2('Synopsis'),
    p(story.synopsis),
    h2('At a glance'),
    table(
      null,
      [
        ['Scenes', String(scenes.length)],
        ['Choice points', String(choicePoints)],
        ['Premium (gem) choices', premium.map((c) => `${c.gemCost} gems`).join(', ') || 'none'],
        ['Chapters', String(story.chapters.length)],
        ['Playable characters', Object.values(story.characters).filter((c) => c.playable).map((c) => c.name).join(', ')],
        ['Endings', Object.values(story.endings).map((e) => e.title).join(', ')],
        ['Content rating', story.matureContent ? 'Mature' : 'General / 13+'],
      ],
      [3000, CONTENT - 3000],
    ),
    h2('Chapters'),
    table(
      ['Chapter', 'Scenes', 'Teaser shown at the end of the chapter before'],
      story.chapters.map((c) => [
        `${c.number}. ${c.title}`,
        String(scenes.filter((s) => (s.chapter ?? 1) === c.number).length),
        c.teaser ?? '',
      ]),
      [3000, 1000, CONTENT - 4000],
    ),
    h2('Who the reader plays'),
    p(
      `The reader starts as ${charName(story, story.protagonist)}. Whenever the viewpoint changes, the app shows a full-screen card ` +
        '("Now playing as …") before the scene starts, and the header shows "Playing as …" for the whole time.',
      { color: MUTED },
    ),
    table(
      ['Playable character', 'What the card tells the reader'],
      Object.values(story.characters).filter((c) => c.playable).map((c) => [c.name + (c.id === story.protagonist ? ' (starts here)' : ''), c.intro ?? '']),
      [2400, CONTENT - 2400],
    ),
    h2('Characters'),
    table(
      ['Character', 'Who they are'],
      Object.values(story.characters).map((c) => [c.name + (c.playable ? ' ▶' : ''), c.role ?? '']),
      [2400, CONTENT - 2400],
    ),
  ];
  const visible = story.stats.filter((s) => !s.hidden);
  const hidden = story.stats.filter((s) => s.hidden);
  out.push(
    h2('Stats'),
    p('Shown to the player in the header and on the chapter summary:', { color: MUTED }),
    table(
      ['Stat', 'What it tracks'],
      visible.map((s) => [s.label, s.description ?? '']),
      [2400, CONTENT - 2400],
    ),
  );
  if (hidden.length) {
    out.push(
      p('Hidden flags the story uses to remember choices:', { color: MUTED }),
      table(
        ['Flag', 'Meaning'],
        hidden.map((s) => [s.label, s.description ?? 'Set to 1 when it happens']),
        [3200, CONTENT - 3200],
      ),
    );
  }
  out.push(h2('Endings'));
  for (const e of Object.values(story.endings)) {
    out.push(runs([{ text: e.title, bold: true }], 40), p(e.description));
    for (const v of e.variants ?? []) {
      out.push(runs([{ text: `If ${describeCondition(story, v.condition)}: `, italic: true, color: MUTED }, { text: v.text }]));
    }
  }
  if (story.unlocks?.length) {
    out.push(
      h2('Unlocks'),
      table(
        ['Unlock', 'Earned when', 'Description'],
        story.unlocks.map((u) => [`${u.icon ?? ''} ${u.name}`.trim(), describeCondition(story, u.condition), u.description]),
        [2500, 2800, CONTENT - 5300],
      ),
    );
  }
  out.push(pageBreak());
  return out;
}

function storyMap(story: Story, order: Scene[]): (Paragraph | Table)[] {
  const index = new Map(order.map((s, i) => [s.id, i + 1]));
  const ref = (id: string) => `#${index.get(id)} ${id}`;
  const rowFor = (s: Scene) => {
    let exits = '';
    if (s.isEnding) exits = `ENDING: ${story.endings[s.endingId ?? '']?.title ?? s.endingId}`;
    else if (s.chapterEnd) exits = `END OF CHAPTER → ${chapterTitle(story, (s.chapter ?? 1) + 1)}`;
    else if (s.choices?.length) {
      exits = s.choices
        .map((c) => `• ${c.text}${c.premium ? ` [${c.gemCost}💎]` : ''} → ${ref(c.nextSceneId)}`)
        .join('\n');
    } else if (s.branches?.length) {
      exits = s.branches.map((b) => `if ${describeCondition(story, b.condition)} → ${ref(b.nextSceneId)}`).join('\n') + `\notherwise → ${ref(s.nextSceneId!)}`;
    } else if (s.nextSceneId) exits = `→ ${ref(s.nextSceneId)}`;
    const pov = s.pov ? `\n▶ playing as ${charName(story, s.pov)}` : '';
    return [`#${index.get(s.id)} ${s.id}${pov}`, s.background, exits];
  };
  const out: (Paragraph | Table)[] = [
    h1('Story map'),
    p('Every scene in reading order, chapter by chapter, with where each choice leads. Scene numbers match the script that follows. ▶ marks where the reader\'s character is set or changes.', { color: MUTED }),
  ];
  for (const c of story.chapters) {
    const rows = order.filter((s) => (s.chapter ?? 1) === c.number).map(rowFor);
    out.push(h2(chapterTitle(story, c.number)), table(['Scene', 'Background', 'Leads to'], rows, [2600, 2300, CONTENT - 4900]));
  }
  out.push(pageBreak());
  return out;
}

function script(story: Story, order: Scene[]): Paragraph[] {
  const out: Paragraph[] = [h1('Full script')];
  let chapter = 0;
  let pov = '';
  order.forEach((scene, i) => {
    const n = scene.chapter ?? 1;
    if (n !== chapter) {
      if (chapter) out.push(pageBreak());
      chapter = n;
      out.push(h2(chapterTitle(story, n)));
    }
    out.push(h3(sceneTitle(scene, i)));
    if (scene.pov) {
      const label = !pov ? 'YOU ARE PLAYING AS' : scene.pov === pov ? 'PLAYING AS' : 'NOW PLAYING AS';
      pov = scene.pov;
      out.push(runs([{ text: `▶ ${label} ${charName(story, scene.pov).toUpperCase()}`, bold: true, color: ACCENT }], 80));
    }
    for (const [who, o] of Object.entries({ ...(scene.change ?? {}), ...(scene.wear ?? {}) })) {
      const c = story.characters[who];
      const label = o === 'default' ? 'back in their usual clothes' : `now wearing: ${c?.outfits?.[o]?.name ?? o}`;
      out.push(runs([{ text: `👗 ${c?.name ?? who} ${label}${scene.wear?.[who] ? ' (this scene only)' : ''}`, bold: true, color: MUTED }], 60));
    }
    out.push(runs([{ text: `Background: ${scene.background}`, color: MUTED, size: 18 }], 120));
    for (const beat of scene.beats) {
      const prefix: { text: string; bold?: boolean; italic?: boolean; color?: string }[] = [];
      if (beat.condition) prefix.push({ text: `[only if ${describeCondition(story, beat.condition)}] `, italic: true, color: MUTED });
      if (beat.background) prefix.push({ text: `[background: ${beat.background}] `, italic: true, color: MUTED });
      if (beat.effect && beat.effect !== 'none') prefix.push({ text: `[${beat.effect}] `, italic: true, color: MUTED });
      if (beat.type === 'dialogue') {
        const name = story.characters[beat.speakerId ?? '']?.name ?? beat.speakerId ?? '';
        out.push(runs([...prefix, { text: `${name.toUpperCase()}`, bold: true }, { text: ` (${beat.expression ?? 'normal'}): `, color: MUTED }, { text: beat.text }]));
      } else {
        out.push(runs([...prefix, { text: beat.text, italic: false }]));
      }
      for (const v of beat.variants ?? []) {
        out.push(runs([{ text: `    ↳ instead, if ${describeCondition(story, v.condition)}: `, italic: true, color: MUTED }, { text: v.text, italic: true }]));
      }
    }
    if (scene.wardrobe) {
      const w = scene.wardrobe;
      const c = story.characters[w.character];
      out.push(runs([{ text: `WARDROBE: ${w.prompt}`, bold: true, color: ACCENT }], 60));
      for (const o of w.options) {
        const def = c?.outfits?.[o.outfitId];
        out.push(
          runs([
            { text: `• ${def?.name ?? o.outfitId}`, bold: true },
            { text: o.gemCost ? `  💎 ${o.gemCost} (bought once, kept for replays)` : '  free', color: o.gemCost ? ACCENT : MUTED },
            { text: def?.description ? `  ${def.description}` : '', color: MUTED },
          ]),
        );
      }
      out.push(runs([{ text: `→ ${scene.nextSceneId}`, color: MUTED }], 120));
    }
    if (scene.choices?.length) {
      out.push(runs([{ text: 'CHOICE', bold: true, color: ACCENT }], 60));
      for (const c of scene.choices) {
        const extra: string[] = [];
        const fx = describeEffects(story, c);
        if (fx) extra.push(fx);
        if (c.premium) extra.push(`${c.gemCost} gems`);
        if (c.condition) extra.push(`only if ${describeCondition(story, c.condition)}`);
        if (c.statRequirement) extra.push(`needs ${statLabel(story, c.statRequirement.stat)} ≥ ${c.statRequirement.minValue}`);
        if (c.statCost) extra.push(`⚡ power move: uses ${c.statCost.amount} ${statLabel(story, c.statCost.stat)}`);
        out.push(
          bullet([
            { text: c.premium ? '💎 ' : '' },
            { text: c.text },
            { text: `  → ${c.nextSceneId}`, color: MUTED },
            ...(extra.length ? [{ text: `  (${extra.join('; ')})`, italic: true, color: MUTED }] : []),
          ]),
        );
      }
    } else if (scene.branches?.length) {
      out.push(runs([{ text: 'Continues automatically: ', bold: true, color: ACCENT }, { text: scene.branches.map((b) => `if ${describeCondition(story, b.condition)} → ${b.nextSceneId}`).join('; ') + `; otherwise → ${scene.nextSceneId}` }]));
    } else if (scene.isEnding) {
      out.push(runs([{ text: `THE END: ${story.endings[scene.endingId ?? '']?.title ?? scene.endingId}`, bold: true, color: ACCENT }]));
    } else if (scene.chapterEnd) {
      out.push(runs([{ text: `END OF ${chapterTitle(story, n).toUpperCase()}`, bold: true, color: ACCENT }, { text: `  → ${scene.nextSceneId}`, color: MUTED }]));
    } else if (scene.nextSceneId) {
      out.push(runs([{ text: `→ ${scene.nextSceneId}`, color: MUTED }]));
    }
  });
  out.push(pageBreak());
  return out;
}

function imageExists(storyId: string, rel: string): boolean {
  const found = ['.png', '.jpg', '.jpeg', '.webp'].some((ext) => {
    const f = path.join(ROOT, 'assets', 'stories', storyId, rel + ext);
    return fs.existsSync(f) && fs.statSync(f).size >= 200;
  });
  // A sequel counts the earlier story's picture of the same thing as done.
  return found || (!!SHARED_ART[storyId] && imageExists(SHARED_ART[storyId], rel));
}

function faceList(story: Story, art: ArtManifest): { charId: string; expressions: string[] }[] {
  const used = artUsedBy(story);
  return Object.keys(used.faces).map((charId) => ({
    charId,
    expressions: [...new Set([...STANDARD_EXPRESSIONS, ...used.faces[charId], ...Object.keys(art.characters[charId]?.extraExpressions ?? {})])],
  }));
}

function artGuide(story: Story, art: ArtManifest): (Paragraph | Table)[] {
  const used = artUsedBy(story);
  const out: (Paragraph | Table)[] = [
    h1('Art guide and image prompts'),
    p('Every image this story needs, with a ready-to-paste prompt and the exact file name to save it as. Missing images never crash the app: it shows a placeholder (and, in development builds, the file name it was looking for).'),
    h2('Specs'),
    table(
      ['', 'Backgrounds', 'Face cards'],
      [
        ['Size', `${IMAGE_SPECS.background.width} × ${IMAGE_SPECS.background.height} (${IMAGE_SPECS.background.ratio})`, `${IMAGE_SPECS.face.width} × ${IMAGE_SPECS.face.height} (${IMAGE_SPECS.face.ratio})`],
        ['Format', IMAGE_SPECS.background.format, IMAGE_SPECS.face.format],
        ['Save to', `assets/stories/${story.id}/backgrounds/<name>.png`, `assets/stories/${story.id}/characters/<character>/<expression>.png`],
        ['Framing', BACKGROUND_FRAMING, FACE_FRAMING],
      ],
      [1500, (CONTENT - 1500) / 2, (CONTENT - 1500) / 2],
    ),
    h2('Style for this story'),
    runs([{ text: 'Backgrounds: ', bold: true }, { text: art.backgroundStyle }]),
    runs([{ text: 'Characters: ', bold: true }, { text: art.characterStyle }]),
    runs([{ text: 'Negative prompt (if your tool has one): ', bold: true }, { text: art.negative }]),
    h2('Keeping characters consistent'),
    bullet([{ text: 'Make each character\'s ' }, { text: 'normal', bold: true }, { text: ' face first. Use it as the reference image (image-to-image, "character reference" or "omni reference", depending on your tool) for their other five expressions, at roughly 60-70% strength.' }]),
    bullet([{ text: 'Keep the same seed for one character\'s set if your tool allows it.' }]),
    bullet([{ text: 'Only the expression wording changes between prompts. Don\'t edit the description, or the character will drift.' }]),
    bullet([{ text: 'After adding images, run ' }, { text: 'npm run assets', bold: true }, { text: ' (or just npm start). ' }, { text: 'npm run stories:check -- --missing', bold: true }, { text: ' lists anything still missing.' }]),
    ...(SEQUEL_NOTE(story) ? [p(SEQUEL_NOTE(story), { color: MUTED })] : []),
    h2('Backgrounds'),
  ];
  for (const key of used.backgrounds) {
    if (inheritedBg(story, art, key)) continue;
    const done = imageExists(story.id, `backgrounds/${key}`);
    out.push(
      h3(`${done ? '✓ ' : ''}${key}`),
      runs([{ text: `Save as: assets/stories/${story.id}/backgrounds/${key}.png${done ? '   (already added)' : ''}`, color: MUTED, size: 18 }], 60),
      p(backgroundPrompt(art, key)),
      ...whereUsed(story, key).map((u) => runs([{ text: 'Used in  ', bold: true, color: MUTED, size: 17 }, { text: u, color: MUTED, size: 17 }], 30)),
    );
  }
  if (used.items.length) {
    out.push(h2('Close-ups'));
    out.push(p(`Clue pictures shown full screen over the blurred scene. ${IMAGE_SPECS.item.width}×${IMAGE_SPECS.item.height} (${IMAGE_SPECS.item.ratio}).`, { color: MUTED }));
    for (const key of used.items) {
      const done = imageExists(story.id, `items/${key}`);
      out.push(
        h3(`${done ? '✓ ' : ''}${key}`),
        runs([{ text: `Save as: assets/stories/${story.id}/items/${key}.png${done ? '   (already added)' : ''}`, color: MUTED, size: 18 }], 60),
        p(itemPrompt(art, key)),
        ...itemUses(story, key).map((u) => runs([{ text: 'Shown in  ', bold: true, color: MUTED, size: 17 }, { text: u, color: MUTED, size: 17 }], 30)),
      );
    }
  }
  out.push(h2('Characters'));
  for (const { charId, expressions } of faceList(story, art)) {
    if (inheritedChar(story, art, charId)) continue;
    const c = story.characters[charId] ?? Object.values(story.characters).find((x) => x.artId === charId);
    out.push(h3(c?.name && c.name !== '???' ? `${c.name} (${charId})` : charId));
    out.push(runs([{ text: 'Look: ', bold: true }, { text: art.characters[charId]?.look ?? '' }]));
    for (const expr of expressions) {
      const done = imageExists(story.id, `characters/${charId}/${expr}`);
      out.push(
        runs([{ text: `${done ? '✓ ' : ''}${expr}`, bold: true, color: ACCENT }, { text: `   →  assets/stories/${story.id}/characters/${charId}/${expr}.png${done ? '   (already added)' : ''}`, color: MUTED, size: 18 }], 40),
        p(facePrompt(art, charId, expr), { size: 19 }),
      );
    }
  }
  const outfitSets = Object.entries(used.outfits);
  if (outfitSets.length) {
    out.push(
      h2('Outfits'),
      p('Extra looks for scenes where a character changes clothes, and for wardrobe moments where the reader picks an outfit (some cost gems). Make them from the character\'s usual normal image as the reference, so the face and hair stay the same. Until an outfit exists, the app shows their usual clothes.', { color: MUTED }),
    );
    for (const [charId, outfits] of outfitSets) {
      const c = story.characters[charId] ?? Object.values(story.characters).find((x) => x.artId === charId);
      for (const o of outfits) {
        if (inheritedOutfit(story, art, charId, o)) continue;
        const def = c?.outfits?.[o];
        out.push(h3(`${c?.name ?? charId}: ${def?.name ?? o}`));
        if (def?.description) out.push(p(def.description, { color: MUTED }));
        for (const expr of STANDARD_EXPRESSIONS) {
          const done = imageExists(story.id, `characters/${charId}/${o}/${expr}`);
          out.push(
            runs([{ text: `${done ? '✓ ' : ''}${expr}`, bold: true, color: ACCENT }, { text: `   →  assets/stories/${story.id}/characters/${charId}/${o}/${expr}.png${done ? '   (already added)' : ''}`, color: MUTED, size: 18 }], 40),
            p(facePrompt(art, charId, expr, o), { size: 19 }),
          );
        }
      }
    }
  }
  const looks = Object.entries(used.wardrobeLooks);
  if (looks.length) {
    out.push(
      h2('Wardrobe: full-length looks'),
      p('When the reader taps an outfit in a wardrobe moment, the app shows the whole look on screen, head to shoes. One image per outfit, normal face only. Make each from the character\'s normal image as the reference so the face stays the same. Until one exists, the picker shows the waist-up image instead.', { color: MUTED }),
    );
    for (const [charId, outfits] of looks) {
      const c = story.characters[charId] ?? Object.values(story.characters).find((x) => x.artId === charId);
      for (const o of outfits) {
        const rel = o === 'default' ? `characters/${charId}/full` : `characters/${charId}/${o}/full`;
        const done = imageExists(story.id, rel);
        const name = o === 'default' ? 'Usual look' : c?.outfits?.[o]?.name ?? o;
        out.push(
          runs([{ text: `${done ? '✓ ' : ''}${c?.name ?? charId}: ${name}`, bold: true, color: ACCENT }, { text: `   →  assets/stories/${story.id}/${rel}.png${done ? '   (already added)' : ''}`, color: MUTED, size: 18 }], 40),
          p(fullLookPrompt(art, charId, o), { size: 19 }),
        );
      }
    }
  }
  return out;
}

/**
 * A sequel reuses the earlier story's pictures (src/assets/shared.ts). An
 * entry whose prompt is identical to the earlier story's is already made,
 * so the sheets leave it out and list only what is new.
 */
function fromEarlierStory(storyId: string, test: (earlier: ArtManifest) => boolean): boolean {
  const earlier = SHARED_ART[storyId] ? ART[SHARED_ART[storyId]] : undefined;
  return !!earlier && test(earlier);
}
const inheritedBg = (story: Story, art: ArtManifest, key: string) =>
  fromEarlierStory(story.id, (e) => e.backgrounds[key] === art.backgrounds[key]);
const inheritedChar = (story: Story, art: ArtManifest, charId: string) =>
  fromEarlierStory(story.id, (e) => !!e.characters[charId] && e.characters[charId].look === art.characters[charId]?.look);
const inheritedOutfit = (story: Story, art: ArtManifest, charId: string, o: string) =>
  fromEarlierStory(story.id, (e) => !!e.characters[charId]?.outfits?.[o] && e.characters[charId]?.outfits?.[o] === art.characters[charId]?.outfits?.[o]);
const SEQUEL_NOTE = (story: Story) =>
  SHARED_ART[story.id]
    ? `Characters, outfits and places from the earlier story reuse their existing pictures, so only new ones are listed here. A picture saved under assets/stories/${story.id}/ replaces the old one.`
    : '';

/** Where a background appears, so the art can be matched to the moment. */
function whereUsed(story: Story, key: string, max = 4): string[] {
  const out: string[] = [];
  for (const scene of Object.values(story.scenes)) {
    const viaVariant = scene.backgroundVariants?.some((v) => v.background === key);
    const beats = viaVariant
      ? scene.beats.filter((b) => !b.background)
      : scene.beats.filter((b) => (b.background ?? scene.background) === key);
    if (!beats.length || scene.id.includes('__')) continue;
    const line = (beats.find((b) => b.type === 'narration') ?? beats[0]).text.replace(/\s+/g, ' ');
    const excerpt = line.length > 110 ? line.slice(0, 107).trimEnd() + '…' : line;
    out.push(`Ch ${scene.chapter ?? 1} · ${scene.id}: “${excerpt}”`);
  }
  return out.length > max ? [...out.slice(0, max), `…and ${out.length - max} more scenes`] : out;
}

function promptSheet(story: Story, art: ArtManifest): string {
  const used = artUsedBy(story);
  const lines: string[] = [
    `# ${story.title} — image prompts`,
    '',
    `Backgrounds: ${IMAGE_SPECS.background.width}×${IMAGE_SPECS.background.height} (${IMAGE_SPECS.background.ratio}). Face cards: ${IMAGE_SPECS.face.width}×${IMAGE_SPECS.face.height} (${IMAGE_SPECS.face.ratio}).`,
    `Negative prompt: ${art.negative}`,
    'Make each character\'s `normal` face first and use it as the reference image for their other expressions.',
    'After saving images, run `npm run assets`.',
    ...(SEQUEL_NOTE(story) ? ['', SEQUEL_NOTE(story)] : []),
    '',
    '## Backgrounds',
    '',
  ];
  for (const key of used.backgrounds) {
    if (inheritedBg(story, art, key)) continue;
    const done = imageExists(story.id, `backgrounds/${key}`);
    lines.push(`- [${done ? 'x' : ' '}] \`assets/stories/${story.id}/backgrounds/${key}.png\``, '', `  ${backgroundPrompt(art, key)}`, '');
    const uses = whereUsed(story, key);
    if (uses.length) lines.push('  Used in:', ...uses.map((u) => `  - ${u}`), '');
  }
  if (used.items.length) {
    lines.push(
      '## Close-ups',
      '',
      `Clue pictures that fill the screen over the blurred scene when the reader spots something. ${IMAGE_SPECS.item.width}×${IMAGE_SPECS.item.height} (${IMAGE_SPECS.item.ratio}). Until one exists, the scene just goes on without it.`,
      '',
    );
    for (const key of used.items) {
      const done = imageExists(story.id, `items/${key}`);
      lines.push(`- [${done ? 'x' : ' '}] \`assets/stories/${story.id}/items/${key}.png\``, '', `  ${itemPrompt(art, key)}`, '');
      const uses = itemUses(story, key);
      if (uses.length) lines.push('  Shown in:', ...uses.map((u) => `  - ${u}`), '');
    }
  }
  lines.push('## Characters', '');
  for (const { charId, expressions } of faceList(story, art)) {
    if (inheritedChar(story, art, charId)) continue;
    lines.push(`### ${story.characters[charId]?.name ?? charId}`, '');
    for (const expr of expressions) {
      const done = imageExists(story.id, `characters/${charId}/${expr}`);
      lines.push(`- [${done ? 'x' : ' '}] \`assets/stories/${story.id}/characters/${charId}/${expr}.png\``, '', `  ${facePrompt(art, charId, expr)}`, '');
    }
  }
  const outfitSets = Object.entries(used.outfits);
  if (outfitSets.length) {
    lines.push('## Outfits', '', 'Make each outfit from the character\'s usual `normal` image as the reference, so the face and hair stay the same. Until an outfit exists, the app shows their usual clothes.', '');
    for (const [charId, outfits] of outfitSets) {
      const c = story.characters[charId] ?? Object.values(story.characters).find((x) => x.artId === charId);
      for (const o of outfits) {
        if (inheritedOutfit(story, art, charId, o)) continue;
        const def = c?.outfits?.[o];
        lines.push(`### ${c?.name ?? charId}: ${def?.name ?? o}`, '');
        if (def?.description) lines.push(`_${def.description}_`, '');
        for (const expr of STANDARD_EXPRESSIONS) {
          const done = imageExists(story.id, `characters/${charId}/${o}/${expr}`);
          lines.push(`- [${done ? 'x' : ' '}] \`assets/stories/${story.id}/characters/${charId}/${o}/${expr}.png\``, '', `  ${facePrompt(art, charId, expr, o)}`, '');
        }
      }
    }
  }
  const looks = Object.entries(used.wardrobeLooks);
  if (looks.length) {
    lines.push('## Wardrobe: full-length looks', '', 'Shown big on screen when the reader taps an outfit. One image per outfit, head to shoes, normal face only. Make each from the character\'s `normal` image as the reference so the face stays the same. Save as a transparent PNG if you can.', '');
    for (const [charId, outfits] of looks) {
      const c = story.characters[charId] ?? Object.values(story.characters).find((x) => x.artId === charId);
      for (const o of outfits) {
        const rel = o === 'default' ? `characters/${charId}/full` : `characters/${charId}/${o}/full`;
        const done = imageExists(story.id, rel);
        const name = o === 'default' ? 'Usual look' : c?.outfits?.[o]?.name ?? o;
        lines.push(`- [${done ? 'x' : ' '}] \`assets/stories/${story.id}/${rel}.png\` (${c?.name ?? charId}: ${name})`, '', `  ${fullLookPrompt(art, charId, o)}`, '');
      }
    }
  }
  return lines.join('\n');
}

/** Scenes that show a close-up, with its caption. */
function itemUses(story: Story, key: string): string[] {
  const out: string[] = [];
  for (const scene of Object.values(story.scenes)) {
    for (const b of scene.beats) if (b.closeup?.item === key) out.push(`${scene.id}: "${b.closeup.caption}"`);
  }
  return out;
}

function safeFileName(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ._-]/g, '')
    .trim();
}

async function build(story: Story) {
  const art = ART[story.id];
  if (!art) throw new Error(`No art manifest for ${story.id}`);
  const order = sceneOrder(story);

  const doc = new Document({
    creator: 'Elsewise',
    title: `${story.title} — Story Bible`,
    styles: {
      default: { document: { run: { font: FONT, size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 34, bold: true, color: ACCENT }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 22, bold: true }, paragraph: { spacing: { before: 200, after: 60 }, keepNext: true, outlineLevel: 2 } },
      ],
    },
    numbering: {
      config: [
        { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: PAGE_WIDTH, height: 15840 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `${story.title}  ·  `, color: MUTED, size: 16 }), new TextRun({ children: [PageNumber.CURRENT], color: MUTED, size: 16 })],
              }),
            ],
          }),
        },
        children: [...titlePage(story), ...overview(story), ...storyMap(story, order), ...script(story, order), ...artGuide(story, art)],
      },
    ],
  });

  fs.mkdirSync(OUT, { recursive: true });
  const docxPath = path.join(OUT, `${safeFileName(story.title)}.docx`);
  fs.writeFileSync(docxPath, await Packer.toBuffer(doc));
  fs.writeFileSync(path.join(OUT, `${story.id}-image-prompts.md`), promptSheet(story, art));
  console.log(`wrote ${path.relative(ROOT, docxPath)}`);
}

(async () => {
  const only = process.argv[2];
  for (const { story } of BUNDLED_STORIES) {
    if (!only || only === story.id) await build(story);
  }
})();
