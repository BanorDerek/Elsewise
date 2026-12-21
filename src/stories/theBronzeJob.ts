// src/stories/theBronzeJob.ts
//
// "The Bronze Job" — Chapter 1: "Seventy-Two Hours"
// Heist. London.
//
// Osaro Igbinedion restores art in the basement of a Mayfair auction house.
// On a Tuesday, a collector's crate arrives with a bronze head her
// great-grandmother described in a story Osaro grew up on: an iyoba, a Queen
// Mother, taken from Benin City by British soldiers in 1897. It will be sold
// privately in 72 hours. The courts will take 18 months.
//
// Endings: clean getaway, the chase, the inside woman.

import {
  branch,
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
import { chapter2 } from './theBronzeJob/ch2';
import { chapter3 } from './theBronzeJob/ch3';
import { chapter4 } from './theBronzeJob/ch4';
import { chapter5 } from './theBronzeJob/ch5';
import { chapter6 } from './theBronzeJob/ch6';

const plan = (v: number) => is('plan', v);

export const theBronzeJob = defineStory(
  {
    id: 'the-bronze-job',
    title: 'The Bronze Job',
    tagline: 'One stolen queen. Three swaps. Thirty years of lies.',
    synopsis:
      'Osaro restores art in the basement of a London auction house. Then a crate arrives holding a bronze Queen Mother taken from Benin City in 1897, ' +
      "the one from her great-grandmother's stories. It will be sold to an anonymous buyer in 72 hours. The courts will take 18 months. " +
      'She has three days, a forger, a security expert with debts, and an auntie from Peckham who knows everybody.',
    genre: ['Heist', 'Thriller', 'Adventure'],
    coverImage: 'cover',
    estimatedPlayTime: 20,
    matureContent: false,
    protagonist: 'osaro',
    chapters: [
      {
        number: 1,
        title: 'Seventy-Two Hours',
        startSceneId: 'bj_title',
        teaser: 'A leopard with three dots, scratched inside the neck.',
      },
      {
        number: 2,
        title: 'The Twin',
        startSceneId: 'bj2_title',
        teaser: 'Vault 7-C, Geneva Freeport. Do you own a winter coat?',
      },
      {
        number: 3,
        title: 'Geneva',
        startSceneId: 'bj3_title',
        teaser: 'Dinner at eight. Come alone. Bring your appetite.',
      },
      {
        number: 4,
        title: 'Rennick',
        startSceneId: 'bj4_title',
        teaser: 'The vault is open for exactly forty minutes.',
      },
      {
        number: 5,
        title: 'Freeport',
        startSceneId: 'bj5_title',
        teaser: 'The vault door is closing.',
      },
      { number: 6, title: 'Homecoming', startSceneId: 'bj6_title' },
    ],
    transition: {
      type: 'fade',
      duration: 2400,
      colors: { primary: '#B8860B', secondary: '#3E2723', accent: '#FFD180' },
      title: 'The Bronze Job',
    },

    stats: [
      {
        id: 'crew',
        label: 'Crew Trust',
        color: '#FFB74D',
        icon: 'heart',
        hud: true,
        description: 'How much the crew trusts Osaro, and each other.',
      },
      {
        id: 'cover',
        label: 'Cover',
        color: '#90A4AE',
        icon: 'mask',
        hud: true,
        description: "How intact Osaro's cover at the auction house is.",
      },
      {
        id: 'planQuality',
        label: 'The Plan',
        color: '#FFD54F',
        icon: 'key',
        hud: true,
        description: 'How good the plan is. Better plans leave more ways out.',
      },
      {
        id: 'risk',
        label: 'Risk',
        color: '#EF5350',
        icon: 'flame',
        hud: true,
        description: 'How exposed the crew is. Higher is worse.',
      },
      {
        id: 'getaway',
        label: 'How Osaro got the queen back',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 crew moved as one, 2 fought for her, 3 stalled Rennick',
      },
      {
        id: 'recruited',
        label: 'Who she called first',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Bisi, 2 Marcus, 3 everyone',
      },
      {
        id: 'efeSecret',
        label: "Learned Auntie Efe's secret",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'plan',
        label: 'The plan',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 the gala, 2 the van, 3 the sewer',
      },
      {
        id: 'lostWax',
        label: 'Used the lost-wax method',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'knowsBuyer',
        label: 'Knows who the buyer is',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'marcusFate',
        label: 'What happened with Marcus',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 kept, 2 cut loose, 3 paid his debt',
      },
      {
        id: 'exit',
        label: 'How Osaro got out of Belgravia',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 walked out, 2 ran, 3 Voss let her go',
      },
      {
        id: 'askedMum',
        label: 'Called her mother about 1994',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'policeKnow',
        label: 'Told the police half the truth',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'marcusIn',
        label: 'Marcus came to Geneva',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'vossAlly',
        label: 'Partnered with Clara Voss',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'testedVoss',
        label: 'Tested Voss',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'playedAlong',
        label: 'Played along with Rennick',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'recorded',
        label: 'Recorded Rennick',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'tracedHacker',
        label: "Bisi traced Rennick's hacker",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'fakePlan',
        label: 'Bisi fed him a fake plan',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'vossCalled',
        label: 'Called Voss into the vault',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'efeSpoke',
        label: 'Auntie Efe faced Rennick',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'doorOpen',
        label: 'Bisi opened the vault',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'streamed',
        label: 'Bisi streamed the vault live',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
    ],

    characters: {
      osaro: {
        id: 'osaro',
        name: 'Osaro',
        playable: true,
        outfits: {
          caterer: {
            id: 'caterer',
            name: "Caterer's jacket",
            description:
              "A white caterer's jacket from Auntie Efe's cousin's company. Nobody looks twice at the help.",
          },
        },
        role: 'Osaro Igbinedion, 30. Art conservator from Benin City, working in London. Patient hands, impatient heart.',
        intro:
          'You are Osaro Igbinedion, 30, senior conservator at a Mayfair auction house. You grew up in Benin City, where your grandfather taught you to cast bronze on Igun Street. You have a rule: never get attached to anything that comes down to the basement.',
      },
      bisi: {
        id: 'bisi',
        name: 'Bisi',
        playable: true,
        role: 'Bisi "Ghost" Akande, 27. Forger and hacker from Peckham. Can copy anything except good manners.',
        intro:
          'You are Bisi "Ghost" Akande, 27: forger, hacker, terrible singer, and the best in London at all three. You live in Peckham with four screens and two cats. Nobody hacks Ghost.',
      },
      marcus: {
        id: 'marcus',
        name: 'Marcus',
        role: 'Marcus Bell, 38. Designed half the security systems in Mayfair. Owes the wrong people money.',
      },
      efe: {
        id: 'efe',
        name: 'Auntie Efe',
        role: 'Auntie Efe Osagie, 60s. Runs a Nigerian restaurant in Peckham. Knows everyone. Forgets nothing.',
        outfits: {
          caterer: {
            id: 'caterer',
            name: "Caterer's jacket",
            description:
              'A white catering jacket and a trolley of tiny Swiss cakes.',
          },
        },
      },
      voss: {
        id: 'voss',
        name: 'Ms. Voss',
        role: 'Clara Voss, 45. Head of security for the collector. Former Interpol. Never blinks first.',
      },
      rennick: {
        id: 'rennick',
        name: 'Rennick',
        role: 'Edward Rennick, 62. Art dealer. Soft voice, soft hands, thirty years of laundered history in a Geneva vault.',
      },
      ashcombe: {
        id: 'ashcombe',
        name: 'Sir Julian',
        role: 'Sir Julian Ashcombe, 70. Collector. Grandson of an officer on the 1897 expedition. Thinks of himself as a guardian.',
      },
    },

    endings: {
      homecoming: {
        id: 'homecoming',
        title: 'Homecoming',
        description:
          "You carried her the last ten metres into the Oba's palace yourself. Your mother said your grandfather would have danced.",
      },
      'the-ghost': {
        id: 'the-ghost',
        title: 'The Ghost',
        description:
          "Rennick sold your grandfather's copy for twenty-eight million francs. A month later, a queen arrived in Benin City with no sender and no note. Nobody will ever know.",
      },
      'the-long-way': {
        id: 'the-long-way',
        title: 'The Long Way',
        description:
          'Eighteen months, two courts and fourteen more stolen pieces later, she went home the legal way. The truth turned out to be a very good weapon.',
      },
    },

    unlocks: [
      {
        id: 'the_iyoba',
        name: 'The Iyoba',
        icon: '👑',
        description:
          'A bronze Queen Mother head from the court of Benin. Taken in 1897. Going home.',
        condition: atLeast('crew', 0),
      },
      {
        id: 'bisi_ghost',
        name: 'Bisi "Ghost" Akande',
        icon: '👻',
        description:
          'Forger, hacker, terrible singer. Best in London at all three.',
        condition: any(is('recruited', 1), is('recruited', 3)),
      },
      {
        id: 'marcus_debt',
        name: "Marcus's Debt",
        icon: '🎲',
        description:
          'Forty thousand pounds, owed to a man who works for the buyer.',
        condition: atLeast('marcusFate', 1),
      },
      {
        id: 'efe_husband',
        name: "Auntie Efe's Husband",
        icon: '🕯️',
        description: 'Arrested in 1994 trying to stop a sale. The same bronze.',
        condition: is('efeSecret', 1),
      },
      {
        id: 'the_replica',
        name: 'The Replica',
        icon: '🔥',
        description:
          'Cast by your own hands, the way your grandfather taught you.',
        condition: is('lostWax', 1),
      },
    ],
  },
  {
    1: [
      titleCard(
        'bj_title',
        'cover',
        'CHAPTER 1',
        'SEVENTY-TWO HOURS',
        'bj_intro',
        { pov: 'osaro' },
      ),

      scene(
        'bj_intro',
        'auction_basement',
        [
          n('London. Tuesday. Rain on the pavement grates above your head.'),
          n(
            "The basement of Harrowgate & Finch, Mayfair. White walls, cold light, and five centuries of other people's treasures waiting to be cleaned and sold.",
          ),
          n(
            "You are the senior conservator. You have soft brushes, steady hands, and a rule: you don't get attached to anything that comes down here.",
          ),
          n(
            'At 10:15 a.m., a crate arrives from the private collection of Sir Julian Ashcombe. "Private sale, Friday. Catalogue photography by Wednesday."',
          ),
          n('You lift the lid.'),
          n(
            "A bronze head. A woman. A tall beaded crown shaped like a parrot's beak, rows of coral beads up to her chin, two small bars carved above her eyes.",
            { effect: 'pulse', background: 'bronze_closeup' },
          ),
          n('An iyoba. A Queen Mother of Benin.', {
            background: 'bronze_closeup',
          }),
          n(
            'Your great-grandmother used to describe one exactly like this. The marks above the eyes. The chip on the left side of the crown, from the day the soldiers came in 1897 and her own grandmother watched them carry it away.',
            { background: 'bronze_closeup' },
          ),
          n('There is a chip on the left side of the crown.', {
            effect: 'flash',
            background: 'bronze_closeup',
          }),
        ],
        [
          choice(
            'photograph',
            'Photograph the catalogue page and the provenance file with your phone.',
            'bj_lawyer',
            { effects: { planQuality: 1, risk: 1 } },
          ),
          choice(
            'memorize',
            'Memorise everything. Leave no trace.',
            'bj_lawyer',
            { effects: { cover: 1 } },
          ),
        ],
      ),

      scene(
        'bj_lawyer',
        'london_rain_street',
        [
          n(
            'Lunch break. Rain. You stand under the awning of a closed bookshop and call a lawyer in Benin City who handles restitution cases.',
          ),
          n(
            '"Seventy-two hours? Osaro, a private sale is not a museum. There is no public pressure. A court injunction in the UK, if we are lucky, is eighteen months."',
          ),
          n(
            '"By then it\'ll be in a vault in Geneva. Or Dubai. Or a living room in Connecticut."',
          ),
          n(
            'You hang up. You stand there long enough for the rain to soak through your coat.',
          ),
          n(
            'There is a number in your phone you promised yourself you would never call again.',
          ),
          say('osaro', 'normal', 'Eighteen months. Fine.'),
          say('osaro', 'angry', 'Not fine.'),
        ],
        [
          choice(
            'call_bisi',
            "Call Bisi. If anyone can copy a bronze in three days, it's Ghost.",
            'bj_efe',
            { set: { recruited: 1 }, effects: { crew: 1 } },
          ),
          choice(
            'call_marcus',
            'Call Marcus. He designed half the security in Mayfair.',
            'bj_efe',
            { set: { recruited: 2 }, effects: { planQuality: 1 } },
          ),
          gemChoice(
            'call_all',
            'Call them both. Then call Auntie Efe. Go big or go home.',
            'bj_efe',
            15,
            { set: { recruited: 3 }, effects: { crew: 2, planQuality: 2 } },
          ),
        ],
      ),

      scene(
        'bj_efe',
        'efe_kitchen',
        [
          n(
            "Auntie Efe's restaurant in Peckham, after closing. The kitchen smells of pepper soup and bleach.",
          ),
          n(
            "She listens to the whole thing without interrupting, stirring a pot that doesn't need stirring.",
          ),
          say(
            'efe',
            'normal',
            'Sir Julian Ashcombe. I know that name. Everybody in this community over fifty knows that name.',
          ),
          say(
            'efe',
            'sad',
            'His grandfather was on the expedition. Captain Ashcombe. He sent home two crates. Ivory and bronze.',
          ),
          say(
            'efe',
            'normal',
            'Listen to me, Osaro. If you take it, you cannot sell it. You cannot keep it. You cannot even put it on your mantelpiece to look at for one night.',
          ),
          say(
            'efe',
            'normal',
            'It goes home. To Benin. To the palace. Or you leave it where it is. Promise me.',
          ),
        ],
        [
          choice('promise', '"I promise, Auntie. It goes home."', 'bj_crew', {
            then: [
              say('osaro', 'normal', 'I promise, Auntie. It goes home.'),
              say(
                'efe',
                'normal',
                'Good. Now eat. Nobody commits a crime on an empty stomach in my kitchen.',
              ),
            ],
            effects: { crew: 1 },
          }),
          choice(
            'ask_secret',
            '"You\'re not telling me something, Auntie."',
            'bj_efe_secret',
            { effects: { planQuality: 1 }, set: { efeSecret: 1 } },
          ),
        ],
      ),

      scene(
        'bj_efe_secret',
        'efe_kitchen',
        [
          n('She stops stirring.'),
          say(
            'efe',
            'sad',
            'In 1994, that same head was offered at an auction in Bond Street. My husband, God rest him, stood up in the room and said it was stolen.',
          ),
          say(
            'efe',
            'sad',
            'They took him out by the arms. Then the police came to our flat. "Harassment." "Public order." He was never the same after.',
          ),
          say(
            'efe',
            'normal',
            'The sale was cancelled. Ashcombe kept it. Thirty years.',
          ),
          say(
            'efe',
            'angry',
            'So, yes. I will help you. And I will cook for your crew. And if you are caught, I have never seen you in my life.',
          ),
        ],
        'bj_crew',
      ),

      scene(
        'bj_crew',
        'crew_warehouse',
        [
          n(
            'Wednesday morning. A rented unit in a Bermondsey railway arch, a train thundering overhead every four minutes.',
          ),
          say(
            'bisi',
            'happy',
            "Osaro! You only call me when you need a crime. I'm flattered. Is it a crime?",
            {
              variants: [
                {
                  condition: is('recruited', 2),
                  text: "Osaro. Marcus told me you didn't call me first. I'm deeply hurt. Is it a crime?",
                },
              ],
            },
          ),
          say(
            'marcus',
            'normal',
            "It's a crime, Bisi. Good morning, Osaro. You look like you haven't slept.",
            {
              variants: [
                {
                  condition: is('recruited', 1),
                  text: "Bisi said you didn't call me. And yet here I am, because I can't resist a bad idea. Morning, Osaro.",
                },
              ],
            },
          ),
          n(
            "On the table: Marcus's hand-drawn floor plans of Ashcombe's Belgravia house. Bisi's laptop. Auntie Efe's jollof in four foil trays.",
          ),
          say(
            'marcus',
            'normal',
            "Three ways in. Thursday night, Ashcombe throws a preview party for the buyer. Friday morning, an armoured van takes the head to the buyer's plane. Or there's a Victorian storm sewer under his garden that nobody's mapped since 1950.",
          ),
          say(
            'bisi',
            'happy',
            'I vote sewer. Purely because I want to see Marcus in waders.',
          ),
        ],
        [
          choice(
            'plan_gala',
            'The gala. Walk in through the front door, in disguise, and swap it under their noses.',
            'bj_replica',
            { set: { plan: 1 }, effects: { planQuality: 1 } },
          ),
          choice(
            'plan_van',
            'The van. Intercept the armoured transport on the M25.',
            'bj_replica',
            { set: { plan: 2 }, effects: { risk: 2 } },
          ),
          choice(
            'plan_sewer',
            'The sewer. Come up under the vault while the house is asleep.',
            'bj_replica',
            { set: { plan: 3 }, effects: { planQuality: 1, risk: 1 } },
          ),
        ],
      ),

      scene(
        'bj_replica',
        'replica_workshop',
        [
          n(
            "Every plan needs the same thing: a perfect copy, so nobody notices the real one is gone until it's already over the sea.",
          ),
          n('Bisi builds a 3D model from your memory and your photos.', {
            variants: [
              {
                condition: atLeast('cover', 1),
                text: 'Bisi builds a 3D model from your sketches. "You memorised the beads? All of them? You\'re a freak, Osaro. I love it."',
              },
            ],
          }),
          n(
            "The printed resin core looks right. It doesn't feel right. A bronze is heavy and alive. Resin is heavy and dead.",
          ),
          say(
            'bisi',
            'normal',
            "It's ninety per cent there. Nobody's going to pick it up and weigh it, babe.",
          ),
          say('osaro', 'normal', 'Voss will. That woman weighs her shopping.'),
        ],
        [
          choice(
            'all_night',
            'Work all night on the patina. Every bead. Every pit.',
            'bj_ashcombe',
            {
              then: [
                n(
                  'You work until the trains stop and start again. Every bead. Every pit. Every place where five hundred years of hands have worn the bronze smooth. At dawn, Bisi finds you asleep with a brush still in your hand.',
                ),
              ],
              effects: { planQuality: 2 },
            },
          ),
          choice(
            'good_enough',
            'Good enough. Sleep matters too, and time is short.',
            'bj_ashcombe',
            {
              then: [
                n(
                  'You put the brush down at midnight. Good enough. You lie awake until three anyway, thinking about Voss and her shopping.',
                ),
              ],
              effects: { risk: 1 },
            },
          ),
          gemChoice(
            'lost_wax',
            'Cast it in real bronze, the lost-wax way your grandfather taught you in Igun Street.',
            'bj_lost_wax',
            12,
            { effects: { planQuality: 3 }, set: { lostWax: 1 } },
          ),
        ],
      ),

      scene(
        'bj_lost_wax',
        'replica_workshop',
        [
          n(
            'Marcus finds you a small foundry in Deptford that asks no questions for cash.',
          ),
          n(
            'You shape the wax with your own hands, the way your grandfather showed you on Igun Street when you were eight, swatting your fingers when you rushed.',
          ),
          n(
            'You pack it in clay. You pour the bronze. The wax melts and runs out, and leaves the shape behind.',
            { effect: 'flash' },
          ),
          n('When you break the mould at 4 a.m., Bisi actually goes quiet.'),
          say(
            'bisi',
            'shocked',
            "Osaro. I can't tell which one is which in the photos. I made the photos.",
          ),
        ],
        'bj_ashcombe',
      ),

      scene(
        'bj_ashcombe',
        'auction_basement',
        [
          n(
            'Wednesday afternoon. You are photographing the iyoba for the catalogue when the basement door opens and the air changes.',
          ),
          n(
            'Sir Julian Ashcombe. Silver hair, a cashmere scarf, and the confidence of a man whose family has never once been asked to give anything back.',
          ),
          say(
            'ashcombe',
            'happy',
            'Ah, the conservator. Do be careful with her. She has been in my family for a hundred and twenty-nine years.',
          ),
          say(
            'ashcombe',
            'happy',
            'People say these things should "go home". Nonsense. My grandfather saved her from a burning city. She would be dust if not for us. We are her guardians.',
          ),
          n('He rests one hand on the crate, like a man patting a horse.'),
          say(
            'ashcombe',
            'normal',
            "You're from Nigeria, I believe? You must find this terribly exciting. A little piece of your heritage.",
          ),
        ],
        [
          choice(
            'bite_tongue',
            'Smile. "She\'s extraordinary, Sir Julian." Say nothing else.',
            'bj_voss',
            {
              then: [
                say('osaro', 'normal', "She's extraordinary, Sir Julian."),
                n(
                  'You say nothing else. You smile until your face aches. He pats the crate once more and leaves, pleased with his conversation.',
                ),
              ],
              effects: { cover: 1 },
            },
          ),
          choice(
            'correct_him',
            '"The city burned because the soldiers set it on fire, sir. She didn\'t need saving from them."',
            'bj_voss',
            {
              then: [
                say(
                  'osaro',
                  'normal',
                  "The city burned because the soldiers set it on fire, sir. She didn't need saving from them.",
                ),
                n(
                  "Sir Julian's smile doesn't move. He looks at you the way you might look at a painting that has started to talk.",
                ),
                say(
                  'ashcombe',
                  'normal',
                  'How very passionate. Do carry on with the photographs.',
                ),
              ],
              effects: { cover: -1, crew: 1 },
            },
          ),
          choice(
            'ask_buyer_ashcombe',
            'Ask, lightly: "Is the new guardian someone who will let people see her?"',
            'bj_voss',
            {
              then: [
                say(
                  'osaro',
                  'happy',
                  'Is the new guardian someone who will let people see her?',
                ),
                say(
                  'ashcombe',
                  'normal',
                  "Oh, I shouldn't think so. Very private man. Swiss, I believe. Or Swiss money, at any rate.",
                ),
                n('He laughs at his own joke all the way up the stairs.'),
              ],
              effects: { planQuality: 1 },
            },
          ),
        ],
      ),

      scene(
        'bj_voss',
        'auction_basement',
        [
          n(
            'Thursday, 9 a.m. You are back in the basement, because missing work today would be the most suspicious thing you could do.',
          ),
          n(
            'Clara Voss comes down the stairs without a sound. Grey coat. Grey eyes. She walks straight to the crate.',
          ),
          say(
            'voss',
            'normal',
            'Ms. Igbinedion. Sir Julian asked me to confirm the condition report before tonight.',
          ),
          say(
            'voss',
            'normal',
            "You have bronze residue under your fingernails. That's interesting. This piece hasn't needed cleaning.",
          ),
          n(
            "Your hands are in your lap. You don't move them. You can feel her looking at them anyway.",
          ),
        ],
        [
          choice(
            'client_piece',
            '"I\'ve been restoring a client\'s Victorian doorknocker. Very dull."',
            'bj_marcus',
            {
              then: [
                say(
                  'osaro',
                  'normal',
                  "I've been restoring a client's Victorian doorknocker. Very dull.",
                ),
                say('voss', 'normal', 'How dull.'),
                n(
                  "She writes something in a small black notebook. She doesn't let you see what.",
                ),
              ],
              effects: { cover: 1 },
            },
          ),
          choice(
            'charm_voss',
            'Smile. "You notice everything. Do you ever get a day off?"',
            'bj_marcus',
            {
              then: [
                say(
                  'osaro',
                  'happy',
                  'You notice everything. Do you ever get a day off?',
                ),
                say('voss', 'normal', 'Not since 2009.'),
                n("For half a second, something like a smile. Then it's gone."),
              ],
              effects: { cover: 1, risk: 1 },
            },
          ),
          choice(
            'ask_buyer',
            '"Who is the buyer, Ms. Voss? He\'s paying a lot for a piece with this history."',
            'bj_marcus',
            {
              effects: { planQuality: 1, cover: -1 },
              set: { knowsBuyer: 1 },
              statRequirement: { stat: 'planQuality', minValue: 3 },
            },
          ),
        ],
      ),

      scene(
        'bj_marcus',
        'crew_warehouse',
        [
          n(
            'Thursday afternoon. Back at the railway arch. Marcus is quiet in a way that makes Bisi stop singing.',
            {
              variants: [
                {
                  condition: is('knowsBuyer', 1),
                  text: 'Thursday afternoon. Voss told you more than she meant to: the buyer is a Swiss holding company owned by a man called Rennick. When you say the name at the railway arch, Marcus goes white.',
                },
              ],
            },
          ),
          say('marcus', 'sad', 'I need to tell you something before tonight.'),
          say(
            'marcus',
            'sad',
            'I owe forty thousand pounds. Cards. A man called Rennick bought my debt last year. Rennick works for the buyer.',
          ),
          say(
            'marcus',
            'normal',
            "I didn't know until yesterday. I swear. But if he finds out I'm on this job, he'll use me. And if this goes wrong, he'll say I set it up.",
          ),
          say('bisi', 'angry', 'Marcus. Mate. You absolute tragedy.'),
        ],
        [
          choice(
            'keep_marcus',
            '"You\'re on the crew. We go in together."',
            'bj_go',
            { effects: { crew: 2 }, set: { marcusFate: 1 } },
          ),
          choice(
            'cut_marcus',
            "\"I'm sorry. You're out. We can't risk it.\"",
            'bj_go',
            { effects: { crew: -1, risk: -1 }, set: { marcusFate: 2 } },
          ),
          gemChoice(
            'pay_debt',
            'Empty your savings. Pay his debt tonight, before the job.',
            'bj_go',
            15,
            { effects: { crew: 3, risk: -1 }, set: { marcusFate: 3 } },
          ),
        ],
      ),

      scene(
        'bj_go',
        'crew_warehouse',
        [
          n(
            'Thursday, 7 p.m. Auntie Efe brings pepper soup and says a prayer over all of you, including Bisi, who pretends not to cry.',
          ),
          n('Marcus is gone. His drawings are still on the table.', {
            condition: is('marcusFate', 2),
          }),
          say(
            'efe',
            'normal',
            'Bring her home. And bring yourselves home. In that order is fine.',
          ),
          n(
            'Bisi zips her jacket. "Right. Let\'s go and commit some restitution."',
          ),
        ],
        {
          branches: [branch(plan(2), 'bj_van'), branch(plan(3), 'bj_sewer')],
          otherwise: 'bj_gala',
        },
      ),

      scene(
        'bj_gala',
        'gala_ballroom',
        [
          n(
            "Ashcombe's house, Belgravia. Chandeliers, string quartet, a hundred people who have never once wondered where their antiques came from.",
          ),
          n(
            "You are in a white caterer's jacket from Auntie Efe's cousin's company, carrying a tray of canapés with a Queen Mother hidden in the trolley underneath.",
          ),
          say(
            'ashcombe',
            'happy',
            'My grandfather saved this extraordinary object from a city in flames. Tonight, it passes to a new guardian.',
          ),
          n(
            'Polite applause. Your hand tightens on the tray until the glasses rattle.',
          ),
        ],
        [
          choice(
            'fire_alarm',
            'Signal Bisi to trip the fire alarm.',
            'bj_swap',
            {
              then: [
                n(
                  'You touch your earpiece twice. Somewhere upstairs, an alarm starts screaming. A hundred people in black tie stampede politely towards the exits.',
                ),
              ],
              effects: { risk: 1 },
            },
          ),
          choice(
            'wait_speech',
            'Wait. When the speech ends, everyone goes to the terrace for the fireworks.',
            'bj_swap',
            {
              then: [
                n(
                  'You wait. The speech goes on for eleven more minutes. Then fireworks bloom over the garden, and every guest drifts out to the terrace with a glass in hand.',
                ),
              ],
              effects: { planQuality: 1 },
            },
          ),
          gemChoice(
            'ashcombe_tour',
            'Ask Sir Julian, in your best posh accent, to show you the piece himself.',
            'bj_swap',
            10,
            {
              then: [
                say(
                  'osaro',
                  'happy',
                  'Sir Julian, darling, would you show me the piece yourself? I simply must see her up close.',
                ),
                n(
                  "He is delighted. He leads you to the vault personally, unlocks it with his own key and talks for ten minutes about his grandfather. You don't hear a word.",
                ),
              ],
              effects: { planQuality: 2, cover: 1 },
            },
          ),
        ],
        { change: { osaro: 'caterer' } },
      ),

      scene(
        'bj_van',
        'm25_night_van',
        [
          n(
            'Friday, 5:40 a.m. The M25, junction 14, the airport exit. Rain, sodium lights, and an armoured van with two guards who are on their third coffee.',
          ),
          n(
            'Bisi has hacked the overhead signs. LANE CLOSED. DIVERSION. The van follows them off the motorway onto a service road you rented for the night.',
          ),
          n('Marcus, in a high-vis jacket, waves it to a stop.', {
            condition: any(is('marcusFate', 1), is('marcusFate', 3)),
          }),
        ],
        [
          choice(
            'roadworks',
            'Keep up the roadworks act. Swap it during the "safety inspection."',
            'bj_swap',
            {
              then: [
                n(
                  'You walk up to the van in a hard hat and a high-vis vest. "Safety inspection, lads. Won\'t take a minute." Both guards get out to stretch their legs. Nobody checks the back.',
                ),
              ],
              effects: { risk: 1 },
            },
          ),
          choice(
            'fuel_stop',
            "Let them go. Bisi's drone has already disabled the van's fuel gauge. They'll stop at Heston services.",
            'bj_swap',
            {
              then: [
                n(
                  'You let them go. Forty minutes later, the van pulls into Heston services with an empty tank, and two guards go in for a full English breakfast.',
                ),
              ],
              effects: { planQuality: 1 },
            },
          ),
        ],
      ),

      scene(
        'bj_sewer',
        'victorian_sewer',
        [
          n(
            'Thursday, 11:50 p.m. A Victorian storm sewer under Chelsea. Brick tunnels, beautiful and horrible, water to your knees and rising.',
          ),
          say(
            'bisi',
            'normal',
            '(over the radio) Rain upstream. You have about twenty minutes before that tunnel is full. No pressure, babe.',
          ),
          n(
            "Above you, through the iron grate: the floor of Ashcombe's vault.",
          ),
        ],
        [
          choice('push_on', 'Push on. Cut the grate now.', 'bj_swap', {
            then: [
              n(
                'You cut the grate with water at your chest, cold enough to stop your heart. It gives on the third try.',
              ),
            ],
            effects: { risk: 1 },
          }),
          choice(
            'wait_signal',
            'Wait for the signal that the vault camera loop is running.',
            'bj_swap',
            {
              then: [
                n(
                  'You wait in the dark, water rising past your waist, counting. Then Bisi: "Loop\'s running, babe. Go."',
                ),
              ],
              effects: { planQuality: 1 },
            },
          ),
        ],
      ),

      scene(
        'bj_swap',
        'ashcombe_vault',
        [
          n('The vault. Glass case, a single spotlight, and her.', {
            variants: [
              {
                condition: plan(2),
                text: 'The back of the armoured van. Foam padding, a single torch, and her.',
              },
            ],
          }),
          n(
            'You lift the real iyoba out of her case. She is heavier than you expected. She is warm from the light.',
          ),
          n(
            "You put your replica in her place. Your hands don't shake. They should be shaking.",
            {
              variants: [
                {
                  condition: is('lostWax', 1),
                  text: "You put your replica in her place. Your grandfather's method, your hands. For one second you aren't sure which one you're holding.",
                },
              ],
            },
          ),
          n('The door opens behind you.', { effect: 'shake' }),
          say('voss', 'normal', 'Ms. Igbinedion. I did wonder.'),
          n('Clara Voss. No gun. No radio raised. Just watching.'),
        ],
        [
          choice(
            'walk_out',
            'Walk past her, calm. "Good evening, Ms. Voss." Like you belong here.',
            'bj_end_clean',
            { condition: atLeast('cover', 2), set: { exit: 1 } },
          ),
          choice('run', 'Run.', 'bj_end_chase', { set: { exit: 2 } }),
          choice(
            'hand_card',
            'Hand her a card: "Your boss is selling stolen goods to a criminal. Want to be on the right side of this?"',
            'bj_end_turn',
            {
              condition: any(is('knowsBuyer', 1), atLeast('crew', 4)),
              set: { exit: 3 },
            },
          ),
        ],
      ),

      scene(
        'bj_end_clean',
        'getaway_van_night',
        [
          n(
            "You walk past her. She doesn't stop you. You don't know why. You don't look back to find out.",
          ),
          n(
            'In the van, Bisi throws her arms around you, and then around the crate, and then around Marcus, who allows it.',
            {
              variants: [
                {
                  condition: is('marcusFate', 2),
                  text: 'In the van, Bisi throws her arms around you, and then around the crate. "Marcus is going to be so jealous he missed this," she says, and neither of you laughs.',
                },
              ],
            },
          ),
          say(
            'bisi',
            'happy',
            "Okay, okay, okay. Just for the record. Let me scan her. For the insurance we don't have.",
          ),
          n('The scanner beeps. Bisi frowns. She scans again.', {
            effect: 'pulse',
          }),
          say(
            'bisi',
            'shocked',
            'Osaro. The metal is wrong. This alloy is modern. Post-1950.',
          ),
          say(
            'osaro',
            'shocked',
            "That's impossible. I've held her. I know her.",
          ),
          say(
            'bisi',
            'sad',
            "You've held a copy, babe. Someone got here first. Thirty years ago.",
          ),
        ],
        { chapterEnd: 'bj2_title' },
      ),

      scene(
        'bj_end_chase',
        'getaway_van_night',
        [
          n(
            'You run. Through the service corridor, through a kitchen full of shouting chefs, over a garden wall that takes the skin off both your knees.',
          ),
          n(
            'Bisi skids the van around the corner at exactly the right second and you fall into the back holding a Queen Mother like a newborn.',
          ),
          say('bisi', 'happy', 'Go, go, go! I love you! Never do that again!'),
          n(
            'Twenty minutes later, parked under a railway bridge in Vauxhall, she scans the bronze. She frowns. She scans again.',
            { effect: 'pulse' },
          ),
          say(
            'bisi',
            'shocked',
            'Osaro. This alloy is modern. Post-1950. This is a copy.',
          ),
          say('osaro', 'shocked', 'Then where is she?'),
          say('bisi', 'sad', 'Someone got here first. Thirty years ago.'),
        ],
        { chapterEnd: 'bj2_title' },
      ),

      scene(
        'bj_end_turn',
        'getaway_van_night',
        [
          n(
            'Voss reads the card. She reads it again. Then she looks at the bronze in your arms for a long, long moment.',
          ),
          say(
            'voss',
            'normal',
            'I was a police officer for nineteen years, Ms. Igbinedion. I know what a stolen thing looks like.',
          ),
          say('voss', 'sad', 'I was never here.'),
          n(
            'In the van, Bisi scans the bronze for the record. The scanner beeps wrong. She scans it again.',
            { effect: 'pulse' },
          ),
          say('bisi', 'shocked', "Osaro. It's modern. Post-1950. It's a copy."),
          n('Your phone buzzes. A text from an unknown number.'),
          n(
            '"Check your replica\'s twin. Rennick has had the real one since 1994. — C.V."',
            { effect: 'glitch' },
          ),
        ],
        { chapterEnd: 'bj2_title' },
      ),
    ],
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
