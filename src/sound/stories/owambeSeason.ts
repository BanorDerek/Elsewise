// src/sound/stories/owambeSeason.ts — music and ambience for Owambe Season.
//
// Music prompts are written for an AI music tool (e.g. Suno, instrumental
// mode). Ambience prompts are for a sound-effects tool (e.g. ElevenLabs).
// Save each file as MP3 under assets/stories/owambe-season/music/<key>.mp3 or
// assets/stories/owambe-season/ambience/<key>.mp3, then run npm run art:upload.

import { StorySound } from '../types';

const LOOP =
  'instrumental only, no vocals, seamless loop, steady volume with no big fade in or out, about 2 minutes';
const AMB =
  'seamless loop, no music, no speech you can make out, steady volume, about 45 seconds';

export const owambeSeasonSound: StorySound = {
  music: {
    main_theme: {
      prompt: `Playful modern Afrobeats and highlife romantic-comedy theme, bright palm-wine guitar, shakers, light talking drum, warm bass, cheeky and hopeful, mid-tempo 105 bpm, ${LOOP}`,
    },
    romance: {
      prompt: `Slow, warm Afro-soul love theme, soft Rhodes piano, gentle nylon guitar, light percussion, tender and a little shy, 80 bpm, ${LOOP}`,
    },
    tension: {
      prompt: `Light-hearted suspense for a romantic comedy mystery, plucked pizzicato strings, low talking drum pulses, ticking shaker, sneaky and curious rather than scary, 95 bpm, ${LOOP}`,
    },
    party: {
      prompt: `Joyful Nigerian owambe party music, Yoruba juju and highlife band feel, talking drum, agogo bell, bright guitars, horns, crowd-pleasing dance groove, 118 bpm, ${LOOP}`,
    },
    tender: {
      prompt: `Emotional, hopeful wedding piano with soft strings and a gentle kora, swelling slowly, the feeling of a family moment, 70 bpm, ${LOOP}`,
    },
    triumph: {
      prompt: `Big celebratory highlife finale, brass section, full drums, joyful guitars, the feeling of winning against the odds at the wedding of the year, 120 bpm, ${LOOP}`,
    },
  },

  ambience: {
    yaba_morning: {
      prompt: `Busy Lagos street in the morning heard from a first-floor office window: a generator humming, keke tricycle horns, hawkers calling, a radio in a phone-repair shop downstairs, ${AMB}`,
    },
    yaba_night: {
      prompt: `A quiet office at night in Lagos: a generator humming outside, crickets, occasional distant traffic, a ceiling fan turning, ${AMB}`,
    },
    ikoyi_house: {
      prompt: `Inside a very quiet luxury mansion: soft air-conditioning hum, a grandfather clock ticking, birds outside a closed window, ${AMB}`,
    },
    pavilion_day: {
      prompt: `A sunny waterfront venue by a lagoon: gentle water lapping, light wind, seagulls, a boat engine far away, ${AMB}`,
    },
    car_park_day: {
      prompt: `A hot sunny car park in Lagos: distant traffic, a car door closing far away, cicadas, light breeze through palm trees, ${AMB}`,
    },
    tasting_kitchen: {
      prompt: `A busy restaurant kitchen during a food tasting: pots sizzling, cutlery clinking, low chatter, ${AMB}`,
    },
    street_night: {
      prompt: `A Lagos street at night outside a suya grill: meat sizzling on charcoal, okada motorbikes passing, distant music from a bar, crickets, ${AMB}`,
    },
    rooftop_night: {
      prompt: `A hotel rooftop bar at night above a city: soft wind, faint lounge chatter and glasses, the hum of the city far below, ${AMB}`,
    },
    market: {
      prompt: `A crowded Lagos fabric market: traders calling out, bargaining, footsteps, plastic bags rustling, a distant horn, ${AMB}`,
    },
    party_crowd: {
      prompt: `A large party crowd heard close up, no music: chatter, laughter, glasses clinking, people greeting each other, ${AMB}`,
    },
    yacht_sea: {
      prompt: `On the deck of a yacht at sea at sunset: waves against the hull, wind, a low engine hum, gulls, ${AMB}`,
    },
    storm: {
      prompt: `A storm arriving over open water: strong gusting wind, palm trees thrashing, distant thunder rolling, the first heavy raindrops, ${AMB}`,
    },
    rain_inside: {
      prompt: `Heavy rain drumming on a glass roof heard from inside a large hall, a soft murmur of people, ${AMB}`,
    },
    rain_tents: {
      prompt: `Heavy rain drumming on canvas tents, water running off the edges, a soft murmur of people underneath, ${AMB}`,
    },
    rain_open: {
      prompt: `Steady rain falling on hundreds of plastic umbrellas outdoors, gentle thunder far away, ${AMB}`,
    },
    night_lagoon: {
      prompt: `A lagoon at night: water lapping softly, crickets and frogs, a party winding down far away, ${AMB}`,
    },
  },

  musicByBackground: {
    cover: 'main_theme',
    yaba_office_morning: 'main_theme',
    yaba_office_night: 'tension',
    ikoyi_mansion_parlour: 'main_theme',
    lagoon_pavilion_day: 'main_theme',
    pavilion_car_park_day: 'main_theme',
    tasting_room: 'main_theme',
    fabric_market: 'main_theme',
    hotel_rooftop_night: 'romance',
    suya_shop_night: 'romance',
    ceremony_night_carpark: 'romance',
    party_canopy_chaos: 'tension',
    introduction_ceremony: 'party',
    yacht_party: 'party',
    party_hall: 'tension',
    ada_flat_mirror: 'tender',
    wedding_storm: 'tension',
    wedding_setup_inside: 'tension',
    wedding_ceremony: 'tender',
    wedding_ceremony_tents: 'tender',
    wedding_ceremony_umbrellas: 'tender',
    reception_night: 'party',
    reception_drone_sky: 'triumph',
  },

  ambienceByBackground: {
    cover: null,
    yaba_office_morning: 'yaba_morning',
    yaba_office_night: 'yaba_night',
    ikoyi_mansion_parlour: 'ikoyi_house',
    lagoon_pavilion_day: 'pavilion_day',
    pavilion_car_park_day: 'car_park_day',
    tasting_room: 'tasting_kitchen',
    fabric_market: 'market',
    hotel_rooftop_night: 'rooftop_night',
    suya_shop_night: 'street_night',
    ceremony_night_carpark: 'night_lagoon',
    party_canopy_chaos: 'party_crowd',
    introduction_ceremony: 'party_crowd',
    yacht_party: 'yacht_sea',
    party_hall: 'party_crowd',
    ada_flat_mirror: 'yaba_morning',
    wedding_storm: 'storm',
    wedding_setup_inside: 'rain_inside',
    wedding_ceremony: 'rain_inside',
    wedding_ceremony_tents: 'rain_tents',
    wedding_ceremony_umbrellas: 'rain_open',
    reception_night: 'party_crowd',
    reception_drone_sky: 'night_lagoon',
  },

  // Scenes whose mood is different from their place.
  musicByScene: {
    ow_evening: 'romance', // two texts, two men
    ow2_girls: 'main_theme', // shawarma and spreadsheets
    ow4_plan: 'main_theme', // "Copy that, Control"
    ow4_end: 'tension', // the padlock
    ow_tolani: 'tender',
    ow3_tolani: 'tender',
    ow3_grace: 'tension',
    ow3_photo: 'romance',
    ow4_mummy: 'tension',
    ow5_trap: 'tension',
    ow5_confront: 'tension',
    ow5_mummy: 'tension',
    ow5_exposed: 'tender',
    ow6_reception: 'party',
    ow6_end_boss: 'triumph',
  },
};
