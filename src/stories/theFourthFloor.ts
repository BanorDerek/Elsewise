// src/stories/theFourthFloor.ts
//
// "The Fourth Floor" — Chapter 1: "Dormant Accounts"
// Corporate thriller. Victoria Island, Lagos.
//
// Zainab Bello is a junior compliance analyst at PayVault, the fintech every
// Lagos startup wants to be. On Monday her mentor Funmi vanishes, leaving a
// 2 a.m. voice note: check the dormant pool, 3:14, and never go to the fourth
// floor alone.
//
// Endings: the whistleblower (go to the investigator), the insider (stay and
// play the long game), the leak (publish what you have).

import {
  choice,
  defineStory,
  gemChoice,
  is,
  atLeast,
  any,
  n,
  say,
  scene,
  titleCard,
} from './dsl';
import { chapter2 } from './theFourthFloor/ch2';
import { chapter3 } from './theFourthFloor/ch3';
import { chapter4 } from './theFourthFloor/ch4';
import { chapter5 } from './theFourthFloor/ch5';
import { chapter6 } from './theFourthFloor/ch6';

export const theFourthFloor = defineStory(
  {
    id: 'the-fourth-floor',
    title: 'The Fourth Floor',
    tagline: 'Three hundred and twelve accounts. One governor. 3:14 a.m.',
    synopsis:
      'Zainab is a junior compliance analyst at PayVault, the fintech everybody in Lagos wants to work for. ' +
      "On Monday her mentor disappears, and her resignation email arrives at 2 a.m. Funmi's last voice note says: check the dormant pool. " +
      'And never go to the fourth floor alone.',
    genre: ['Thriller', 'Mystery'],
    coverImage: 'cover',
    estimatedPlayTime: 25,
    matureContent: false,
    protagonist: 'zainab',
    chapters: [
      {
        number: 1,
        title: 'Dormant Accounts',
        startSceneId: 'ff_title',
        teaser: 'Where Funmi went, and who owns a plot of sand in Lekki.',
      },
      {
        number: 2,
        title: 'Lekki Horizon',
        startSceneId: 'ff2_title',
        teaser: 'Epe fish market. Six a.m. Come alone.',
      },
      {
        number: 3,
        title: 'Funmi',
        startSceneId: 'ff3_title',
        teaser: 'Someone inside the Financial Crimes Unit is selling you out.',
      },
      {
        number: 4,
        title: 'The Mole',
        startSceneId: 'ff4_title',
        teaser: 'Forty billion naira. Fourteen minutes. The fourth floor.',
      },
      {
        number: 5,
        title: 'The Final Pour',
        startSceneId: 'ff5_title',
        teaser: "You have the ledger. Now decide what it's for.",
      },
      { number: 6, title: 'Daylight', startSceneId: 'ff6_title' },
    ],
    transition: {
      type: 'vortex',
      duration: 2200,
      colors: { primary: '#0D47A1', secondary: '#00BCD4', accent: '#80DEEA' },
      title: 'The Fourth Floor',
    },

    stats: [
      {
        id: 'evidence',
        label: 'Evidence',
        color: '#80DEEA',
        icon: 'key',
        hud: true,
        description: 'What Zainab can actually prove.',
      },
      {
        id: 'suspicion',
        label: 'Suspicion',
        color: '#EF5350',
        icon: 'eye',
        hud: true,
        description: 'How closely PayVault is watching her. Higher is worse.',
      },
      {
        id: 'nerve',
        label: 'Nerve',
        color: '#FFCA28',
        icon: 'shield',
        hud: true,
        description: 'Her courage under pressure.',
      },
      {
        id: 'trustTobi',
        label: 'Tobi',
        color: '#AB47BC',
        icon: 'heart',
        hud: true,
        description: 'How much she and Tobi from IT trust each other.',
      },
      {
        id: 'toldTobi',
        label: 'Told Tobi about the voice note',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'copiedDrive',
        label: 'Copied logs to a drive',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'mirrorScript',
        label: 'Hidden mirror script',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'askedCEO',
        label: 'Asked the CEO about Lekki Horizon',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'planFourth',
        label: 'Planned the fourth floor with Tobi',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'ceoBadge',
        label: "Pulled the CEO's badge logs",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'halimaCard',
        label: "Has Agent Halima's card",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'toldHalima',
        label: 'Told Halima everything',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'suleAlly',
        label: 'Baba Sule is an ally',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'tobiConfessed',
        label: 'Tobi confessed',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'night',
        label: 'Where she went that night',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 fourth floor alone, 2 fourth floor with Tobi, 3 went home',
      },
      {
        id: 'path',
        label: 'What Zainab did after the first night',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 went to Halima, 2 stayed inside, 3 leaked it',
      },
      {
        id: 'contact',
        label: 'How Funmi reached Zainab',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'headOfRisk',
        label: "Accepted Funmi's old job",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'testedTobi',
        label: 'Tested Tobi with a lie',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'funmiBond',
        label: 'Warm reunion with Funmi',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'plan',
        label: 'Whose plan',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: "1 Funmi's, 2 Halima's",
      },
      {
        id: 'sawLanyard',
        label: "Funmi spotted the mole's man",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'suleBoat',
        label: "Baba Sule's boat",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'obianoDeal',
        label: 'Deal with Obiano',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'wired',
        label: 'Wore the wire to Obiano',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'funmiTold',
        label: 'Funmi told her sister',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'escape',
        label: 'How Zainab got out of the server room',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 bluffed Martins, 2 ran, 3 fire alarm',
      },
      {
        id: 'copying',
        label: 'Kept the drive copying',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'funmiIn',
        label: 'Funmi went in',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
    ],

    characters: {
      zainab: {
        id: 'zainab',
        name: 'Zainab',
        playable: true,
        role: 'Zainab Bello, 26. Junior compliance analyst at PayVault. Quiet, precise, braver than she knows.',
        intro:
          "You are Zainab Bello, 26, a junior compliance analyst at PayVault, the fintech everyone in Lagos wants to work for. You notice numbers other people don't. Your mentor taught you that.",
      },
      funmi: {
        id: 'funmi',
        name: 'Funmi',
        playable: true,
        role: "Funmi Alade, 41. Head of Risk and Zainab's mentor. Missing since Monday, 2 a.m.",
        intro:
          "You are Funmi Alade, 41, Head of Risk at PayVault, mother of nine-year-old twins, and for the last eight days, a woman who officially doesn't exist.",
      },
      tobi: {
        id: 'tobi',
        name: 'Tobi',
        role: 'Tobi Lawal, 28. Infrastructure engineer. Funny, nervous, hiding something.',
      },
      obiano: {
        id: 'obiano',
        name: 'Mr. Obiano',
        role: 'Chukwuma Obiano, 50. PayVault founder and CEO. Charming on stage. Unreadable up close.',
      },
      halima: {
        id: 'halima',
        name: 'Agent Halima',
        role: 'Halima Musa, 38. Financial Crimes Unit investigator. Patient, blunt, always one step ahead.',
      },
      martins: {
        id: 'martins',
        name: 'Dr. Martins',
        role: 'Kayode Martins, 55. Governorship candidate. Smiles at fundraisers, and at people he is about to ruin.',
      },
      sule: {
        id: 'sule',
        name: 'Baba Sule',
        role: 'Night security supervisor, 60s. Has seen everything in that building and said nothing. Until now.',
      },
    },

    endings: {
      'the-whistleblower': {
        id: 'the-whistleblower',
        title: 'The Whistleblower',
        description:
          'A judge, three newspapers and a safe deposit box in Abuja. Kayode Martins will not be governor. You will be in court for three years, and you will eat lunch every single day.',
      },
      'the-insider': {
        id: 'the-insider',
        title: 'The Insider',
        description:
          'Obiano testified. PayVault survived. And its new Head of Risk audits the dormant pool every night at 3:14, just because she can.',
      },
      'the-leak': {
        id: 'the-leak',
        title: 'The Leak',
        description:
          "Four million readers by sunrise. Eleven servers in six countries. Some things can't be buried once they're in daylight.",
      },
    },

    unlocks: [
      {
        id: 'dormant_pool',
        name: 'The Dormant Pool',
        icon: '🏦',
        description:
          '312 sleeping accounts that wake up every night at 3:14 a.m. and move billions.',
        condition: atLeast('evidence', 1),
      },
      {
        id: 'lekki_horizon',
        name: 'Lekki Horizon Ltd',
        icon: '🏗️',
        description:
          'A company with no staff, no office, and ₦4.2 billion a night.',
        condition: atLeast('evidence', 2),
      },
      {
        id: 'agent_halima',
        name: 'Agent Halima Musa',
        icon: '🪪',
        description: 'Funmi called her before she disappeared.',
        condition: any(is('halimaCard', 1), is('toldHalima', 1)),
      },
      {
        id: 'baba_sule',
        name: 'Baba Sule (Ally)',
        icon: '🔦',
        description: 'He saw Funmi leave the building. Alive.',
        condition: is('suleAlly', 1),
      },
      {
        id: 'tobi_truth',
        name: "Tobi's Secret",
        icon: '📱',
        description: 'Someone has been asking Tobi where you are.',
        condition: is('tobiConfessed', 1),
      },
      {
        id: 'funmi_alive',
        name: 'Funmi (Alive)',
        icon: '🐟',
        description:
          'Gutting catfish in Epe under a blue umbrella. Still telling you to eat lunch.',
        condition: atLeast('funmiBond', 0),
      },
      {
        id: 'the_mole',
        name: 'The Mole',
        icon: '🦫',
        description:
          'A Deputy Director with a white Hilux and a lanyard he forgot to hide.',
        condition: is('sawLanyard', 1),
      },
      {
        id: 'obiano_deal',
        name: 'The Deal',
        icon: '🤝',
        description: 'A CEO who rented a governor, and wants out.',
        condition: is('obianoDeal', 1),
      },
    ],
  },
  {
    1: [
      titleCard(
        'ff_title',
        'cover',
        'CHAPTER 1',
        'DORMANT ACCOUNTS',
        'ff_intro',
        { pov: 'zainab' },
      ),

      scene(
        'ff_intro',
        'third_mainland_morning',
        [
          n(
            'Monday, 7:12 a.m. Third Mainland Bridge. The lagoon is silver and the traffic has not moved in eleven minutes.',
          ),
          n(
            'Your phone shows one unheard voice note. From Funmi. Sent at 2:07 a.m.',
          ),
          n(
            'Funmi does not send voice notes at 2 a.m. Funmi is asleep by ten with her reading glasses on her face. You have teased her about it for two years.',
          ),
          n(
            "You don't play it. You don't know why. Something about the time makes your thumb stop.",
          ),
          n(
            "8:01 a.m. PayVault Tower, Victoria Island. Glass, steel, and a lobby screen that says WE MOVE AFRICA'S MONEY.",
            { background: 'tower_lobby' },
          ),
          n(
            "Funmi's desk is empty. Not empty like she is late. Empty like she was never here.",
            { background: 'funmi_empty_desk', effect: 'fade' },
          ),
          n(
            'Her plant is gone. Her photo of her twins is gone. The sticky note that said "Zee, eat lunch" is gone.',
            { background: 'funmi_empty_desk' },
          ),
          say('zainab', 'confused', "Where is Funmi's stuff?", {
            background: 'funmi_empty_desk',
          }),
          n(
            'Somebody from HR passes with a coffee and a face full of practised sympathy.',
            { background: 'funmi_empty_desk' },
          ),
          n(
            '"Funmi resigned. Email came in at 2 a.m. Personal reasons. We\'re all very sad."',
            { background: 'funmi_empty_desk' },
          ),
          n('2 a.m. Seven minutes before the voice note.', {
            background: 'funmi_empty_desk',
            effect: 'pulse',
          }),
        ],
        [
          choice(
            'listen_desk',
            'Put in one earbud and play the voice note right here at your desk.',
            'ff_voicenote',
            {
              then: [
                n(
                  "You put one earbud in and turn your face to the screen, as if you are listening to music. Your hands rest on the keyboard. They don't type.",
                ),
              ],
              effects: { nerve: 1, suspicion: 1 },
            },
          ),
          choice(
            'listen_private',
            'Go to the bathroom. Lock the stall. Listen there.',
            'ff_voicenote',
            {
              then: [
                n('You lock the stall, sit on the closed lid and press play.'),
              ],
              effects: { evidence: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_voicenote',
        'office_bathroom',
        [
          n("Funmi's voice is low. There is a car engine behind it."),
          say(
            'funmi',
            'sad',
            "Zee. If you're hearing this, I'm okay. I need you to believe that. But I can't come back.",
            { phone: true },
          ),
          say(
            'funmi',
            'normal',
            "Don't trust the dashboard. Pull the raw logs for the dormant pool. Look at 3:14. Every night, 3:14.",
            { phone: true },
          ),
          say(
            'funmi',
            'sad',
            "And whatever you do, don't go to the fourth floor alone. Promise me.",
            { phone: true },
          ),
          n(
            "The recording ends with a click. Someone else's hand on her phone.",
            { effect: 'glitch' },
          ),
          n(
            'When you get back to your desk, someone is already sitting on it.',
            { background: 'payvault_open_office' },
          ),
          say(
            'tobi',
            'happy',
            'Morning, compliance. Has anybody told you your desk is the only one on this floor with a working fan?',
            { background: 'payvault_open_office' },
          ),
          say(
            'tobi',
            'normal',
            "Listen, I'm supposed to collect Funmi's laptop. She had it at home over the weekend. Have you heard from her?",
            { background: 'payvault_open_office' },
          ),
          n(
            'Tobi Lawal from Infrastructure. You have shared exactly four conversations and one plate of small chops at the Christmas party. He is smiling. His hands are not.',
            { background: 'payvault_open_office' },
          ),
        ],
        [
          choice(
            'lie_tobi',
            '"No. Nothing since Friday." Keep your face still.',
            'ff_dashboard',
            {
              then: [
                say('zainab', 'normal', 'No. Nothing since Friday.'),
                n(
                  "Tobi nods slowly. He picks up the laptop bag from under Funmi's desk and doesn't look at you again.",
                ),
              ],
              effects: { nerve: 1 },
            },
          ),
          choice(
            'tell_tobi',
            'Tell him about the voice note. You need somebody on your side.',
            'ff_dashboard',
            { effects: { trustTobi: 2, suspicion: 1 }, set: { toldTobi: 1 } },
          ),
          choice(
            'question_tobi',
            '"Why does IT need her laptop at 8 a.m. on a Monday?"',
            'ff_dashboard',
            {
              then: [
                say(
                  'zainab',
                  'normal',
                  'Why does IT need her laptop at 8 a.m. on a Monday?',
                ),
                say(
                  'tobi',
                  'normal',
                  "Because somebody upstairs asked for it at 7:58. I don't ask why. I just carry laptops.",
                ),
                n('He takes the bag. At the lift, he looks back at you once.'),
              ],
              effects: { nerve: 1, evidence: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_dashboard',
        'dashboard_screen',
        [
          n('Tobi leaves.', {
            variants: [
              {
                condition: is('toldTobi', 1),
                text: 'Tobi goes very quiet. "Don\'t tell anybody else about that note," he says, and leaves without the laptop.',
              },
            ],
          }),
          n(
            'You open the compliance dashboard. Everything is green. Everything is always green.',
          ),
          n(
            'Then you do what Funmi said. You go around the dashboard and pull the raw transaction logs for the dormant pool.',
          ),
          n(
            'Three hundred and twelve accounts. Nobody has touched them in years. Dead customers, abandoned businesses, school fees accounts for children who grew up.',
          ),
          n('At 3:14 a.m. every night, all 312 of them wake up.', {
            effect: 'flash',
          }),
          n(
            'Money comes in from a dozen shell companies. Money goes out to one: LEKKI HORIZON LTD.',
          ),
          n("Last night's total: ₦4.2 billion. The dashboard says zero."),
          say('zainab', 'shocked', 'Oh, Funmi. What did you find?'),
          n(
            'The log viewer shows a small grey line at the bottom: "Session recorded."',
          ),
        ],
        [
          choice(
            'screenshot',
            'Take photos of the screen with your phone. Quick and quiet.',
            'ff_ceo',
            {
              then: [
                n(
                  'Click. Click. Click. You keep the phone below the desk with the screen dimmed. Your heart is louder than the shutter.',
                ),
              ],
              effects: { evidence: 1, suspicion: 1 },
            },
          ),
          choice(
            'export_drive',
            'Export the full log to the flash drive on your keychain.',
            'ff_ceo',
            {
              then: [
                n(
                  'The progress bar crawls. 40%. 70%. 100%. You pull the flash drive and drop your keys back into your bag as if they are just keys.',
                ),
              ],
              effects: { evidence: 2, suspicion: 2 },
              set: { copiedDrive: 1 },
            },
          ),
          gemChoice(
            'mirror_script',
            'Write a tiny script that quietly copies the logs to a hidden folder every night.',
            'ff_ceo',
            15,
            {
              then: [
                n(
                  'Twelve lines of code and a hidden folder called "Christmas photos 2021". Every night at 3:15, it will quietly copy everything. Funmi would be proud. Funmi would also be terrified.',
                ),
              ],
              effects: { evidence: 3 },
              set: { mirrorScript: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_ceo',
        'payvault_open_office',
        [
          n(
            'At 11:30, the open-plan office goes quiet the way a forest goes quiet. Chukwuma Obiano is walking the floor.',
          ),
          n(
            'You have seen him on CNN. On a billboard on Ozumba Mbadiwe. On a panel telling young Nigerians the future is theirs. You have never seen him on the third floor.',
          ),
          n('He stops at your desk.'),
          say(
            'obiano',
            'happy',
            'Zainab Bello. Compliance. Funmi always said you were the sharpest person in this building. Including her.',
          ),
          say('zainab', 'shocked', 'Good morning, sir.'),
          say(
            'obiano',
            'sad',
            "Terrible about Funmi. She was tired. She needed rest. We all push too hard here, don't we?",
          ),
          say(
            'obiano',
            'normal',
            "Have you heard from her at all? Even a message? We'd like to send flowers.",
          ),
          n(
            'He is smiling. He is looking at your screen. The log viewer is minimised. You are almost sure it is minimised.',
          ),
        ],
        [
          choice('say_no', 'Smile. "No, sir. Nothing."', 'ff_lunch', {
            then: [
              say('zainab', 'normal', 'No, sir. Nothing.'),
              say('obiano', 'happy', 'Good. If you do, tell her we miss her.'),
              n(
                "He taps your desk twice and moves on. You don't breathe until he reaches the lifts.",
              ),
            ],
            effects: { nerve: 1 },
          }),
          choice(
            'mention_message',
            '"Just one strange message, sir. I think she was upset."',
            'ff_lunch',
            {
              then: [
                say(
                  'zainab',
                  'normal',
                  'Just one strange message, sir. I think she was upset.',
                ),
                say('obiano', 'normal', 'Upset? Poor woman. What did she say?'),
                say('zainab', 'normal', 'Only that she was tired, sir.'),
                n(
                  'He smiles. You can feel him filing your face away for later.',
                ),
              ],
              effects: { suspicion: 2 },
            },
          ),
          choice(
            'ask_lekki',
            '"Sir, what is Lekki Horizon Limited?"',
            'ff_lunch',
            {
              then: [
                say('zainab', 'normal', 'Sir, what is Lekki Horizon Limited?'),
                say(
                  'obiano',
                  'happy',
                  'A client, Zainab. One of thousands. Why?',
                ),
                say(
                  'zainab',
                  'normal',
                  'It came up in a report, sir. Nothing important.',
                ),
              ],
              effects: { suspicion: 3, evidence: 1 },
              set: { askedCEO: 1 },
              statRequirement: { stat: 'nerve', minValue: 2 },
            },
          ),
        ],
      ),

      scene(
        'ff_lunch',
        'buka_lunch',
        [
          n(
            "Mama Ronke's buka across the road. Plastic chairs, amala, ewedu, and the only place near the tower without a PayVault Wi-Fi network.",
            {
              variants: [
                {
                  condition: is('askedCEO', 1),
                  text: 'Mama Ronke\'s buka across the road. Your hands are still shaking from the way Obiano\'s smile stayed exactly the same when you said "Lekki Horizon", and his eyes did not.',
                },
              ],
            },
          ),
          n(
            'Tobi sits down opposite you without asking. He has not touched his food.',
          ),
          say(
            'tobi',
            'sad',
            "I pulled the badge logs. I wasn't supposed to. Funmi badged into the building at 1:58 a.m. Monday.",
          ),
          say('tobi', 'normal', 'Not our floor. The fourth floor.'),
          say(
            'zainab',
            'confused',
            "Nobody goes to the fourth floor. It's just servers.",
          ),
          say(
            'tobi',
            'sad',
            "It's servers and one office. I've been in this company three years and I have never seen inside that office.",
          ),
          say('tobi', 'normal', 'She badged in at 1:58. She never badged out.'),
        ],
        [
          choice(
            'plan_fourth',
            'Ask him to help you get onto the fourth floor tonight.',
            'ff_lobby',
            {
              then: [
                say('tobi', 'sad', "You're going to get us both fired."),
                say(
                  'tobi',
                  'normal',
                  '...Fine. My server badge works until eleven. Text me.',
                ),
              ],
              effects: { trustTobi: 1 },
              set: { planFourth: 1 },
            },
          ),
          choice(
            'protect_tobi',
            'Tell him to stop digging. This is too dangerous for both of you.',
            'ff_lobby',
            {
              then: [
                say(
                  'zainab',
                  'normal',
                  'Stop digging, Tobi. Whatever this is, it already took Funmi.',
                ),
                say('tobi', 'sad', 'Too late. I already dug.'),
              ],
              effects: { trustTobi: 1 },
            },
          ),
          gemChoice(
            'ceo_badge',
            "Ask him to pull one more set of badge logs: Obiano's.",
            'ff_lobby',
            12,
            { effects: { evidence: 2, trustTobi: 1 }, set: { ceoBadge: 1 } },
          ),
        ],
      ),

      scene(
        'ff_lobby',
        'tower_lobby',
        [
          n(
            'Back in the lobby, a woman in a plain navy abaya falls into step beside you on the way to the lifts.',
            {
              variants: [
                {
                  condition: is('ceoBadge', 1),
                  text: 'Your phone buzzes as you cross the lobby. Tobi: "Obiano badged onto 4 at 1:40 Monday. Out at 3:20." Then a woman in a plain navy abaya falls into step beside you.',
                },
              ],
            },
          ),
          say('halima', 'normal', "Zainab Bello. Don't stop walking."),
          say('zainab', 'shocked', 'Who are you?'),
          say(
            'halima',
            'normal',
            'Halima Musa. Financial Crimes Unit. Your friend Funmi called me last Tuesday. And Wednesday. And Friday.',
          ),
          say('halima', 'sad', 'Then she stopped calling.'),
          n(
            'She presses a plain white card into your hand. Just a name and a number.',
          ),
          say(
            'halima',
            'normal',
            "You have a face that's been looking at things it shouldn't. Call me before they notice.",
          ),
        ],
        [
          choice('take_card', 'Take the card. Say nothing.', 'ff_townhall', {
            then: [
              n(
                'You close your hand around the card and keep walking. At the lifts, Halima peels away toward the exit without another word.',
              ),
            ],
            set: { halimaCard: 1 },
          }),
          choice(
            'tell_halima',
            'Tell her everything: the voice note, 3:14, Lekki Horizon.',
            'ff_townhall',
            {
              then: [
                n(
                  'You talk all the way across the lobby, into the lift, up three floors and back down again. Halima listens without writing anything down.',
                ),
                say(
                  'halima',
                  'normal',
                  "3:14. That's what Funmi kept saying. Call me tonight.",
                ),
              ],
              set: { halimaCard: 1, toldHalima: 1 },
              effects: { evidence: 1, suspicion: 1 },
            },
          ),
          choice(
            'refuse_card',
            'Refuse it. Anyone can print a card.',
            'ff_townhall',
            {
              then: [
                say('zainab', 'normal', 'Anyone can print a card.'),
                say(
                  'halima',
                  'normal',
                  'True. Keep it anyway. You can throw it away later.',
                ),
                n('She drops it into your bag before you can stop her.'),
              ],
              effects: { nerve: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_townhall',
        'payvault_open_office',
        [
          n(
            '6 p.m. The town hall. Three hundred staff on beanbags and folding chairs, free shawarma, a DJ who will not stop playing Asake.',
          ),
          say(
            'obiano',
            'happy',
            'PayVault family! This quarter we moved four trillion naira for the people of Africa. Four. Trillion.',
          ),
          n(
            'Applause. Phones up. You clap with everyone else. Your hands are cold.',
          ),
          say(
            'obiano',
            'sad',
            'Before we celebrate, a word about our sister Funmi Alade, who has stepped away to rest. Funmi built our risk team. We wish her peace.',
          ),
          n(
            "Behind him, the screen shows the Risk team photo from last year's retreat. You were standing next to Funmi in that picture. You are still there. She has been cropped out.",
            { effect: 'pulse' },
          ),
          say(
            'obiano',
            'normal',
            "And remember, family: what happens at PayVault stays in PayVault. Our customers trust us with their lives. Let's not give anyone a reason to doubt that.",
          ),
          n(
            'He is not looking at you. Everybody around you is looking at him. You have never felt so visible.',
          ),
          say(
            'tobi',
            'normal',
            '(whispering, beside you) Did you see the photo?',
            { condition: atLeast('trustTobi', 1) },
          ),
        ],
        [
          choice(
            'record_speech',
            'Keep clapping, and quietly record the rest of the speech on your phone.',
            'ff_night',
            {
              then: [
                n(
                  'You keep clapping with one hand and hold your phone low with the other. Red dot. Recording.',
                ),
              ],
              effects: { evidence: 1, nerve: 1 },
            },
          ),
          choice(
            'slip_away',
            "Slip out while everyone is cheering and check Funmi's staff locker.",
            'ff_locker',
            { effects: { nerve: 1 } },
          ),
          choice(
            'blend_in',
            'Blend in. Eat the shawarma, laugh at the jokes, and give them nothing.',
            'ff_night',
            {
              then: [
                n(
                  'You eat two shawarmas, laugh at the right jokes and take a selfie with Acquisitions. Nobody looks at you twice. That was the point.',
                ),
              ],
              effects: { suspicion: -1 },
            },
          ),
        ],
      ),

      scene(
        'ff_locker',
        'office_night_empty',
        [
          n(
            "The staff locker room is empty. Funmi's locker, number 41, has a fresh HR seal across it. Somebody got here first.",
          ),
          n(
            'But Funmi never trusted lockers. She trusted her spare umbrella, the ugly orange one she kept behind the water dispenser, in case of "Lagos rain or Lagos wahala."',
          ),
          n(
            'You unscrew the handle. Rolled up inside it: a single sheet of paper. A list of twelve account names in Funmi\'s handwriting, and at the bottom, underlined twice: "ALL ROADS → LH. Ask Halima about the 2019 case."',
            { effect: 'flash' },
          ),
          say('zainab', 'shocked', 'Funmi, you genius.'),
        ],
        [
          choice(
            'take_list',
            'Photograph it and put it back exactly where it was.',
            'ff_night',
            {
              then: [
                n(
                  'You photograph both sides, roll it up and screw the handle back on. The ugly orange umbrella goes back behind the water dispenser, exactly where she left it.',
                ),
              ],
              effects: { evidence: 2 },
            },
          ),
          choice(
            'keep_list',
            'Take the original. If something happens to you, someone should find it on you.',
            'ff_night',
            {
              then: [
                n(
                  'You fold the list small and tuck it into your bra. If something happens to you tonight, whoever finds you will find it too.',
                ),
              ],
              effects: { evidence: 2, suspicion: 1, nerve: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_night',
        'office_night_empty',
        [
          n(
            "9:40 p.m. The third floor is empty. The cleaners have gone. The air conditioning hums like it's holding its breath.",
          ),
          n('Above your head is the fourth floor.'),
          n(
            'Funmi\'s voice in your memory: "Don\'t go to the fourth floor alone. Promise me."',
          ),
          n(
            'Your phone lights up. Tobi: "Still here. Server room badge works till 11. Your call."',
            { condition: any(is('planFourth', 1), atLeast('trustTobi', 2)) },
          ),
        ],
        [
          choice(
            'go_alone',
            'Go up alone. Now, before you lose your nerve.',
            'ff_fourth',
            { set: { night: 1 }, effects: { nerve: 1 } },
          ),
          choice(
            'go_tobi',
            'Text Tobi: "Meet me at the stairwell."',
            'ff_fourth_tobi',
            {
              set: { night: 2 },
              condition: any(is('planFourth', 1), atLeast('trustTobi', 2)),
            },
          ),
          choice('go_home', 'Go home. You promised her.', 'ff_home', {
            set: { night: 3 },
          }),
        ],
      ),

      scene(
        'ff_fourth',
        'fourth_floor_server_room',
        [
          n(
            'The stairwell door to the fourth floor opens with a click that sounds like a gunshot in the silence.',
            { effect: 'shake' },
          ),
          n(
            'Blue light. Racks of servers breathing warm air. And at the far end, behind frosted glass, the office.',
          ),
          n(
            'The door is unlocked. Inside: a desk, a whiteboard wiped almost clean, and on the floor, half under the chair, a green silk scarf.',
          ),
          n(
            "Funmi's scarf. You bought it for her birthday in Balogun market. She argued with the seller for twenty minutes for fun.",
            { effect: 'pulse' },
          ),
          n(
            'On the whiteboard, under the smear of a wiped marker, you can still read: "3:14 — LH — after election."',
          ),
          n('A torch beam hits you full in the face.', { effect: 'flash' }),
          say('sule', 'angry', 'Who is there? This floor is closed!'),
          n(
            'Baba Sule. Night security. He has called you "my daughter" every evening for two years and shared his groundnuts with you during the 2023 fuel scarcity.',
          ),
        ],
        [
          choice(
            'truth_sule',
            'Tell him the truth. Show him the scarf.',
            'ff_escape',
            { effects: { evidence: 1 }, set: { suleAlly: 1 } },
          ),
          choice(
            'bluff_sule',
            'Bluff: "Mr. Obiano sent me to collect a file."',
            'ff_escape',
            {
              then: [
                say(
                  'zainab',
                  'normal',
                  'Mr. Obiano sent me to collect a file.',
                ),
                say('sule', 'sad', 'At this hour, my daughter?'),
                n(
                  'He looks at the scarf in your hand. He looks at your face. Then he lowers the torch.',
                ),
                say(
                  'sule',
                  'normal',
                  "Collect it quickly and go. I didn't see you.",
                ),
              ],
              effects: { suspicion: 2, nerve: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_fourth_tobi',
        'fourth_floor_server_room',
        [
          n(
            'Tobi badges you through. The fourth floor is blue light and breathing servers, and an office behind frosted glass.',
          ),
          say(
            'tobi',
            'normal',
            "Two minutes. The cameras loop every two minutes on this floor. I set it up myself. Don't ask why.",
          ),
          n(
            'Inside the office, you find Funmi\'s green silk scarf under the chair. On the whiteboard, under a smear of wiped marker: "3:14 — LH — after election."',
          ),
          n(
            'Tobi plugs a cable into the rack behind the desk and pulls a folder: forty-one scanned contracts, all signed by Obiano.',
          ),
          n(
            'Then his phone lights up on the desk between you. You see the preview before he grabs it.',
            { effect: 'glitch' },
          ),
          n('"Is she with you? — O."'),
          say('tobi', 'shocked', 'Zainab, I can explain.'),
        ],
        [
          choice(
            'confront_tobi',
            '"Then explain. Right now."',
            'ff_tobi_truth',
            { effects: { evidence: 2 } },
          ),
          choice(
            'pretend_tobi',
            "Pretend you didn't see it. Take the folder and leave.",
            'ff_escape',
            {
              then: [
                n(
                  'You take the folder and say nothing. Neither does he. You walk down twelve flights of stairs side by side without a single word.',
                ),
              ],
              effects: { evidence: 2, nerve: 1, trustTobi: -1 },
            },
          ),
        ],
      ),

      scene(
        'ff_tobi_truth',
        'fourth_floor_server_room',
        [
          say(
            'tobi',
            'sad',
            "Obiano paid my mother's hospital bills last year. Eleven million naira. He said it was a gift.",
          ),
          say(
            'tobi',
            'sad',
            "Last week he said I could pay it back by telling him who opens the dormant logs. That's it. Just names.",
          ),
          say(
            'tobi',
            'angry',
            "I haven't told him your name. I swear to God I haven't. That's why he's asking.",
          ),
          n(
            'He turns the phone around so you can see. Six messages from "O." He has answered none of them.',
          ),
        ],
        [
          choice(
            'trust_tobi',
            "Believe him. Tell him you'll get out of this together.",
            'ff_escape',
            {
              then: [
                say(
                  'zainab',
                  'normal',
                  "I believe you. We'll get out of this together.",
                ),
                say('tobi', 'sad', 'Together. Okay.'),
                n('He deletes all six messages in front of you.'),
              ],
              effects: { trustTobi: 3 },
              set: { tobiConfessed: 1 },
            },
          ),
          choice(
            'doubt_tobi',
            'Take the folder. "We\'ll see, Tobi."',
            'ff_escape',
            {
              then: [
                say('zainab', 'normal', "We'll see, Tobi."),
                n('He nods, as if he expected nothing more.'),
              ],
              effects: { trustTobi: -1, nerve: 1 },
              set: { tobiConfessed: 1 },
            },
          ),
        ],
      ),

      scene(
        'ff_home',
        'yaba_flat_night',
        [
          n(
            'Your flat in Yaba. Third floor, no lift, a neighbour who plays gospel music at volume eleven.',
          ),
          n(
            'The door is locked, the way you left it. But your laptop is open on the table, and you closed it this morning. You always close it.',
            { effect: 'pulse' },
          ),
          n('Your phone rings. A number with no caller ID.'),
          say('funmi', 'sad', "Zee. Don't say my name.", { phone: true }),
          say(
            'funmi',
            'normal',
            "They're checking who opened the dormant pool today. Tell me it wasn't you.",
            { phone: true },
          ),
          say('zainab', 'shocked', 'Where are you? Are you safe?'),
          say(
            'funmi',
            'sad',
            "I'm safe as long as I stay gone. Listen. It isn't theft, Zee. It isn't stealing. It's hiding.",
            { phone: true },
          ),
          n('The line goes dead.', { effect: 'glitch' }),
        ],
        'ff_morning',
      ),

      scene(
        'ff_escape',
        'bridge_car_night',
        [
          n(
            'Midnight. You are on the bridge, the lagoon black on both sides, when the same headlights pass the same streetlight behind you for the third time.',
            {
              variants: [
                {
                  condition: is('suleAlly', 1),
                  text: 'Midnight. Baba Sule showed you the CCTV: Funmi walked out of the loading bay at 2:30 a.m. Monday, between two men, alive and angry. Now you are on the bridge, and the same headlights have been behind you for three exits.',
                },
              ],
            },
          ),
          n('A black SUV. No plates you can read.'),
          n('Your heart is going so hard you can feel it in your teeth.'),
        ],
        [
          choice(
            'keep_driving',
            "Keep driving. Eyes on the mirror. Don't give them a reason.",
            'ff_morning',
            {
              then: [
                n(
                  "You keep both hands on the wheel and your speed exactly on the limit. At the Adekunle exit, the SUV turns off. You don't feel any better.",
                ),
              ],
              effects: { nerve: 1 },
            },
          ),
          choice(
            'call_halima',
            "Call the number on Agent Halima's card.",
            'ff_morning',
            {
              then: [
                say(
                  'halima',
                  'normal',
                  "Keep driving. Don't go home. Go to the Eko Hotel car park and sit under the lights. I'm sending someone.",
                ),
                n(
                  'You sit under the lights until 3 a.m., watching every car that comes in.',
                ),
              ],
              condition: is('halimaCard', 1),
              set: { toldHalima: 1 },
              effects: { evidence: 1 },
            },
          ),
          gemChoice(
            'lose_them',
            'Swing off at the last second and lose them in the Lekki toll traffic.',
            'ff_morning',
            20,
            {
              then: [
                n(
                  'You swing across two lanes at the last second, into the Lekki toll queue, between a trailer and a danfo. By the time the SUV turns around, you are three hundred cars away.',
                ),
              ],
              effects: { nerve: 2, suspicion: -1 },
            },
          ),
        ],
      ),

      scene(
        'ff_morning',
        'payvault_gate_morning',
        [
          n('Tuesday, 7:55 a.m. PayVault Tower.'),
          n('Your badge works. The guard waves you in.', {
            variants: [
              {
                condition: atLeast('suspicion', 5),
                text: 'Your badge flashes red. The guard looks at his screen, then at you, then makes a phone call with his back turned. "Small system issue, madam. Go in."',
              },
            ],
          }),
          n(
            "Funmi's desk has a new person at it. A young man with a lanyard that says ACQUISITIONS.",
          ),
          n(
            'In your inbox: an email from the CEO\'s office. "Mr. Obiano would like to invite you to lunch on Friday. Just a chat about your future."',
          ),
          n(
            'Everything you have is on your phone, your keychain and in your head.',
            {
              variants: [
                {
                  condition: atLeast('evidence', 4),
                  text: "Everything you have: the logs, the whiteboard, the scarf, and the names. It is enough to start a fire. You are not sure yet whether you'd be standing in it.",
                },
              ],
            },
          ),
        ],
        [
          choice(
            'go_halima',
            'Leave. Go straight to Agent Halima.',
            'ff_end_whistle',
            {
              condition: any(is('halimaCard', 1), is('toldHalima', 1)),
              set: { path: 1 },
            },
          ),
          choice(
            'stay_inside',
            'Sit down. Smile. Accept the lunch. Play the long game.',
            'ff_end_inside',
            { set: { path: 2 } },
          ),
          choice(
            'leak',
            'Send everything to the press. Tonight. At 3:14.',
            'ff_end_leak',
            { condition: atLeast('evidence', 3), set: { path: 3 } },
          ),
        ],
      ),

      scene(
        'ff_end_whistle',
        'tower_lobby',
        [
          n(
            "You walk out of the tower without looking back. You don't take the lift. You take the stairs, all twelve flights, because you need to feel your own legs moving.",
          ),
          say('halima', 'normal', 'Sit down, Zainab. Start with 3:14.'),
          n("When you're done, Halima is quiet for a long time."),
          say(
            'halima',
            'sad',
            'The account at the end of all that money. Lekki Horizon. It belongs to a man who is going to be on a ballot next year.',
          ),
          say(
            'halima',
            'normal',
            'You understand what that means? This is not a fraud case anymore. Now you need protection.',
          ),
        ],
        { chapterEnd: 'ff2_title' },
      ),

      scene(
        'ff_end_inside',
        'payvault_open_office',
        [
          n(
            'You reply to the CEO\'s office: "Thank you. I would be honoured."',
          ),
          n(
            'You eat lunch at your desk. You laugh at a joke from Acquisitions. You do not look at the ceiling.',
          ),
          n('At 3:14 a.m., in your dark bedroom, your phone buzzes once.'),
          n(
            'A message from a number with no name. "Good girl. Keep smiling. — F."',
            { effect: 'glitch' },
          ),
          n('Funmi. Or someone who wants you to think so.'),
        ],
        { chapterEnd: 'ff2_title' },
      ),

      scene(
        'ff_end_leak',
        'yaba_flat_night',
        [
          n(
            "3:14 a.m. You attach everything. Logs, photos, the contracts, a transcript of the voice note with Funmi's name taken out.",
          ),
          n(
            'Three journalists. One anonymous account with two million followers. You press send before you can think about it.',
          ),
          n('By 7 a.m., #PayVault is the top trend in Nigeria.'),
          n(
            'By 8 a.m., someone is knocking on your door. Polite. Patient. Not stopping.',
            { effect: 'shake' },
          ),
        ],
        { chapterEnd: 'ff2_title' },
      ),
    ],
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
