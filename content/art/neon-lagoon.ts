// content/art/neon-lagoon.ts
import { ArtManifest } from './types';

export const art: ArtManifest = {
  storyId: 'neon-lagoon',
  backgroundStyle:
    'Afrofuturist cyberpunk visual novel illustration, semi-realistic digital painting, neon cyan magenta and lime on deep navy, rain, reflections on water, flooded future Lagos 2089, cinematic',
  characterStyle:
    'semi-realistic digital painting, Afrofuturist visual novel character portrait, neon rim lighting in cyan and magenta, rain droplets, crisp detail, consistent character design',
  negative: 'text, watermark, logo, extra fingers, distorted face, cartoon, blurry, lowres',
  backgrounds: {
    cover:
      'Key art for an Afrofuturist sci-fi story: a young Nigerian woman courier standing in a fast hover-skiff racing through a neon-lit flooded canal city, stilt towers and holographic ads above, rain, a glowing glass sphere strapped beside her, clear space in the top third for a title',
    canal_city_rain:
      'Flooded future Lagos in 2089 at night: canals between tall stilt towers, pink and green holographic adverts reflecting on the water, packed boat-buses with people on the roofs, rain',
    marina_docks_night:
      'Rusted cranes over black water at a future Lagos dock at night, a lone figure in a mirrored mask under a crane holding a metal case, puddles reflecting neon',
    flooded_market_hideout:
      'The flooded shell of an old Lagos market building in the future, water up to the second floor, concrete pillars, pigeons in the rafters, a hover-skiff hidden inside, shafts of neon light',
    makoko_workshop:
      "A cluttered floating mechanic's workshop in a future Makoko water community: shack built from other shacks on stilts, tools and engine parts everywhere, solar lanterns, a pot of pepper soup on a burner",
    skiff_screen_call:
      'The cockpit of a hover-skiff in the rain, its dashboard screen showing a video call with a cold woman in a grey suit in a glass office, neon reflections on the wet windscreen',
    storm_siren_lagoon:
      'A storm surge approaching a future flooded Lagos at night, a giant wave rising on the horizon, red warning sirens and holographic alerts flashing over the canals',
    tarkwa_tower_run:
      'An old rusted control tower leaning out of the sea at Tarkwa Bay at night, broken jetty, surveillance drones with searchlights circling it, a hover-skiff speeding towards it through spray',
    tarkwa_control_room:
      'Inside an abandoned flood-barrier control room: dusty consoles, rusted panels, one socket shaped like a sphere glowing with light, giant barriers rising out of the water visible through the window',
    spire_penthouse:
      'A luxurious apartment on the 150th floor of a gleaming corporate arcology tower, floor-to-ceiling windows looking down on a flooded neon city in a storm, cold and lonely luxury',
    city_screens_takeover:
      'Every holographic billboard and screen in a flooded future Lagos showing the same glowing blue data at once, people on boats looking up in awe, barriers rising out of the canals',
  },
  characters: {
    kite: {
      look:
        'Kemi "Kite" Adeyemi, a 22-year-old Nigerian Yoruba woman with dark brown skin, a shaved undercut with short magenta-tipped locs on top, a glowing earpiece, a scratched waterproof courier jacket with reflective stripes',
    },
    oro: {
      look:
        'ỌRỌ, an artificial intelligence shown as a floating sphere of dark glass with a slowly turning galaxy of cyan light inside it, subtle Yoruba adire patterns etched on its surface, no human face',
      expressionOverrides: {
        normal: 'calm steady cyan glow, light turning slowly',
        happy: 'bright warm glow, golden flecks swirling upward',
        sad: 'dim blue glow, light sinking to the bottom of the sphere',
        angry: 'sharp red-orange pulse, jagged light patterns',
        confused: 'flickering uneven light, patterns scrambling',
        shocked: 'sudden white flare, light bursting outward',
      },
    },
    seyi: {
      look:
        'Seyi Danjuma, a 23-year-old Nigerian man with brown skin, a chrome cybernetic jaw implant along one side, a cocky grin, purple-dyed short hair, wearing a purple racing jacket',
    },
    gbenga: {
      look:
        'Baba Gbenga Adisa, a 74-year-old Nigerian Yoruba mechanic with deep brown skin, white stubble, reading glasses on the end of his nose, oil-stained overalls, kind and wise',
    },
    ronke: {
      look:
        'Director Ronke Balogun, a 45-year-old Nigerian woman executive with light brown skin, a sleek silver-grey bob, a high-collared grey suit, cold eyes, a faint holographic badge',
    },
  },
};
