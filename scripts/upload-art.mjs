#!/usr/bin/env node
// scripts/upload-art.mjs
//
// Uploads story art to Cloudflare R2 (served from https://assets.banorinc.com).
//
//   npm run art:upload                      every story
//   npm run art:upload -- blood-of-orisha   one story
//   npm run art:upload -- --dry-run         convert and report, upload nothing
//   npm run art:upload -- --fresh           delete EVERYTHING in the bucket first,
//                                           then upload all art again (asks first)
//
// It reads the same folders the app bundles from:
//   assets/stories/<storyId>/backgrounds/<key>.png|jpg|webp
//   assets/stories/<storyId>/characters/<id>/<expression>.png
//   assets/stories/<storyId>/characters/<id>/<outfit>/<expression>.png
//   assets/stories/<storyId>/items/<key>.png   (clue close-ups)
//   assets/stories/<storyId>/music/<key>.mp3        (looping music)
//   assets/stories/<storyId>/ambience/<key>.mp3     (looping background sound)
// (or another folder with --from <dir>). Sound files are uploaded as they
// are; MP3 is best (small, and plays on every phone).
//
// Each image is turned into WebP (transparent cut-outs stay transparent) and
// uploaded under a name that includes a short fingerprint of its content:
//   stories/<storyId>/backgrounds/<key>.<hash>.webp
//   stories/<storyId>/characters/<id>/<expression>.<hash>.webp
//   stories/<storyId>/characters/<id>/<outfit>/<expression>.<hash>.webp
// A changed image gets a new name, so phones never show a stale copy and
// unchanged images are never uploaded twice.
//
// Finally it updates manifest.json at the top of the bucket. The app reads
// that file to know which images exist and where they are.
//
// Credentials come from .env.r2 in the project folder (never commit it):
//   R2_ACCOUNT_ID=...
//   R2_ACCESS_KEY_ID=...
//   R2_SECRET_ACCESS_KEY=...
//   R2_BUCKET=storyloom-assets

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import dotenv from 'dotenv';
import readline from 'node:readline/promises';
import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from '@aws-sdk/client-s3';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMAGE = /\.(png|jpe?g|webp)$/i;
const AUDIO = /\.(mp3|wav|flac|ogg)$/i;
const AUDIO_TYPES = { mp3: 'audio/mpeg', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg' };
const MIN_BYTES = 200; // smaller files are 1x1 placeholders, not art
const MANIFEST_KEY = 'manifest.json';

// Phones never need more than this; bigger files only cost download time.
const MAX_BACKGROUND = { width: 1440, height: 2560 };
const MAX_CHARACTER = { width: 1200, height: 1600 };
const QUALITY = 82;

// ---------------------------------------------------------------- arguments

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const fresh = args.includes('--fresh');
const assumeYes = args.includes('--yes');
const fromIdx = args.indexOf('--from');
const SOURCE = fromIdx >= 0 ? path.resolve(args[fromIdx + 1]) : path.join(ROOT, 'assets', 'stories');
const onlyStories = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--from');

// ---------------------------------------------------------------- helpers

const listDirs = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => fs.statSync(path.join(dir, d)).isDirectory()).sort() : [];

/**
 * Image files in a folder, one per name. If both normal.png and normal.jpg
 * exist, the one saved most recently wins.
 */
function listImages(dir, pattern = IMAGE) {
  if (!fs.existsSync(dir)) return [];
  const byKey = new Map();
  for (const f of fs.readdirSync(dir).sort()) {
    if (!pattern.test(f)) continue;
    const stat = fs.statSync(path.join(dir, f));
    if (stat.size < MIN_BYTES) continue;
    const key = f.replace(pattern, '');
    const prev = byKey.get(key);
    if (prev) {
      const keep = stat.mtimeMs > prev.mtime ? f : prev.file;
      console.warn(`  ! "${key}" has two files in ${path.relative(ROOT, dir)} (${prev.file}, ${f}) - using the newer one, ${keep}`);
      if (keep === prev.file) continue;
    }
    byKey.set(key, { file: f, mtime: stat.mtimeMs });
  }
  return [...byKey.values()].map((v) => v.file).sort();
}

