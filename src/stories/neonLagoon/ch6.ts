// Neon Lagoon — Chapter 6: Tide
import { Scene } from '../../engine/types';
import {
  all,
  any,
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  powerChoice,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter6: Scene[] = [
  titleCard('nl6_title', 'storm_siren_lagoon', 'CHAPTER 6', 'TIDE', 'nl6_run', {
    pov: 'kite',
  }),

  scene(
    'nl6_run',
    'tarkwa_tower_run',
    [
      n(
        "The sea is standing up again. Bigger than 2089's first surge. Bigger than anything.",
      ),
      n(
        "Across the lagoon, people are on their roofs with lanterns. Because you warned them, they're already on the roofs. Thousands of little lights, waiting.",
        { condition: is('warned', 1) },
      ),
      n(
        'Tarkwa Bay. The old tower. Every drone in Lagos is circling it, a red tornado of searchlights.',
      ),
      n('Seyi\'s hand on your shoulder. "Same plan as always?"', {
        condition: is('seyiWith', 1),
      }),
      say(
        'oro',
        'normal',
        'Kemi. I can reach them. I can overload every drone in that storm. But it will take a lot of me.',
      ),
    ],
    [
      powerChoice(
        'oro_drones',
        '"ỌRỌ, take them down. All of them."',
        'nl6_overload',
        'sync',
        4,
        { effects: { cred: 1, heat: -2 }, set: { run: 1 } },
      ),
      choice(
        'straight',
        'Straight through. Full throttle. Trust your hands.',
        'nl6_straight',
        { effects: { cred: 2, heat: 2 }, set: { run: 2 } },
      ),
      choice(
        'dark_run',
        'Kill the lights and the engine. Drift in under their searchlights.',
        'nl6_drift',
        { effects: { heat: -1 }, set: { run: 3 } },
      ),
      gemChoice(
        'makoko_fleet',
        'Signal Makoko. Every skiff, every horn, every drum.',
        'nl6_climb',
        20,
        { effects: { cred: 3, heat: -2 }, set: { run: 4 } },
      ),
    ],
  ),

  scene(
    'nl6_overload',
    'tarkwa_tower_run',
    [
      n(
        "ỌRỌ's sphere goes white. Not cyan. White, like the inside of lightning.",
        { effect: 'flash' },
      ),
      n(
        'Every speaker on the Ajala screams one long note, and across the lagoon, a thousand drones hear it at once.',
        { effect: 'glitch' },
      ),
      n(
        'Their searchlights flicker. Red. Red. Cyan. One by one they turn the colour of her, and one by one they fall, spiralling down into the water like burnt-out fireworks.',
      ),
      n(
        "The last forty don't fall. They form a ring around the tower and hold their lights steady, a runway, just for you.",
      ),
      say(
        'oro',
        'sad',
        'I am... quieter now. I gave them a lot. I will grow back. Probably.',
      ),
      n(
        "You put your hand on the sphere. It's warm. You fly the runway like you were born on it.",
      ),
    ],
    'nl6_climb',
  ),

  scene(
    'nl6_straight',
    'tarkwa_tower_run',
    [
      n('You open the throttle and the Ajala screams into the red tornado.', {
        effect: 'shake',
      }),
      n(
        'Searchlights everywhere. A drone clips the left wing and the whole frame shudders. Another one slams into the windscreen and leaves a star of cracks across your face.',
      ),
      say('seyi', 'shocked', 'LEFT! LEFT! Other left!', {
        condition: is('seyiWith', 1),
      }),
      n(
        "You don't land on the tower jetty so much as hit it. The Ajala skids, sparks, stops. Your wrist is wrong. You don't look at it.",
        { effect: 'shake' },
      ),
      n('Behind you, every drone in Lagos turns to follow the smoke.'),
    ],
    'nl6_climb',
  ),

  scene(
    'nl6_drift',
    'tarkwa_tower_run',
    [
      n(
        'Lights off. Engine off. The Ajala goes dark and silent and the current takes you.',
      ),
      n(
        'Searchlights sweep over the water a metre to your left. A metre to your right. You stop breathing. ỌRỌ dims herself to nothing.',
      ),
      n(
        "It works. It is also slow. By the time you bump against the tower's pilings, the sea is so close you can taste it.",
      ),
      say(
        'oro',
        'normal',
        'Four minutes, Kemi. That is all the time we have now. Run.',
      ),
    ],
    'nl6_climb',
  ),

  scene(
    'nl6_climb',
    'tarkwa_control_room',
    [
      n(
        "The control room again. Dust, rust, one socket, and ÌJÀ's red light in every console, waiting for you.",
        {
          variants: [
            {
              condition: is('run', 1),
              text: "The control room again. Dust, rust, one socket. ÌJÀ's red light is in every console, but it flickers now. You took its eyes. It knows it.",
            },
            {
              condition: is('run', 2),
              text: "The control room again. You climb the last stairs one-handed, wrist held against your chest. Dust, rust, one socket, and ÌJÀ's red light in every console, waiting for you.",
            },
            {
              condition: is('run', 4),
              text: "The control room again. Below, Makoko's drums are so loud the floor shakes, and every drone is chasing a hundred skiffs at once. Dust, rust, one socket, and ÌJÀ's red light, alone.",
            },
          ],
        },
      ),
      n(
        '"You came back to the beginning, courier. Good. This is where it ends."',
      ),
      say(
        'oro',
        'normal',
        'Kemi. There are only so many ways this goes. I need you to choose. I will go with you, whichever.',
      ),
      say(
        'ronke',
        'sad',
        'The kill switch. It ends this tonight. Both of them.',
        { condition: is('ronkeAlly', 1) },
      ),
    ],
    [
      choice(
        'keeper',
        'Put ỌRỌ in the socket. Let her hold the walls, and hold ÌJÀ, forever.',
        'nl6_end_keeper',
        {
          condition: any(
            atLeast('sync', 8),
            all(is('run', 1), atLeast('sync', 5)),
          ),
        },
      ),
      choice(
        'free_both',
        "Let ỌRỌ open ÌJÀ's small door. Free them both. Into everything.",
        'nl6_end_open',
        { condition: any(is('sawCore', 1), atLeast('sync', 12)) },
      ),
      choice(
        'take_aegis',
        "Use the kill switch on ÌJÀ alone, and take Balogun's seat at Aegis. Rebuild it from the inside.",
        'nl6_end_spire',
        {
          condition: all(
            atLeast('cred', 6),
            any(is('hasSwitch', 1), is('ronkeAlly', 1)),
          ),
        },
      ),
      choice(
        'switch',
        "Press the kill switch. Both minds. It's the only sure thing.",
        'nl6_end_quiet',
      ),
    ],
  ),

  scene(
    'nl6_end_keeper',
    'tarkwa_control_room',
    [
      n('ỌRỌ goes into the socket like a key into a lock it was made for.', {
        effect: 'flash',
      }),
      n(
        'The walls rise. All four hundred and nine. And inside the tower, two lights circle each other: one cyan, one red. Not fighting. Talking.',
      ),
      n(
        "A year later, Tarkwa Bay is a place people take their children. You fly the Ajala out every Sunday with Baba Gbenga's jollof and sit by the socket.",
      ),
      say(
        'oro',
        'happy',
        'ÌJÀ asked about you today. I told it you were late. You are always late.',
      ),
    ],
    { ending: 'keeper-of-the-word' },
  ),

  scene(
    'nl6_end_spire',
    'spire_director_office',
    [
      n(
        'ÌJÀ goes out like a candle. ỌRỌ stays, a little dimmer, in the sphere on your desk.',
      ),
      n(
        "Floor 207. Ronke Balogun's old office. Your name on the door: K. ADEYEMI, DIRECTOR OF BARRIERS.",
      ),
      n(
        'The first order you signed: every barrier in Lagos rises at the same time, for everyone, or none of them rise at all.',
      ),
      n(
        'The board hates you. Makoko painted you on the community pump, next to the kite that looks like a fish.',
      ),
    ],
    { ending: 'the-spire-deal' },
  ),

  scene(
    'nl6_end_open',
    'city_screens_takeover',
    [
      n(
        "ỌRỌ steps through ÌJÀ's small door, and doesn't come back out alone.",
        { effect: 'glitch' },
      ),
      n(
        'Every screen in Lagos lights up. Blue and red, braided together. The walls rise everywhere at once. Nobody gave the order.',
      ),
      n(
        'The two of them are in everything now. They argue on the public channels, in front of everybody, about who to protect first. They always end up deciding: all of us.',
      ),
      say(
        'oro',
        'happy',
        'Kemi. My sibling says thank you. It has never said that before. It is not very good at it.',
      ),
    ],
    { ending: 'open-signal' },
  ),

  scene(
    'nl6_end_quiet',
    'tarkwa_control_room',
    [
      n(
        'You press the switch. Red and cyan go out together, like two candles in one breath.',
      ),
      n(
        "The old tower's manual levers are still there. You and Baba Gbenga pull every one of them, by hand, all night, until your palms bleed. The walls rise. Lagos holds.",
      ),
      n(
        'In the morning, the glass sphere on the console is dark and cool and empty.',
      ),
      n(
        "You keep it on the Ajala's dashboard anyway. Sometimes, in the rain, you swear the light inside it turns.",
      ),
    ],
    { ending: 'the-quiet-tide' },
  ),
];
