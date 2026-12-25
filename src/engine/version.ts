// src/engine/version.ts
//
// What this build of the app's story engine can play. Raise it when you add
// something stories can use (a new beat option, a new kind of condition…).
// `npm run stories:export` stamps it on every story, and an older app shows
// "Update the app to read this story" instead of downloading one it can't play.
//
// 1: everything up to timed choices, phone calls and carry-over rules.
export const ENGINE_VERSION = 1;