/** Every image in one story, with where it goes in the manifest. */
function collect(storyId) {
  const dir = path.join(SOURCE, storyId);
  const jobs = [];
  for (const f of listImages(path.join(dir, 'backgrounds'))) {
    const key = f.replace(IMAGE, '');
    jobs.push({ kind: 'background', key, file: path.join(dir, 'backgrounds', f), remoteBase: `stories/${storyId}/backgrounds/${key}` });
  }
  for (const f of listImages(path.join(dir, 'items'))) {
    const key = f.replace(IMAGE, '');
    jobs.push({ kind: 'item', key, file: path.join(dir, 'items', f), remoteBase: `stories/${storyId}/items/${key}` });
  }
  const charDir = path.join(dir, 'characters');
  for (const charId of listDirs(charDir)) {
    const sets = [[charId, path.join(charDir, charId)]];
    for (const outfit of listDirs(path.join(charDir, charId))) sets.push([`${charId}/${outfit}`, path.join(charDir, charId, outfit)]);
    for (const [setId, setDir] of sets) {
      for (const f of listImages(setDir)) {
        const expr = f.replace(IMAGE, '');
        jobs.push({ kind: 'face', setId, expr, file: path.join(setDir, f), remoteBase: `stories/${storyId}/characters/${setId}/${expr}` });
      }
    }
  }
  for (const kind of ['music', 'ambience']) {
    for (const f of listImages(path.join(dir, kind), AUDIO)) {
      const key = f.replace(AUDIO, '');
      jobs.push({ kind, key, file: path.join(dir, kind, f), remoteBase: `stories/${storyId}/${kind}/${key}` });
    }
  }
  return jobs;
}

/** Sound files go up as they are, named by a fingerprint of their bytes. */
function asIs(job) {
  const buffer = fs.readFileSync(job.file);
  const ext = path.extname(job.file).slice(1).toLowerCase();
  const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 10);
  if (ext === 'wav' && buffer.length > 8 * 1024 * 1024) {
    console.warn(`  ! ${path.relative(ROOT, job.file)} is ${mb(buffer.length)} of WAV. Export it as MP3 to make it about 10 times smaller.`);
  }
  return { buffer, cutout: false, path: `${job.remoteBase}.${hash}.${ext}`, originalBytes: buffer.length, contentType: AUDIO_TYPES[ext] };
}

async function toWebp(job) {
  const img = sharp(job.file, { failOn: 'none' }).rotate();
  const meta = await img.metadata();
  const stats = await img.stats();
  const cutout = job.kind === 'face' && !!meta.hasAlpha && !stats.isOpaque;
  // Backgrounds and full-length wardrobe looks are tall 9:16 images; face cards are 3:4;
  // clue close-ups are square.
  const max =
    job.kind === 'item' ? { width: 1200, height: 1200 } : job.kind === 'background' || job.expr === 'full' ? MAX_BACKGROUND : MAX_CHARACTER;
  const buffer = await img
    .resize({ ...max, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY, alphaQuality: 90, effort: 5, smartSubsample: true })
    .toBuffer();
  const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 10);
  return { buffer, cutout, path: `${job.remoteBase}.${hash}.webp`, originalBytes: fs.statSync(job.file).size };
}

async function pool(items, size, fn) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        await fn(items[i], i);
      }
    }),
  );
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;

// ---------------------------------------------------------------- R2

function r2Client() {
  dotenv.config({ path: path.join(ROOT, '.env.r2'), quiet: true });
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  const missing = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'].filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`\nMissing ${missing.join(', ')}.`);
    console.error('Copy .env.r2.example to .env.r2 and fill in your R2 API token (see docs/R2_IMAGES.md).\n');
    process.exit(1);
  }
  return new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
}

async function existingKeys(s3, bucket, prefix) {
  const keys = new Set();
  let token;
  do {
    const res = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }));
    for (const o of res.Contents ?? []) keys.add(o.Key);
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

/** Deletes every object in the bucket. Returns how many. */
async function deleteEverything(s3, bucket) {
  const keys = [...(await existingKeys(s3, bucket, ''))];
  for (let i = 0; i < keys.length; i += 1000) {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })), Quiet: true },
      }),
    );
  }
  return keys.length;
}

async function confirm(question) {
  if (assumeYes) return true;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim().toLowerCase() === 'delete';
}

async function readManifest(s3, bucket) {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: MANIFEST_KEY }));
    return JSON.parse(await res.Body.transformToString());
  } catch (e) {
    if (e?.name === 'NoSuchKey' || e?.$metadata?.httpStatusCode === 404) return null;
    throw e;
  }
}

