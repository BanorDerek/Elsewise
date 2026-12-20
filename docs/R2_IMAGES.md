# Story art on Cloudflare R2

Story pictures are stored in the R2 bucket **storyloom-assets** and served from
**https://assets.banorinc.com**. The app downloads them from there, so new or
fixed art reaches players without an app update.

## How the app gets a picture

1. **Saved on the phone?** Use it (works offline).
2. **Online?** Load it from assets.banorinc.com and save it for next time.
3. **Otherwise** use the copy bundled inside the app (assets/stories/…), or the
   placeholder.

When a reader opens a story, the app saves all of that story's pictures in
the background, so the rest of the story plays offline. With **Settings →
Auto-Download** on, every story's art is saved whenever the phone is on Wi-Fi.
**Settings → Saved story art → Clear** frees the space; pictures download
again when needed.

## One-time setup on your Mac

1. Cloudflare → **R2 Object Storage** → **Manage API tokens** → **Create API
   token**: permission **Object Read & Write**, applied only to
   `storyloom-assets`.
2. In the StoryLoom folder:

   ```
   cp .env.r2.example .env.r2
   open -e .env.r2
   ```

3. Paste the Account ID, Access Key ID and Secret Access Key, then save.
   `.env.r2` is in .gitignore, so it is never committed. Never paste these
   keys into chat or a PR.

## Uploading art

Put images in the usual folders (same names as before; PNG, JPG or WebP):

```
assets/stories/<storyId>/backgrounds/<key>.png
assets/stories/<storyId>/characters/<id>/<expression>.png
assets/stories/<storyId>/characters/<id>/<outfit>/<expression>.png
```

Then run one of:

```
npm run art:upload
npm run art:upload -- blood-of-orisha
npm run art:upload -- --dry-run
npm run art:upload -- --fresh
```

`--fresh` deletes every file in the bucket and then uploads all art again.
It asks you to type `delete` first. You don't need it just because you
changed some pictures: a changed picture is uploaded under a new name
automatically. Use it to clear out old versions.

If a folder has both `normal.png` and `normal.jpg`, the one saved most
recently is used. Character pictures should be PNG (or WebP) with a
transparent background; JPG has no transparency, so a JPG character shows
as a card instead of standing in the scene.

The script:

- converts each image to WebP and shrinks anything larger than a phone needs
  (Blood of the Orísà: 38 MB of PNGs → 3.4 MB);
- keeps transparent cut-outs transparent;
- names each file with a fingerprint of the picture, e.g.
  `stories/blood-of-orisha/backgrounds/suya_spot_night.2fa5166ead.webp`, so a
  changed picture gets a new name and phones never show an old copy;
- skips pictures already uploaded;
- updates `manifest.json` at the top of the bucket, which lists every picture
  for every story. Phones check it every few minutes.

`--from <folder>` uploads from another folder with the same layout, so art
does not have to live in the git repo.

## Later: smaller app downloads

Right now the app still bundles the PNGs as a fallback. Once all art is on
R2, the bundled copies can be removed to shrink the app; the app would then
need to be online the first time each story is opened.

## Settings

| Where | Name | Value |
|---|---|---|
| App `.env` | `ASSETS_URL` | `https://assets.banorinc.com` (empty = bundled art only) |
| `.env.r2` (Mac only) | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | from the R2 API token |
