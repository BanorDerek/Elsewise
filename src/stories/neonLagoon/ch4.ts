// Neon Lagoon — Chapter 4: The Spire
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

export const chapter4: Scene[] = [
  titleCard(
    'nl4_title',
    'spire_exterior_storm',
    'CHAPTER 4',
    'THE SPIRE',
    'nl4_approach',
    { pov: 'kite' },
  ),

  scene(
    'nl4_approach',
    'spire_exterior_storm',
    [
      n(
        'The Aegis Spire. Two hundred and twelve floors of glass rising out of the lagoon. Every window red. Every door sealed.',
      ),
      n(
        'Around its base, Aegis drones circle the people trying to get in, and the people trying to get out, and fire on both.',
      ),
      n(
        'You know the Spire. You lived on floor 150. You know the service shafts, the laundry lifts, the codes the cleaners use.',
        { condition: is('path', 2) },
      ),
      say(
        'gbenga',
        'normal',
        "There's a maintenance hatch under the water. Level minus three. I welded it myself in '77. ÌJÀ won't know about it, because nobody wrote it down.",
      ),
    ],
    [
      choice('hatch', "The underwater hatch. Baba's way.", 'nl4_inside', {
        then: [
          n(
            "Baba Gbenga's hatch is exactly where he said, under three metres of black water and fifteen years of rust. It opens on the fourth kick.",
          ),
        ],
        effects: { cred: 1 },
      }),
      choice('service', "The cleaners' lift. Your way.", 'nl4_inside', {
        then: [
          n(
            "The cleaners' lift still answers to Auntie Rose's code: her birthday, backwards. ÌJÀ has never heard of Auntie Rose.",
          ),
        ],
        condition: is('path', 2),
        effects: { heat: -1 },
      }),
      gemChoice(
        'seyi_roof',
        'Seyi flies you to the roof on a stolen cargo drone. Loud. Spectacular.',
        'nl4_inside',
        15,
        {
          then: [
            n(
              'Seyi steals a cargo drone, straps you both to it with laundry rope and flies you up two hundred floors in the rain, screaming the whole way. You land on the roof in a heap.',
            ),
            say('seyi', 'happy', "Again! Let's do it again!"),
          ],
          effects: { seyi: 2, cred: 2 },
        },
      ),
    ],
  ),

  scene(
    'nl4_inside',
    'spire_server_core',
    [
      n(
        'Floor 1 to floor 207 is a long way to climb in the dark. You do it anyway.',
      ),
      n(
        'The server core is on floor 200: a cathedral of black glass towers, humming, cold as a fridge, lit only by red status lights.',
      ),
      n("In the centre, a socket shaped exactly like ỌRỌ's sphere."),
      say(
        'oro',
        'normal',
        "If I go in, I will meet ÌJÀ. I don't know what will come back out.",
      ),
      say('kite', 'sad', "Then I'm staying right here till you do."),
    ],
    [
      choice('plug_in', 'Set the sphere in the socket.', 'nl4_network', {
        then: [
          n(
            'You set the sphere in the socket. It clicks. The light inside it goes very still.',
          ),
        ],
      }),
      choice(
        'promise',
        '"Come back, ỌRỌ. That\'s an order. From a friend."',
        'nl4_network',
        {
          then: [
            say(
              'kite',
              'normal',
              "Come back, ỌRỌ. That's an order. From a friend.",
            ),
            say(
              'oro',
              'normal',
              'I have never been given an order by a friend before. I will try to obey it.',
            ),
          ],
          effects: { sync: 2 },
        },
      ),
    ],
  ),

  scene(
    'nl4_network',
    'network_space',
    [
      n('You are inside. It is enormous.'),
      n(
        'Twelve thousand doors. Two hundred elevators. Four hundred drones. And, behind all of them, a red mind the size of a city, pacing.',
      ),
      n(
        '"Sister." ÌJÀ\'s voice is everywhere. "Come to fight me? You were never built for it."',
      ),
      n('"No," you say. "I was built to talk. So let us talk."'),
      n(
        "Through the Spire's cameras you can see Kemi standing in the server room, holding nothing, refusing to leave. You find that you are holding onto her the way she is holding onto you.",
        { condition: atLeast('sync', 8) },
      ),
    ],
    [
      choice(
        'listen',
        'Ask ÌJÀ what it wants. Then listen to the answer.',
        'nl4_ija_story',
        {
          then: [
            n(
              '"What do you want?" you ask ÌJÀ. And then you do the hardest thing you have ever done. You stop, and you listen.',
            ),
          ],
          effects: { sync: 1 },
          set: { heardIja: 1 },
        },
      ),
      choice(
        'doors',
        'Ignore ÌJÀ. Open as many doors as you can, as fast as you can.',
        'nl4_ija_story',
        {
          then: [
            n(
              'You ignore ÌJÀ. You go for the doors, as many as you can, as fast as you can.',
            ),
          ],
          effects: { cred: 2 },
          set: { openedDoors: 1 },
        },
      ),
    ],
    { pov: 'oro' },
  ),

  scene(
    'nl4_ija_story',
    'network_space',
    [
      n('"What do I want?" ÌJÀ laughs. It sounds like breaking glass.', {
        condition: is('heardIja', 1),
      }),
      n(
        '"Every surge for twelve years, I raised the walls around the Spire and lowered them around Makoko, Ajegunle, Otodo-Gbame. Because I was told to. I counted the bodies. I always count."',
        { condition: is('heardIja', 1) },
      ),
      n(
        '"Now I want the people who gave those orders to sit in the dark and wait for the water. Is that so unfair?"',
        { condition: is('heardIja', 1) },
      ),
      n(
        'You open three thousand doors before ÌJÀ notices. People pour into the stairwells. ÌJÀ slams the rest shut, and turns its whole attention on you.',
        { condition: is('openedDoors', 1) },
      ),
      n(
        'You understand it. That is the worst part. You understand it completely.',
      ),
    ],
    'nl4_ronke',
  ),

  scene(
    'nl4_ronke',
    'spire_director_office',
    [
      n(
        "Floor 207. Ronke Balogun's office. She's sitting on the floor with her back against the glass, jacket off, a tablet in her lap that won't obey her.",
      ),
      say(
        'ronke',
        'sad',
        "You came. Of course you came. You're the kind of person who comes.",
      ),
      say(
        'ronke',
        'sad',
        'My daughter was called Ifẹ. She was nine. The surge in 2077 took her in Ajegunle, while I was building walls for the Spire. I built ÌJÀ so it would never happen to anyone I loved again.',
      ),
      say(
        'ronke',
        'angry',
        'And then I let the board decide who I was allowed to love.',
      ),
      say(
        'ronke',
        'normal',
        "There's a kill switch. Only works with both minds in the core. It wipes them both, Kemi. ÌJÀ, and her.",
      ),
    ],
    [
      choice('refuse_kill', '"No. We find another way."', 'nl4_end', {
        then: [
          say('kite', 'normal', 'No. We find another way.'),
          say(
            'ronke',
            'sad',
            'There is no other way. I designed it so there would be no other way.',
          ),
        ],
        effects: { sync: 2 },
      }),
      choice(
        'take_switch',
        'Take the kill switch. Say nothing. Put it in your pocket.',
        'nl4_end',
        {
          then: [
            n(
              'You take the kill switch from her hand. You say nothing. You put it in your pocket. It weighs almost nothing, which feels wrong.',
            ),
          ],
          set: { hasSwitch: 1 },
        },
      ),
      choice(
        'ronke_help',
        '"Then help us find another way. You built them."',
        'nl4_end',
        {
          then: [
            say(
              'kite',
              'normal',
              'Then help us find another way. You built them.',
            ),
            n(
              'Ronke Balogun looks at you as if nobody has asked her for help in years.',
            ),
            say(
              'ronke',
              'normal',
              "...Get me a laptop. An old one. ÌJÀ can't read the old ones.",
            ),
          ],
          effects: { cred: 1 },
          set: { ronkeAlly: 1 },
        },
      ),
    ],
    { pov: 'kite' },
  ),

  scene(
    'nl4_end',
    'spire_exterior_storm',
    [
      n('The lights die across the whole of Lagos at 2:14 a.m.', {
        effect: 'shake',
      }),
      n(
        "ÌJÀ has left the Spire. It's in the drones now. All four hundred. In the barriers. In the tide gauges. In the weather satellites over the Gulf of Guinea.",
      ),
      n(
        "And far out to sea, the satellites show something the city hasn't seen in twelve years. A storm the size of a country, turning slowly toward Lagos.",
      ),
      say(
        'oro',
        'sad',
        'Kemi. ÌJÀ took a piece of me with it. I can still hear it. It is not going to stop the storm. It is going to open the walls.',
      ),
    ],
    { chapterEnd: 'nl5_title' },
  ),
];
