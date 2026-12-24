// src/stories/owambeSeason2.ts
//
// "Owambe Season, Part 2: Detty December". Romantic comedy, Lagos and Enugu.
//
// Ada & Co. is the most wanted planner in Lagos after the wedding of the
// year. Afrobeats star JJ Kalu is marrying Nollywood actress Ifeoma Daniels:
// a white wedding in Lagos, a traditional wedding in Enugu, and a rival
// planner, Simi Lawson of Ivory Events, who wants Ada finished.
//
// Twists: clause 14 (Mummy's 51%, or the landlord's sale); Simi is Grace's
// daughter; Lagos Gist was always Simi's; Dapo is her man inside; the unknown
// number signing off "Regards." is Grace, trying to stop her own daughter.
// Romance: Ada with Kelechi or Damola (carried over from Part 1); Chioma and
// Tunde, JJ's head of security, who never laughs.

import {
  choice,
  defineStory,
  gemChoice,
  is,
  atLeast,
  n,
  outfit,
  say,
  scene,
  titleCard,
  wardrobe,
  branch,
  not,
} from './dsl';
import { chapter2 } from './owambeSeason2/ch2';
import { chapter3 } from './owambeSeason2/ch3';
import { chapter4 } from './owambeSeason2/ch4';
import { chapter5 } from './owambeSeason2/ch5';
import { chapter6 } from './owambeSeason2/ch6';

const office = (v: number) => is('office', v);
const heart = (v: number) => is('heart', v);
const lost = is('lostPitch', 1);

