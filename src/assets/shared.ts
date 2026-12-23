// src/assets/shared.ts — stories that reuse another story's pictures and music.
//
// A sequel looks in its own folder first, then in the earlier story's, so
// returning characters and places need no new images. Ada's face in
// "Owambe Season, Part 2" comes from assets/stories/owambe-season/ unless a
// Part 2 version has been added.

export const SHARED_ART: Record<string, string> = {
  'owambe-season-2': 'owambe-season',
};
