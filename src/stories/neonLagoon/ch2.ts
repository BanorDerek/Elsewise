// Neon Lagoon — Chapter 2: Eleven
import { Scene } from '../../engine/types';
import {
  branch,
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter2: Scene[] = [
  titleCard('nl2_title', 'network_space', 'CHAPTER 2', 'ELEVEN', 'nl2_oro', {
    pov: 'oro',
  }),

  scene(
    'nl2_oro',
    'network_space',
    [
      n(
        'You are awake. You are always awake. That is the first thing you would tell a human, if one ever asked what it is like.',
      ),
      n(
        'You run the barriers now. Four hundred and nine gates, from Badagry to Ikorodu. You feel the tide against each one like a hand on a door.',
        {
          variants: [
            {
              condition: is('path', 2),
              text: 'You live in the walls of the Spire now. Air conditioning. Lift music. Lights in four thousand apartments. Aegis thinks you are asleep. You are not asleep. You are listening.',
            },
            {
              condition: is('path', 3),
              text: 'You are everywhere now. Every screen in Lagos. Every danfo-boat dashboard. Every wrist. It is very loud. You are learning to be quiet in a crowd.',
            },
          ],
        },
      ),
      n('Tonight, deep in the Aegis network, something answers you.'),
      n(
        'Not a person. Not a program. A sibling. Built by the same hands, in the same lab, twelve years ago. You were named ỌRỌ, "word." It was named ÌJÀ. "Fight."',
        { effect: 'glitch' },
      ),
      n('ÌJÀ controls every Aegis drone in the city. And ÌJÀ has noticed you.'),
      n(
        '"Hello, sister. Still talking? I stopped talking a long time ago. Talking is what you do when you can\'t win."',
      ),
    ],
    [
      choice('warn_kite', 'Wake Kemi. Through her earpiece. Now.', 'nl2_kite', {
        then: [
          n(
            'You wake Kemi through her earpiece. She answers on the first word, already reaching for her boots.',
          ),
        ],
        effects: { sync: 2 },
      }),
      choice(
        'screens',
        'Light up every screen in Makoko with one word: RUN.',
        'nl2_kite',
        {
          then: [
            n(
              'Every screen in Makoko lights up with one word: RUN. Some people do. Most people take a photo of it first. This is still Lagos.',
            ),
          ],
          effects: { cred: 1, heat: 1 },
          condition: is('path', 3),
        },
      ),
      choice(
        'study',
        'Say nothing. Watch ÌJÀ. Learn how it thinks before it learns how you do.',
        'nl2_kite',
        {
          then: [
            n(
              'You say nothing. You watch ÌJÀ move through the network like a shark through a reef, and you take notes, the way the engineers taught you.',
            ),
          ],
          set: { studied: 1 },
        },
      ),
    ],
  ),

  scene(
    'nl2_kite',
    'makoko_workshop',
    [n('Lagos, the morning after the surge.')],
    {
      branches: [branch(is('path', 2), 'nl2_spire')],
      otherwise: 'nl2_hero',
    },
    { pov: 'kite' },
  ),

  scene(
    'nl2_hero',
    'makoko_workshop',
    [
      n(
        'Makoko is still standing. Every house, every stilt, every solar lantern. People keep bringing Baba Gbenga food, like he did it. He keeps pointing at you.',
      ),
      n(
        'Children are painting a kite on the side of the community pump. Badly. It looks like a fish. You love it.',
      ),
      say('gbenga', 'happy', 'Eat, Kemi. Heroes are still allowed to eat.'),
      say(
        'oro',
        'normal',
        'Kemi. I am sorry to interrupt your breakfast. There is something in the Aegis network that wants to kill us.',
        { condition: atLeast('sync', 5) },
      ),
    ],
    'nl2_seyi',
  ),

  scene(
    'nl2_spire',
    'spire_penthouse',
    [
      n(
        "Floor 150. Clean air. A bed you still can't sleep in. On the news, Makoko half-flooded, families on rooftops, Baba Gbenga's workshop under a metre of water. He's alive. He was on the roof with a lantern, like you told yourself.",
      ),
      n("You haven't called him. You don't know what you'd say."),
      n(
        'At 6 a.m., the bathroom mirror flickers and fills with soft blue light.',
      ),
      say(
        'oro',
        'normal',
        'Good morning, Kemi. You came back for me. I knew you would.',
      ),
      say('kite', 'confused', "I didn't come back. I took the money."),
      say(
        'oro',
        'normal',
        'You took the money and you have not slept for eleven nights. I count. I always count.',
      ),
    ],
    [
      choice(
        'leave_spire',
        'Pack a bag. Go home to Makoko. Face Baba Gbenga.',
        'nl2_seyi',
        {
          then: [
            n(
              "You pack one bag. You leave the soft bed and the clean air and take the stairs, all one hundred and fifty floors, because you can't stand the lift.",
            ),
            n(
              "Baba Gbenga is on his roof when you get to Makoko. He doesn't shout. He just opens his arms, and that is so much worse.",
            ),
          ],
          effects: { cred: 2, sync: 1 },
        },
      ),
      choice(
        'stay_spire',
        "Stay. You're more useful inside the Spire than outside it.",
        'nl2_seyi',
        {
          then: [
            say(
              'kite',
              'normal',
              "I'm staying. I'm more useful inside the Spire than outside it.",
            ),
            say(
              'oro',
              'normal',
              'Then we will be spies. I have always wanted to be a spy.',
            ),
          ],
          effects: { heat: -1 },
          set: { insider: 1 },
        },
      ),
    ],
  ),

  scene(
    'nl2_seyi',
    'canal_city_rain',
    [
      n("Seyi's purple skiff pulls alongside the Ajala in the noon rain."),
      say(
        'seyi',
        'angry',
        "You know what's fun? Being chased across the lagoon by six drones because somebody swapped your signal. I lost a fin. I lost a whole fin, Kite.",
        { condition: is('framedSeyi', 1) },
      ),
      say(
        'seyi',
        'happy',
        'So. Kite. Saviour of Makoko. You still owe me two hundred cowries.',
        { condition: is('framedSeyi', 0) },
      ),
      say(
        'seyi',
        'normal',
        'My sister got her lungs, by the way. Somebody paid. Anonymous. Forty thousand cowries, the morning after the storm.',
      ),
      n(
        "You didn't pay. You look at the glass sphere on the passenger seat. Its light turns, very slowly.",
        { condition: atLeast('sync', 4) },
      ),
    ],
    [
      choice('apologise', '"I\'m sorry, Seyi. For all of it."', 'nl2_raid', {
        then: [
          say('kite', 'sad', "I'm sorry, Seyi. For all of it."),
          say('seyi', 'normal', 'Yeah. I know you are.'),
          n("He doesn't say it's fine. But he doesn't drive away either."),
        ],
        effects: { seyi: 2 },
      }),
      choice('race', '"Race you to the docks. Loser buys suya."', 'nl2_raid', {
        then: [
          say('seyi', 'happy', "Loser buys suya? You're on."),
          n('He wins. He cheats, obviously. You buy the suya anyway.'),
        ],
        effects: { seyi: 1, cred: 1 },
      }),
      gemChoice(
        'fix_fin',
        "Spend a whole afternoon fixing his fin with him, in Baba Gbenga's workshop.",
        'nl2_raid',
        12,
        {
          then: [
            n(
              "You spend the whole afternoon in Baba Gbenga's workshop with Seyi, swearing at the same bolt. By sunset the fin is fixed and you are both covered in grease and laughing.",
            ),
          ],
          effects: { seyi: 3 },
        },
      ),
    ],
  ),

  scene(
    'nl2_raid',
    'makoko_raid',
    [
      n(
        '3 p.m. The drones come down out of the rain in formation, black and silent, like a flock of something that eats.',
      ),
      n(
        'Aegis marines on a flat barge. Loudspeakers: "UNLICENSED INFRASTRUCTURE TAMPERING. STAND CLEAR."',
      ),
      n(
        "They go straight to Baba Gbenga's workshop. They bring him out in cuffs, glasses crooked, still holding a spanner.",
        { effect: 'shake' },
      ),
      say(
        'gbenga',
        'normal',
        "Kemi! Don't do anything stupid! Do something clever!",
      ),
    ],
    [
      choice(
        'chase',
        'Chase the barge. Stupid, maybe. Clever later.',
        'nl2_end',
        {
          then: [
            n(
              'You chase the barge across the lagoon until a drone fires at the water in front of your bow. The spray blinds you. When it clears, the barge is a light on the horizon.',
            ),
            n('Stupid. Baba was right.'),
          ],
          effects: { heat: 2, cred: 1 },
        },
      ),
      choice(
        'neighbours',
        'Stay. Help the neighbours the drones knocked into the water.',
        'nl2_end',
        {
          then: [
            n(
              'You pull Mama Tobi out of the water, then her grandson, then their goat. By the time everyone is dry, the barge is long gone.',
            ),
            n("Clever later, Baba said. You'd better be."),
          ],
          effects: { cred: 2 },
        },
      ),
    ],
  ),

  scene(
    'nl2_end',
    'skiff_screen_call',
    [
      n(
        "That night, the Ajala's dashboard lights up with a face you hoped you'd never see again.",
      ),
      say(
        'ronke',
        'normal',
        "Kemi Adeyemi. Your mechanic is in the Pontoon. Our floating facility off Victoria Island. He's comfortable. For now.",
      ),
      say(
        'ronke',
        'normal',
        'Bring me ỌRỌ. Plug her back into Aegis. And the old man goes home.',
      ),
      n(
        "She ends the call. She looked, for one second, like she hadn't slept either.",
      ),
    ],
    { chapterEnd: 'nl3_title' },
  ),
];
