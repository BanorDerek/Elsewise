// content/art/blood-of-orisha.ts
// Most of this story's art already exists. The prompts match its look so
// replacements and the missing characters (the stranger, the cousin) fit in.
import { ArtManifest } from './types';

export const art: ArtManifest = {
  storyId: 'blood-of-orisha',
  backgroundStyle:
    'photorealistic cinematic still, dark moody supernatural thriller, Lagos at night in heavy rain, warm tungsten practical lights against deep shadows, shallow depth of field, film grain',
  characterStyle:
    'photorealistic cinematic portrait, dark moody low-key lighting, warm practical light from one side, shallow depth of field, film grain, consistent character design',
  negative: 'text, watermark, logo, extra fingers, distorted face, cartoon, illustration, blurry, lowres',
  backgrounds: {
    bookcover:
      'Key art: a young Nigerian woman with curly hair in a high bun holding a glowing bronze crescent pendant in her open palm, standing on a rain-soaked Lagos street at night with a cathedral and tower blocks behind her, clear space at the bottom for a title',
    ikoyi_bedroom_night:
      'A modern Ikoyi apartment bedroom at night during heavy rain: a bed with a dark patterned throw, a single bulb hanging from the ceiling, rain streaking the window with city lights beyond',
    room_dark_glow:
      'The same bedroom in near darkness, a faint golden glow coming from a bronze pendant on the bed, shadows stretching unnaturally across the walls',
    pendant_in_hand:
      'Close-up of a woman\'s open hand holding an old bronze pendant shaped like a crescent moon wearing a crown, engraved with unreadable script, warm light catching the metal',
    pendant_closeup:
      'Extreme close-up of an ancient bronze crescent pendant with a crown motif and engraved script, faint glow in the grooves, dark background',
    phone_in_hand:
      'A phone in a woman\'s hand in a dark bedroom, the screen lit with an incoming call, rain on the window behind',
    room_flicker:
      'A dark bedroom where the lights are flickering, a lamp mid-flicker, long shadows, the window lit by lightning',
    professor_study:
      'A cluttered university professor\'s study at night: shelves of old books, bronze artefacts and masks, a desk lamp, papers everywhere, rain on the window',
    professor_pendant_closeup:
      'An elderly professor\'s hands holding a magnifying glass over a bronze crescent pendant on a desk under lamplight',
    university_hallway:
      'An empty university corridor in Lagos at night: tiled floor, notice boards, a single flickering fluorescent light',
    car_driving_night:
      'Inside a car driving through Lagos at night in the rain, wipers moving, red tail lights ahead, city lights blurred',
    car_escape_night:
      'A car speeding away through flooded Lagos streets at night, headlights cutting the rain, another car\'s lights behind',
    church_interior:
      'Inside a large Anglican cathedral in Lagos during a funeral service: wooden pews full of mourners in black and white, candles, a casket at the altar',
    ikoyi_cemetery:
      'Ikoyi cemetery in grey rain: old headstones, mourners with black umbrellas around a fresh grave, palm trees',
    reception_hall:
      'A funeral reception hall in Lagos: round tables with white cloths, guests in black and white, a framed portrait of an elderly woman on an easel',
    reception_greeting:
      'Guests greeting each other at a Lagos funeral reception, hugs and handshakes, white and black outfits, warm indoor light',
    amaka_kunle_out:
      'Two figures, a young woman and a tall man, seen from behind standing at a gate looking out at a rain-soaked Lagos street at night',
    amaka_kunle_driving:
      'Interior of a car at night, a man driving and a young woman in the passenger seat, rain on the windscreen, dashboard glow',
    amaka_kunle_drive_out:
      'A car pulling out of a gated compound in Lagos at night in the rain, headlights on',
    amaka_kunle_rareview:
      'A rear-view mirror in a car at night reflecting the eyes of the driver and a pair of headlights following behind',
    amaka_kunle_drive:
      'A car driving along a Lagos expressway at night in the rain, seen from outside, city lights in the background',
    suya_spot_arrival:
      'Arriving at a roadside suya spot in Lagos at dusk after rain: smoking grill, plastic chairs, string lights, wet street',
    suya_spot_night:
      'A roadside suya spot in Lagos at night: a grill full of skewers with smoke rising, plastic tables, warm bulbs, wet road reflecting light',
  },
  characters: {
    amaka: {
      look:
        'Amaka, a Nigerian woman in her late twenties with dark brown skin, long curly hair pulled up into a loose high bun with tendrils around her face, a thin gold chain necklace, wearing a black top',
    },
    folake: {
      look:
        'Aunty Folake, a Nigerian Yoruba woman in her fifties with dark brown skin, a black and gold patterned head wrap, gold drop earrings, a gold necklace, wearing a black blouse',
    },
    tunde: {
      look:
        'Detective Tunde, a Nigerian man in his early thirties with dark brown skin, short hair, a full trimmed beard, wearing a dark navy collared shirt',
    },
    professor: {
      look:
        'Professor Eze, a Nigerian Igbo man in his sixties with dark brown skin, short greying hair, a grey goatee, round wire glasses, wearing a brown tweed jacket over a patterned shirt',
    },
    stranger: {
      look:
        'A mysterious Nigerian man of uncertain age with very dark skin, a lean face partly in shadow, a dark indigo agbada and a dark fila cap, a single bronze bead on a cord at his throat',
      extraExpressions: {
        haunting: 'eerie unblinking stare, half of the face in deep shadow, faint golden light in the eyes',
      },
    },
    cousin: {
      look:
        'Amaka\'s cousin, a Nigerian woman in her early thirties with medium brown skin, a short natural haircut, wearing a white lace funeral outfit and a black head tie',
    },
  },
};
