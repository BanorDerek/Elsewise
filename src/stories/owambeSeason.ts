// src/stories/owambeSeason.ts
//
// "Owambe Season" — Chapter 1: "The Wedding of the Year"
// Romantic comedy. Lagos.
//
// Ada Nwosu's event-planning business is three weeks from closing when the
// richest family in Ikoyi fires their planner and calls her. The catch: the
// best man is Kelechi, the ex who left for London with a text message. The
// other catch: the caterer, Damola, is impossible, and impossibly good.
//
// Routes: Kelechi (second chance), Damola (new flame), or neither (boss moves).
// Premium choices: the big pitch, the jollof wars, the rooftop question,
// the dance, and the legendary band.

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
} from './dsl';
import { chapter2 } from './owambeSeason/ch2';
import { chapter3 } from './owambeSeason/ch3';
import { chapter4 } from './owambeSeason/ch4';
import { chapter5 } from './owambeSeason/ch5';
import { chapter6 } from './owambeSeason/ch6';

const helpFrom = (v: number) => is('helpFrom', v);

export const owambeSeason = defineStory(
  {
    id: 'owambe-season',
    title: 'Owambe Season',
    tagline: 'Three weeks. One wedding. Two men. Zero chill.',
    synopsis:
      "Ada's event business is three weeks from closing when Ikoyi's richest family hires her to rescue the wedding of the year. " +
      'Then the best man walks in: Kelechi, the ex who left for London with a text message. And the caterer, Damola, ' +
      'is about to make her life very difficult, and very interesting.',
    genre: ['Romance', 'Comedy', 'Drama'],
    coverImage: 'cover',
    estimatedPlayTime: 30,
    matureContent: false,
    protagonist: 'ada',
    chapters: [
      {
        number: 1,
        title: 'The Introduction',
        startSceneId: 'ow_title',
        teaser:
          'Nineteen days to go, someone in the family wants it ruined, and the lace is the wrong colour.',
      },
      {
        number: 2,
        title: 'Aso-Ebi Wars',
        startSceneId: 'ow2_title',
        teaser: 'Forty girls, one yacht, two men, and nowhere to run.',
      },
      {
        number: 3,
        title: 'The Yacht',
        startSceneId: 'ow3_title',
        teaser: 'Lagos Gist knows your business. Chioma goes undercover.',
      },
      {
        number: 4,
        title: 'Lagos Gist',
        startSceneId: 'ow4_title',
        teaser:
          'Your office is padlocked, the clock is ticking, and the thief is closer than you think.',
      },
      {
        number: 5,
        title: 'Six Days',
        startSceneId: 'ow5_title',
        teaser: 'A storm is coming to the wedding of the year.',
      },
      {
        number: 6,
        title: 'The Wedding of the Year',
        startSceneId: 'ow6_title',
      },
    ],
    transition: {
      type: 'dream',
      duration: 2400,
      colors: { primary: '#C2185B', secondary: '#F9A825', accent: '#FFD54F' },
      title: 'Owambe Season',
    },

    stats: [
      {
        id: 'romanceKelechi',
        label: 'Kelechi',
        color: '#E57373',
        icon: 'heart',
        hud: true,
        description: 'How close Ada and Kelechi are to finding their way back.',
      },
      {
        id: 'romanceDamola',
        label: 'Damola',
        color: '#FF8A65',
        icon: 'flame',
        hud: true,
        description: 'The spark between Ada and the caterer.',
      },
      {
        id: 'reputation',
        label: 'Reputation',
        color: '#FFD54F',
        icon: 'star',
        hud: true,
        description:
          "Ada's standing with the Adebayo-Coker family and Lagos society.",
      },
      {
        id: 'composure',
        label: 'Composure',
        color: '#81D4FA',
        icon: 'shield',
        hud: true,
        description: 'How well Ada keeps her head when everything is on fire.',
      },
      {
        id: 'peacocks',
        label: 'What Ada said about the peacocks',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 promised them, 2 talked them out of it',
      },
      {
        id: 'bigPitch',
        label: 'Made the big pitch',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'interview',
        label: 'What Ada wore to the interview',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 best ankara, 2 corporate suit',
      },
      {
        id: 'look',
        label: 'What Ada wore to the wedding',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 planner black, 2 family gold, 3 emerald silk',
      },
      {
        id: 'confronted',
        label: 'Confronted Kelechi',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'evening',
        label: 'Evening plans',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 rooftop with Kelechi, 2 suya with Damola, 3 worked late',
      },
      {
        id: 'kelechiTruth',
        label: 'Heard about the ring',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'danced',
        label: 'Danced with Damola',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'foundSabotage',
        label: 'Found the sabotage',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'helpFrom',
        label: 'Who saved the ceremony',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 favors, 2 Kelechi, 3 Damola, 4 the legendary band',
      },
      {
        id: 'allyMummy',
        label: 'Won over Mummy',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'route',
        label: 'Who Ada walked to after the introduction',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Kelechi, 2 Damola, 3 her car',
      },
      {
        id: 'stairCamera',
        label: 'Put a camera on the office stairs',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'mummyGuard',
        label: 'Mummy sent her guard to the office',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'toldTolani',
        label: 'Told Tolani about the sabotage',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'bisolaSuspect',
        label: 'Suspects Aunt Bisola',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'graceWary',
        label: 'Wary of Grace',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'tolaniWish',
        label: 'Promised Tolani one thing of her own',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'danceWith',
        label: 'Danced with on the yacht',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 Kelechi, 2 Damola, 3 Tolani, 4 Shaku Shaku line with all three',
      },
      {
        id: 'evidence',
        label: 'Evidence against Grace',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 photos of her phone or a recording, 2 video of the phone itself',
      },
      {
        id: 'heardCall',
        label: 'Recorded Grace on the balcony',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          "1 when Chioma recorded Grace's call instead of photographing her phone",
      },
      {
        id: 'graceMethod',
        label: 'How Ada exposed Grace',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 confronted her, 2 told Mummy, 3 set a trap',
      },
      {
        id: 'openedBy',
        label: 'Who got the office back',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Kelechi, 2 Damola, 3 Chioma',
      },
      {
        id: 'business',
        label: 'The future of Ada & Co.',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 Mummy invests, 2 stays independent, 3 Chioma made partner',
      },
      {
        id: 'plan',
        label: 'Storm plan',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 indoors, 2 tents, 3 a wedding in the rain',
      },
    ],

    characters: {
      ada: {
        id: 'ada',
        name: 'Ada',
        playable: true,
        role: 'Ada Nwosu, 29. Owner of Ada & Co. Events in Yaba. Brilliant, broke, stubborn.',
        intro:
          'You are Ada Nwosu, 29, owner of Ada & Co. Events: one room above a phone shop in Yaba. You have planned forty-three weddings. You have never planned one you could afford to attend.',
        outfits: {
          ankara: {
            id: 'ankara',
            name: 'Best ankara',
            description:
              'A tailored ankara two-piece in bold blue and orange. Loud, proud, unmistakably Yaba.',
          },
          corporate_suit: {
            id: 'corporate_suit',
            name: 'Corporate suit',
            description:
              'A cream trouser suit and white silk blouse. Serious, safe, expensive-looking.',
          },
          planner_black: {
            id: 'planner_black',
            name: 'Planner black',
            description:
              'A fitted black dress with a thin gold belt. Invisible, unstoppable, never outshines the bride.',
          },
          aso_ebi_gold: {
            id: 'aso_ebi_gold',
            name: 'Family gold',
            description:
              "The Adebayo-Cokers' gold aso-ebi lace with a matching gele. Mummy will notice.",
          },
          emerald_gown: {
            id: 'emerald_gown',
            name: 'Emerald silk',
            description:
              'A floor-length emerald silk gown. Every head turns. Every head.',
          },
        },
      },
      chioma: {
        id: 'chioma',
        name: 'Chioma',
        playable: true,
        role: "Ada's assistant and best friend. Loud, loyal, speaks fluent Pidgin and gossip.",
        intro:
          "You are Chioma, Ada's assistant, best friend and bodyguard. Five foot one. Fluent in Pidgin, gossip and getting into places you are not invited.",
        outfits: {
          waitress: {
            id: 'waitress',
            name: 'Undercover waitress',
            description:
              'Black waitress uniform, a slightly crooked wig and a nine-thousand-naira earpiece.',
          },
        },
      },
      kelechi: {
        id: 'kelechi',
        name: 'Kelechi',
        role: "Kelechi Okafor, 31. The best man. Ada's ex. Left for London four years ago.",
      },
      damola: {
        id: 'damola',
        name: 'Damola',
        role: 'Damola Bankole, 32. Chef-owner of Smoke & Pepper. Sharp tongue, soft heart, best jollof in Lagos.',
      },
      mummy: {
        id: 'mummy',
        name: 'Mrs. Adebayo-Coker',
        role: "The bride's mother. Ikoyi royalty. Has never heard the word 'no' and doesn't plan to.",
      },
      tolani: {
        id: 'tolani',
        name: 'Tolani',
        role: 'The bride, 27. Bubbly, dramatic, secretly kinder than her mother.',
        outfits: {
          bride: {
            id: 'bride',
            name: 'Wedding dress',
            description: 'Ivory lace with forty metres of train.',
          },
          reception: {
            id: 'reception',
            name: 'Reception gown',
            description:
              'Emerald and gold mermaid gown with a matching gele, for the dance.',
          },
        },
      },
      bisola: {
        id: 'bisola',
        name: 'Aunty Bisola',
        role: "Tolani's aunt. Gold kaftans, sunglasses indoors, opinions about everyone.",
      },
      grace: {
        id: 'grace',
        name: 'Grace',
        role: "Grace Oyebanji, 54. Mrs. Adebayo-Coker's personal assistant for twenty-eight years. Handles all the invoices.",
      },
    },

    endings: {
      'second-chance': {
        id: 'second-chance',
        title: 'Second Chance',
        description:
          'Kelechi stayed in Lagos. Four years late, right on time. The ring is still in his pocket, and for once neither of you is in a hurry.',
      },
      'new-flame': {
        id: 'new-flame',
        title: 'New Flame',
        description:
          'Smoke & Pepper reopened in Lekki with a queue round the block, and the planner sat at table one. Every Sunday, he cooks. Every Sunday, you argue about the pepper.',
      },
      'boss-moves': {
        id: 'boss-moves',
        title: 'Boss Moves',
        description:
          'The wedding of the year was yours. By January, Ada & Co. had a real office, a waiting list, and a partner called Chioma who refuses to stop shouting.',
        variants: [
          {
            condition: is('business', 1),
            text: 'The wedding of the year was yours. By January, Ada & Co. had an office in Ikoyi, nine staff, and Mrs. Adebayo-Coker on the board, terrifying everyone, including you.',
          },
          {
            condition: is('business', 2),
            text: 'The wedding of the year was yours, and so is your company: still one room in Yaba, still yours, now with a waiting list until 2028.',
          },
        ],
      },
    },

    unlocks: [
      {
        id: 'mummy_ally',
        name: 'Mrs. Adebayo-Coker (Ally)',
        icon: '👑',
        description: 'The most frightening woman in Ikoyi is on your side.',
        condition: is('allyMummy', 1),
      },
      {
        id: 'kelechi_ring',
        name: 'The Ring',
        icon: '💍',
        description: 'Kelechi bought it four years ago. He still carries it.',
        condition: is('kelechiTruth', 1),
      },
      {
        id: 'damola_dance',
        name: 'Suya & Fela',
        icon: '🎶',
        description:
          'One dance on a Surulere pavement that neither of you will admit meant anything.',
        condition: is('danced', 1),
      },
      {
        id: 'uncle_sunny',
        name: 'Uncle Sunny & His Golden Stars',
        icon: '🎺',
        description:
          'The highlife legend who came out of retirement because you asked nicely.',
        condition: is('helpFrom', 4),
      },
      {
        id: 'agent_chioma',
        name: 'Agent Chioma',
        icon: '🕶️',
        description:
          'Undercover at Eko Hotel with a nine-thousand-naira earpiece. Flawless.',
        condition: atLeast('evidence', 1),
      },
      {
        id: 'grace_exposed',
        name: 'The Invoice Thief',
        icon: '🧾',
        description:
          'Twenty-eight years of loyalty, nine million naira, one fake generator invoice.',
        condition: atLeast('graceMethod', 1),
      },
      {
        id: 'wedding_in_rain',
        name: 'One Thousand Two Hundred Umbrellas',
        icon: '☔',
        description: 'The most photographed wedding in Lagos history.',
        condition: is('plan', 3),
      },
    ],
  },
  {
    1: [
      titleCard(
        'ow_title',
        'cover',
        'CHAPTER 1',
        'THE INTRODUCTION',
        'ow_intro',
        { pov: 'ada' },
      ),

      // ── The call ──────────────────────────────────────────────────────────
      wardrobe(
        'ow_intro',
        'yaba_office_morning',
        [
          n(
            'Yaba. 6:40 a.m. The generator next door coughs to life like an old man clearing his throat.',
          ),
          n(
            'Your office is one room above a phone-repair shop. The sign on the door says ADA & CO. EVENTS. There is no "Co." There is you, and there is Chioma.',
          ),
          n(
            'On your desk: a final notice from the landlord. Twenty-one days to pay, or pack.',
          ),
          n(
            'You have planned forty-three weddings. You have never planned one you could afford to attend.',
          ),
          n('The door bangs open.', { effect: 'shake' }),
          say(
            'chioma',
            'shocked',
            'Ada! Sit down. No, stand up. Actually, sit down. You are not ready for this.',
          ),
          say('ada', 'confused', 'Chioma, it is not even seven. Who died?'),
          say(
            'chioma',
            'happy',
            'Nobody died. Somebody got FIRED. The Adebayo-Cokers sacked their wedding planner last night. Three weeks to the wedding!',
          ),
          say(
            'ada',
            'shocked',
            'The Adebayo-Cokers? Tolani Adebayo-Coker? The wedding with the guest list longer than the Third Mainland Bridge?',
          ),
          say(
            'chioma',
            'happy',
            'The same. And guess who their PA just called, asking if you are free for a meeting at ten?',
          ),
          n(
            "You look at the landlord's letter. You look at Chioma. You look at the two good outfits hanging on the back of the door.",
          ),
          say(
            'chioma',
            'normal',
            'So? What are you wearing? Because first impression na everything with these people.',
          ),
        ],
        {
          character: 'ada',
          prompt: 'What will Ada wear to meet the Adebayo-Cokers?',
          options: [
            outfit('ankara', 0, {
              effects: { composure: 1 },
              set: { interview: 1 },
            }),
            outfit('corporate_suit', 0, {
              effects: { reputation: 1 },
              set: { interview: 2 },
            }),
          ],
        },
        'ow_mansion',
      ),

      // ── The interview ─────────────────────────────────────────────────────
      scene(
        'ow_mansion',
        'ikoyi_mansion_parlour',
        [
          n(
            'Ikoyi. The gate alone is taller than your building. A man in white gloves leads you across marble so polished you can see your own nervous face in it.',
          ),
          n(
            'Mrs. Remi Adebayo-Coker does not stand when you enter. She waits for you to cross the whole room to her.',
          ),
          say('mummy', 'normal', 'You are the one from Yaba.'),
          n(
            'Her eyes travel from your shoes to your collar. The cream suit passes inspection. Barely, but it passes.',
            { condition: is('interview', 2) },
          ),
          say(
            'ada',
            'normal',
            'Ada Nwosu, ma. Ada & Co. Events. Thank you for having me.',
          ),
          say('mummy', 'normal', 'I have not had you yet. Sit.'),
          n(
            'A blur of sequins and perfume bursts in from the hallway and drops onto the sofa beside you.',
          ),
          say(
            'tolani',
            'happy',
            'Mummy, is this her? Oh my God, I saw the Ojo-Martins wedding you did. The lanterns on the water? I cried. I literally cried.',
          ),
          say(
            'tolani',
            'happy',
            'And look at her ankara! Mummy, look. That is a woman with taste.',
            { condition: is('interview', 1) },
          ),
          say('mummy', 'normal', 'I can see it, Tolani. From space.', {
            condition: is('interview', 1),
          }),
          say('mummy', 'angry', 'Tolani, sit like a bride.'),
          say(
            'mummy',
            'normal',
            'Three weeks, Miss Nwosu. One thousand two hundred guests. A live band. Fireworks over the lagoon. And my daughter wants peacocks.',
          ),
          say('ada', 'confused', 'Peacocks, ma?'),
          say('tolani', 'happy', 'Real ones! Walking around! Like a palace!'),
          say(
            'tolani',
            'normal',
            'And outside, Mummy. By the water, under the sky. You promised.',
          ),
          say(
            'mummy',
            'normal',
            'Yes, yes. By the water. She has wanted that since she was six. Nobody in this house has been allowed to forget it.',
          ),
          n(
            'It is October in Lagos. Thirty-three degrees in the shade. A thousand guests, two hundred generators, and live birds that scream like car alarms.',
          ),
          n('You need this job more than you have needed anything in years.'),
        ],
        [
          choice(
            'promise_everything',
            'Promise them everything. Peacocks, fireworks, whatever it takes.',
            'ow_hired',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Whatever Tolani wants, ma. Peacocks, fireworks, all of it. Consider it done.',
                ),
                say('tolani', 'happy', 'MUMMY. She said yes to the peacocks!'),
                n(
                  'Mrs. Adebayo-Coker says nothing. She looks at you the way a jeweller looks at a stone she suspects is glass.',
                ),
              ],
              effects: { reputation: 1, composure: -1 },
              set: { peacocks: 1 },
            },
          ),
          choice(
            'be_honest',
            'Be honest: peacocks in this heat are a disaster. Offer something better.',
            'ow_hired',
            { effects: { reputation: 1, composure: 1 }, set: { peacocks: 2 } },
          ),
          gemChoice(
            'big_pitch',
            'Pitch the idea you have been saving for years: an owambe on the lagoon, under a drone-light sky.',
            'ow_hired',
            15,
            { effects: { reputation: 3 }, set: { bigPitch: 1 } },
          ),
        ],
      ),

      scene(
        'ow_hired',
        'ikoyi_mansion_parlour',
        [
          n(
            "Mrs. Adebayo-Coker's face does something it has probably not done since 1998. It moves.",
            {
              variants: [
                {
                  condition: is('bigPitch', 1),
                  text: "You describe it: canoes lit like lanterns, a thousand drones drawing the couple's names over the water, highlife rolling across the lagoon. Tolani is holding her mother's arm. Her mother is not shaking her off.",
                },
                {
                  condition: is('peacocks', 1),
                  text: 'She lets the silence sit until Tolani stops clapping. Then she takes off her reading glasses.',
                },
                {
                  condition: is('peacocks', 2),
                  text: 'You tell her the truth, kindly: the birds will panic, the guests will sweat, and the photos will be chaos. Then you tell her what you would do instead. She listens. All the way to the end.',
                },
              ],
            },
          ),
          say(
            'mummy',
            'normal',
            'The last planner told me yes to everything. Then she lost the band, the canopies and the cake in one week.',
            {
              variants: [
                {
                  condition: is('peacocks', 1),
                  text: 'The last planner also told me yes to everything. Then she lost the band, the canopies and the cake in one week. I am hiring you because there are three weeks left and nobody else will touch this wedding. Not because of the peacocks. And there will be no peacocks.',
                },
              ],
            },
          ),
          say(
            'mummy',
            'normal',
            'You start today. Do not make me regret this, Yaba.',
          ),
          say(
            'tolani',
            'happy',
            "Yes! Oh, and you have to meet Femi's people tomorrow at the venue. His best man just flew in from London. Kelechi. He's so sweet. You'll love him.",
          ),
          n('London. Kelechi.', { effect: 'pulse' }),
          n(
            'There are a lot of Kelechis in Lagos. There are a lot of Kelechis in London.',
          ),
          n(
            'There is only one who would be best man at a wedding you are planning. Because that is how your luck works.',
          ),
          say('ada', 'normal', "Kelechi. Wonderful. Can't wait."),
        ],
        'ow_venue',
      ),

      // ── The venue and the caterer ─────────────────────────────────────────
      scene(
        'ow_venue',
        'lagoon_pavilion_day',
        [
          n(
            'The Lagoon Pavilion, Victoria Island. Glass walls, white floors, the water glittering like it has somewhere expensive to be.',
          ),
          say(
            'chioma',
            'happy',
            'Ada, see this place! If we pull this wedding off, you go fit pay rent till 2030.',
          ),
          n(
            "You are halfway through mapping the stage when a man in a black chef's jacket walks straight across your floor plan.",
          ),
          say('damola', 'normal', 'Who moved my kitchen?'),
          say('ada', 'confused', 'Your kitchen?'),
          say(
            'damola',
            'normal',
            'Damola Bankole. Smoke & Pepper. Mrs. Adebayo-Coker hired me two months ago. My smokers go there. My pots go there. You have put a dessert table there.',
          ),
          say(
            'ada',
            'normal',
            'Ada Nwosu. The planner Mrs. Adebayo-Coker hired yesterday. Your smokers go where the fire marshal says, which is not beside one thousand two hundred guests in aso-ebi.',
          ),
          n(
            'He looks at you for a long second. He has a burn scar across his knuckles and the most annoyed eyebrows you have ever seen.',
          ),
          say(
            'damola',
            'happy',
            'So you are the one who said no to the peacocks.',
            { condition: is('peacocks', 2) },
          ),
          say(
            'damola',
            'happy',
            'So you are the one who said yes to the peacocks. I hear Madam killed them in one sentence.',
            { condition: is('peacocks', 1) },
          ),
          say(
            'damola',
            'happy',
            'So you are the one with the drones. Everybody in that house is talking about the drones.',
            { condition: is('bigPitch', 1) },
          ),
          say(
            'chioma',
            'normal',
            '(whispering) Ada. He fine o. Very fine. Very annoying, but fine.',
          ),
        ],
        [
          choice(
            'fight_kitchen',
            'Hold your ground: your event, your floor plan.',
            'ow_kelechi',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'This is my floor plan, Mr. Bankole. Your smokers can have the far corner by the fire exit. That is my final offer.',
                ),
                say('damola', 'angry', 'Your final offer. For my kitchen.'),
                say('ada', 'normal', 'For your kitchen.'),
                n(
                  'He stares at you. You stare back. Behind you, Chioma is pretending to read a brochure upside down.',
                ),
              ],
              effects: { composure: 1, romanceDamola: 1 },
            },
          ),
          choice(
            'tease_damola',
            '"Relax, chef. I\'ll find you a corner. A small one."',
            'ow_kelechi',
            {
              then: [
                say('damola', 'confused', 'A small one.'),
                say('ada', 'happy', "Very small. Cosy. You'll love it."),
                n(
                  'For half a second, the corner of his mouth twitches. Then he remembers he is angry and goes back to glaring.',
                ),
              ],
              effects: { romanceDamola: 2 },
            },
          ),
          choice(
            'strictly_professional',
            'Keep it strictly professional and email him a revised layout.',
            'ow_kelechi',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "I'll email you a revised layout tonight, Mr. Bankole. Every inch of it measured.",
                ),
                say(
                  'damola',
                  'confused',
                  'Email. You are standing right in front of me.',
                ),
                say('ada', 'normal', "And now I'm walking away from you."),
                n(
                  "You don't look back. You can feel him not looking at you, very hard.",
                ),
              ],
              effects: { reputation: 1 },
            },
          ),
        ],
      ),

      scene(
        'ow_kelechi',
        'lagoon_pavilion_day',
        [
          n(
            'Voices at the entrance. The groom, Femi, tall and nervous, shaking every hand twice.',
          ),
          n(
            'And behind him, taking off his sunglasses the exact way he used to, Kelechi Okafor.',
          ),
          n(
            "Four years. Four years since the text message: \"I got the London job. I'm sorry. I can't explain. Please don't wait for me.\"",
          ),
          n(
            'You did not wait. You told everybody you did not wait. You deleted his number twice.',
          ),
          say('kelechi', 'shocked', 'Ada.'),
          n(
            'Femi looks between the two of you like a man who has just noticed a gas leak.',
          ),
          say(
            'kelechi',
            'sad',
            'I didn\'t know you were the planner. Tolani just said "Ada from Yaba." I should have... I didn\'t know.',
          ),
          say('chioma', 'shocked', '(very quietly) Jesus of Nazareth.'),
        ],
        [
          choice(
            'pretend',
            'Shake his hand like a stranger. "Nice to meet you. I\'m the planner."',
            'ow_after',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Nice to meet you. Ada Nwosu, the planner.',
                ),
                n(
                  'You hold out your hand as if he is any other client. He takes it. His hand is warm. His face looks as if you have slapped him.',
                ),
                say('kelechi', 'sad', 'Nice to meet you, Ada.'),
              ],
              effects: { composure: 1 },
            },
          ),
          choice(
            'cool_greeting',
            'Greet him warmly, ask about his flight, then excuse yourself.',
            'ow_after',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Kelechi. Welcome home. How was the flight?',
                ),
                say(
                  'kelechi',
                  'happy',
                  'Long. Six hours of turbulence and a baby who hated me personally.',
                ),
                n(
                  'You laugh at the right moment, ask about his luggage, then remember an urgent call you need to make. You get all the way to the car park before your hands start shaking.',
                ),
              ],
              effects: { composure: 2, romanceKelechi: 1 },
            },
          ),
          choice(
            'confront',
            '"Four years, Kelechi. A text message." Say it right there.',
            'ow_after',
            {
              then: [
                say(
                  'ada',
                  'angry',
                  'Four years, Kelechi. Four years, and a text message.',
                ),
                n(
                  'The whole pavilion goes quiet. A cleaner stops mopping. Femi suddenly finds the ceiling very interesting.',
                ),
                say('kelechi', 'sad', 'Ada, I...'),
                say('ada', 'normal', 'Excuse me. I have a wedding to plan.'),
              ],
              effects: { composure: -1, romanceKelechi: -1 },
              set: { confronted: 1 },
            },
          ),
        ],
        { timer: 12 },
      ),

      scene(
        'ow_after',
        'pavilion_car_park_day',
        [
          n('Later, in the car park, Chioma fans you with a seating chart.', {
            variants: [
              {
                condition: is('confronted', 1),
                text: 'Later, in the car park, Chioma fans you with a seating chart. Inside, Femi is still apologising to everybody in sight.',
              },
            ],
          }),
          say(
            'chioma',
            'shocked',
            'Ada. Ada! Kelechi? THAT Kelechi? London Kelechi? Text-message Kelechi?',
          ),
          say('ada', 'angry', 'Keep your voice down.'),
          say(
            'chioma',
            'normal',
            'And the caterer who wants to fight you is fine like Kizz Daniel. Wahala don land for this wedding.',
          ),
          say(
            'ada',
            'normal',
            'It is a job, Chioma. A job that pays our rent. That is all this is.',
          ),
          say('chioma', 'happy', 'Okay. Okay. That is all. I believe you.'),
          say('chioma', 'happy', "I don't believe you."),
        ],
        'ow_tasting',
      ),

      // ── The tasting ───────────────────────────────────────────────────────
      scene(
        'ow_tasting',
        'tasting_room',
        [
          n(
            'Two days later. The tasting. Damola has laid out the menu like a museum exhibition.',
          ),
          n(
            'Party jollof, smoky from the bottom of the pot. Asun. Peppered snail. Ofada with the green sauce that makes grown men whisper.',
          ),
          say(
            'tolani',
            'happy',
            'Oh my God. Oh my GOD. Mummy, taste this jollof. It tastes like a wedding.',
          ),
          say(
            'mummy',
            'angry',
            "It tastes like fire. Half my guests are over seventy. Do you want to kill the Governor's mother at my daughter's wedding?",
          ),
          n(
            "Damola's jaw tightens. You know that look. You make that look in the mirror after every client meeting.",
          ),
          say(
            'damola',
            'angry',
            'Madam, with respect, that is what party jollof is supposed to taste like.',
          ),
          say(
            'mummy',
            'angry',
            'With respect, young man, I am paying for what it is supposed to taste like.',
          ),
          n('Every head in the room turns to you.'),
        ],
        [
          choice(
            'back_damola',
            'Back Damola: "Ma, this is the best jollof in Lagos. Your guests will talk about it for years."',
            'ow_tolani',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Ma, with respect, this is the best jollof in Lagos. Your guests will be talking about it for years.',
                ),
                say(
                  'mummy',
                  'angry',
                  'They will be talking about it in the hospital.',
                ),
                n(
                  'But when she thinks nobody is looking, she takes a second spoonful. Damola sees it. He looks at you as if you have just stepped in front of a bus for him.',
                ),
              ],
              effects: { romanceDamola: 2, reputation: -1 },
            },
          ),
          choice(
            'side_mummy',
            'Side with Mrs. Adebayo-Coker and ask Damola, kindly, to tone it down.',
            'ow_tolani',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Chef, could we bring the heat down a little? For the older guests.',
                ),
                say('damola', 'angry', '"A little." Of course.'),
                n(
                  'He takes the pot away without another word. The silence follows him all the way back to the kitchen.',
                ),
              ],
              effects: { reputation: 1, romanceDamola: -1 },
            },
          ),
          gemChoice(
            'jollof_wars',
            'Propose "Jollof Wars": his smoky party jollof against a gentle one. The guests vote.',
            'ow_tolani',
            12,
            {
              then: [
                say(
                  'ada',
                  'happy',
                  "Why choose? Two pots. Damola's smoky party jollof and a gentle one. The guests vote at the reception, and the winner takes a trophy.",
                ),
                say('tolani', 'happy', "JOLLOF WARS! Mummy, it's genius!"),
                say(
                  'mummy',
                  'normal',
                  "A competition. At my daughter's wedding.",
                ),
                say('mummy', 'happy', '...I like it.'),
                say('damola', 'happy', 'I accept. And I will win.'),
              ],
              effects: { reputation: 2, romanceDamola: 2 },
            },
          ),
        ],
        { change: { ada: 'default' } },
      ), // two days later: back in her everyday clothes

      scene(
        'ow_tolani',
        'ikoyi_mansion_parlour',
        [
          n(
            'After the tasting, Tolani catches your wrist in the hallway and pulls you into the guest toilet. Gold taps. A chandelier. In a toilet.',
          ),
          say(
            'tolani',
            'sad',
            "Ada, can I tell you something? You can't tell Mummy.",
          ),
          say(
            'tolani',
            'sad',
            "Somebody doesn't want this wedding to happen. The last planner wasn't useless. She was crying in this exact toilet the day before Mummy fired her. She said someone was cancelling her vendors and she couldn't prove it.",
          ),
          say('ada', 'confused', 'Who would do that?'),
          say(
            'tolani',
            'normal',
            'Femi\'s family didn\'t want me at first. My aunt Bisola thinks Femi is "beneath" us. And my ex has been texting me from a new number every night this week.',
          ),
          say(
            'tolani',
            'sad',
            'I just want to marry the man I love without everybody turning it into a war. Is that so much?',
          ),
          n(
            'Her mascara is starting to run. Under all the sequins, she is twenty-seven and frightened.',
          ),
        ],
        [
          choice(
            'promise_tolani',
            'Take her hands. "Nobody is ruining this wedding while I\'m planning it."',
            'ow_evening',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "Nobody is ruining this wedding while I'm planning it. I promise you.",
                ),
                n(
                  'Tolani hugs you so hard her sequins leave a pattern on your arm.',
                ),
                say(
                  'tolani',
                  'happy',
                  "Okay. Okay. I believe you. Don't tell Mummy I cried in the toilet.",
                ),
              ],
              effects: { reputation: 1, composure: 1 },
            },
          ),
          choice(
            'ask_names',
            'Get out your phone. "Give me every name. Your aunt, your ex, everyone."',
            'ow_evening',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  'Give me every name. Your aunt, your ex, anyone who has ever been rude to you at a party.',
                ),
                say('tolani', 'confused', "Everyone? That's half of Ikoyi."),
                say('ada', 'normal', "Then I'll need a bigger phone."),
                n(
                  'By the time she has finished, you have eleven names, two phone numbers and a very bad feeling.',
                ),
              ],
              effects: { composure: 1 },
              set: { foundSabotage: 1 },
            },
          ),
          choice(
            'stay_out',
            '"I plan weddings, Tolani. I can\'t get involved in family wahala."',
            'ow_evening',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "I plan weddings, Tolani. I can't get involved in family wahala.",
                ),
                say('tolani', 'sad', 'Okay. Sorry. Forget I said anything.'),
                n(
                  'She fixes her mascara in the gold-framed mirror and walks out smiling, as if nothing happened. You feel terrible all the way home.',
                ),
              ],
              effects: { reputation: -1 },
            },
          ),
        ],
      ),

      // ── The evening ───────────────────────────────────────────────────────
      scene(
        'ow_evening',
        'yaba_office_night',
        [
          n('9 p.m. The office smells of printer ink and cold puff-puff.'),
          n(
            "A message from 4:37 this afternoon is still sitting on your phone, unanswered. A number you don't have saved.",
          ),
          n(
            '"Damola. I am testing a new suya marinade at the shop tonight. You can judge it. Or insult it. Your choice. Surulere."',
            {
              variants: [
                {
                  condition: atLeast('romanceDamola', 3),
                  text: '"Damola. I am testing a new suya marinade at the shop tonight. You are the only person in Lagos who argues with me properly. Come and argue. Surulere."',
                },
              ],
            },
          ),
          n('You meant to reply. Then the seating chart happened.'),
          n('Then, at 9:12, your phone buzzes again. Unknown UK number.'),
          n(
            '"It\'s Kelechi. Tolani gave me your number. I know I have no right to ask. Can we talk? Rooftop bar, the hotel by the venue. 10pm. Please."',
          ),
          n(
            'And on your screen, the seating chart. One thousand two hundred names. Forty-one of them are not speaking to each other.',
          ),
        ],
        [
          choice('go_rooftop', 'Meet Kelechi on the rooftop.', 'ow_rooftop', {
            set: { evening: 1 },
          }),
          choice('go_suya', "Go and judge Damola's suya.", 'ow_suya', {
            set: { evening: 2 },
          }),
          choice(
            'work_late',
            'Ignore them both. The seating chart will not fix itself.',
            'ow_late',
            { set: { evening: 3 }, effects: { composure: 2, reputation: 1 } },
          ),
        ],
      ),

      scene(
        'ow_rooftop',
        'hotel_rooftop_night',
        [
          n(
            'The rooftop bar is all low lights and Afrobeats turned down to a polite volume. Kelechi is already there. He stands up when he sees you, like he used to.',
          ),
          say(
            'kelechi',
            'sad',
            "Thank you for coming. I wasn't sure you would.",
          ),
          say('ada', 'normal', "I almost didn't."),
          say(
            'kelechi',
            'sad',
            'My mother got sick. Four years ago. She was in London with my sister and it was bad, Ada. Really bad. The job was the only way to pay for the treatment.',
          ),
          say(
            'kelechi',
            'sad',
            "I thought if I told you, you would come with me. Leave everything. Your business, your family. For a man sleeping on his sister's floor and watching his mother get worse.",
          ),
          say('ada', 'angry', 'So you decided for me.'),
          say(
            'kelechi',
            'sad',
            'I decided for you. It was the worst decision I have ever made, and I have made it every single day since.',
          ),
          n(
            'Below you, Lagos glitters like someone spilled gold across the dark.',
          ),
          say(
            'kelechi',
            'normal',
            "She's better now. She's actually here for the wedding. She asked about you.",
          ),
        ],
        [
          choice(
            'let_him_finish',
            'Let him finish. Then tell him exactly how much it hurt.',
            'ow_crisis',
            {
              then: [
                say(
                  'ada',
                  'sad',
                  "You don't get to be the only one who suffered, Kelechi. I waited by my phone for a month. I told everybody I was fine. I was not fine.",
                ),
                say('kelechi', 'sad', 'I know.'),
                say(
                  'ada',
                  'normal',
                  "No. You don't. But maybe one day you will.",
                ),
                n(
                  'You leave your drink half finished. At the lift, you look back. He is still standing, as if sitting down would be letting you go again.',
                ),
              ],
              effects: { romanceKelechi: 2 },
            },
          ),
          choice(
            'too_late',
            "\"I'm glad she's well. But it's too late for us, Kelechi.\"",
            'ow_crisis',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "I'm glad she's well, Kelechi. I mean that. But it's too late for us.",
                ),
                say('kelechi', 'sad', 'I understand.'),
                n(
                  "He walks you to the lift and doesn't try to touch you. When the doors close, you let out a breath you have been holding for four years.",
                ),
              ],
              effects: { romanceKelechi: -1, composure: 1 },
            },
          ),
          gemChoice(
            'the_question',
            'Ask the question you never asked: "Did you ever plan to come back for me?"',
            'ow_ring',
            15,
            { effects: { romanceKelechi: 3 }, set: { kelechiTruth: 1 } },
          ),
        ],
      ),

      scene(
        'ow_ring',
        'hotel_rooftop_night',
        [
          n(
            'He does not answer. He reaches into his jacket and puts a small, worn velvet box on the table between your drinks.',
          ),
          say(
            'kelechi',
            'sad',
            'I bought it the week before the call about my mother. I was going to ask you on your birthday.',
          ),
          say('ada', 'shocked', 'Kelechi...'),
          say(
            'kelechi',
            'normal',
            "I'm not asking you anything. I'm not that stupid twice. I just carry it. I don't know how to stop.",
          ),
          n(
            "You don't open it. You don't need to. You already know it would fit.",
            { effect: 'pulse' },
          ),
          n(
            "You stand up before either of you can say something you can't take back. In the lift, you hold the rail with both hands all the way down.",
          ),
        ],
        'ow_crisis',
      ),

      scene(
        'ow_suya',
        'suya_shop_night',
        [
          n(
            "Surulere, ten o'clock. Smoke & Pepper is a narrow shop with a grill out front, glowing like a small sun. Damola has his sleeves rolled up and a tea towel over one shoulder.",
          ),
          say(
            'damola',
            'happy',
            "You came. My sous-chef bet me you wouldn't. He now owes me 2k and an apology.",
          ),
          say('ada', 'normal', "I came for the marinade. Don't get excited."),
          n(
            'He hands you a stick wrapped in newspaper, onions and yaji spilling everywhere. You take a bite and close your eyes before you can stop yourself.',
          ),
          say(
            'damola',
            'happy',
            'There it is. Nobody lies with their eyes closed.',
          ),
          say('ada', 'normal', 'It needs more pepper.'),
          say(
            'damola',
            'normal',
            'It has exactly the right amount of pepper. You just want to win.',
          ),
          say('ada', 'happy', "Fine. It's very good, Damola."),
          n(
            "He looks at you as if you've handed him something heavier than a compliment.",
          ),
          say(
            'damola',
            'normal',
            "This was my father's spot. Thirty years at this grill. When I opened a fancy place in Lekki, he didn't come to the launch. He said a man shouldn't leave the fire that raised him.",
          ),
          say(
            'damola',
            'sad',
            'It closed in eleven months. He was right. He died before I could tell him so.',
          ),
          n(
            "You don't say anything. You don't need to. You know exactly what it feels like to have one job standing between you and losing everything.",
          ),
          say(
            'damola',
            'normal',
            "Don't look at me like that. I'm not a sad story. I'm a man with very good suya.",
          ),
          say('ada', 'happy', 'Very good suya that needs more pepper.'),
          say('damola', 'happy', "You're impossible."),
          n(
            "On the radio inside, Fela starts singing. Somebody turns it up. Damola is still laughing, and he doesn't look away from you.",
          ),
        ],
        [
          choice(
            'share_struggle',
            "Tell him the truth: you're one bad month away from losing everything too.",
            'ow_crisis',
            {
              then: [
                say(
                  'ada',
                  'sad',
                  'My landlord gave me twenty-one days. If this wedding goes wrong, I lose the office. Ada & Co. is me, Chioma and one room above a phone shop.',
                ),
                say('damola', 'normal', "Then it won't go wrong."),
                n(
                  'He says it like a man stating a fact about pepper. For some reason, you believe him.',
                ),
              ],
              effects: { romanceDamola: 2 },
            },
          ),
          choice(
            'keep_light',
            '"Your father was right about the grill. Not about the pepper." Make him laugh.',
            'ow_crisis',
            {
              then: [
                say(
                  'ada',
                  'happy',
                  'For the record, your father was right about the grill. Not about the pepper.',
                ),
                say('damola', 'happy', 'You are never going to let this go.'),
                say('ada', 'happy', 'Never.'),
                n(
                  'You walk back to your car with yaji on your lips and the sound of his laugh following you down the street.',
                ),
              ],
              effects: { romanceDamola: 1, composure: 1 },
            },
          ),
          gemChoice(
            'dance',
            'Pull him off the grill and dance to the Fela song, right there on the pavement.',
            'ow_dance',
            12,
            { effects: { romanceDamola: 3 }, set: { danced: 1 } },
          ),
        ],
      ),

      scene(
        'ow_dance',
        'suya_shop_night',
        [
          say('damola', 'shocked', 'What are you doing? The coals...'),
          say('ada', 'happy', 'The coals will survive one song, chef.'),
          n(
            'He dances terribly. Wonderfully terribly. A danfo driver slows down, leans on his horn and shouts, "Chef Damo! Baba Suya! Correct guy!" (Chef Damo! King of suya! Good man!) An old woman selling oranges shouts, "Una two don craze!" (You two have gone mad!)',
          ),
          n(
            'When the song ends, he does not let go of your hand straight away. Neither do you.',
            { effect: 'pulse' },
          ),
          say(
            'damola',
            'happy',
            'If you tell anybody I danced, I will deny it in court.',
          ),
          n(
            'You drive home at midnight in your Uber Corolla, windows down because the AC packed up in March, smelling of smoke and pepper, smiling like a fool.',
          ),
        ],
        'ow_crisis',
      ),

      scene(
        'ow_late',
        'yaba_office_night',
        [
          n(
            'Midnight. Chioma arrives with two plates of rice and a look that says she knows you ignored two men tonight.',
          ),
          say(
            'chioma',
            'normal',
            'You are a strong woman. Mad, but strong. Eat.',
          ),
          n(
            "You are cross-checking the vendor list against the old planner's emails when something stops you.",
          ),
          n(
            "The band. The canopy people. The cake. All three cancelled the same week. All three received the same email, from an address one letter different from the family's.",
            { effect: 'flash' },
          ),
          say(
            'ada',
            'shocked',
            "Chioma. The last planner didn't mess up. Somebody cancelled her vendors on purpose.",
            {
              variants: [
                {
                  condition: is('foundSabotage', 1),
                  text: "Chioma. Tolani was right. The last planner didn't mess up. Somebody cancelled her vendors on purpose, and I can prove it.",
                },
              ],
            },
          ),
          say('chioma', 'shocked', 'Ehn? Who would do that?'),
          say(
            'ada',
            'normal',
            "Somebody who doesn't want this wedding to happen.",
          ),
        ],
        'ow_crisis_late',
      ),

      scene(
        'ow_crisis_late',
        'yaba_office_night',
        [
          n(
            'You print every email. You put them in an envelope. You write SABOTAGE on the front in red marker, then feel slightly ridiculous, then leave it.',
          ),
        ],
        [
          choice(
            'keep_evidence',
            'Keep the evidence to yourself until you know more.',
            'ow_crisis',
            {
              then: [
                n(
                  'You lock the envelope in your bottom drawer, turn off the light and sit in the dark for a while. Whoever did this is close to the family. Close enough to copy their emails.',
                ),
              ],
              set: { foundSabotage: 1 },
              effects: { composure: 1 },
            },
          ),
          choice(
            'tell_tolani',
            'Call Tolani. Tell her quietly what you found.',
            'ow_crisis',
            {
              then: [
                n('It is past midnight. She picks up on the first ring.'),
                say(
                  'ada',
                  'normal',
                  "Tolani, it's Ada. The last planner didn't mess up. Somebody cancelled her vendors on purpose, from an email one letter off your family's.",
                  { phone: true },
                ),
                say(
                  'tolani',
                  'shocked',
                  "I knew it. I KNEW it. Don't tell Mummy yet. She'll cancel the whole wedding.",
                  { phone: true },
                ),
              ],
              set: { foundSabotage: 1, toldTolani: 1 },
              effects: { reputation: 1 },
            },
          ),
        ],
      ),

      // ── The crisis ────────────────────────────────────────────────────────
      scene(
        'ow_crisis',
        'party_canopy_chaos',
        [
          n(
            "One week later. The introduction ceremony. Femi's family is coming to formally ask for Tolani's hand, and three hundred people are expected at the Adebayo-Coker house by 2 p.m.",
          ),
          n('At 11:04 a.m., the band cancels.', { effect: 'shake' }),
          n(
            'At 11:09 a.m., the canopy truck "breaks down" on the Lekki-Epe Expressway.',
          ),
          say(
            'chioma',
            'shocked',
            'Ada, the band manager is not picking up! And the canopy man says, and I quote, "na God go help una."',
          ),
          say(
            'mummy',
            'angry',
            'Miss Nwosu. Three hundred guests in two hours, no music and no shade. Explain to me what I am paying you for.',
          ),
          n('The emails. The same trick. Somebody is doing it again.', {
            condition: is('foundSabotage', 1),
          }),
          n(
            'You have about four minutes before Mrs. Adebayo-Coker fires you in front of her entire household staff.',
          ),
        ],
        [
          choice(
            'call_favors',
            'Call in every favour you have ever earned in this city.',
            'ow_ceremony',
            { set: { helpFrom: 1 }, effects: { reputation: 1 } },
          ),
          choice(
            'ask_kelechi',
            "Call Kelechi. Femi's family has connections everywhere.",
            'ow_ceremony',
            {
              set: { helpFrom: 2 },
              effects: { romanceKelechi: 1 },
              statRequirement: { stat: 'romanceKelechi', minValue: 2 },
            },
          ),
          choice(
            'ask_damola',
            'Call Damola. He knows every vendor between Yaba and Epe.',
            'ow_ceremony',
            {
              set: { helpFrom: 3 },
              effects: { romanceDamola: 1 },
              statRequirement: { stat: 'romanceDamola', minValue: 2 },
            },
          ),
          gemChoice(
            'legend_band',
            'Drive to Uncle Sunny, the retired highlife legend, and beg him to play one more show.',
            'ow_ceremony',
            20,
            { set: { helpFrom: 4 }, effects: { reputation: 3 } },
          ),
        ],
      ),

      scene(
        'ow_ceremony',
        'introduction_ceremony',
        [
          n('By 2:15 p.m., the compound is a sea of coral and gold aso-ebi.', {
            variants: [
              {
                condition: helpFrom(1),
                text: 'By 2:15 p.m., three of your old clients have lent you their canopies, a church choir from Ikeja has turned up with drums, and the compound is a sea of coral and gold aso-ebi.',
              },
              {
                condition: helpFrom(2),
                text: "By 2:15 p.m., Kelechi has charmed a tent company owned by Femi's uncle into delivering in forty minutes, and he is personally hammering canopy pegs in a white agbada. The compound is a sea of coral and gold.",
              },
              {
                condition: helpFrom(3),
                text: "By 2:15 p.m., Damola has called in every favour on the Lagos food scene: a talking-drum crew from a buka in Mushin, canopies from a caterer's cousin. The compound is a sea of coral and gold.",
              },
              {
                condition: helpFrom(4),
                text: 'By 2:15 p.m., Uncle Sunny and His Golden Stars are tuning up under borrowed canopies, and three generations of guests are losing their minds. The compound is a sea of coral and gold.',
              },
            ],
          }),
          n(
            "Femi's family arrives singing. The women in gele the size of satellite dishes. The men pretending not to enjoy it.",
          ),
          n(
            'Tolani is presented, then pretends to refuse, then accepts, while the aunties shriek and the money starts to fly.',
          ),
          say(
            'tolani',
            'happy',
            "Ada! Ada, this is perfect. This is so perfect. I don't know how you did it.",
          ),
          n(
            'Across the crowd, Kelechi catches your eye and raises his glass.',
            { condition: atLeast('romanceKelechi', 2) },
          ),
          n('By the food tent, Damola is pretending not to watch you. Badly.', {
            condition: atLeast('romanceDamola', 2),
          }),
          n(
            'Then a hand closes on your elbow. Mrs. Adebayo-Coker steers you into the quiet of the side corridor.',
          ),
          say(
            'mummy',
            'normal',
            "Somebody called me this morning. A woman. She said you and the best man were together for three years. That you are only here to ruin my daughter's wedding over an old love story.",
          ),
          say('mummy', 'angry', 'Is it true?'),
        ],
        [
          choice(
            'tell_truth',
            'Tell her the truth: yes, you dated Kelechi. No, it has nothing to do with this job.',
            'ow_final',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "Yes, ma. Kelechi and I were together for three years. It ended four years ago. It has nothing to do with this job, and I would never use your daughter's wedding to fix my own heart.",
                ),
                n('Mrs. Adebayo-Coker looks at you for a long time.'),
                say(
                  'mummy',
                  'normal',
                  'Thank you for not lying to me. Everybody else in this city does.',
                ),
              ],
              effects: { reputation: 1, composure: 1 },
            },
          ),
          choice(
            'deny',
            "Deny it. One phone call shouldn't cost you everything.",
            'ow_final',
            {
              then: [
                say(
                  'ada',
                  'normal',
                  "It's a lie, ma. I don't know who would say such a thing.",
                ),
                n(
                  'Mrs. Adebayo-Coker looks at you for a long moment. You have the horrible feeling she already knows the truth.',
                ),
                say('mummy', 'normal', 'Very well. Go back to work.'),
              ],
              effects: { reputation: -1 },
            },
          ),
          choice(
            'turn_it',
            '"Ma, whoever called you also cancelled your band and your canopies. Twice. Let\'s find out who."',
            'ow_final',
            {
              then: [
                say(
                  'mummy',
                  'normal',
                  'Then find them, Miss Nwosu. Quickly. Before they find something else to cancel.',
                ),
              ],
              effects: { reputation: 2 },
              set: { allyMummy: 1 },
              statRequirement: { stat: 'composure', minValue: 3 },
            },
          ),
        ],
        { timer: 12 },
      ),

      // ── The end of the night ──────────────────────────────────────────────
      scene(
        'ow_final',
        'ceremony_night_carpark',
        [
          n(
            'Midnight. The last guest is gone. The canopies stand empty, strung with lights that nobody has turned off.',
            {
              variants: [
                {
                  condition: is('allyMummy', 1),
                  text: 'Midnight. Mrs. Adebayo-Coker has promised you the phone records of whoever called her by tomorrow morning. The canopies stand empty, strung with lights that nobody has turned off.',
                },
              ],
            },
          ),
          n('You walk out to your car with your shoes in your hand.'),
          n(
            'Kelechi is leaning on the gate, his agbada sleeves rolled up, waiting.',
            { condition: atLeast('romanceKelechi', 3) },
          ),
          n(
            'Damola is sitting on an upturned crate by the catering van, a plate of jollof on his knee. Two spoons.',
            { condition: atLeast('romanceDamola', 3) },
          ),
          n(
            'Your phone is heavy in your pocket. Three weeks to the wedding. Twenty-one days to pay your rent.',
          ),
        ],
        [
          choice('to_kelechi', 'Walk to Kelechi.', 'ow_end_kelechi', {
            condition: atLeast('romanceKelechi', 3),
            set: { route: 1 },
          }),
          choice('to_damola', 'Walk to Damola.', 'ow_end_damola', {
            condition: atLeast('romanceDamola', 3),
            set: { route: 2 },
          }),
          choice(
            'to_car',
            'Walk to your car. The wedding comes first.',
            'ow_end_solo',
            { set: { route: 3 } },
          ),
        ],
      ),

      scene(
        'ow_end_kelechi',
        'ceremony_night_carpark',
        [
          say(
            'kelechi',
            'normal',
            "I just wanted to say you were incredible today. That's all. I'll go.",
          ),
          say(
            'ada',
            'happy',
            'You hammered tent pegs in an agbada. That was incredible.',
            { condition: helpFrom(2) },
          ),
          say('ada', 'normal', 'Walk me to my car, Kelechi. Slowly.'),
          n('For the first time in four years, you laugh at the same time.'),
          n(
            'Your phone buzzes. Unknown number. A photo: your office door in Yaba, taken tonight.',
            { effect: 'glitch' },
          ),
          n('"Stay away from this wedding. Last warning."'),
        ],
        { chapterEnd: 'ow2_title' },
      ),

      scene(
        'ow_end_damola',
        'ceremony_night_carpark',
        [
          say(
            'damola',
            'normal',
            "I made too much jollof. It's a professional problem. You would be helping me.",
          ),
          say('ada', 'happy', 'Is it the smoky one or the gentle one?'),
          say('damola', 'happy', 'For you? I brought both.'),
          n(
            'You sit on the crate beside him. Your shoulders touch. Neither of you moves.',
          ),
          n(
            'Your phone buzzes. Unknown number. A photo: your office door in Yaba, taken tonight.',
            { effect: 'glitch' },
          ),
          n('"Stay away from this wedding. Last warning."'),
        ],
        { chapterEnd: 'ow2_title' },
      ),

      scene(
        'ow_end_solo',
        'ceremony_night_carpark',
        [
          n(
            'You start the engine. The fuel light comes on. Of course it does.',
          ),
          n(
            'You laugh anyway. Today was the best day of work you have ever done.',
          ),
          n(
            'Your phone buzzes. Unknown number. A photo: your office door in Yaba, taken tonight.',
            { effect: 'glitch' },
          ),
          n('"Stay away from this wedding. Last warning."'),
          n(
            'You save the photo. You screenshot the number. Then you text Chioma: "Wake up. We have a saboteur to catch."',
          ),
        ],
        { chapterEnd: 'ow2_title' },
      ),
    ],
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
