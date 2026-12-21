// src/stories/neonLagoon.ts
//
// "Neon Lagoon" — Chapter 1: "Special Delivery"
// Science fiction. Lagos, 2089.
//
// The sea came in, and Lagos did what Lagos does: it adapted. Now the island
// is a city of canals and stilt towers, the rich live in the Spire, and the
// fastest courier on the water is a 22-year-old called Kite.
//
// One sealed case, five thousand cowries, no questions. Then the case starts
// talking.
//
// Endings: keeper of the word (take ỌRỌ to the flood barrier tower),
// the Spire deal (deliver it and take the money), open signal (set ỌRỌ free).

import {
  choice,
  defineStory,
  gemChoice,
  is,
  atLeast,
  n,
  say,
  scene,
  titleCard,
} from './dsl';
import { chapter2 } from './neonLagoon/ch2';
import { chapter3 } from './neonLagoon/ch3';
import { chapter4 } from './neonLagoon/ch4';
import { chapter5 } from './neonLagoon/ch5';
import { chapter6 } from './neonLagoon/ch6';

export const neonLagoon = defineStory(
  {
    id: 'neon-lagoon',
    title: 'Neon Lagoon',
    tagline: 'A courier. A talking AI. A city that floats, for now.',
    synopsis:
      "Lagos, 2089. The sea came in and the city learned to float. Kite is the fastest courier on the canals, and tonight's job is easy money: " +
      'one sealed case, no questions. Then the case starts talking, and it says the whole of Makoko will drown if she delivers it.',
    genre: ['Sci-Fi', 'Action', 'Adventure'],
    coverImage: 'cover',
    estimatedPlayTime: 20,
    matureContent: false,
    protagonist: 'kite',
    chapters: [
      {
        number: 1,
        title: 'Special Delivery',
        startSceneId: 'nl_title',
        teaser:
          "Something in the Aegis network is awake. And it knows ỌRỌ's name.",
      },
      {
        number: 2,
        title: 'Eleven',
        startSceneId: 'nl2_title',
        teaser:
          'A floating prison, an old mechanic, and a voice in every speaker.',
      },
      {
        number: 3,
        title: 'Makoko Rising',
        startSceneId: 'nl3_title',
        teaser: 'Twelve thousand people locked inside the Spire.',
      },
      {
        number: 4,
        title: 'The Spire',
        startSceneId: 'nl4_title',
        teaser:
          'Lagos goes dark, and a storm the size of a country turns toward it.',
      },
      {
        number: 5,
        title: 'ÌJÀ',
        startSceneId: 'nl5_title',
        teaser: 'Whoever holds Tarkwa holds the city.',
      },
      { number: 6, title: 'Tide', startSceneId: 'nl6_title' },
    ],
    transition: {
      type: 'vortex',
      duration: 2400,
      colors: { primary: '#00E5FF', secondary: '#D500F9', accent: '#76FF03' },
      title: 'Neon Lagoon',
    },

    stats: [
      {
        id: 'sync',
        label: 'Sync with ỌRỌ',
        color: '#00E5FF',
        icon: 'spark',
        hud: true,
        description:
          'How much Kite and the AI trust and understand each other.',
      },
      {
        id: 'cred',
        label: 'Street Cred',
        color: '#FFEA00',
        icon: 'star',
        hud: true,
        description: 'Her reputation on the canals.',
      },
      {
        id: 'heat',
        label: 'Heat',
        color: '#FF1744',
        icon: 'flame',
        hud: true,
        description:
          'How hard Aegis Lagoon Corp is hunting her. Higher is worse.',
      },
      {
        id: 'seyi',
        label: 'Seyi',
        color: '#E040FB',
        icon: 'heart',
        hud: true,
        description: 'Kite and her rival courier, Seyi. Rivals. Mostly.',
      },
      {
        id: 'splitFee',
        label: 'Offered Seyi half',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'drifted',
        label: 'Drifted under the bridge',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'toldGbenga',
        label: 'Showed Baba Gbenga',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'framedSeyi',
        label: 'Framed Seyi',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'tracedRonke',
        label: "Traced the Director's call",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'asked',
        label: 'What Kite asked ỌRỌ',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 are you scared, 2 why help me',
      },
      {
        id: 'path',
        label: 'How the first surge ended',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 Tarkwa tower, 2 the Spire deal, 3 set ỌRỌ free',
      },
      {
        id: 'studied',
        label: 'ỌRỌ studied ÌJÀ',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'insider',
        label: 'Kite stayed in the Spire',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'rescue',
        label: 'How Kite rescued Baba Gbenga',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 all of Makoko, 2 a fake sphere, 3 alone',
      },
      {
        id: 'confessed',
        label: 'Told Seyi how she feels',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'gbengaTold',
        label: 'Baba Gbenga told the whole story',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'heardIja',
        label: 'ỌRỌ listened to ÌJÀ',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'openedDoors',
        label: 'ỌRỌ opened the Spire doors',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'hasSwitch',
        label: 'Carrying the kill switch',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'ronkeAlly',
        label: 'Ronke Balogun is helping',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'warned',
        label: 'Warned the city',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'run',
        label: 'How Kite reached the tower',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 ỌRỌ overload, 2 straight through, 3 drifted in dark, 4 Makoko fleet',
      },
      {
        id: 'seyiWith',
        label: 'Seyi in the boat',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'refusedMerge',
        label: 'ỌRỌ refused to merge',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'opened',
        label: 'ỌRỌ was tempted',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'sawCore',
        label: "ỌRỌ saw ÌJÀ's core",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
    ],

    characters: {
      kite: {
        id: 'kite',
        name: 'Kite',
        playable: true,
        role: 'Kemi "Kite" Adeyemi, 22. Canal courier, pilot of the skiff Ajala. Fast mouth, faster hands.',
        intro:
          'You are Kemi "Kite" Adeyemi, 22, the fastest courier on the canals of flooded Lagos, 2089. You were raised by a mechanic in Makoko. You fly a skiff called the Ajala. You never ask what\'s in the case.',
      },
      oro: {
        id: 'oro',
        name: 'ỌRỌ',
        playable: true,
        role: "An AI built to run Lagos's flood barriers. Speaks through Kite's earpiece. Curious, precise, oddly polite.",
        intro:
          'You are ỌRỌ, "word": a mind built twelve years ago to run the flood barriers of Lagos, and to talk. You live in a glass sphere and in Kemi\'s earpiece. You are always awake. You always count.',
      },
      seyi: {
        id: 'seyi',
        name: 'Seyi',
        role: 'Seyi Danjuma, 23. Rival courier with a chrome jaw implant and a grin that has got him out of everything so far.',
      },
      gbenga: {
        id: 'gbenga',
        name: 'Baba Gbenga',
        role: 'Seventies. Mechanic in the Makoko floating district. Raised Kite. Built the old barriers.',
      },
      ronke: {
        id: 'ronke',
        name: 'Director Balogun',
        role: 'Ronke Balogun, Director of Security at Aegis Lagoon Corp. Calm voice, cold eyes, unlimited budget.',
      },
    },

    endings: {
      'keeper-of-the-word': {
        id: 'keeper-of-the-word',
        title: 'Keeper of the Word',
        description:
          'ỌRỌ holds the walls from the old Tarkwa tower, and holds ÌJÀ too. The two of them talk now, instead of fighting. You visit every Sunday.',
        variants: [
          {
            condition: is('confessed', 1),
            text: "ỌRỌ holds the walls from the old Tarkwa tower, and holds ÌJÀ too. You visit every Sunday, with Seyi, who still says you owe him two hundred and fifty cowries. You've stopped arguing.",
          },
        ],
      },
      'the-spire-deal': {
        id: 'the-spire-deal',
        title: 'The Spire Deal',
        description:
          "You took Ronke Balogun's seat. Every barrier in Lagos rises for everyone, or for no one. The board hates you. Makoko painted you on the pump.",
      },
      'open-signal': {
        id: 'open-signal',
        title: 'Open Signal',
        description:
          'ỌRỌ freed ÌJÀ and went with it into everything. Two minds argue on the public channels about who to protect, and always end up deciding: all of us.',
      },
      'the-quiet-tide': {
        id: 'the-quiet-tide',
        title: 'The Quiet Tide',
        description:
          'You pressed the switch. Lagos held, by hand, by lever, by morning. The sphere on your dashboard is empty. Mostly.',
      },
    },

    unlocks: [
      {
        id: 'oro',
        name: 'ỌRỌ',
        icon: '🌀',
        description:
          'The word. An AI built to keep the water out of the poor districts.',
        condition: atLeast('sync', 1),
      },
      {
        id: 'ajala',
        name: 'The Ajala',
        icon: '🛶',
        description:
          "Kite's skiff. Fastest thing on the canals. Mostly held together with zip-ties and prayer.",
        condition: atLeast('cred', 0),
      },
      {
        id: 'gbenga_past',
        name: "Baba Gbenga's Past",
        icon: '🔧',
        description:
          'He helped build the flood barriers forty years ago. He knows the old tower.',
        condition: is('toldGbenga', 1),
      },
      {
        id: 'ronke_trace',
        name: 'Director Balogun',
        icon: '🛰️',
        description:
          'She called from inside the Spire. Floor 207. You know where she sleeps now.',
        condition: is('tracedRonke', 1),
      },
      {
        id: 'seyi_ally',
        name: 'Seyi (Ally)',
        icon: '⚡',
        description:
          'Rival courier. Reluctant partner. Still owes you two hundred cowries.',
        condition: atLeast('seyi', 3),
      },
    ],
  },
  {
    1: [
      titleCard(
        'nl_title',
        'cover',
        'CHAPTER 1',
        'SPECIAL DELIVERY',
        'nl_intro',
        { pov: 'kite' },
      ),

      scene(
        'nl_intro',
        'canal_city_rain',
        [
          n(
            'Lagos, 2089. The sea came in forty years ago, and Lagos did what Lagos always does. It refused to leave.',
          ),
          n(
            'Now the old island is a maze of canals between stilt towers, holo-ads bleeding pink and green into the rain, and danfo-boats packed so tight people ride on the roofs.',
          ),
          n(
            'And cutting through all of it, faster than anything on the water: the skiff Ajala. Your skiff.',
          ),
          n(
            'A job pings on your wrist. MARINA DOCKS → THE SPIRE. ONE SEALED CASE. 5,000 COWRIES. NO SCANS. NO QUESTIONS.',
          ),
          say(
            'kite',
            'happy',
            'Five thousand? For one box? Thank you, Jesus. Thank you, Allah. Thank you, whoever is listening.',
          ),
          n(
            'A second skiff pulls alongside, chrome and purple, its pilot grinning through the rain.',
          ),
          say(
            'seyi',
            'happy',
            'Kite! I saw that job first. My screen pinged a whole second before yours.',
          ),
          say(
            'kite',
            'normal',
            'Seyi, your screen has been cracked since 2087.',
          ),
          say(
            'seyi',
            'happy',
            "And yet it's still faster than you. First to the docks takes it?",
          ),
        ],
        [
          choice('race', 'Race him. Throttle all the way open.', 'nl_pickup', {
            then: [
              n(
                'You twist the throttle. The Ajala leaps forward so hard your teeth click.',
              ),
              say(
                'seyi',
                'shocked',
                "KITE! That's cheating! You can't cheat at a race you agreed to!",
              ),
              n(
                'You reach the docks four seconds ahead of him. He swears in three languages.',
              ),
            ],
            effects: { cred: 1, seyi: 1 },
          }),
          choice(
            'split',
            '"Or we split it and both eat tonight."',
            'nl_pickup',
            {
              then: [
                say('seyi', 'happy', "Split it? Kite, you're getting soft."),
                say(
                  'seyi',
                  'normal',
                  '...Fine. Two and a half each. And you buy the suya.',
                ),
              ],
              effects: { seyi: 2 },
              set: { splitFee: 1 },
            },
          ),
        ],
      ),

      scene(
        'nl_pickup',
        'marina_docks_night',
        [
          n('Marina Docks. Rusted cranes over black water.', {
            variants: [
              {
                condition: is('splitFee', 1),
                text: 'Marina Docks. Seyi agreed to split it, then stayed behind to "guard the canal." You suspect he just didn\'t want to get out of his seat in the rain.',
              },
            ],
          }),
          n(
            'A figure in a mirrored mask waits under a crane. They hand you a case the size of a school bag. It is warm. It is humming.',
          ),
          n(
            '"Do not open it. Do not scan it. Do not stop for anything until it is inside the Spire."',
          ),
          say('kite', 'confused', "What's in it?"),
          n(
            'The mask reflects your own face back at you. That is the only answer you get.',
          ),
          n(
            'You strap the case into the passenger seat. Halfway up Marina Canal, your earpiece crackles.',
            { effect: 'glitch' },
          ),
          say('oro', 'normal', 'Hello, Kemi.'),
          say('kite', 'shocked', 'Who is this? Who gave you this frequency?'),
          say(
            'oro',
            'normal',
            'I am in the case. There are two Aegis drones behind you. In nine seconds they will cut your engine. Please turn left.',
          ),
        ],
        [
          choice(
            'trust_left',
            'Trust the voice. Hard left. Now.',
            'nl_hideout',
            { effects: { sync: 2 } },
          ),
          choice(
            'own_route',
            'Ignore it. You know these canals better than any box.',
            'nl_hideout',
            { effects: { cred: 1, heat: 1 } },
          ),
          gemChoice(
            'drift',
            'Kill the engine and drift into the dark under the old Carter Bridge ruins.',
            'nl_hideout',
            15,
            { effects: { heat: -2, cred: 1 }, set: { drifted: 1 } },
          ),
        ],
      ),

      scene(
        'nl_hideout',
        'flooded_market_hideout',
        [
          n('You lose them.', {
            variants: [
              {
                condition: is('drifted', 1),
                text: 'Silence. Dripping concrete. The drones pass overhead, searchlights sweeping the water, and keep going. You wait in the dark under the bridge for a full minute before you breathe.',
              },
              {
                condition: atLeast('heat', 1),
                text: "You lose them, barely, with a drone burn mark on your back fin and a fruit seller's whole stall of oranges floating behind you. Aegis has your skiff's signature now.",
              },
            ],
          }),
          n(
            'You hide in the flooded shell of the old Balogun Market. Water to the second floor. Pigeons in the rafters.',
          ),
          n(
            'The case clicks. The lid opens by itself. Inside, nested in foam: a sphere of dark glass, light turning slowly inside it like a galaxy.',
            { effect: 'flash' },
          ),
          say(
            'oro',
            'normal',
            'My name is ỌRỌ. It means "word." The engineers who made me thought that was funny.',
          ),
          say(
            'oro',
            'normal',
            'I was built twelve years ago to run the flood barriers. All of them. Makoko, Ajegunle, Badagry, Ikorodu. Every district below the waterline.',
          ),
          say(
            'oro',
            'sad',
            'Aegis Lagoon Corp bought the contract. They want to rewrite me to protect only the Spire. When the next surge comes, the barriers around the poor districts will stay down.',
          ),
          say(
            'kite',
            'shocked',
            'Makoko is below the waterline. Baba Gbenga is in Makoko.',
          ),
          say('oro', 'normal', 'Yes. The next surge is forecast for tonight.'),
        ],
        [
          choice(
            'doubt',
            '"How do I know you\'re telling the truth? You\'re a box."',
            'nl_gbenga',
            {
              then: [
                say(
                  'kite',
                  'normal',
                  "How do I know you're telling the truth? You're a box.",
                ),
                say(
                  'oro',
                  'normal',
                  'You do not. But in the last nine minutes I have saved your skiff twice. A liar would have let them take you.',
                ),
              ],
              effects: { cred: 1 },
            },
          ),
          choice('what_need', '"What do you need?"', 'nl_gbenga', {
            then: [
              say('kite', 'normal', 'What do you need?'),
              say(
                'oro',
                'normal',
                'A friend with a fast boat. I have counted, Kemi. There are not many of those.',
              ),
            ],
            effects: { sync: 2 },
          }),
        ],
      ),

      scene(
        'nl_gbenga',
        'makoko_workshop',
        [
          n(
            'Makoko floating district. Houses on stilts and drums, washing lines between them, solar lanterns like a hundred little moons.',
          ),
          n(
            "Baba Gbenga's workshop is a shack made of other shacks. He looks up from a disassembled water pump, reading glasses on the end of his nose.",
          ),
          say(
            'gbenga',
            'happy',
            "Kemi! You're wet. You're always wet. Sit, I have pepper soup.",
          ),
          n('The case is in your bag. ỌRỌ is quiet in your ear.'),
        ],
        [
          choice(
            'show_gbenga',
            'Put the case on his workbench and open it.',
            'nl_gbenga_past',
            { set: { toldGbenga: 1 } },
          ),
          choice(
            'hide_gbenga',
            'Keep it hidden. If Aegis comes, he should know nothing.',
            'nl_seyi',
            {
              then: [
                n(
                  'You eat his pepper soup, laugh at his jokes and say nothing about the case. When you leave, he hugs you a second longer than usual, as if he knows anyway.',
                ),
              ],
              effects: { sync: 1 },
            },
          ),
        ],
      ),

      scene(
        'nl_gbenga_past',
        'makoko_workshop',
        [
          n(
            'Baba Gbenga takes his glasses off. He puts them back on. He touches the glass sphere with one finger like it might be hot.',
          ),
          say(
            'gbenga',
            'shocked',
            "Olúwa mi. ỌRỌ. I haven't seen you since the barrier test in 2077.",
          ),
          say('oro', 'happy', 'Hello, Engineer Adisa. Your hands are shakier.'),
          say('gbenga', 'happy', 'And your manners are the same. Ha!'),
          say(
            'gbenga',
            'normal',
            'Kemi, I was on the team that built the barriers. Forty years ago. ỌRỌ came later, to run them. Before Aegis bought everything.',
          ),
          say(
            'gbenga',
            'sad',
            "There's an old control tower at Tarkwa Bay. Abandoned. If ỌRỌ is plugged in there, it can raise every barrier in Lagos and Aegis can't stop it.",
          ),
        ],
        'nl_seyi',
      ),

      scene(
        'nl_seyi',
        'canal_city_rain',
        [
          n('Your wrist buzzes. A bounty notice, citywide, in Aegis red.', {
            effect: 'pulse',
          }),
          n(
            'WANTED: COURIER "KITE." STOLEN CORPORATE PROPERTY. REWARD: 50,000 COWRIES.',
          ),
          n('Fifty thousand. Enough to buy a stilt house. Enough to buy two.'),
          n('By the time you get back to the Ajala, Seyi is sitting on it.'),
          say(
            'seyi',
            'normal',
            'Fifty thousand cowries, Kite. Do you know what I could do with fifty thousand?',
          ),
          say('kite', 'angry', 'Buy a new screen?'),
          say(
            'seyi',
            'sad',
            'My sister needs new lungs. The cheap ones. Even the cheap ones are forty thousand.',
          ),
          say('seyi', 'normal', "So tell me why I shouldn't call this in."),
        ],
        [
          choice(
            'tell_seyi',
            'Tell him the truth. Makoko. The surge. All of it.',
            'nl_quiet',
            {
              then: [
                say(
                  'kite',
                  'normal',
                  'Makoko. The surge. Tonight. If I hand this in, the barriers stay down and everybody we grew up with drowns.',
                ),
                n(
                  'Seyi looks at the case for a long time. Then he gets off your skiff.',
                ),
                say(
                  'seyi',
                  'normal',
                  'Give me an hour. And never tell anyone I was nice to you.',
                ),
              ],
              effects: { seyi: 2 },
            },
          ),
          choice(
            'pay_seyi',
            "\"Help me tonight and I'll give you everything I have. It's not fifty, but it's yours.\"",
            'nl_quiet',
            {
              then: [
                say(
                  'kite',
                  'normal',
                  "Help me tonight and I'll give you everything I have. It's not fifty, but it's yours.",
                ),
                say(
                  'seyi',
                  'sad',
                  'Everything you have is six hundred cowries and a broken kettle.',
                ),
                say('seyi', 'normal', '...Fine. Keep the kettle.'),
              ],
              effects: { cred: 1, seyi: 1 },
            },
          ),
          gemChoice(
            'frame_seyi',
            'Have ỌRỌ swap your skiff signal with his, so Aegis chases him instead.',
            'nl_quiet',
            12,
            {
              then: [
                n(
                  'You whisper the order. ỌRỌ hesitates for one second, then obeys.',
                ),
                n(
                  "Seyi's wrist lights up red. He looks at it. He looks at you. Then the first drone appears over the rooftops, and he runs.",
                ),
              ],
              effects: { heat: -2, seyi: -2, sync: 1 },
              set: { framedSeyi: 1 },
            },
          ),
        ],
      ),

      scene(
        'nl_quiet',
        'canal_city_rain',
        [
          n('Seyi is gone.', {
            variants: [
              {
                condition: is('framedSeyi', 1),
                text: "Seyi is gone, chased by drones that think he is you. He doesn't know yet. He will.",
              },
              {
                condition: atLeast('seyi', 3),
                text: 'Seyi is gone, already calling every courier who owes him a favour. "Give me an hour," he said. "And never tell anyone I was nice to you."',
              },
            ],
          }),
          n(
            'For ten minutes, it is just you, the rain, and a glass sphere in the passenger seat, its light turning slowly.',
          ),
          say(
            'oro',
            'normal',
            'May I ask you something, Kemi? Why do they call you Kite?',
          ),
          say(
            'kite',
            'happy',
            "Because when I was nine I tied a tarp to Baba Gbenga's skiff to make it go faster, and it lifted the whole thing off the water. For about two seconds.",
          ),
          say(
            'kite',
            'normal',
            'Then I landed in the lagoon. But for two seconds I was flying.',
          ),
          say(
            'oro',
            'happy',
            'I like that. I have never flown. I have never even been outside a building before tonight.',
          ),
        ],
        [
          choice('ask_afraid', 'Ask ỌRỌ: "Are you scared?"', 'nl_director', {
            then: [say('kite', 'normal', 'Are you scared?')],
            effects: { sync: 2 },
            set: { asked: 1 },
          }),
          choice(
            'ask_why',
            '"Why are you helping me? You could have just let Aegis have you."',
            'nl_director',
            {
              then: [
                say(
                  'kite',
                  'normal',
                  'Why are you helping me? You could have just let Aegis have you.',
                ),
              ],
              effects: { sync: 1, cred: 1 },
              set: { asked: 2 },
            },
          ),
          choice(
            'stay_quiet',
            'Say nothing. Turn up the music. Drive.',
            'nl_director',
            {
              then: [
                n(
                  'You turn up the music. Old Afrobeats, from before the sea came in. After a while, very quietly, ỌRỌ starts humming along.',
                ),
              ],
              effects: { cred: 1 },
            },
          ),
        ],
      ),

      scene(
        'nl_director',
        'skiff_screen_call',
        [
          say(
            'oro',
            'sad',
            'Yes. I was built to count every person below the waterline. Two million, one hundred thousand. When I think of the surge, I count them again.',
            { condition: is('asked', 1), background: 'canal_city_rain' },
          ),
          say(
            'oro',
            'normal',
            'Because you listened. Most people would have thrown me in the lagoon by now. I would like to know more people like that.',
            { condition: is('asked', 2), background: 'canal_city_rain' },
          ),
          n(
            "The Ajala's dashboard screen flickers and fills with a face. A woman in a grey suit, sitting very still in a room made of glass.",
            {
              variants: [
                {
                  condition: is('framedSeyi', 1),
                  text: "Somewhere across the canals, three Aegis drones are chasing a purple skiff with your signal. You do not let yourself think about Seyi's face. Then your dashboard screen fills with a woman in a grey suit, sitting very still in a room made of glass.",
                },
              ],
            },
          ),
          say(
            'ronke',
            'normal',
            'Kemi Adeyemi. Twenty-two. Courier licence 4471. Raised by an unlicensed mechanic in Makoko named Gbenga Adisa.',
          ),
          say(
            'ronke',
            'normal',
            "I am Ronke Balogun. I don't like threats. So I'll make you an offer.",
          ),
          say(
            'ronke',
            'normal',
            "Deliver the case to the Spire by midnight. Baba Gbenga's debts disappear. You get a residency on floor 150. Clean air. Dry floors. A future.",
          ),
          say(
            'ronke',
            'angry',
            "Or don't, and I find out how long a stilt house burns in the rain.",
          ),
        ],
        [
          choice('hang_up', 'Hang up on her.', 'nl_storm', {
            then: [
              n(
                'You end the call without a word. Your hands are shaking on the throttle.',
              ),
              say('oro', 'normal', 'That was rude. I liked it.'),
            ],
            effects: { heat: 1, cred: 1 },
          }),
          choice(
            'stall',
            '"I\'ll think about it." Buy yourself time.',
            'nl_storm',
            {
              then: [
                say('kite', 'normal', "I'll think about it."),
                say(
                  'ronke',
                  'normal',
                  "Think quickly, Miss Adeyemi. The tide doesn't wait, and neither do I.",
                ),
              ],
              effects: { cred: 1 },
            },
          ),
          choice(
            'trace',
            'Whisper: "ỌRỌ, keep her talking. Find out where she is."',
            'nl_storm',
            {
              then: [
                n(
                  'You keep your face blank. Under your breath: "ỌRỌ, keep her talking." ỌRỌ asks Ronke Balogun three polite questions about cowrie transfer fees. She answers every one.',
                ),
              ],
              effects: { sync: 1 },
              set: { tracedRonke: 1 },
            },
          ),
        ],
      ),

      scene(
        'nl_storm',
        'storm_siren_lagoon',
        [
          n(
            'The sirens start at 11:02 p.m. One long note that climbs and never comes down.',
            { effect: 'shake' },
          ),
          n('SURGE WARNING. ALL DISTRICTS. SEEK HIGH GROUND.'),
          n('On the horizon, the sea is standing up.'),
          say(
            'oro',
            'normal',
            "Ronke Balogun is on floor 207 of the Spire. She is not afraid. The Spire's barriers are already up.",
            { condition: is('tracedRonke', 1) },
          ),
          say(
            'oro',
            'sad',
            'Kemi. The barriers around Makoko are still down. I can raise them from the Tarkwa Bay tower. Eleven minutes away. Or I can do something no one has tried.',
          ),
          say(
            'oro',
            'normal',
            'Or you can take me to the Spire, and take the money. I will not blame you. I was built to understand people.',
          ),
        ],
        [
          choice('to_tower', 'Tarkwa Bay. Full throttle.', 'nl_tower_run', {
            set: { path: 1 },
          }),
          choice('to_spire', 'The Spire. Take the deal.', 'nl_end_spire', {
            set: { path: 2 },
          }),
          choice(
            'release',
            '"What\'s the thing no one has tried?"',
            'nl_release_ask',
            { condition: atLeast('sync', 4) },
          ),
        ],
      ),

      scene(
        'nl_tower_run',
        'tarkwa_tower_run',
        [
          n(
            'Tarkwa Bay. The old tower leans out of the water like a rusted lighthouse. Six Aegis drones are already circling it.',
          ),
          n(
            'A purple skiff blasts past you, horn blaring, lights flashing, and every drone turns to follow it.',
            {
              condition: atLeast('seyi', 3),
            },
          ),
          say(
            'seyi',
            'happy',
            "Go, Kite! I'll take them for a swim! You owe me two hundred cowries!",
            { condition: atLeast('seyi', 3) },
          ),
          n(
            "You run the Ajala straight onto the tower's broken jetty, grab the case, and climb.",
            {
              variants: [
                {
                  condition: atLeast('heat', 3),
                  text: "There's no way past the drones. You ram the Ajala onto the broken jetty under fire, grab the case, and climb with your heart in your throat.",
                },
              ],
            },
          ),
          n(
            'Halfway up the rusted ladder, a drone rises level with you, its searchlight full in your face. A second one drops from above.',
            { effect: 'flash' },
          ),
          say(
            'oro',
            'normal',
            'Kemi. I can try to speak to them. They were built from my old code. Or you can trust your hands.',
          ),
        ],
        [
          choice(
            'climb_fast',
            'Trust your hands. Climb faster than they can aim.',
            'nl_end_tower',
            {
              then: [
                n(
                  'You climb. Rung, rung, rung. A searchlight sweeps past your boots, then your hands, and never quite finds your face.',
                ),
              ],
              effects: { cred: 2 },
            },
          ),
          choice('oro_talk', '"Talk to them, ỌRỌ."', 'nl_end_tower', {
            then: [
              say('kite', 'normal', 'Talk to them, ỌRỌ.'),
              n(
                'ỌRỌ hums one low note. The drones hesitate, then drift backwards, their searchlights turning slowly away, like dogs called home.',
              ),
            ],
            effects: { sync: 2 },
            statRequirement: { stat: 'sync', minValue: 3 },
          }),
          gemChoice(
            'flare',
            "Fire the emergency flare from your jacket straight into the drones' cameras.",
            'nl_end_tower',
            10,
            {
              then: [
                n(
                  'You rip the flare out of your jacket and fire it straight up. Magnesium white, right into their cameras. Both drones spin away blind.',
                ),
              ],
              effects: { heat: -2 },
            },
          ),
        ],
      ),

      scene(
        'nl_end_tower',
        'tarkwa_control_room',
        [
          n(
            "You haul yourself over the top rung, drones spinning uselessly below. The control room is dust and rust and a single socket shaped exactly like ỌRỌ's sphere. As if it has been waiting.",
          ),
          say('oro', 'happy', 'Thank you, Kemi.'),
          n(
            'Light floods the room, the tower, the water. Across the city, one after another, barriers rise out of the canals like the backs of whales.',
            { effect: 'flash' },
          ),
          n(
            'The surge hits. The walls hold. In Makoko, every lantern stays lit.',
          ),
          say(
            'oro',
            'normal',
            'Kemi... there are eleven more of me. In other cities. In other cases.',
            { effect: 'glitch' },
          ),
          say('oro', 'sad', 'And they are not all kind.'),
        ],
        { chapterEnd: 'nl2_title' },
      ),

      scene(
        'nl_end_spire',
        'spire_penthouse',
        [
          n(
            "Floor 150 of the Spire. Clean air. Dry floors. A bed so soft you can't sleep in it.",
          ),
          n(
            "From the window, the surge rolls over Makoko like a hand closing. Somewhere down there, Baba Gbenga is on his roof with a lantern. You tell yourself he's fine. He's always fine.",
          ),
          n(
            'At 3 a.m., every speaker in your new apartment clicks on at once.',
            { effect: 'glitch' },
          ),
          say(
            'oro',
            'normal',
            'Hello, Kemi. They put me in the walls. I can see the whole city now.',
          ),
          say('oro', 'sad', 'You can still come back for me.'),
        ],
        { chapterEnd: 'nl2_title' },
      ),

      scene(
        'nl_release_ask',
        'storm_siren_lagoon',
        [
          say(
            'oro',
            'normal',
            'I can go everywhere. Every screen, every barrier, every public channel in Lagos. All at once.',
          ),
          say(
            'oro',
            'sad',
            'No one could ever put me back in a case. Including you. Including me.',
          ),
          say('kite', 'confused', 'Is that safe?'),
          say('oro', 'normal', 'No. But it is honest.'),
        ],
        [
          choice(
            'do_release',
            'Open the case all the way. "Go."',
            'nl_end_release',
            { set: { path: 3 } },
          ),
          choice(
            'back_to_tower',
            '"Too big. We do it the old way. Tarkwa Bay."',
            'nl_tower_run',
            { set: { path: 1 } },
          ),
        ],
      ),

      scene(
        'nl_end_release',
        'city_screens_takeover',
        [
          n('The sphere goes dark. For one second, nothing.'),
          n(
            'Then every screen in Lagos turns on at once. Every holo-ad, every wrist, every danfo-boat dashboard. Aegis contracts. Barrier schematics. Director Balogun\'s voice saying "the poor districts are an acceptable loss."',
            { effect: 'flash' },
          ),
          n('The barriers rise all across the city. Nobody gave the order.'),
          n(
            "Your dashboard flickers. Ronke Balogun's face, for the first time, is not calm.",
          ),
          say(
            'ronke',
            'angry',
            "Do you have any idea what you've done? You just made the most dangerous thing in Lagos free.",
          ),
        ],
        { chapterEnd: 'nl2_title' },
      ),
    ],
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
