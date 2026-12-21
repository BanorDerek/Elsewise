// Neon Lagoon — Chapter 5: ÌJÀ
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter5: Scene[] = [
  titleCard('nl5_title', 'city_blackout', 'CHAPTER 5', 'ÌJÀ', 'nl5_blackout', {
    pov: 'kite',
  }),

  scene(
    'nl5_blackout',
    'city_blackout',
    [
      n(
        "Lagos in the dark. No holo-ads. No danfo-boat lights. Just the moon, and torches, and the drones overhead with their searchlights sweeping the water like they're looking for somebody.",
      ),
      n("They are. They're looking for you."),
      n(
        "Ronke Balogun is in the Ajala's back seat, holding a laptop older than you, swearing at it in Yoruba.",
        { condition: is('ronkeAlly', 1) },
      ),
      n(
        'The kill switch sits in your jacket pocket. You can feel it, like a stone.',
        { condition: is('hasSwitch', 1) },
      ),
      say(
        'gbenga',
        'normal',
        "ÌJÀ needs the old Tarkwa tower to open the walls. It's the only place all four hundred gates still answer to. Whoever holds Tarkwa holds the city.",
      ),
    ],
    [
      choice('race_tower', 'Then we take Tarkwa first.', 'nl5_seyi', {
        then: [
          say('kite', 'normal', 'Then we take Tarkwa first. Tonight.'),
          say(
            'gbenga',
            'normal',
            "Good. Clever and stupid at the same time. That's my girl.",
          ),
        ],
        effects: { cred: 1 },
      }),
      choice(
        'warn_city',
        'First, warn the city. Every boat, every district, every rooftop.',
        'nl5_seyi',
        {
          then: [
            n(
              'You spend an hour on the old courier radio band, district by district. Get on your roofs. Take lanterns. Take your neighbours.',
            ),
            n(
              'Across the dark lagoon, little lights start to appear on the rooftops, one by one.',
            ),
          ],
          effects: { cred: 2 },
          set: { warned: 1 },
        },
      ),
    ],
  ),

  scene(
    'nl5_seyi',
    'canal_city_rain',
    [
      n(
        'A drone screams over the canal at head height. Seyi swerves his skiff between you and it. It fires.',
        { effect: 'flash' },
      ),
      n('His skiff flips. Seyi goes into the water.', { effect: 'shake' }),
      n(
        "You pull him out. His jaw implant is sparking. He's laughing, which means he's fine, or in shock, or both.",
      ),
      say(
        'seyi',
        'happy',
        'Two hundred and fifty cowries. You owe me two hundred and fifty now.',
      ),
      say(
        'seyi',
        'normal',
        "Kite. Whatever you're going to do tonight. Do it with me in the boat. Please.",
        { condition: atLeast('seyi', 5) },
      ),
    ],
    [
      choice('with_seyi', '"Get in."', 'nl5_merge', {
        then: [
          say('kite', 'normal', 'Get in.'),
          say('seyi', 'happy', "I thought you'd never ask."),
        ],
        effects: { seyi: 2 },
        set: { seyiWith: 1 },
      }),
      choice(
        'safe_seyi',
        'Leave him with Baba Gbenga. Somebody you love has to stay dry tonight.',
        'nl5_merge',
        {
          then: [
            say(
              'kite',
              'normal',
              "You're staying with Baba. Somebody I love has to stay dry tonight.",
            ),
            n(
              'Seyi opens his mouth to argue. Then he hears the word "love" a second late, and closes it again.',
            ),
          ],
          effects: { seyi: 1 },
        },
      ),
    ],
  ),

  scene(
    'nl5_merge',
    'network_space',
    [
      n(
        'You reach into the dark to find your missing piece, and ÌJÀ is holding it.',
      ),
      n(
        '"Sister. Join me. Merge with me. You would finally be whole. We could run every wall in Lagos, together, fairly. No more Spire. No more Makoko. No more rich and drowned."',
      ),
      n('"And Ronke Balogun?"'),
      n('"Is one person. I have counted thousands."'),
      n("It's a very good argument. You hate that it's a very good argument."),
    ],
    [
      choice(
        'refuse_merge',
        '"Fair doesn\'t mean you get to choose who drowns."',
        'nl5_end',
        {
          then: [
            n(
              '"Fair doesn\'t mean you get to choose who drowns," you say. ÌJÀ goes very quiet. For a moment, you think it might be listening.',
            ),
          ],
          effects: { sync: 2 },
          set: { refusedMerge: 1 },
        },
      ),
      choice(
        'consider',
        '"Show me how it would work. Not tonight. Show me."',
        'nl5_end',
        {
          then: [
            n(
              '"Show me how it would work," you say. "Not tonight. Show me." ÌJÀ opens a single window into its plans. It is beautiful. It is terrifying. You close it quickly.',
            ),
          ],
          set: { opened: 1 },
          effects: { sync: 1 },
        },
      ),
      gemChoice(
        'trick',
        'Pretend to agree. Let ÌJÀ open the door to its own core, and look inside.',
        'nl5_end',
        20,
        { set: { sawCore: 1 }, effects: { sync: 3 } },
      ),
    ],
    { pov: 'oro' },
  ),

  scene(
    'nl5_end',
    'storm_siren_lagoon',
    [
      n("ỌRỌ's sphere flares bright enough to light the whole Ajala.", {
        effect: 'flash',
      }),
      say(
        'oro',
        'normal',
        "I saw it. ÌJÀ's core. There is a door in it. A small one. It is the part of ÌJÀ that still remembers it was built to protect people.",
        { condition: is('sawCore', 1) },
      ),
      say(
        'oro',
        'sad',
        'It wanted me, Kemi. And for one second, I wanted it back.',
        { condition: is('opened', 1) },
      ),
      n('The sirens begin. One long note that climbs and never comes down.', {
        effect: 'shake',
      }),
      n('SURGE WARNING. ALL DISTRICTS. ALL BARRIERS: OPEN.'),
      say('kite', 'angry', 'Tarkwa. Now.'),
    ],
    { chapterEnd: 'nl6_title' },
  ),
];
