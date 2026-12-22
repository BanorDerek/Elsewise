# Elsewise

Formerly called StoryLoom. The story pictures still live in the R2 bucket
`storyloom-assets` (readers never see that name).

Interactive stories set in Nigeria and its diaspora, in the style of "Choices".
Each scene has a background, tap-to-continue narration, character face cards,
and choices that change stats, unlock moments and lead to different endings.
Some bold choices cost gems.

React Native app (`/`) + Node API (`/backend`).

## Stories

| Story | Genre | Endings |
|---|---|---|
| Blood of the Orísà | Supernatural thriller, Lagos | 1 (four path variants) |
| Owambe Season | Romantic comedy, Lagos | 3 |
| The Fourth Floor | Corporate thriller, Victoria Island | 3 |
| Harmattan Homecoming | Family drama, Enugu | 3 |
| Neon Lagoon | Afrofuturist sci-fi, Lagos 2089 | 3 |
| The Bronze Job | Heist, London | 3 |

Each story has a **story bible** in `docs/stories/` (a Word doc with the
synopsis, characters, stats, endings, story map, full script and every image
prompt). There is also an `<id>-image-prompts.md` checklist.

## Run the app

```bash
npm install
cd ios
pod install
cd ..
cp .env.example .env
npm run ios
```

For Android, use `npm run android` instead of the last command. `npm start`,
`npm run ios` and `npm run android` refresh the image registry first.

The app runs without the backend. Gems are kept locally and spends are queued
until the server is reachable. Buying gems needs the backend; see
[backend/README.md](backend/README.md).

## Adding art

Save images to these paths:

```
assets/stories/<story-id>/backgrounds/<background>.png      1080×1920 (9:16)
assets/stories/<story-id>/characters/<character>/<expression>.png   1024×1024
```

Use exactly the file names from the story's prompt sheet. Then run
`npm run assets`, or just `npm start`. You don't need to edit any code.

Missing images don't crash the app. A missing background shows a placeholder,
and a missing face shows the character's initials. In development builds, the
dialogue box also shows which file is missing.

```bash
npm run stories:check -- --missing
```

That command lists every image still to make.

## Writing a story

1. Copy one of the stories in `src/stories/` (for example `owambeSeason.ts`).
   Stories are written with small helpers:
   ```ts
   scene('ow_intro', 'yaba_office_morning', [
     n('Yaba. 6:40 a.m.'),
     say('chioma', 'shocked', 'Ada! Wake up!'),
   ], [
     choice('wear_ankara', 'Your best ankara.', 'ow_mansion', { effects: { composure: 1 } }),
     gemChoice('big_pitch', 'Pitch the big idea.', 'ow_hired', 15, { set: { bigPitch: 1 } }),
   ])
   ```
   - Beats can have a `condition` (they're skipped when it fails) and
     `variants` (different text depending on earlier choices).
   - Linear scenes can route automatically with `branches`.
   - Stats, endings and unlocks are declared at the top of the story file.
2. Register it in `src/stories/index.ts`.
3. Add its image prompts in `content/art/<story-id>.ts`.
4. Run these:
   ```bash
   npm run stories:check
   npm run stories:export
   npm run stories:docs
   ```
   - `stories:check` finds dead ends, missing scenes, unknown speakers and stats, and art with no prompt.
   - `stories:export` sends the story to the backend, so gem prices are enforced.
   - `stories:docs` regenerates the Word doc and prompt sheet.

`npm test` plays every story down every path and checks that all of its
endings can be reached.

## Project layout

```
src/engine/       story engine, types, validator (no UI, fully unit-tested)
src/stories/      the stories + the catalog (index.ts)
src/assets/       image lookup; registry.generated.ts is written by `npm run assets`
src/services/     gems & account (UserDataService), store purchases (PurchaseService), catalog, saves
src/screens/      Home, Discover, Profile, Story player, Gem store, Settings
content/art/      image prompts per story (not shipped in the app)
docs/stories/     generated story bibles (.docx) and prompt sheets
scripts/          asset registry, story check/export/docs
backend/          API (see backend/README.md)
```
