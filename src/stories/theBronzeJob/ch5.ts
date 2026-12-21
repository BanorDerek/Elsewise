// The Bronze Job — Chapter 5: Freeport
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  any,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter5: Scene[] = [
  titleCard(
    'bj5_title',
    'geneva_freeport',
    'CHAPTER 5',
    'FREEPORT',
    'bj5_van',
    { pov: 'bisi' },
  ),

  scene(
    'bj5_van',
    'getaway_van_night',
    [
      n(
        "Thursday, 6:40 p.m. A catering van in the Freeport car park. Four screens, a flask of Auntie Efe's pepper soup, and a sandwich you're too nervous to eat.",
      ),
      n(
        'Your job: be the Freeport for forty minutes. Every camera, every door, every lift.',
      ),
      n(
        "Osaro walks in through the front as Dr. Adesuwa Okoro, art consultant, invited by one of the buyers, who doesn't know she's not who she says she is.",
      ),
      n(
        "Papa Nosa's copy is in a catering crate under a tray of tiny Swiss cakes. Auntie Efe is pushing the trolley in a white jacket.",
      ),
    ],
    [
      choice(
        'loop',
        'Loop the cameras the old way. Slow. Safe.',
        'bj5_inside',
        {
          then: [
            n('Old-school loops, one camera at a time. Slow. Boring. Perfect.'),
          ],
          effects: { risk: -1 },
        },
      ),
      choice(
        'marcus_blind',
        "Use Marcus's blind spot. Ninety seconds every twelve minutes.",
        'bj5_inside',
        {
          then: [
            n(
              "You wait for Marcus's blind spot. Ninety seconds every twelve minutes. You count every one of them out loud.",
            ),
          ],
          condition: is('marcusIn', 1),
          effects: { planQuality: 2 },
        },
      ),
      gemChoice(
        'own_it',
        'Take over the whole building. Every screen. Show off.',
        'bj5_inside',
        15,
        {
          then: [
            n(
              'You take over the whole building. Every screen in the Freeport lobby now shows a looping video of a cat playing the piano. The guards are too busy laughing to notice anything else.',
            ),
          ],
          effects: { planQuality: 3, risk: 1 },
        },
      ),
    ],
    { change: { efe: 'caterer' } },
  ),

  scene(
    'bj5_inside',
    'freeport_vault',
    [
      n(
        'Vault 7-C. Concrete. Climate control humming. Four buyers in good coats sipping champagne.',
      ),
      n(
        "And on a black plinth, under one spotlight: her. The real iyoba. Your great-grandmother's great-grandmother's queen. The chip on the left of the crown.",
      ),
      n(
        "You know it's her before you're close enough to see. You can feel it, the way you feel when someone you love walks into a room.",
        { effect: 'pulse' },
      ),
      say(
        'rennick',
        'happy',
        'Ladies and gentlemen. Benin City, circa 1550. Thirty years in my care. And tonight, at last, with impeccable paperwork.',
      ),
      n(
        "He looks straight at you as he says it. He knows. He's been waiting.",
        { condition: atLeast('risk', 4) },
      ),
    ],
    [
      choice('distract', 'Signal Auntie Efe. Time for the cakes.', 'bj5_swap', {
        then: [
          n(
            "You catch Auntie Efe's eye across the vault and touch your left earring. She nods, very slightly, and pushes the cake trolley forward.",
          ),
        ],
        effects: { crew: 1 },
      }),
      choice(
        'question',
        'Ask Rennick a long, expert question about the patina. Keep every eye on him.',
        'bj5_swap',
        {
          then: [
            say(
              'osaro',
              'normal',
              'Mr. Rennick, the patina on the left cheek. Is that original, or a later restoration? It looks almost Victorian.',
            ),
            n(
              'Every buyer turns to hear his answer. Rennick smiles, and starts a long, loving lecture. Behind them, Auntie Efe pushes the trolley forward.',
            ),
          ],
          effects: { cover: 1 },
        },
      ),
    ],
    { pov: 'osaro' },
  ),

  scene(
    'bj5_swap',
    'freeport_vault',
    [
      n(
        'Auntie Efe trips. Beautifully. Forty tiny cakes across the floor and a scream that could raise the dead in three languages.',
      ),
      n(
        "In the four seconds every head turns, your hands do what they've done ten thousand times. Lift. Turn. Set down. Papa Nosa's bronze on the plinth. The queen in the crate under the cakes.",
      ),
      n("Your heart is so loud you're sure the buyers can hear it."),
      n(
        'In your earpiece, Bisi: "Cameras still mine. Walk. Walk. Don\'t run, babe."',
      ),
      n('Then Rennick bends to help Auntie Efe up, and sees the crate.', {
        effect: 'shake',
      }),
      say(
        'rennick',
        'normal',
        "Mrs. Osagie. How lovely. I haven't seen you since your husband's little speech in 1994.",
      ),
    ],
    [
      choice(
        'bluff',
        'Step between them. "Mr. Rennick, your guests are waiting."',
        'bj5_end',
        {
          then: [
            say('osaro', 'normal', 'Mr. Rennick, your guests are waiting.'),
            say(
              'rennick',
              'happy',
              'Let them wait. This is much more interesting.',
            ),
          ],
          effects: { cover: 1 },
        },
      ),
      choice(
        'voss_signal',
        "Tap your earring twice. Voss's signal.",
        'bj5_end',
        {
          then: [
            n(
              "You tap your earring twice. Voss's signal. Somewhere outside the vault, a phone starts ringing.",
            ),
          ],
          condition: is('vossAlly', 1),
          set: { vossCalled: 1 },
        },
      ),
      choice(
        'efe_lead',
        "Let Auntie Efe handle it. She's been waiting thirty years for this.",
        'bj5_end',
        { effects: { crew: 2 }, set: { efeSpoke: 1 } },
      ),
    ],
  ),

  scene(
    'bj5_end',
    'freeport_vault',
    [
      say(
        'efe',
        'angry',
        "My husband died ashamed, Mr. Rennick. You stole his voice and our grandfather's hands and you put them in a box in a fridge in Switzerland.",
        { condition: is('efeSpoke', 1) },
      ),
      n('The vault door begins to close.', { effect: 'shake' }),
      n(
        "Rennick has a remote in his hand. He hasn't pressed anything that a guest would notice. But the vault is closing, the buyers are being ushered out of a side door, and the three of you, and two very large men, are staying.",
      ),
      say(
        'rennick',
        'happy',
        "Let's talk, shall we? Somewhere quiet. Bring the cakes.",
      ),
      n(
        'In your earpiece, Bisi, very quietly: "Osaro. I\'ve lost the cameras. Someone just took them back."',
      ),
    ],
    { chapterEnd: 'bj6_title' },
  ),
];
