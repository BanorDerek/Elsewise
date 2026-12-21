// The Bronze Job — Chapter 6: Homecoming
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
  titleCard(
    'bj6_title',
    'freeport_vault',
    'CHAPTER 6',
    'HOMECOMING',
    'bj6_ghost',
    { pov: 'bisi' },
  ),

  scene(
    'bj6_ghost',
    'getaway_van_night',
    [
      n(
        "Rennick's hacker has your cameras. He's good. He's been good all week.",
      ),
      n(
        "But he's been reading your fake plan for four days, and he's watching the sewer, the roof and a helicopter pad that doesn't exist.",
        { condition: is('fakePlan', 1) },
      ),
      n(
        "But you've had his guard rota since Monday. You know there's a shift change at 7:15. That's two minutes from now.",
        { condition: is('tracedHacker', 1) },
      ),
      n(
        'You crack your knuckles. Auntie Efe would tell you to pray. You pray, and type.',
      ),
    ],
    [
      choice('take_back', 'Take the cameras back. All of them.', 'bj6_vault', {
        then: [
          n(
            'You go for the cameras. One. Two. Ten. All of them. On the last one, his hacker types "how?" into the log file. You type back a smiley face.',
          ),
        ],
        effects: { planQuality: 1 },
      }),
      choice('door', 'Forget the cameras. Open the vault door.', 'bj6_vault', {
        then: [
          n(
            "Forget the cameras. You find the vault door's override and press it.",
          ),
        ],
        effects: { risk: 1 },
        set: { doorOpen: 1 },
      }),
      gemChoice(
        'broadcast',
        "Stream the vault, live, to every buyer's phone, and to Interpol.",
        'bj6_vault',
        20,
        {
          then: [
            n(
              "You find every buyer's phone number in Rennick's guest list, and Interpol's tip line, and you go live.",
            ),
          ],
          set: { streamed: 1 },
          effects: { planQuality: 2 },
        },
      ),
    ],
  ),

  scene(
    'bj6_vault',
    'freeport_vault',
    [
      n(
        "Rennick sits on the edge of the plinth, next to your grandfather's copy, as if it's a sofa in his living room.",
      ),
      say(
        'rennick',
        'normal',
        "Here's what happens. You put the queen back. Mrs. Osagie goes home to her soup. You come and work for me. And everyone forgets this happened.",
      ),
      n('Then the vault door hisses open on its own. Bisi.', {
        condition: is('doorOpen', 1),
        effect: 'flash',
      }),
      n(
        "Then every phone in the vault buzzes at once. Rennick looks at his and, for the first time, his soft face goes hard. He's watching himself. Live.",
        { condition: is('streamed', 1), effect: 'flash' },
      ),
      n(
        'Footsteps in the corridor. Clara Voss, and four Swiss police officers, and Detective Okafor-Lee in a borrowed coat.',
        { condition: is('vossCalled', 1) },
      ),
      n(
        'His two very large men step between you and the plinth. One of them cracks his neck. The queen is three metres away. It might as well be Benin City.',
      ),
    ],
    [
      powerChoice(
        'crew_now',
        'Trust your crew. One word: "Now."',
        'bj6_crew',
        'crew',
        3,
        { effects: { risk: -2 }, set: { getaway: 1 } },
      ),
      choice('fight', 'Go through them. Get to the queen.', 'bj6_fight', {
        effects: { risk: 2 },
        set: { getaway: 2 },
      }),
      choice(
        'stall',
        '"Let me hold her one last time. Then we can talk about the job."',
        'bj6_stall',
        { effects: { cover: 1 }, set: { getaway: 3 } },
      ),
    ],
    { pov: 'osaro' },
  ),

  scene(
    'bj6_crew',
    'freeport_vault',
    [
      say('osaro', 'normal', 'Now.'),
      n('The lights die. All of them. Bisi, in your ear: "You\'re welcome."', {
        effect: 'flash',
      }),
      n(
        "In the dark, a crack, and a grown man howling. Auntie Efe's walking stick has found his knee. She has been practising on a bag of yams since Tuesday.",
      ),
      n(
        'The second man reaches for you and catches a cake crate full in the face instead. Forty years of catering. Perfect aim.',
        { effect: 'shake' },
      ),
      n(
        'By the time the emergency lights come up red, the queen is in your arms, and your crew is standing around you like a wall.',
      ),
      say(
        'efe',
        'happy',
        'You see? Teamwork. Your grandfather never believed in it either.',
      ),
    ],
    'bj6_choice',
  ),

  scene(
    'bj6_fight',
    'freeport_vault',
    [
      n('You go for the gap between them. You almost make it.', {
        effect: 'shake',
      }),
      n(
        'A fist like a bag of cement catches you under the ribs. The floor comes up and hits you too. You taste blood and floor polish.',
      ),
      n(
        'You get up anyway. You get one hand on the queen, then both, and you hold on while the second man tries to pull her away and Rennick shouts "Careful! CAREFUL! She is worth more than both of you!"',
      ),
      n("That's the only reason they stop. Not for you. For her."),
    ],
    'bj6_choice',
  ),

  scene(
    'bj6_stall',
    'freeport_vault',
    [
      n('Rennick smiles. He loves this part. The part where people give up.'),
      say(
        'rennick',
        'happy',
        'Of course. Feel the weight of her. Then feel the weight of my offer.',
      ),
      n(
        'His man lifts the queen off the plinth and puts her in your arms like a baby at a christening.',
      ),
      n(
        "Rennick thinks he's watching you surrender. He isn't. He's watching you get exactly what you wanted.",
      ),
    ],
    'bj6_choice',
  ),

  scene(
    'bj6_choice',
    'freeport_vault',
    [
      n("The queen is in your arms. She's heavier than the copy. She's warm.", {
        variants: [
          {
            condition: is('getaway', 2),
            text: "The queen is in your arms. She's heavier than the copy. She's warm. Your ribs are on fire every time you breathe.",
          },
        ],
      }),
      n('Three ways out. They all start here.'),
    ],
    [
      choice(
        'home',
        'Walk out with her. Straight to the airport, and on to Benin City.',
        'bj6_end_home',
        {
          condition: all(
            any(atLeast('crew', 6), is('getaway', 1)),
            any(is('doorOpen', 1), is('streamed', 1), is('vossCalled', 1)),
          ),
        },
      ),
      choice(
        'ghost',
        "Leave Papa Nosa's copy on the plinth, and the real one in the cake crate. Let Rennick sell the copy. Nobody will ever know.",
        'bj6_end_ghost',
        { condition: atLeast('planQuality', 8) },
      ),
      choice(
        'long_way',
        'Put her down. Hand her to the police. Do it the slow way, the legal way, and win.',
        'bj6_end_long',
      ),
    ],
  ),

  scene(
    'bj6_end_home',
    'benin_palace',
    [
      n(
        "Benin City. The Oba's palace. Drums, and white cloth, and a hundred chiefs in coral beads.",
        { effect: 'flash' },
      ),
      n(
        "You carry her the last ten metres yourself. Your hands don't shake. They should be shaking.",
      ),
      n(
        'Auntie Efe is crying. Bisi is crying, and pretending it\'s the heat. Your mother holds your face in both hands and says, "Your grandfather would have danced."',
      ),
      n(
        'The Oba lays a hand on the chip on her crown, and says the queen is home.',
      ),
    ],
    { ending: 'homecoming' },
  ),

  scene(
    'bj6_end_ghost',
    'benin_museum',
    [
      n(
        "Two weeks later, Edward Rennick sells your grandfather's copy for twenty-eight million francs, with impeccable paperwork, to a collector in Monaco.",
      ),
      n('Nobody ever knows. Nobody ever will.'),
      n(
        'A month after that, a crate arrives at the National Museum in Benin City. No sender. No note. Just a queen, and a small leopard with three dots scratched on the inside of the crate lid.',
      ),
      say(
        'bisi',
        'happy',
        'The perfect crime. No victim. Well. One victim. And he deserved it.',
      ),
    ],
    { ending: 'the-ghost' },
  ),

  scene(
    'bj6_end_long',
    'bronze_handover_london',
    [
      n('Eighteen months. Exactly what the lawyer said.'),
      n(
        'Court in Geneva. Court in London. Rennick arrested at the Freeport, released, re-arrested when Interpol finally opens his vaults. Fourteen more stolen pieces, from Benin, Ife, Asante, Kush.',
      ),
      n(
        "You give evidence at every hearing. You never once lie. It turns out the truth is a very good weapon, if you're patient enough to carry it.",
      ),
      n(
        'On the day she\'s handed over, at the embassy in London, Detective Okafor-Lee shakes your hand. "Next time, Ms. Igbinedion, just call me first."',
      ),
    ],
    { ending: 'the-long-way' },
  ),
];
