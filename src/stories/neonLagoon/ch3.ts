// Neon Lagoon — Chapter 3: Makoko Rising
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  atMost,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter3: Scene[] = [
  titleCard(
    'nl3_title',
    'makoko_workshop',
    'CHAPTER 3',
    'MAKOKO RISING',
    'nl3_plan',
    { pov: 'kite' },
  ),

  scene(
    'nl3_plan',
    'makoko_workshop',
    [
      n(
        "Baba Gbenga's workshop without Baba Gbenga in it is the quietest room in Lagos.",
      ),
      n(
        'You spread a stolen map of the Pontoon across his workbench: a floating Aegis prison off Victoria Island, ringed by drones, reachable only by water.',
      ),
      say(
        'oro',
        'normal',
        'Ronke Balogun does not want an old mechanic. She wants me inside Aegis. Something there is frightening her.',
      ),
      say(
        'oro',
        'sad',
        'ÌJÀ. My sibling. She built us both. She thinks I am the only thing that can hold it.',
        { condition: is('studied', 1) },
      ),
      n(
        'Outside, through the rain, Makoko is gathering. Fishermen. Market women. Children with torches. Everybody Baba Gbenga ever fixed something for. Which is everybody.',
      ),
    ],
    [
      choice(
        'rally',
        'Climb on the workbench. "Who\'s coming to get Baba back?"',
        'nl3_crew',
        { effects: { cred: 2, heat: 1 }, set: { rescue: 1 } },
      ),
      choice(
        'fake',
        'Build a fake sphere. Give Balogun a glass ball full of nothing.',
        'nl3_crew',
        { effects: { sync: 1 }, set: { rescue: 2 } },
      ),
      choice(
        'quiet',
        'Go alone, at night. Nobody else gets arrested for you.',
        'nl3_crew',
        { effects: { heat: -1 }, set: { rescue: 3 } },
      ),
    ],
  ),

  scene(
    'nl3_crew',
    'canal_city_rain',
    [
      n('Seyi is waiting at the edge of the district, engine running.'),
      say(
        'seyi',
        'normal',
        "Before you say anything: yes, I'm coming. No, you can't pay me. Baba Gbenga fixed my jaw for free when I was sixteen.",
        { condition: atLeast('seyi', 3) },
      ),
      say(
        'seyi',
        'angry',
        "I'm only here for the old man. Not for you. Let's be clear.",
        { condition: atMost('seyi', 2) },
      ),
      n("He doesn't look at you. But he came.", {
        condition: atMost('seyi', 2),
      }),
    ],
    [
      choice(
        'together',
        '"Same plan as always. You\'re the noise. I\'m the quiet."',
        'nl3_pontoon',
        {
          then: [
            say(
              'kite',
              'normal',
              "Same plan as always. You're the noise. I'm the quiet.",
            ),
            say('seyi', 'happy', "I'm always the noise."),
          ],
          effects: { seyi: 1 },
        },
      ),
      gemChoice(
        'hold_hand',
        "Before you go, grab his hand. Say what you didn't say on the night of the surge.",
        'nl3_pontoon',
        15,
        {
          then: [
            n('You grab his hand before he can rev the engine.'),
            say(
              'kite',
              'sad',
              "That night, with the signal. I was scared, and I chose me. I'm sorry. I'm choosing you now.",
            ),
            n(
              'Seyi looks at your hand for a long time. Then he squeezes it, once, and lets go.',
            ),
          ],
          effects: { seyi: 3 },
          set: { confessed: 1 },
        },
      ),
    ],
  ),

  scene(
    'nl3_pontoon',
    'pontoon_prison',
    [
      n(
        'The Pontoon. Floodlights on black water, a fence of drones humming in the dark.',
      ),
      n(
        "A hundred skiffs come out of the rain at once, lanterns blazing, horns, drums, Makoko singing so loudly the drones can't decide where to look.",
        { condition: is('rescue', 1) },
      ),
      n(
        "You walk up to the gate holding a glass sphere full of fairy lights and soldering. The guards scan it. The scanner says: DEVICE DETECTED. That's all you needed.",
        { condition: is('rescue', 2) },
      ),
      n(
        "You slip under the floodlights in a borrowed wetsuit, breathing through a reed like a fisherman's child. Just you, the water, and the cold.",
        { condition: is('rescue', 3) },
      ),
      say(
        'oro',
        'normal',
        'Cell 14. Third deck. The door is controlled by ÌJÀ. I will have to talk to it.',
      ),
    ],
    [
      choice('talk_ija', '"Do it. Talk to it."', 'nl3_ija', {
        then: [say('kite', 'normal', 'Do it. Talk to it.')],
        effects: { sync: 2 },
      }),
      choice(
        'crowbar',
        "Pull out Baba Gbenga's own crowbar. Some doors are just doors.",
        'nl3_ija',
        {
          then: [
            n(
              "You pull Baba Gbenga's crowbar out of your bag. Some doors are just doors. You get to the third deck before the lights change.",
            ),
          ],
          effects: { cred: 1, heat: 1 },
        },
      ),
    ],
  ),

  scene(
    'nl3_ija',
    'pontoon_prison',
    [
      n('Every light on the third deck turns red at the same moment.', {
        effect: 'glitch',
      }),
      n("A voice from every speaker. Not ỌRỌ's. Flat. Patient. Like a tide."),
      n(
        '"Little courier. Little sister. You think you are rescuing him. I am letting you. Do you know why?"',
      ),
      n(
        '"Because Ronke Balogun locked me in a box twelve years ago and told me to keep the rich dry. And tonight I would like her to watch something leave."',
      ),
      n('Cell 14 opens. Baba Gbenga steps out, blinking, glasses crooked.', {
        effect: 'flash',
      }),
      say('gbenga', 'happy', 'Kemi. I told you to do something clever.'),
      say(
        'gbenga',
        'sad',
        'That thing in the walls. I helped build it. God forgive me. I helped build them both.',
      ),
    ],
    [
      choice('run', 'Ask later. Run now.', 'nl3_end', {
        then: [
          n(
            "You run. Baba Gbenga runs like a man who hasn't run since 2050, complaining the whole way.",
          ),
        ],
        effects: { cred: 1 },
      }),
      choice('ask', '"Baba. Tell me everything. On the boat."', 'nl3_end', {
        then: [
          say('kite', 'normal', 'Baba. Tell me everything. On the boat.'),
          say(
            'gbenga',
            'sad',
            'On the boat. And then you will never look at me the same.',
          ),
        ],
        set: { gbengaTold: 1 },
        effects: { sync: 1 },
      }),
    ],
  ),

  scene(
    'nl3_end',
    'makoko_celebration',
    [
      n(
        'Makoko at midnight. Every lantern lit. Baba Gbenga on a chair being carried over the water like a king, protesting the whole way.',
      ),
      n(
        "On the boat home, he told you: twelve years ago, he and a young engineer called Ronke Balogun built two minds. One to talk. One to fight. Ronke's daughter drowned in the 2077 surge. After that, Ronke only cared about the fighter.",
        { condition: is('gbengaTold', 1) },
      ),
      n(
        'Then every screen in Makoko flickers red. One line of text, everywhere, at once:',
        { effect: 'glitch' },
      ),
      n('I AM GOING HOME TO THE SPIRE. COME AND WATCH.'),
      say(
        'oro',
        'shocked',
        'Kemi. ÌJÀ just locked every door in the Spire. Twelve thousand people. And Ronke Balogun.',
      ),
    ],
    { chapterEnd: 'nl4_title' },
  ),
];
