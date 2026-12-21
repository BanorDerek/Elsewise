// content/art/index.ts
import { ArtManifest } from './types';
import { art as bloodOfOrisha } from './blood-of-orisha';
import { art as owambeSeason } from './owambe-season';
import { art as owambeSeason2 } from './owambe-season-2';
import { art as theFourthFloor } from './the-fourth-floor';
import { art as harmattanHomecoming } from './harmattan-homecoming';
import { art as neonLagoon } from './neon-lagoon';
import { art as theBronzeJob } from './the-bronze-job';

export const ART: Record<string, ArtManifest> = Object.fromEntries(
  [bloodOfOrisha, owambeSeason, owambeSeason2, theFourthFloor, harmattanHomecoming, neonLagoon, theBronzeJob].map((a) => [a.storyId, a]),
);
