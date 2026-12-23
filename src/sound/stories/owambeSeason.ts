// src/sound/stories/owambeSeason.ts — music for Owambe Season (no ambience).
//
// Prompts are for an AI music tool such as Eleven Music with Instrumental
// turned on, and are kept calm so the music sits behind the reading.
// Save each file as MP3 under assets/stories/owambe-season/music/<key>.mp3,
// then run npm run art:upload.

import { StorySound } from '../types';

export const owambeSeasonSound: StorySound = {
  music: {
    main_theme: {
      prompt:
        'Soft, laid-back Afro-highlife background music for reading, gentle clean palm-wine guitar picking, light shaker, soft warm bass, relaxed and warm with a hint of playfulness, 90 bpm, quiet and low energy, no lead melody, no solos, no drops or build-ups, same energy from start to end, instrumental, no vocals, loopable',
    },
    romance: {
      prompt:
        'Calm, warm Afro-soul background music for reading, soft Rhodes piano chords, gentle nylon guitar, very light brushed percussion, tender and intimate, 72 bpm, quiet and mellow, no lead melody, no build-ups, same energy from start to end, instrumental, no vocals, loopable',
    },
    tension: {
      prompt:
        'Quiet, curious suspense underscore for reading, soft plucked strings, low muted talking drum pulse, light ticking shaker, sneaky but gentle, never scary, 85 bpm, sparse and low in the background, no lead melody, no stabs or hits, no build-ups, same energy from start to end, instrumental, no vocals, loopable',
    },
    party: {
      prompt:
        'Background Nigerian owambe party groove heard from across the hall, soft juju-highlife band, light talking drum, gentle agogo bell, mellow guitars, warm and festive but relaxed, 105 bpm, kept low in the mix, no lead melody, no horn solos, no build-ups, same energy from start to end, instrumental, no vocals, loopable',
    },
    tender: {
      prompt:
        'Gentle, emotional background music for reading, soft solo piano with a light string pad and quiet kora, hopeful and warm, 66 bpm, very calm, no big swells, no lead melody, same energy from start to end, instrumental, no vocals, loopable',
    },
    triumph: {
      prompt:
        'Warm, uplifting celebration underscore for reading, soft highlife guitar, light talking drum, gentle string pad, proud and happy but calm, 95 bpm, kept low in the background, no lead melody, no big crescendo, no build-ups, same energy from start to end, instrumental, no vocals, loopable',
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
    itoku_dye_pits: 'main_theme',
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