export const owambeSeason2 = defineStory(
  {
    id: 'owambe-season-2',
    title: 'Owambe Season, Part 2: Detty December',
    tagline: 'New money. New rival. Same Ada.',
    synopsis:
      'After the wedding of the year, everybody in Lagos wants Ada & Co. Afrobeats star JJ Kalu is marrying Nollywood actress Ifeoma Daniels, ' +
      'with a white wedding in Lagos and a traditional wedding in Enugu. But a rival planner wants the job, the company and Ada herself out of the way. ' +
      'And somebody keeps texting Ada warnings, always signed "Regards."',
    genre: ['Romance', 'Comedy', 'Drama'],
    coverImage: 'cover',
    estimatedPlayTime: 35,
    matureContent: false,
    protagonist: 'ada',
    chapters: [
      {
        number: 1,
        title: 'New Money',
        startSceneId: 'dd1_title',
        teaser: 'A new office, a celebrity wedding, and a rival in white.',
      },
      {
        number: 2,
        title: 'The Two Mothers',
        startSceneId: 'dd2_title',
        teaser:
          'Enugu wants tradition. Lagos wants content. Somebody wants your venue.',
      },
      {
        number: 3,
        title: 'Content',
        startSceneId: 'dd3_title',
        teaser: 'A leaked video, clause 14, and a photo of Femi at 1 a.m.',
      },
      {
        number: 4,
        title: 'Godmother',
        startSceneId: 'dd4_title',
        teaser: 'Who is Simi Lawson? Not who she says she is.',
      },
      {
        number: 5,
        title: 'Enugu',
        startSceneId: 'dd5_title',
        teaser:
          'Eight hours on the road, a black Prado, and the truth about Femi.',
      },
      {
        number: 6,
        title: 'Igba Nkwu',
        startSceneId: 'dd6_title',
      },
    ],
    transition: {
      type: 'dream',
      duration: 2400,
      colors: { primary: '#B71C3A', secondary: '#F9A825', accent: '#FFD54F' },
      title: 'Owambe Season, Part 2',
    },
    // Reads the reader's Part 1 ending, if they finished it.
    continues: {
      storyId: 'owambe-season',
      carry: ({ stats, endingScene }) => ({
        office: stats.business === 1 ? 1 : 2,
        partner: 1, // Chioma is a partner in Part 2 either way
        heart:
          endingScene === 'ow6_end_kelechi'
            ? 1
            : endingScene === 'ow6_end_damola'
            ? 2
            : 3,
        romanceKelechi: Math.min(stats.romanceKelechi ?? 0, 6),
        romanceDamola: Math.min(stats.romanceDamola ?? 0, 6),
        reputation: Math.min(stats.reputation ?? 0, 6),
        composure: Math.min(stats.composure ?? 0, 4),
        drones: stats.bigPitch === 1 ? 1 : 0,
        stormPlan: stats.plan ?? 0,
      }),
    },

    stats: [
      {
        id: 'romanceKelechi',
        label: 'Kelechi',
        color: '#E57373',
        icon: 'heart',
        hud: true,
        description: 'Ada and Kelechi.',
      },
      {
        id: 'romanceDamola',
        label: 'Damola',
        color: '#FF8A65',
        icon: 'flame',
        hud: true,
        description: 'Ada and Damola.',
      },
      {
        id: 'romanceTunde',
        label: 'Tunde',
        color: '#64B5F6',
        icon: 'heart',
        hud: true,
        description: 'Chioma and Tunde, the man who never laughs.',
      },
      {
        id: 'reputation',
        label: 'Reputation',
        color: '#FFD54F',
        icon: 'star',
        hud: true,
        description: "Ada & Co.'s name in Lagos.",
      },
      {
        id: 'composure',
        label: 'Composure',
        color: '#81D4FA',
        icon: 'shield',
        hud: true,
        initial: 2,
        description: 'How well Ada keeps her head when everything is on fire.',
      },
      {
        id: 'carried',
        label: 'Finished Part 1',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'office',
        label: 'The office',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          "1 Victoria Island (Mummy's money), 2 a plaza office in Yaba",
      },
      {
        id: 'partner',
        label: 'Chioma is a partner',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'heart',
        label: "Ada's heart",
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Kelechi, 2 Damola, 3 her work',
      },
      {
        id: 'signedDapo',
        label: "Dapo's papers",
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '0 kept them unsigned, 1 signed, 2 Chioma read them and he took them back',
      },
      {
        id: 'trustGrace',
        label: 'Listened to the unknown number',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'pitchLook',
        label: 'What Ada wore to the pitch',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 white suit, 2 ankara jumpsuit',
      },
      {
        id: 'drones',
        label: 'Part 1 had the drone show',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'stormPlan',
        label: 'Part 1 storm plan',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 indoors, 2 tents, 3 umbrellas in the rain',
      },
      {
        id: 'pitch',
        label: 'How Ada won the pitch',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 Ifeoma, 2 the fans, 3 cameras down for the wine, 4 mood board',
      },
      {
        id: 'mrsDaniels',
        label: 'Won over Mrs. Daniels',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'venue',
        label: 'The new venue',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Mummy, 2 Kelechi, 3 Damola, 4 Chioma',
      },
      {
        id: 'passwords',
        label: 'Changed the passwords',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'leak',
        label: 'How Ada handled the leak',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Ifeoma spoke, 2 statement, 3 take-down',
      },
      {
        id: 'calledNumber',
        label: 'Called the unknown number',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'warnedTunde',
        label: 'Warned Tunde about the Prado',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'chiomaKiss',
        label: 'Chioma kissed Tunde',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'chiomaLook',
        label: 'What Chioma wore to dinner',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 coral wrap, 2 gold two-piece',
      },
      {
        id: 'emptyChair',
        label: "Promised Mr. Daniels' chair",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'unfilmed',
        label: 'Gave Ifeoma her unfilmed moment',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Tunde, 2 JJ, 3 umbrellas',
      },
      {
        id: 'showdown',
        label: 'How Simi was stopped',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Ada took the mic, 2 Mummy, 3 pulled the plug',
      },
      {
        id: 'femi',
        label: 'What Tolani did about Femi',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 forgave him, 2 made him tell Mummy',
      },
      {
        id: 'look',
        label: 'What Ada wore to the Igba Nkwu',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'proposal',
        label: 'Kelechi proposed',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'stake',
        label: 'The 51%',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 back to Ada, 2 Mummy kept it',
      },
      {
        id: 'lostPitch',
        label: 'Ada lost the JJ contract',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'enuguDeal',
        label: 'Kunle signed: Enugu stays camera-free',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'tobiStays',
        label: 'Tobi stayed',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'fatherPlan',
        label: "How JJ's father was brought home",
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          "1 Mrs. Daniels' letter, 2 JJ called him, 3 his mother Uloma",
      },
    ],

    characters: {
      ada: {
        id: 'ada',
        name: 'Ada',
        playable: true,
        role: 'Ada Nwosu, 29. Owner of Ada & Co. Events. The most wanted planner in Lagos, as of six weeks ago.',
        intro:
          'You are Ada Nwosu. Six weeks ago you planned the wedding of the year. Now every bride in Lagos wants you, and you have never been this busy, or this scared.',
        outfits: {
          white_suit: {
            id: 'white_suit',
            name: 'White power suit',
            description:
              'A sharp white trouser suit with gold buttons. You mean business, and so does the tailoring.',
          },
          ankara_jumpsuit: {
            id: 'ankara_jumpsuit',
            name: 'Ankara jumpsuit',
            description:
              'A wide-leg ankara jumpsuit in red and gold. Yaba made, Yaba proud.',
          },
          george_blouse: {
            id: 'george_blouse',
            name: 'George and lace',
            description:
              'A wine-red george wrapper, a white lace blouse and a short coral necklace. Respectful. Igbo. Correct.',
          },
          ankara_gown: {
            id: 'ankara_gown',
            name: 'Ankara ball gown',
            description:
              'A full-skirted ankara gown in emerald and gold. Every camera will find you.',
          },
          coral_queen: {
            id: 'coral_queen',
            name: 'Coral queen',
            description:
              "Ivory lace, a tall wine ichafu headtie and layers of real coral beads. You look like the bride's favourite aunty. The rich one.",
          },
        },
      },
      chioma: {
        id: 'chioma',
        name: 'Chioma',
        playable: true,
        role: "Chioma, Ada's best friend and, now, partner. Loud, loyal, fluent in Pidgin and gossip.",
        intro:
          'You are Chioma. Partner at Ada & Co., officially. Best friend, bodyguard and head of gossip, unofficially. Five foot one, and not afraid of anybody.',
        outfits: {
          coral_wrap: {
            id: 'coral_wrap',
            name: 'Coral wrap dress',
            description:
              'A coral wrap dress and gold hoops. Cute. Easy. Says "I did not try too hard." You tried very hard.',
          },
          gold_two_piece: {
            id: 'gold_two_piece',
            name: 'Gold two-piece',
            description:
              'A gold sequin crop top and matching skirt. Subtle as a generator at 2 a.m.',
          },
        },
      },
      mummy: {
        id: 'mummy',
        name: 'Mrs. Adebayo-Coker',
        role: 'Mrs. Remi Adebayo-Coker. Ikoyi royalty, investor, and the most frightening woman in Lagos.',
      },
      tolani: {
        id: 'tolani',
        name: 'Tolani',
        role: 'Tolani Adebayo-Coker, 27. The bride from Part 1. Barely two months married to Femi.',
        outfits: {
          heartbroken: {
            id: 'heartbroken',
            name: 'Black hoodie, no makeup',
            description:
              'The night the Femi photos go up: an old black hoodie, no makeup, sunglasses at night.',
          },
        },
      },
      kelechi: {
        id: 'kelechi',
        name: 'Kelechi',
        role: 'Kelechi Okafor, 31. Back from London for good. His family is from Enugu.',
      },
      damola: {
        id: 'damola',
        name: 'Damola',
        role: 'Damola Bankole, 32. Chef-owner of Smoke & Pepper, now in Lekki.',
      },
      bisola: {
        id: 'bisola',
        name: 'Aunty Bisola',
        role: "Tolani's aunt. Gold kaftans, sunglasses indoors, and newly fond of Ada. Allegedly.",
      },
      grace: {
        id: 'grace',
        name: 'Grace',
        role: "Grace Oyebanji. Mrs. Adebayo-Coker's PA for twenty-eight years, until Ada exposed her.",
      },
      jj: {
        id: 'jj',
        name: 'JJ',
        role: 'Jaiye "JJ" Kalu, 30, born Chijioke Kalu. Afrobeats star. Forty million followers, zero patience.',
      },
      ifeoma: {
        id: 'ifeoma',
        name: 'Ifeoma',
        role: 'Ifeoma Daniels, 28. Nollywood actress. The calmest person in any room, and the sharpest.',
        outfits: {
          igba_nkwu: {
            id: 'igba_nkwu',
            name: 'Igba Nkwu attire',
            description:
              'A wine-red velvet george wrapper and blouse, rows of coral beads and a coral crown.',
          },
        },
      },
      simi: {
        id: 'simi',
        name: 'Simi Lawson',
        role: 'Simi Lawson, 33. Founder of Ivory Events, Lekki. Always in white. Always smiling.',
      },
      tunde: {
        id: 'tunde',
        name: 'Tunde',
        role: "Tunde Bakare, 34. JJ's head of security. Ex-army. Has never been seen to laugh.",
      },
      dapo: {
        id: 'dapo',
        name: 'Dapo',
        role: "Dapo Adebayo, 35. Mrs. Adebayo-Coker's nephew. A lawyer. Very helpful. Very, very helpful.",
      },
      mrsdaniels: {
        id: 'mrsdaniels',
        name: 'Mrs. Daniels',
        role: "Mrs. Ngozi Daniels, Ifeoma's mother. A retired headmistress from Enugu. Has never lost an argument.",
      },
      femi: {
        id: 'femi',
        name: 'Femi',
        role: "Femi Adeyemi, 30. Tolani's husband. Quiet, kind, and hiding something.",
      },
      kunle: {
        id: 'kunle',
        name: 'Kunle',
        role: "Kunle Ojo, 40. JJ's manager. Counts everything, trusts nothing.",
      },
      tobi: {
        id: 'tobi',
        name: 'Tobi',
        role: 'Tobi Ajayi, 24. Ada & Co. coordinator. The best list-maker in Lagos.',
      },
      sunday: {
        id: 'sunday',
        name: 'Sunday',
        role: 'Sunday, 19. The Ada & Co. errand boy. Carries chairs, fixes everything, fears nothing.',
      },
      chiefkalu: {
        id: 'chiefkalu',
        name: 'Chief Kalu',
        role: "Chief Okechukwu Kalu, 66. JJ's father. A timber merchant and church elder in Enugu. He has not spoken to his son in six years.",
      },
      uloma: {
        id: 'uloma',
        name: 'Mama Uloma',
        role: "Mrs. Uloma Kalu, 60. JJ's mother. Sends him a text every Sunday. He never replies.",
      },
      obinna: {
        id: 'obinna',
        name: 'Uncle Obinna',
        role: "Obinna Daniels, 70. The eldest brother of Ifeoma's late father, Emeka. He speaks for the umunna.",
      },
    },

    endings: {
      'the-proposal': {
        id: 'the-proposal',
        title: 'The Proposal',
        description:
          'Under the Enugu stars, with his whole family pretending not to watch, Kelechi finally took the ring out of his pocket. Four years late. Exactly on time.',
      },
      'table-one': {
        id: 'table-one',
        title: 'Table One',
        description:
          'Eight hundred plates, eight hours of road and one argument about pepper later, you and Damola sat down at table one together. Detty December had only just begun.',
      },
      'queen-of-december': {
        id: 'queen-of-december',
        title: 'Queen of December',
        description:
          "JJ and Ifeoma's wedding was the most watched in Nigerian history, and every credit said Ada & Co. Lagos, consider yourself planned.",
        variants: [
          {
            condition: is('stake', 1),
            text: "JJ and Ifeoma's wedding was the most watched in Nigerian history. And Ada & Co. belongs to Ada again: all of it, every last percent.",
          },
        ],
      },
    },

    unlocks: [
      {
        id: 'regards',
        name: 'Regards.',
        icon: '✉️',
        description:
          'You listened to the unknown number. It was right every time.',
        condition: atLeast('trustGrace', 3),
      },
      {
        id: 'tunde_laughed',
        name: 'He Laughed',
        icon: '😂',
        description: 'Chioma made Tunde Bakare laugh. In public. On camera.',
        condition: atLeast('romanceTunde', 5),
      },
      {
        id: 'mrs_daniels',
        name: 'Nne Approves',
        icon: '👑',
        description: 'Mrs. Ngozi Daniels called you "my daughter". Once.',
        condition: is('mrsDaniels', 1),
      },
      {
        id: 'the_ring',
        name: 'The Ring, Finally',
        icon: '💍',
        description: 'Four years in his pocket. One question under the stars.',
        condition: is('proposal', 1),
      },
      {
        id: 'all_yours',
        name: 'One Hundred Percent',
        icon: '🏢',
        description: 'Ada & Co. belongs to Ada again.',
        condition: is('stake', 1),
      },
    ],
  },
  {
    1: [
      titleCard('dd1_title', 'cover', 'CHAPTER 1', 'NEW MONEY', 'dd1_route', {
        pov: 'ada',
      }),

      // ── Did they play Part 1? ───────────────────────────────────────────────
      scene(
        'dd1_route',
        'cover',
        [n('Lagos. December. The city is already dressed for the party.')],
        {
          branches: [branch(is('carried', 1), 'dd1_open')],
          otherwise: 'dd1_recap1',
        },
      ),

      scene(
        'dd1_recap1',
        'cover',
        [
          n('Previously, in Owambe Season, Part 1...'),
          n(
            "Ada Nwosu saved the wedding of the year. She caught the thief: Grace, Mrs. Adebayo-Coker's PA for twenty-eight years. And Mrs. Adebayo-Coker offered to invest fifty million naira in Ada & Co.",
          ),
        ],
        [
          choice(
            'took_money',
            'Ada took the money. Hello, Victoria Island.',
            'dd1_recap2',
            {
              set: { office: 1, partner: 1 },
            },
          ),
          choice(
            'built_it',
            'Ada said no. She is building it herself.',
            'dd1_recap2',
            {
              set: { office: 2, partner: 1 },
            },
          ),
        ],
      ),

      scene(
        'dd1_recap2',
        'cover',
        [
          n(
            'And somewhere in all that, two men were waiting for an answer: Kelechi, the ex who came back from London, and Damola, the chef with the best jollof in Lagos.',
          ),
        ],
        [
          choice('kelechi', 'Ada chose Kelechi.', 'dd1_open', {
            set: { heart: 1 },
            effects: { romanceKelechi: 3 },
          }),
          choice('damola', 'Ada chose Damola.', 'dd1_open', {
            set: { heart: 2 },
            effects: { romanceDamola: 3 },
          }),
          choice(
            'nobody',
            'Ada chose her company. The men can wait.',
            'dd1_open',
            { set: { heart: 3 } },
          ),
        ],
      ),

      // ── The new office ─────────────────────────────────────────────────────
      scene(
        'dd1_open',
        'vi_office_morning',
        [
          n(
            'Victoria Island. Eleventh floor. Glass from the floor to the ceiling, the lagoon shining below like a promise.',
            {
              variants: [
                {
                  condition: office(2),
                  text: 'Yaba. Second floor of a plaza on Herbert Macaulay Way, above a pharmacy and a phone shop. Two rooms, a real door with a real lock, and a landlord who actually picks up when you call.',
                },
              ],
            },
          ),
          n(
            "The sign on the door says ADA & CO. EVENTS. The Co. used to be Chioma and a borrowed generator. Now it is Chioma and five new permanent staff: a receptionist, an accountant, two planners, Bolu and Tobi, and Sunday, the errand boy who can round up twenty loading boys in ten minutes whenever a truck needs offloading. Plus a coffee machine Chioma doesn't trust.",
            {
              variants: [
                {
                  condition: office(2),
                  text: 'The sign on the door says ADA & CO. EVENTS. The Co. used to be Chioma and a borrowed generator. Now it is Chioma and four new permanent staff, paid for with every naira the wedding brought in: an accountant, two planners, Bolu and Tobi, and Sunday, the errand boy who can round up twenty loading boys in ten minutes whenever a truck needs offloading.',
                },
              ],
            },
          ),
          n(
            'Six weeks since the wedding of the year. Your phone has not stopped ringing since.',
          ),
          n('The door bangs open. Some things never change.', {
            effect: 'shake',
          }),
          say(
            'chioma',
            'shocked',
            'Ada. Ada! Put down that coffee. Are you sitting? Sit down.',
          ),
          say(
            'ada',
            'confused',
            'Chioma, it is eight in the morning. Who is getting married?',
          ),
          say('chioma', 'happy', 'JJ.'),
          say(
            'ada',
            'shocked',
            'JJ? "Gbemisoke" JJ? Forty-million-followers JJ?',
          ),
          say(
            'chioma',
            'happy',
            "The same. He is marrying Ifeoma Daniels. The actress! White wedding in Lagos, traditional wedding in Enugu, and his manager wants to meet us. Today. Four o'clock. Banana Island.",
          ),
          say(
            'chioma',
            'normal',
            'One small thing. They are also meeting Ivory Events.',
          ),
          say('ada', 'normal', 'Ivory Events?'),
          say(
            'chioma',
            'angry',
            "Simi Lawson. Lekki's favourite planner. Always in white, always smiling, and she has stolen two of our brides this month with prices that do not make sense.",
          ),
          n('Somebody knocks politely on the open door.'),
          n(
            'A tall man in a navy suit, glasses, a leather folder held like a hymn book. Mrs. Adebayo-Coker\'s nephew, Dapo. He manages the books for "Aunty Remi\'s investment".',
            {
              variants: [
                {
                  condition: office(2),
                  text: "A tall man in a navy suit, glasses, a leather folder held like a hymn book. Dapo, Mrs. Adebayo-Coker's nephew. You said no to her fifty million, so Mrs. Adebayo-Coker found another way to help: when you moved into the new office, she insisted her lawyer nephew draft your lease. Free of charge, she said. Family, she said. You could not refuse her twice.",
                },
              ],
            },
          ),
          say(
            'dapo',
            'happy',
            'Good morning, ladies. Small paperwork. Very routine. Sign here, here and here, and I will be out of your way.',
          ),
          n(
            'You remember the message that woke you at 6:02 this morning. Unknown number. You thought it was spam.',
            { effect: 'pulse' },
          ),
          n(
            '"Dapo will bring you papers today. Don\'t sign anything he gives you. Regards."',
          ),
          n(
            "How does a stranger know Dapo's diary better than you do? You look up. Dapo is smiling at you, pen held out.",
          ),
        ],
        [
          choice(
            'read_first',
            'Smile, take the folder, and say you will read it tonight.',
            'dd1_heart_route',
            {
              then: [
                say(
                  'ada',
                  'happy',
                  'Thank you, Dapo. Leave it with me. I will read it properly tonight.',
                ),
                say(
                  'dapo',
                  'normal',
                  'Of course. Of course. Only, Aunty Remi wanted it today...',
                ),
                say('ada', 'normal', 'Then Aunty Remi can call me.'),
                n('He leaves the folder. He does not leave the smile.'),
                say(
                  'chioma',
                  'normal',
                  'Who sends a warning and signs it "Regards"? Which kind of villain has manners?',
                ),
              ],
              effects: { trustGrace: 1, composure: 1 },
            },
          ),
          choice(
            'sign',
            "It's from Mummy's family. Sign it and get on with the day.",
            'dd1_heart_route',
            {
              then: [
                n(
                  'You sign here, here and here. Dapo blows on the ink like it is hot food.',
                ),
                say(
                  'dapo',
                  'happy',
                  'Perfect. Aunty Remi will be very pleased.',
                ),
                n(
                  'He leaves. You look at the text again. "Regards." Probably a prank. Probably.',
                ),
                say(
                  'chioma',
                  'normal',
                  'Ada, who sends a warning and signs it "Regards"?',
                ),
              ],
              set: { signedDapo: 1 },
              effects: { reputation: 1 },
            },
          ),
          choice(
            'chioma_reads',
            'Hand it to Chioma. She reads contracts like gossip: every word.',
            'dd1_heart_route',
            {
              then: [
                n(
                  'Chioma reads the first page with her lips moving. Then the second page. Then she looks at Dapo over the top of it.',
                ),
                say(
                  'chioma',
                  'normal',
                  'Mr. Dapo. Why is this one long English hiding inside small letters at the bottom?',
                ),
                say(
                  'dapo',
                  'happy',
                  'Standard clauses! Standard. I will come back another day.',
                ),
                n('He takes the folder with him. Interesting.'),
              ],
              set: { signedDapo: 2 },
              effects: { trustGrace: 1 },
            },
          ),
        ],
        {
          backgroundVariants: [
            { condition: office(2), background: 'yaba_bank_office' },
          ],
        },
      ),

      // ── Ada's heart ───────────────────────────────────────────────────────
      scene(
        'dd1_heart_route',
        'vi_office_morning',
        [
          n(
            'By noon, the pitch is on your laptop and Dapo is out of your hair. You need one hour of peace.',
          ),
        ],
        {
          branches: [
            branch(heart(1), 'dd1_kelechi'),
            branch(heart(2), 'dd1_damola'),
          ],
          otherwise: 'dd1_single',
        },
        {
          backgroundVariants: [
            { condition: office(2), background: 'yaba_bank_office' },
          ],
        },
      ),

      scene(
        'dd1_kelechi',
        'kelechi_flat',
        [
          n(
            "Kelechi's new flat in Ikoyi. Lunch, he said. He has burnt the plantain. He is pretending he meant to.",
          ),
          say(
            'kelechi',
            'happy',
            'It is called "caramelised". It is very popular in London.',
          ),
          say('ada', 'happy', 'It is called "black", Kelechi.'),
          n(
            'He laughs and pushes the plate away. His jacket is on the chair. In the pocket, the shape of a small square box. The same box he has carried for four years.',
          ),
          say(
            'kelechi',
            'normal',
            'My mother keeps asking when she will meet you properly. She is in Enugu for Christmas. The whole family is.',
          ),
          say(
            'ada',
            'shocked',
            "Enugu? Kelechi, JJ's traditional wedding is in Enugu.",
          ),
          say(
            'kelechi',
            'happy',
            'Then my mother will finally see you at work. God help us all.',
          ),
        ],
        [
          choice(
            'ask_ring',
            'Glance at the jacket. "Is that what I think it is?"',
            'dd1_dress',
            {
              then: [
                say('ada', 'normal', 'Kelechi. Your jacket pocket.'),
                say('kelechi', 'confused', 'What about it?'),
                say(
                  'ada',
                  'happy',
                  'Nothing. Only that it has been the same shape for four years.',
                ),
                n('He goes very still. Then he smiles, the slow one.'),
                say(
                  'kelechi',
                  'happy',
                  'When I ask, you will know. You will not need to look at any pocket.',
                ),
              ],
              effects: { romanceKelechi: 1 },
            },
          ),
          choice(
            'tease',
            'Steal his plate and eat the burnt plantain anyway.',
            'dd1_dress',
            {
              then: [
                n(
                  'You pull the plate back and eat every black piece, looking him in the eye.',
                ),
                say(
                  'kelechi',
                  'happy',
                  'This is why I came back from London. This exact nonsense.',
                ),
              ],
              effects: { romanceKelechi: 1, composure: 1 },
            },
          ),
          gemChoice(
            'balcony',
            'Put on his old highlife playlist and dance with him on the balcony.',
            'dd1_dress',
            15,
            {
              then: [
                n(
                  'Victor Olaiya on his phone. Lagos traffic below. He is still a terrible dancer. You do not care at all.',
                ),
                say(
                  'kelechi',
                  'happy',
                  'Ada Nwosu. Every December, this. Promise me.',
                ),
                say('ada', 'happy', 'Every December.'),
              ],
              effects: { romanceKelechi: 2 },
            },
          ),
        ],
      ),

      scene(
        'dd1_damola',
        'smoke_pepper_lekki',
        [
          n(
            'Smoke & Pepper, Lekki. Lunch rush. Damola is shouting at a pot of ofada stew like it owes him money.',
          ),
          say(
            'damola',
            'angry',
            'Too much salt! Who salted this? Was it you, Ada? You are a spy.',
          ),
          say('ada', 'happy', 'I have been here for twenty seconds.'),
          say('damola', 'happy', 'Twenty seconds is enough for a good spy.'),
          n(
            'He pulls you into the cold room, the only quiet place in the building, and kisses your forehead like it is the most normal thing in the world.',
          ),
          say(
            'damola',
            'normal',
            'Strange thing this morning. A woman came in, all in white. Says she invests in restaurants. Ivory something. She wants to put money into Smoke & Pepper.',
          ),
          say('ada', 'shocked', 'Ivory Events? Simi Lawson?'),
          say('damola', 'confused', 'That was the name. You know her?'),
          say('ada', 'normal', "I am pitching against her at four o'clock."),
        ],
        [
          choice(
            'warn',
            '"Don\'t take her money until I find out who she is."',
            'dd1_dress',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Damola. Please. Do not take her money until I know who she is.',
                ),
                say(
                  'damola',
                  'normal',
                  'I have not said yes to anybody. Except you.',
                ),
              ],
              effects: { romanceDamola: 1 },
            },
          ),
          choice(
            'trust_him',
            '"It\'s your restaurant. Do what is right for it."',
            'dd1_dress',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'It is your restaurant. Do what is right for Smoke & Pepper.',
                ),
                say(
                  'damola',
                  'happy',
                  'See? This is why I keep you. You do not try to cook in my kitchen.',
                ),
              ],
              effects: { romanceDamola: 1, composure: 1 },
            },
          ),
          gemChoice(
            'feed_me',
            'Make him sit down and let YOU cook him lunch for once.',
            'dd1_dress',
            15,
            {
              then: [
                n(
                  'You make him eggs. Just eggs. He watches you crack them like you are defusing a bomb.',
                ),
                say(
                  'damola',
                  'happy',
                  'Too much pepper. Perfect. Marry me. I am joking. I am not joking.',
                ),
              ],
              effects: { romanceDamola: 2 },
            },
          ),
        ],
      ),

      scene(
        'dd1_single',
        'vi_office_morning',
        [
          n('Two messages you have been too busy to answer.'),
          n(
            'Kelechi, last night: "Back in Lagos for good. Lunch this week? I will burn the plantain, like old times."',
          ),
          n(
            'Damola, at 5 a.m., because chefs do not sleep: "New menu tasting tonight. I need an honest mouth. Yours is the most honest in Lagos."',
          ),
          say(
            'chioma',
            'happy',
            'Two men. One December. Ada, choose wisely, or choose both and run.',
          ),
        ],
        [
          choice('kelechi', 'Reply to Kelechi.', 'dd1_dress', {
            then: [
              n(
                '"Lunch. Burn whatever you like." Three dots appear immediately. He was waiting.',
              ),
            ],
            set: { heart: 1 },
            effects: { romanceKelechi: 1 },
          }),
          choice('damola', 'Reply to Damola.', 'dd1_dress', {
            then: [
              n(
                '"Tonight. Be warned: I am very honest." He sends back a single chilli pepper.',
              ),
            ],
            set: { heart: 2 },
            effects: { romanceDamola: 1 },
          }),
          choice('neither', 'Reply to nobody. JJ first.', 'dd1_dress', {
            then: [
              say(
                'chioma',
                'happy',
                'Ada. Two fine men are texting you, and you are replying to a wedding. Your mother is in Owerri fasting for grandchildren, and you are here fasting for venues.',
              ),
            ],
            effects: { reputation: 1 },
          }),
        ],
        {
          backgroundVariants: [
            { condition: office(2), background: 'yaba_bank_office' },
          ],
        },
      ),

      // ── What to wear ────────────────────────────────────────────────────────
      wardrobe(
        'dd1_dress',
        'vi_office_morning',
        [
          n(
            'Three-thirty. Two outfits on the back of the door, both bought with money you actually had.',
          ),
          say(
            'chioma',
            'normal',
            'Simi Lawson will be in white. She is always in white. So what are we doing?',
          ),
        ],
        {
          character: 'ada',
          prompt: 'What will Ada wear to pitch to JJ and Ifeoma?',
          options: [
            outfit('white_suit', 0, {
              effects: { composure: 1 },
              set: { pitchLook: 1 },
            }),
            outfit('ankara_jumpsuit', 0, {
              effects: { reputation: 1 },
              set: { pitchLook: 2 },
            }),
          ],
        },
        'dd1_gate',
        {
          backgroundVariants: [
            { condition: office(2), background: 'yaba_bank_office' },
          ],
        },
      ),

      // ── The gate (Chioma) ───────────────────────────────────────────────────
      scene(
        'dd1_gate',
        'banana_island_gate',
        [
          n(
            'Banana Island. A gate the height of a church. Behind it, somewhere, JJ.',
          ),
          n(
            'In front of it, a wall. A wall in a black suit, with an earpiece and arms like two bags of rice.',
          ),
          say('tunde', 'normal', 'Names.'),
          say(
            'chioma',
            'happy',
            'Ada Nwosu and Chioma. Ada & Co. Events. We are expected.',
          ),
          n('He checks his tablet. He checks it again. He does not move.'),
          say(
            'tunde',
            'normal',
            'I have Ada Nwosu. I have "Chiamaka". I do not have Chioma.',
          ),
          say('chioma', 'angry', 'Chiamaka? Do I look like a Chiamaka to you?'),
          n(
            'He looks at you for a very long time. His face does absolutely nothing.',
          ),
          say('tunde', 'normal', 'Yes.'),
        ],
        [
          choice(
            'tease',
            '"If I am Chiamaka, then you are Tunde Smiles. We are both lying today."',
            'dd1_pitch',
            {
              then: [
                say(
                  'chioma',
                  'happy',
                  'Oga, if I am Chiamaka today, then you are Tunde Smiles. We are both lying.',
                ),
                say('tunde', 'normal', 'I do not smile at work.'),
                say('chioma', 'happy', 'And at home?'),
                say('tunde', 'normal', 'At home, I am also at work.'),
                say(
                  'chioma',
                  'happy',
                  'Ah. So your face has never had a day off. Sorry, Oga.',
                ),
                n(
                  'But he opens the gate. And for one second, one, the corner of his mouth moves.',
                ),
              ],
              effects: { romanceTunde: 1 },
            },
          ),
          choice(
            'proof',
            "Show him the manager's WhatsApp invitation, with your name spelt right.",
            'dd1_pitch',
            {
              then: [
                n(
                  'You hold your phone up to his face. He reads every word. Then he corrects his tablet, letter by letter.',
                ),
                say(
                  'tunde',
                  'normal',
                  'C-H-I-O-M-A. Noted. It will not happen again.',
                ),
                say('chioma', 'happy', 'See? Was that so hard?'),
                say('tunde', 'normal', 'Yes.'),
              ],
              effects: { reputation: 1 },
            },
          ),
          gemChoice(
            'pidgin',
            'Talk to him in Pidgin until he cracks.',
            'dd1_pitch',
            12,
            {
              then: [
                say(
                  'chioma',
                  'happy',
                  'Oga Tunde. Na so you dey always vex? Abeg, which village you come from wey dem no dey laugh? Dem ban am for there?',
                ),
                n(
                  'Silence. A long one. Then he turns his head away, very quickly, and coughs.',
                ),
                say('ada', 'shocked', 'Chioma. Did he just...?'),
                say(
                  'chioma',
                  'happy',
                  'He laughed. Inside. I heard it inside.',
                ),
              ],
              effects: { romanceTunde: 2 },
            },
          ),
        ],
        { pov: 'chioma' },
      ),

      // ── The pitch ───────────────────────────────────────────────────────────
      scene(
        'dd1_pitch',
        'jj_living_room',
        [
          n(
            'A living room the size of a football pitch. Platinum plaques on the walls. A grand piano nobody plays.',
          ),
          n(
            'JJ is on the sofa in a designer tracksuit that costs more than a year of your old office rent in Yaba, one leg bouncing. Beside him, perfectly still, Ifeoma Daniels.',
          ),
          say(
            'jj',
            'happy',
            'Ada! The wedding-of-the-year lady! My guy, that wedding in the storm? I watched the videos like four hundred times.',
            {
              variants: [
                {
                  condition: is('drones', 1),
                  text: 'Ada! The wedding-of-the-year lady! My guy, that drone show? I watched it like four hundred times.',
                },
                {
                  condition: is('stormPlan', 3),
                  text: 'Ada! The wedding-of-the-year lady! My guy, one thousand two hundred clear umbrellas in the rain? I watched it like four hundred times.',
                },
              ],
            },
          ),
          say(
            'ifeoma',
            'normal',
            'Seven times. He watched it seven times. Hello, Ada. Thank you for coming.',
          ),
          n(
            'The door opens behind you. A breeze of expensive perfume. White silk, white heels, a white smile.',
          ),
          say(
            'simi',
            'happy',
            "Sorry I'm late, darlings. Lagos traffic. Hello, you must be Ada. I have heard SO much about you.",
          ),
          n('She says it like she has been reading your diary.'),
          say(
            'simi',
            'happy',
            'My pitch is simple. A content wedding. Sixty cameras. Drones. A live stream to forty million fans. Every moment filmed, every tear sponsored. The wedding becomes the biggest show in Africa.',
          ),
          say('jj', 'happy', 'Forty million! You hear that, babe?'),
          say(
            'simi',
            'happy',
            'And the best part, darlings? You pay nothing. I have sponsors. A telecom, a bank and a cognac. Three hundred million naira, and they cover everything.',
          ),
          n(
            "In the corner, a man in a bucket hat looks up from his phone for the first time. Kunle, JJ's manager. He has just heard the only number that matters to him.",
          ),
          say('kunle', 'happy', 'Three hundred million. Mm. Mm-hm.'),
          n('Ifeoma says nothing. She looks at you. Your turn.'),
        ],
        [
          choice(
            'ifeoma',
            'Turn to Ifeoma. "Tell me about your mother. And Enugu."',
            'dd1_question',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Ifeoma, before cameras. Tell me about your mother. And about Enugu.',
                ),
                n(
                  'Ifeoma blinks. Nobody has asked her a question since she walked into this house.',
                ),
                say(
                  'ifeoma',
                  'sad',
                  'My father died two years ago. He wanted to carry the wine with me in our compound, in Enugu. My mother has been planning that day since I was born.',
                ),
                say(
                  'ada',
                  'normal',
                  "Then the Igba Nkwu is the wedding. Everything else is the party. We build it around your mother's compound, and we film only what she allows.",
                ),
                n("Simi's smile stays exactly where it is. Her eyes do not."),
              ],
              set: { pitch: 1 },
              effects: { reputation: 1 },
            },
          ),
          choice(
            'fans',
            'Out-pitch her: a concert-wedding with JJ performing his first dance live.',
            'dd1_question',
            {
              then: [
                say(
                  'ada',
                  'happy',
                  'Sixty cameras is nice. But JJ is not a show. JJ is the show. He sings Ifeoma down the aisle, live, a song nobody has heard. Then he releases it at midnight.',
                ),
                say('jj', 'shocked', 'Wait. Wait wait wait. A WEDDING SINGLE?'),
                n(
                  'JJ is already humming. Ifeoma looks at him, then at you, with a small, careful smile.',
                ),
              ],
              set: { pitch: 2 },
              effects: { composure: 1 },
            },
          ),
          choice(
            'cameras_down',
            'Keep calm and turn her pitch around: cameras everywhere, except for the wine.',
            'dd1_question',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Simi is right about one thing. The world will want to see this wedding. So give them Lagos: the white wedding, every camera she likes.',
                ),
                say(
                  'ada',
                  'normal',
                  'But in Enugu, when Ifeoma carries the palm wine to JJ, every camera goes down. That moment belongs to her mother.',
                ),
                n("Silence. JJ's leg stops bouncing."),
                say('ifeoma', 'normal', 'Yes. That. Exactly that.'),
                say('simi', 'happy', 'How... traditional, darling.'),
              ],
              statRequirement: { stat: 'composure', minValue: 3 },
              set: { pitch: 3 },
              effects: { reputation: 2 },
            },
          ),
          gemChoice(
            'mood_board',
            'Open the mood board you stayed up all night making for Ifeoma.',
            'dd1_question',
            20,
            {
              then: [
                n(
                  'Every slide comes from one line Ifeoma said in an interview three years ago: "My mother wore red coral when she carried the wine."',
                ),
                n(
                  'A courtyard in Enugu. Palm-wine gourds. Uli patterns painted along the walls. Red coral everywhere. And on the last slide, in big letters: NO CAMERAS FOR THE WINE.',
                ),
                say(
                  'ifeoma',
                  'sad',
                  'You read that interview? Nobody read that interview.',
                ),
                n(
                  'JJ looks at his fiancée, then at the screen, and quietly puts his phone face down.',
                ),
              ],
              set: { pitch: 4 },
              effects: { reputation: 2 },
            },
          ),
        ],
        { pov: 'ada' },
      ),

      scene(
        'dd1_question',
        'jj_living_room',
        [
          n(
            'Then Ifeoma speaks for the first time since Simi arrived. Quietly. To both of you.',
          ),
          say(
            'ifeoma',
            'normal',
            "My father's people have never met JJ. My father's elder brother, Uncle Obinna, speaks for our family now. What happens if he refuses the wine?",
          ),
          say(
            'simi',
            'happy',
            'Then we film it, darling. A family drama, live. Conflict is content. The sponsors will love it.',
          ),
          n('JJ laughs. Ifeoma does not. Everybody looks at you.'),
        ],
        [
          choice(
            'order',
            '"Then we do it in the right order: the knocking, the bride price, then the wine."',
            'dd1_door',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "In an Igbo marriage, the wine comes last. First, the groom's father and his kinsmen come and knock: iku aka. Then they settle the bride price and the list with your father's kinsmen, your umunna. Only when your uncle has accepted all of that does the bride carry the wine. Do it in that order, and nobody can refuse it.",
                ),
                n(
                  'Ifeoma looks at you as if you have handed her a glass of cold water.',
                ),
                say('jj', 'shocked', 'Wait. My father has to come?'),
                say('ifeoma', 'normal', 'Your father has to come, Jaiye.'),
                n(
                  'JJ looks at the grand piano nobody plays. "My father and I have not spoken in six years," he says, to nobody.',
                ),
              ],
              effects: { reputation: 1 },
            },
          ),
          choice(
            'ask_mother',
            '"Then we ask your mother how your uncle likes to be approached. She knows him better than any planner."',
            'dd1_door',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Then we start with your mother. She knows your uncle better than any planner in Lagos. We do it his way, not ours.',
                ),
                say('ifeoma', 'happy', 'She will like that you asked.'),
                say(
                  'jj',
                  'confused',
                  'And my side? Do I need to bring... people?',
                ),
                say(
                  'ifeoma',
                  'normal',
                  'We will talk about your father later, Jaiye.',
                ),
                n('JJ goes very quiet. For JJ, that is loud.'),
              ],
              effects: { composure: 1 },
            },
          ),
        ],
      ),

      scene(
        'dd1_door',
        'jj_living_room',
        [
          n(
            'JJ and Ifeoma go into the kitchen to decide. Simi checks her lipstick in the black lid of the piano.',
          ),
          n(
            'A hand on your elbow. Kunle, the manager, steering you towards the window like a man who has done this a thousand times.',
          ),
          say(
            'kunle',
            'normal',
            'Ada. Let me be honest, because I like you. JJ wants you. Ifeoma wants you. But I need three hundred million.',
          ),
          say(
            'kunle',
            'normal',
            "So. Say yes to Simi's sponsors. Cameras everywhere, Enugu included. Ifeoma doesn't need the details until it's done. Do that, and I walk into that kitchen and the job is yours.",
          ),
          n(
            "Through the kitchen door, you can hear Ifeoma's voice, low and certain. You cannot hear the words.",
            { effect: 'pulse' },
          ),
        ],
        [
          choice(
            'refuse',
            '"No. I don\'t make promises behind the bride\'s back."',
            'dd1_win',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'No, Kunle. Whatever I promise, I promise to her face.',
                ),
                say('kunle', 'normal', 'Your funeral.'),
                n(
                  'But when the kitchen door opens a minute later, he is the first one to look away.',
                ),
              ],
              effects: { reputation: 1 },
            },
          ),
          choice(
            'counter',
            'Counter-offer: the sponsors can have Lagos. Enugu stays dark. In writing, in front of her.',
            'dd1_win',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'The sponsors can have the white wedding. Every logo, every camera, the wedding single at midnight. But Enugu stays dark. I will put that in writing, in front of Ifeoma.',
                ),
                n('Kunle does the maths on his face. You watch him do it.'),
                say(
                  'kunle',
                  'normal',
                  '...Lagos is where the money is anyway.',
                ),
              ],
              statRequirement: { stat: 'composure', minValue: 2 },
              set: { enuguDeal: 1 },
              effects: { reputation: 2 },
            },
          ),
          choice(
            'promise',
            '"Fine. Cameras everywhere. I\'ll handle Ifeoma."',
            'dd1_lost',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Fine. Cameras everywhere. I will handle Ifeoma.',
                ),
                n('Kunle smiles. It is the smile of a man who has just won.'),
                n(
                  'Behind you, the kitchen door is open. Ifeoma is standing in it. She has heard every word.',
                  { effect: 'shake' },
                ),
                say('ifeoma', 'sad', 'You too, Ada?'),
              ],
              set: { lostPitch: 1 },
            },
          ),
        ],
      ),

      scene(
        'dd1_win',
        'jj_living_room',
        [
          n(
            "When JJ and Ifeoma come back, Ifeoma's eyes go straight to you. JJ is grinning before anybody speaks.",
          ),
          say(
            'ifeoma',
            'normal',
            "Ada. It's you. Simi, thank you. Your pitch was for his followers. Ada's was for my mother.",
          ),
          say('jj', 'happy', "And for me! I'm not sure how yet, but for me!"),
          say(
            'simi',
            'happy',
            'Of course. Congratulations, Ada. You deserve it. Truly.',
          ),
          n(
            'She shakes your hand. Her hand is cold, though it is thirty-four degrees outside.',
          ),
          say('simi', 'normal', 'Give my regards to Mrs. Adebayo-Coker.'),
          n(
            'Regards. Of course, people say "regards". Everybody says "regards".',
          ),
          n("Don't they?"),
        ],
        'dd1_end',
      ),

      scene(
        'dd1_lost',
        'jj_living_room',
        [
          say('ifeoma', 'sad', 'Simi, at least you said it to my face.'),
          n(
            'She looks at JJ. JJ looks at the floor. Kunle looks at his phone, which is how you know it is finished.',
          ),
          say(
            'jj',
            'sad',
            "Ada, my guy... I'm sorry. Sixty cameras, babe. It's decided.",
          ),
          say(
            'simi',
            'happy',
            "Don't feel bad, darling. Small companies should start with small weddings.",
          ),
          n(
            'She shakes your hand. Her hand is cold, though it is thirty-four degrees outside.',
          ),
          say('simi', 'normal', 'Give my regards to Mrs. Adebayo-Coker.'),
          n(
            'Regards. Of course, people say "regards". Everybody says "regards".',
          ),
          n("Don't they?"),
        ],
        'dd1_end',
      ),

      scene(
        'dd1_end',
        'banana_island_gate',
        [
          n('At the gate, the wall in the black suit is still on duty.'),
          say(
            'chioma',
            'happy',
            'We got the job, Oga Tunde. You will be seeing a lot more of Chiamaka.',
            { condition: not(lost) },
          ),
          n('Tunde looks at Chioma. Then, very slightly, he nods.', {
            condition: not(lost),
            variants: [
              {
                condition: atLeast('romanceTunde', 2),
                text: 'Tunde looks at Chioma. Then he says, very quietly: "Chioma. With an O." And he nods.',
              },
            ],
          }),
          say('chioma', 'shocked', 'Ada. Did that wall just nod at me?', {
            condition: not(lost),
          }),
          n(
            'In the car, you let Chioma scream for one full minute. You have the biggest wedding in Nigeria.',
            { condition: not(lost) },
          ),
          n(
            'At 9 p.m., JJ posts a story to forty million people: you and Chioma at his gate, captioned "WEDDING PLANNER SECURED 🔥 @adaandco". By ten, half of Lagos knows.',
            { condition: not(lost) },
          ),
          say(
            'chioma',
            'sad',
            'We did not get the job, Oga Tunde. You will not be seeing Chiamaka again.',
            { condition: lost },
          ),
          n(
            'Tunde looks at Chioma for a long moment. "That is a pity," he says. Then he opens the gate.',
            { condition: lost },
          ),
          say('chioma', 'shocked', 'Ada. Did that wall just say "pity"?', {
            condition: lost,
          }),
          n(
            'In the car, nobody screams. Chioma holds your hand at every traffic light from Banana Island to the Third Mainland Bridge.',
            { condition: lost },
          ),
          n(
            'At 9 p.m., JJ posts a story to forty million people: Simi in white at his piano, captioned "WEDDING PLANNER SECURED 🔥 @ivoryevents". By ten, half of Lagos knows who did not get the job.',
            { condition: lost },
          ),
          n(
            'At midnight, your phone buzzes. Same unknown number as this morning.',
            {
              effect: 'pulse',
            },
          ),
          n('"Well done today. She will not stop. Regards."', {
            variants: [
              {
                condition: lost,
                text: '"She will not stop. Not even now that she has won. Regards."',
              },
            ],
          }),
          n(
            'She. Who is she? And who still knows your phone number well enough to send you two messages in one day?',
          ),
        ],
        { chapterEnd: 'dd2_title' },
        { pov: 'ada' },
      ),
    ],
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