// ---------------------------------------------------------------- main

async function main() {
  const all = listDirs(SOURCE);
  const stories = onlyStories.length ? onlyStories : all;
  const unknown = stories.filter((s) => !all.includes(s));
  if (unknown.length) {
    console.error(`No art folder for: ${unknown.join(', ')} (looked in ${path.relative(ROOT, SOURCE) || SOURCE})`);
    process.exit(1);
  }

  const s3 = dryRun ? null : r2Client(); // also loads .env.r2
  const bucketName = process.env.R2_BUCKET || 'storyloom-assets';

  if (fresh && s3) {
    if (onlyStories.length) {
      console.error('--fresh deletes the whole bucket, so it always re-uploads every story. Run it without a story name.');
      process.exit(1);
    }
    const ok = await confirm(`This deletes EVERY file in the "${bucketName}" bucket, then uploads all art again.\nType delete to continue: `);
    if (!ok) {
      console.log('Cancelled. Nothing was deleted.');
      return;
    }
    const removed = await deleteEverything(s3, bucketName);
    console.log(`Deleted ${removed} files from ${bucketName}.\n`);
  }

  const manifest = (s3 && !fresh && (await readManifest(s3, bucketName))) || { version: 1, stories: {} };

  let uploaded = 0;
  let skipped = 0;
  let before = 0;
  let after = 0;

  for (const storyId of stories) {
    const jobs = collect(storyId);
    if (!jobs.length) {
      console.log(`${storyId}: no art or sound, skipped`);
      continue;
    }
    const sounds = jobs.filter((j) => j.kind === 'music' || j.kind === 'ambience').length;
    console.log(`${storyId}: ${jobs.length - sounds} images${sounds ? `, ${sounds} sound files` : ''}`);
    const have = s3 ? await existingKeys(s3, bucketName, `stories/${storyId}/`) : new Set();
    const entry = { updatedAt: new Date().toISOString(), totalBytes: 0, backgrounds: {}, faces: {} };

    await pool(jobs, 4, async (job) => {
      const audio = job.kind === 'music' || job.kind === 'ambience';
      const out = audio ? asIs(job) : await toWebp(job);
      before += out.originalBytes;
      after += out.buffer.length;
      entry.totalBytes += out.buffer.length;
      const item = { path: out.path, bytes: out.buffer.length };
      if (job.kind === 'background') entry.backgrounds[job.key] = item;
      else if (job.kind === 'item') (entry.items ??= {})[job.key] = item;
      else if (audio) (entry[job.kind] ??= {})[job.key] = item;
      else (entry.faces[job.setId] ??= {})[job.expr] = out.cutout ? { ...item, cutout: true } : item;

      if (!s3) return;
      if (have.has(out.path)) {
        skipped++;
        return;
      }
      await s3.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: out.path,
          Body: out.buffer,
          ContentType: out.contentType ?? 'image/webp',
          // The name changes whenever the picture does, so this copy never goes stale.
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
      uploaded++;
      process.stdout.write(`  ↑ ${out.path}\n`);
    });
    manifest.stories[storyId] = entry;
  }

  manifest.version = 1;
  manifest.generatedAt = new Date().toISOString();
  const body = JSON.stringify(manifest, null, 2);
  fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'build', 'art-manifest.json'), body);

  if (s3) {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: MANIFEST_KEY,
        Body: body,
        ContentType: 'application/json',
        // Short, so phones see new art within a few minutes.
        CacheControl: 'public, max-age=300',
      }),
    );
  }

  console.log(
    `\n${dryRun ? 'Dry run: ' : ''}${mb(before)} of files → ${mb(after)} after converting images to WebP.` +
      (s3 ? ` Uploaded ${uploaded}, already there ${skipped}. manifest.json updated.` : ' Nothing uploaded.'),
  );
  console.log('A copy of the manifest is in build/art-manifest.json.');
}

main().catch((e) => {
  console.error(`\nUpload failed: ${e?.message ?? e}`);
  if (e?.name === 'AccessDenied' || e?.$metadata?.httpStatusCode === 403) {
    console.error('Check the R2 API token has "Object Read & Write" on this bucket.');
  } else {
    console.error('Check R2_ACCOUNT_ID, the keys and R2_BUCKET in .env.r2, and that you are online.');
  }
  process.exit(1);
});
