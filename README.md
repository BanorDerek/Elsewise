# Naija Nights — story engine v2 (backgrounds + face-card dialogue)

React Native CLI starter for a "Choices"-style interactive fiction app:
background images per scene, narration revealed in bits via a "Next" tap,
and character face cards (5 expressions each) shown whenever someone speaks.

## Install (into a fresh RN CLI project)

```bash
npx react-native init NaijaNights
cd NaijaNights
npm install @react-native-async-storage/async-storage
```

Then copy in from this project:
- `App.tsx` (overwrite the generated one)
- `src/` (engine, screens, components, stories, assets maps)
- `assets/` (your art goes here)

```bash
npx react-native run-ios      # or run-android
```

If you're dropping this into an **existing** RN CLI project instead, just
run the one npm install above and copy `src/` + `assets/` in.

No extra native linking is needed for anything here — plain RN `Image` /
`ImageBackground` is used on purpose so there's nothing else to configure
before you can run it.

## Where your art goes

```
assets/
  backgrounds/
    ikoyi_mansion_day.jpg
    lawyers_office.jpg
    mansion_hallway_night.jpg
    freedom_park.jpg
  characters/
    amaka/    normal.png happy.png sad.png angry.png confused.png
    tunde/    normal.png happy.png sad.png angry.png confused.png
    obi/      normal.png happy.png sad.png angry.png confused.png
    folake/   normal.png happy.png sad.png angry.png confused.png
```

Every one of those files currently exists as a **1x1 placeholder** so the
project builds immediately. Replace them with your real art using the exact
same filenames and everything just works — no code changes needed.

To add a brand-new character or background: drop the files in following the
same naming pattern, then add one entry for it in `src/assets/characters.ts`
or `src/assets/backgrounds.ts` (RN's `require()` needs a static path per
file, so every asset needs one explicit line in these two map files — that's
the only "registration" step).

## How a scene is built

```ts
ch1_intro: {
  id: 'ch1_intro',
  background: 'ikoyi_mansion_day',   // key into backgrounds.ts
  beats: [
    { id: 'b1', type: 'narration', text: '...' },
    { id: 'b2', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: '...' },
  ],
  choices: [ /* up to 4 — see below */ ],
  // OR, if it's a linear scene with no decision point:
  // nextSceneId: 'ch1_funeral',
}
```

- Each `beat` is one screen of the "tap Next to continue" narration you
  described. `narration` beats show plain text. `dialogue` beats show the
  speaking character's face card for that beat's `expression`
  (`normal` / `happy` / `sad` / `angry` / `confused`) next to their line.
- Choices only appear after the **last** beat in a scene.
- A choice is a normal free option unless you explicitly set
  `premium: true` — nothing defaults to gem-locked. Use `premium` sparingly,
  on the specific bold/advantageous options you want gated, exactly like in
  the story bible doc.
- `setsWardrobe` is already on the `Choice` type as a hook for the
  clothing-matters mechanic you mentioned — not wired to anything yet.
  When you're ready: add a `wardrobe: string` stat, set it via
  `setsWardrobe` on the relevant choices, and gate later scenes/dialogue
  with a `condition` the same way `senatorSuspicion` is gated in the story
  bible's finale chapter.

## What's built vs. what's a template to copy

- **Built and working**: the engine (`StoryEngine.ts`), both components
  (`DialogueBox`, `ChoiceList`), the screens, and Chapter 1 of "Blood of the
  Orísà" fully converted into this format, playable start to finish (ending
  in a "Chapter 2 goes here" placeholder scene).
- **Template to copy**: everything from Chapter 2 onward in the story bible
  doc I wrote earlier — same shape as `ch1_intro`/`ch1_funeral` in
  `src/stories/bloodOfOrisha.ts`, just more scenes.

## Next steps

1. Drop in your real background images and face cards using the filenames above.
2. Convert Chapter 2 ("The Detective") into the same beat format, replacing
   the `ch1_to_be_continued` placeholder scene's `nextSceneId`.
3. Decide on a real gem/currency store (a simple number in AsyncStorage is
   enough to start) and pass it into `ChoiceList`'s `gemBalance` prop so
   premium choices actually lock when the player is out of gems.
