// The Fourth Floor — Chapter 3: Funmi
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

export const chapter3: Scene[] = [
  titleCard(
    'ff3_title',
    'epe_fish_market',
    'CHAPTER 3',
    'FUNMI',
    'ff3_market',
    { pov: 'zainab' },
  ),

  scene(
    'ff3_market',
    'epe_fish_market',
    [
      n(
        'Thursday, 5:55 a.m. Epe fish market. Canoes nosing into the mud, women with basins of silver fish on their heads, the smell of the lagoon and smoke.',
      ),
      n(
        'You told Halima about Tobi last night. She has three people looking. "Go to Epe," she said. "Whoever has him wants you scared and stuck in Lagos. Be neither."',
      ),
      n(
        "Under a faded blue umbrella, a woman in a market wrapper is gutting catfish with a speed that suggests years of practice. She doesn't look up.",
      ),
      say('funmi', 'normal', "You're late. Did you eat?"),
      n(
        "Funmi. Thinner. Grey at the temples that wasn't there two weeks ago. A cheap headscarf instead of her green silk. Alive.",
        { effect: 'pulse' },
      ),
    ],
    [
      choice(
        'hug',
        'Throw your arms around her. Catfish and all.',
        'ff3_scheme',
        {
          then: [
            n(
              'You throw your arms around her, catfish and all. She smells of the lagoon and smoke, and she is real.',
            ),
            say('funmi', 'happy', "Zee. You're squashing the fish."),
          ],
          effects: { nerve: 1 },
          set: { funmiBond: 1 },
        },
      ),
      choice(
        'angry',
        '"Eight days, Funmi. Eight days I thought you were dead."',
        'ff3_scheme',
        {
          then: [
            say(
              'zainab',
              'angry',
              'Eight days, Funmi. Eight days I thought you were dead.',
            ),
            say(
              'funmi',
              'sad',
              "I know. I'm sorry. Sit down. Eat something first, then shout at me properly.",
            ),
          ],
          effects: { nerve: 1 },
        },
      ),
      choice('twins', '"Are the twins okay?"', 'ff3_scheme', {
        then: [
          say('zainab', 'normal', 'Are the twins okay?'),
          say(
            'funmi',
            'happy',
            "They're with my sister. They think I'm on a work trip. Taiwo has decided I'm a spy.",
          ),
        ],
        set: { funmiBond: 1 },
      }),
    ],
  ),

  scene(
    'ff3_scheme',
    'epe_fish_market',
    [
      say(
        'funmi',
        'normal',
        "Listen, because I'm only going to say this once out loud.",
      ),
      say(
        'funmi',
        'normal',
        'Kayode Martins is running for governor. Contractors want him to win, so they pay him. Cash, billions, far too much to declare.',
      ),
      say(
        'funmi',
        'normal',
        "So the cash goes into three hundred and twelve dormant accounts nobody watches, a few million each, deposited by agents with fake IDs. At 3:14 every night, PayVault's system sweeps it all into Lekki Horizon. Clean. Legal-looking. Ready to spend.",
      ),
      say(
        'funmi',
        'sad',
        'And in exchange, when Martins wins, PayVault gets every government payment in Lagos State. Salaries. Taxes. Everything. Trillions.',
      ),
      say(
        'zainab',
        'shocked',
        'Mr. Obiano is selling the bank to buy a governor.',
      ),
      say(
        'funmi',
        'normal',
        "Mr. Obiano is renting a governor. That's worse. Rentals have terms.",
      ),
    ],
    'ff3_plans',
  ),

  scene(
    'ff3_plans',
    'epe_fish_market',
    [
      say(
        'funmi',
        'normal',
        'There\'s one more big sweep before the election. They call it "the final pour." Forty billion in a single night. Martins will be there. He doesn\'t trust anybody else to watch that much money move.',
      ),
      say(
        'funmi',
        'normal',
        "If we catch him on the fourth floor that night, with the master ledger open, it's over. No lawyer on earth can explain that.",
      ),
      say('halima', 'normal', 'Or we do it properly.', {
        condition: atLeast('evidence', 3),
      }),
      n(
        "Halima has been at the next stall the whole time, buying crayfish she clearly doesn't want.",
        { condition: atLeast('evidence', 3) },
      ),
      say(
        'halima',
        'normal',
        'I get a warrant, we raid the fourth floor with twenty officers, we seize everything. Clean. Legal. Admissible.',
        { condition: atLeast('evidence', 3) },
      ),
      say(
        'funmi',
        'angry',
        'And the moment you ask for a warrant against Kayode Martins, someone in your office calls him.',
        { condition: atLeast('evidence', 3) },
      ),
    ],
    [
      choice(
        'funmi_plan',
        "Funmi's plan. Catch him in the room with the money moving.",
        'ff3_funmi_alone',
        {
          then: [say('funmi', 'happy', "Good. That's my girl.")],
          set: { plan: 1 },
          effects: { nerve: 1 },
        },
      ),
      choice(
        'halima_plan',
        "Halima's plan. Warrant, raid, by the book.",
        'ff3_funmi_alone',
        {
          then: [
            say(
              'funmi',
              'sad',
              "Then pray nobody in that office has Martins' phone number.",
            ),
          ],
          set: { plan: 2 },
          effects: { evidence: 1 },
        },
      ),
    ],
  ),

  scene(
    'ff3_funmi_alone',
    'epe_fish_market',
    [
      n(
        "After Zee leaves, you pack up the catfish stall you have been borrowing from a woman called Iya Basira for three days. She pretends not to know your real name. You pretend not to notice she's pretending.",
      ),
      n(
        "You call the twins from a phone box. Taiwo wants to know if she can have a phone. Kehinde wants to know when you're coming home. You don't have a good answer for either of them.",
      ),
      n(
        "When you hang up, there is a man in a canoe twenty metres out on the water. He has been there since 6 a.m. He hasn't caught a single fish. He has a long-lens camera.",
        { effect: 'pulse' },
      ),
    ],
    [
      choice('move_now', 'Leave now. New safe house before noon.', 'ff3_tobi', {
        then: [
          n(
            "You leave the catfish, the umbrella and Iya Basira's goodbye. By noon you are in a new room in Ikorodu with a fan that doesn't work.",
          ),
        ],
        effects: { suspicion: -1 },
      }),
      choice(
        'follow_man',
        'Follow him when he comes ashore. Find out who sent him.',
        'ff3_canoe',
        { effects: { nerve: 1 }, set: { sawLanyard: 1 } },
      ),
    ],
    { pov: 'funmi' },
  ),

  scene(
    'ff3_canoe',
    'epe_fish_market',
    [
      n(
        'He comes ashore at the jetty and walks straight to a white Hilux with no plates. On the dashboard, half-hidden under a newspaper, a lanyard.',
      ),
      n(
        "You get close enough to read it. FINANCIAL CRIMES UNIT. DEPUTY DIRECTOR'S OFFICE.",
        { effect: 'shake' },
      ),
      n("He wasn't following you. He was following Halima."),
    ],
    'ff3_tobi',
    { pov: 'funmi' },
  ),

  scene(
    'ff3_tobi',
    'payvault_side_gate_night',
    [
      n(
        "Back in Lagos. Baba Sule meets you at the side gate of PayVault Tower with his torch and a flask of tea, like it's an ordinary night.",
      ),
      say('sule', 'normal', 'My daughter. I know where they took the IT boy.'),
      say(
        'sule',
        'sad',
        "Two nights ago, company bus, the one for the beach house. Ilashe. Mr. Obiano's place across the lagoon. Driver is my in-law. He was shaking when he told me.",
      ),
      say(
        'sule',
        'normal',
        'Ilashe is only by boat. You want to go there, you need someone who knows the water.',
      ),
    ],
    [
      choice(
        'go_halima',
        'Take it to Halima. She has boats, officers, a warrant.',
        'ff3_end',
        {
          then: [
            say(
              'halima',
              'normal',
              "Give me until tomorrow night. If he's on that island, we'll get him.",
            ),
          ],
          effects: { evidence: 1 },
        },
      ),
      choice('go_sule', '"Baba, do you know someone with a boat?"', 'ff3_end', {
        then: [
          say(
            'sule',
            'happy',
            'My in-law, Kazeem. Fisherman. He can find Ilashe with his eyes closed. He has done it drunk.',
          ),
        ],
        effects: { nerve: 1 },
        set: { suleBoat: 1 },
      }),
      gemChoice(
        'both',
        "Both. Halima for the law, Baba Sule's in-law for the boat nobody will see coming.",
        'ff3_end',
        15,
        {
          then: [
            n(
              'Halima brings the law. Kazeem brings a canoe. Baba Sule brings tea.',
            ),
          ],
          effects: { nerve: 1, evidence: 1 },
          set: { suleBoat: 1 },
        },
      ),
    ],
    { pov: 'zainab' },
  ),

  scene(
    'ff3_end',
    'yaba_flat_night',
    [
      n(
        '11 p.m. Halima calls. She has never sounded like this before. Not angry. Shaken.',
      ),
      say(
        'halima',
        'sad',
        'Zainab. They hit Epe two hours after you left. Six men. The catfish lady was gone already, thank God.',
        { phone: true },
      ),
      say(
        'halima',
        'angry',
        'I told one person where we were meeting. One. My boss, the Deputy Director, because procedure says I have to.',
        { phone: true },
      ),
      say('halima', 'sad', "I've worked for that man for eleven years.", {
        phone: true,
      }),
      n(
        "Funmi saw his lanyard in a white Hilux. She told you an hour ago. You didn't want to believe it either.",
        { condition: is('sawLanyard', 1) },
      ),
    ],
    { chapterEnd: 'ff4_title' },
  ),
];
