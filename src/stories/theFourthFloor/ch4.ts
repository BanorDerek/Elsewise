// The Fourth Floor — Chapter 4: The Mole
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
    'ff4_title',
    'ilashe_beach_night',
    'CHAPTER 4',
    'THE MOLE',
    'ff4_halima',
    { pov: 'zainab' },
  ),

  scene(
    'ff4_halima',
    'yaba_flat_night',
    [
      n(
        'Halima sits on your floor with her abaya tucked under her knees and her badge face-down on the rug.',
      ),
      say(
        'halima',
        'normal',
        "Here's where we are. My unit is compromised. A warrant would go straight to Martins. A raid would find an empty floor.",
        { condition: is('plan', 2) },
      ),
      say(
        'halima',
        'normal',
        "Here's where we are. My unit is compromised, so Funmi's plan is the only plan left. We go in on the night of the final pour, and we take it to the public before anyone can bury it.",
        { condition: is('plan', 1) },
      ),
      say(
        'halima',
        'normal',
        "So we do Funmi's way. And when it's done, it goes to the press and a judge at the same time. Too loud to bury.",
        { condition: is('plan', 2) },
      ),
      say('halima', 'sad', 'But first we get Tobi.'),
    ],
    'ff4_ilashe',
  ),

  scene(
    'ff4_ilashe',
    'ilashe_beach_night',
    [
      n(
        '2 a.m. Ilashe beach. A dark strip of sand across the lagoon from Lagos, holiday houses with high walls and private jetties.',
        {
          variants: [
            {
              condition: is('suleBoat', 1),
              text: "2 a.m. Ilashe beach. Baba Sule's in-law, a fisherman called Kazeem, brings you across in a canoe with the engine off, paddling the last kilometre in silence. Nobody watches the water for canoes.",
            },
          ],
        },
      ),
      n(
        "Obiano's beach house: white, glass, every light on. One guard on the jetty, asleep. One in the garden, very awake.",
      ),
      n(
        'Through a basement window, a figure on a mattress. Tobi. One eye swollen. Alive. Sitting up when he sees your torch.',
        { effect: 'pulse' },
      ),
    ],
    [
      choice(
        'quiet',
        'Get him out the basement window. Fast and quiet.',
        'ff4_tobi',
        {
          then: [
            n(
              'You pull the window out of its frame with your bare hands. Tobi slides out on his stomach, gasping. Nobody wakes up.',
            ),
          ],
          effects: { nerve: 1 },
        },
      ),
      choice(
        'laptop',
        "Halima gets Tobi. You go upstairs for Obiano's laptop.",
        'ff4_tobi',
        {
          then: [
            n(
              "Upstairs, Obiano's laptop is open on the dining table. You take it. On the way down, you pass a photo of two children on a beach. You don't let yourself look at it for long.",
            ),
          ],
          effects: { evidence: 2, suspicion: 2 },
        },
      ),
      gemChoice(
        'flare',
        'Kazeem lights a flare on the far side of the beach. Every guard runs toward it.',
        'ff4_tobi',
        12,
        {
          then: [
            n(
              "Across the beach, Kazeem's flare goes up, red and hissing. Both guards run towards it, shouting. You walk Tobi out through the front gate.",
            ),
          ],
          effects: { evidence: 1, suspicion: -1 },
          condition: is('suleBoat', 1),
        },
      ),
    ],
  ),

  scene(
    'ff4_tobi',
    'ilashe_beach_night',
    [
      n(
        'Back in the canoe, under a tarp, Tobi is shivering and laughing and crying at the same time.',
      ),
      say(
        'tobi',
        'sad',
        "They wanted your name. I said I didn't know whose the logs were. They didn't believe me. I kept saying it anyway.",
      ),
      say(
        'tobi',
        'happy',
        'I told them you were "a very boring compliance person with no friends." I hope that\'s okay.',
      ),
      say(
        'tobi',
        'normal',
        'Zainab. I heard them on the phone. The final pour is Friday night. Forty billion. Martins is coming in person.',
      ),
      n(
        'Your small lie, the one you told him at the buka to test him, never came back. Not once. He never gave you up.',
        { condition: is('testedTobi', 1) },
      ),
    ],
    [
      choice(
        'thank_tobi',
        'Hold his hand all the way back across the lagoon.',
        'ff4_call',
        {
          then: [
            n(
              "You hold his hand all the way back across the lagoon. He doesn't let go once, not even when he falls asleep.",
            ),
          ],
          effects: { trustTobi: 3 },
        },
      ),
      choice(
        'sorry_tobi',
        '"I tested you. I\'m sorry. You didn\'t deserve that."',
        'ff4_call',
        {
          then: [
            say(
              'zainab',
              'sad',
              "I tested you. At the buka. I'm sorry. You didn't deserve that.",
            ),
            say(
              'tobi',
              'happy',
              "You were right to. I'd have tested me too. But you owe me jollof.",
            ),
          ],
          effects: { trustTobi: 2, nerve: 1 },
          condition: is('testedTobi', 1),
        },
      ),
    ],
  ),

  scene(
    'ff4_call',
    'yaba_flat_night',
    [
      n(
        'Thursday morning. Your phone rings. CHUKWUMA OBIANO. Not his office. His personal number.',
      ),
      say(
        'obiano',
        'sad',
        "Zainab. I know you were at my beach house last night. I'm not calling about that.",
        { phone: true },
      ),
      say(
        'obiano',
        'normal',
        'I want to make a deal. Come and see me. Alone. Today.',
        { phone: true },
      ),
    ],
    [
      choice('meet', 'Go. Alone, like he asked.', 'ff4_meeting', {
        effects: { nerve: 2 },
      }),
      choice('refuse', '"No, sir." Hang up.', 'ff4_funmi', {
        then: [
          say('zainab', 'normal', 'No, sir.'),
          n(
            'You hang up. Your hand is shaking. Ten seconds later, a text: "You\'ll want to hear this before Friday." You don\'t answer.',
          ),
        ],
        effects: { suspicion: 1 },
      }),
      gemChoice(
        'meet_wired',
        'Go, with Halima listening through the pen.',
        'ff4_meeting',
        15,
        { effects: { evidence: 2, nerve: 1 }, set: { wired: 1 } },
      ),
    ],
  ),

  scene(
    'ff4_meeting',
    'obiano_office',
    [
      n(
        "Obiano's private office. No assistant. No coffee. He looks ten years older than the man on the billboard.",
      ),
      say(
        'obiano',
        'sad',
        'Martins came to me three years ago. PayVault was dying. He offered me the state. I said yes. That was my mistake, and I will pay for it.',
      ),
      say(
        'obiano',
        'angry',
        "But last month I tried to get out. The next morning, my son's school sent me a photograph. Somebody standing outside his classroom in Lekki. Nobody I know.",
      ),
      say(
        'obiano',
        'normal',
        'I have the master ledger. Every deposit, every agent, every naira since 2023. I will give it to you, if you get my children out of Lagos before Friday.',
      ),
      n(
        "Halima's voice in your ear, very quiet: \"He's telling the truth. Or he's very good.\"",
        { condition: is('wired', 1) },
      ),
    ],
    [
      choice(
        'deal',
        'Take the deal. His children for the ledger.',
        'ff4_funmi',
        {
          then: [
            say('zainab', 'normal', 'Your children for the ledger. Deal.'),
            n(
              "He hands you a drive no bigger than a fingernail. His hands are steady. His voice isn't.",
            ),
            say('obiano', 'sad', 'Thank you.'),
          ],
          set: { obianoDeal: 1 },
          effects: { evidence: 2 },
        },
      ),
      choice(
        'testify',
        '"Not just the ledger. You testify. In court. Your own name."',
        'ff4_funmi',
        {
          then: [
            say('obiano', 'sad', 'My own name.'),
            n('He looks out at the lagoon for a long time.'),
            say('obiano', 'normal', 'Yes. Fine. Yes.'),
          ],
          set: { obianoDeal: 1 },
          effects: { evidence: 1, nerve: 1 },
          statRequirement: { stat: 'nerve', minValue: 5 },
        },
      ),
      choice(
        'no_deal',
        '"You sold your bank to a criminal. I don\'t make deals with you."',
        'ff4_funmi',
        {
          then: [
            say(
              'obiano',
              'normal',
              "Then I hope you're as clever as Funmi says you are.",
            ),
            n("You walk out. He doesn't stop you."),
          ],
          effects: { nerve: 1, suspicion: 1 },
        },
      ),
    ],
  ),

  scene(
    'ff4_funmi',
    'safehouse_ibadan',
    [
      n(
        "Thursday night, Ìbàdàn. Your twins are asleep top-to-tail in your sister's spare bed. Kehinde has your green scarf. You don't know when he took it.",
      ),
      n(
        'Tomorrow you go back to Lagos. Back to the fourth floor. Back to the room where two men were waiting for you eleven days ago.',
      ),
      n(
        'Your sister stands in the doorway with her arms folded. "You\'re going back. I can see it on your face. You always had that face."',
      ),
    ],
    [
      choice(
        'tell_truth',
        'Tell her everything. If something happens, someone in this family should know why.',
        'ff4_end',
        {
          then: [
            n(
              'You tell Bisi everything, from 3:14 to the man in the canoe. She doesn\'t interrupt once. At the end she only says, "Then come back. That\'s all. Come back."',
            ),
          ],
          set: { funmiTold: 1 },
        },
      ),
      choice(
        'protect',
        '"It\'s just work, Bisi. Kiss them for me in the morning."',
        'ff4_end',
        {
          then: [
            say(
              'funmi',
              'normal',
              "It's just work, Bisi. Kiss them for me in the morning.",
            ),
            n(
              "Bisi kisses your forehead the way your mother used to. She doesn't believe you. She lets you pretend.",
            ),
          ],
        },
      ),
    ],
    { pov: 'funmi' },
  ),

  scene(
    'ff4_end',
    'payvault_gate_morning',
    [
      n('Friday. The plan is simple, which is what frightens you.'),
      n(
        '2:45 a.m.: Tobi and Zainab go in through the loading bay. Baba Sule is on the night desk. 3:00: Tobi loops the fourth-floor cameras. 3:14: the final pour starts and the master ledger opens. 3:28: Zainab copies it.',
      ),
      n(
        'Halima and you wait in a car outside. If anything goes wrong, you go in.',
      ),
      n(
        "Fourteen minutes. You've done harder things in fourteen minutes. You can't think of one.",
      ),
    ],
    { chapterEnd: 'ff5_title' },
  ),
];
