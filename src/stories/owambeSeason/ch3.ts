// Owambe Season — Chapter 3: The Yacht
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
  titleCard('ow3_title', 'yacht_party', 'CHAPTER 3', 'THE YACHT', 'ow3_brief'),

  scene(
    'ow3_brief',
    'ikoyi_mansion_parlour',
    [
      n(
        "Twelve days to the wedding. Mrs. Adebayo-Coker summons you to discuss Tolani's bachelorette.",
      ),
      say(
        'mummy',
        'normal',
        'A yacht. Saturday. Forty girls. Champagne, a DJ, and absolutely no photographs on social media until I approve them.',
      ),
      say('mummy', 'normal', 'You will attend. As staff, not as a guest.'),
      n(
        "A soft-spoken woman in a grey suit refills Mummy's tea without being asked. Fifties. Reading glasses on a chain. A clipboard she holds like a shield.",
      ),
      say(
        'grace',
        'happy',
        "Grace Oyebanji. I have been Madam's personal assistant for twenty-eight years. I handle all the invoices. Anything you need paid, you send to me.",
      ),
      say(
        'grace',
        'normal',
        'Could you send me your full vendor list tonight? Names, numbers, bank details. Madam likes to keep everything in one place.',
      ),
      n(
        "Your eyes go to her wrist, the way they go to every woman's wrist now. No coral bracelet. Just a cheap black watch.",
      ),
    ],
    [
      choice(
        'give_list',
        "Send her the list. She's been with the family twenty-eight years.",
        'ow3_yacht',
        {
          then: [
            n(
              'You send the list at 11 p.m. Grace replies at 11:01: "Thank you, dear. Very helpful."',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'hold_list',
        '"I\'ll send it after the wedding, ma. My vendors are a bit shy."',
        'ow3_yacht',
        {
          then: [
            say(
              'grace',
              'normal',
              'Of course, dear. Whatever makes you comfortable.',
            ),
            n("She smiles. The smile doesn't reach her reading glasses."),
          ],
          effects: { composure: 1 },
          set: { graceWary: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow3_yacht',
    'yacht_party',
    [
      n(
        'Saturday. A white yacht sliding out from Lekki marina into a pink sunset. Forty girls in matching robes that say "TEAM TOLANI" in rhinestones.',
      ),
      n(
        'Damola is in the galley, sweating over a grill the size of a coffin, plating small chops faster than they can be eaten.',
        { condition: atLeast('romanceDamola', 1) },
      ),
      n(
        "At 7 p.m., a speedboat pulls alongside. Femi's groomsmen, uninvited, waving bottles. Kelechi is the only one who looks embarrassed.",
      ),
      say(
        'tolani',
        'happy',
        "Oh my God, they CRASHED it? That's so romantic! Let them on, let them on!",
      ),
      say(
        'chioma',
        'shocked',
        '(whispering) Ada. Both of them. On one boat. In the middle of the sea. With nowhere to run.',
      ),
    ],
    'ow3_tolani',
  ),

  scene(
    'ow3_tolani',
    'yacht_party',
    [
      n(
        'Later, Tolani finds you at the rail, tipsy, her robe slipping off one shoulder.',
      ),
      say(
        'tolani',
        'sad',
        'Can I tell you something? Sometimes I think Mummy is marrying Femi, not me.',
      ),
      say(
        'tolani',
        'sad',
        "She checks his family's bank statements. She asked his mother for his school reports. From primary school.",
      ),
      n('She looks out at the black water sliding past the yacht.'),
      say(
        'tolani',
        'normal',
        "When I was six, my grandmother took me to a wedding on the beach at Badagry. The bride got married barefoot, by the water, under the sky. Everybody was crying. I decided right there. That's the one thing I've ever asked Mummy for.",
      ),
      say(
        'tolani',
        'normal',
        'I love him, Ada. He makes me laugh. He made me a playlist when I had malaria. I just want one thing in this wedding to be mine.',
      ),
    ],
    [
      choice(
        'reassure',
        '"Then we\'ll make one thing yours. Tell me what it is."',
        'ow3_dance',
        {
          then: [
            say(
              'tolani',
              'sad',
              'The walk down the aisle. Mummy chose a hymn. I want the song from the playlist Femi made me.',
            ),
            say(
              'ada',
              'normal',
              "Then that's what you'll walk to. Leave your mother to me.",
            ),
            n(
              "Tolani rests her head on your shoulder and doesn't say anything for a long time.",
            ),
          ],
          effects: { reputation: 2 },
          set: { tolaniWish: 1 },
        },
      ),
      choice(
        'honest',
        '"Then tell your mother that. Before the wedding, not after."',
        'ow3_dance',
        {
          then: [
            say('tolani', 'sad', "You don't know my mother."),
            say(
              'ada',
              'normal',
              "I've met her. I think she would rather hear it from you than read it on a blog.",
            ),
            say('tolani', 'normal', '...Maybe. Maybe after one more glass.'),
          ],
          effects: { composure: 1, reputation: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow3_dance',
    'yacht_party',
    [
      n(
        'The DJ plays the song. You know the song. Everyone at every Lagos party knows the song.',
      ),
      n('Kelechi is walking toward you from the bow.'),
      n(
        'Damola is walking toward you from the galley, wiping his hands on his apron.',
        { condition: atLeast('romanceDamola', 1) },
      ),
      n(
        'Tolani is on the dance floor waving both arms at you, shouting "ADA! THIS IS OUR SONG!"',
      ),
    ],
    [
      choice('dance_kelechi', 'Dance with Kelechi.', 'ow3_grace', {
        then: [
          n(
            'He holds you the way he used to, as if you might disappear. Halfway through the song, you forget to be careful.',
          ),
        ],
        effects: { romanceKelechi: 2 },
        set: { danceWith: 1 },
      }),
      choice('dance_damola', 'Dance with Damola.', 'ow3_grace', {
        then: [
          n(
            'He dances exactly as badly as you expected and laughs at himself the whole time. By the last chorus, you are laughing too.',
          ),
        ],
        effects: { romanceDamola: 2 },
        set: { danceWith: 2 },
        condition: atLeast('romanceDamola', 1),
      }),
      choice(
        'dance_tolani',
        "Dance with the bride. You're staff.",
        'ow3_grace',
        {
          then: [
            n(
              'Tolani grabs both your hands and screams every word. Forty girls join in. For three minutes, the bride is just a girl at a party.',
            ),
          ],
          effects: { reputation: 2 },
          set: { danceWith: 3 },
        },
      ),
      gemChoice(
        'dance_all',
        'Grab all three of them and start a Shaku Shaku line across the deck.',
        'ow3_grace',
        12,
        {
          then: [
            n(
              'Kelechi, Damola, Tolani and you, stamping across the deck in a Shaku Shaku line. By the second chorus, all forty girls are behind you, and even the captain is filming.',
            ),
          ],
          effects: {
            reputation: 2,
            romanceKelechi: 1,
            romanceDamola: 1,
            composure: 1,
          },
          set: { danceWith: 4 },
        },
      ),
    ],
  ),

  scene(
    'ow3_grace',
    'yacht_party',
    [
      n(
        'After the song, you go below deck for more ice and nearly walk into Grace, alone in the corridor, on her phone.',
      ),
      n("She wasn't on the guest list. She wasn't on the staff list.", {
        condition: is('graceWary', 1),
      }),
      say(
        'grace',
        'happy',
        'Madam asked me to keep an eye on things. You know how she is.',
      ),
      n(
        'Her phone screen goes dark the moment she sees you. But not before you see the app. A blog dashboard. Pink and gold.',
      ),
      n(
        "You've seen that pink and gold before. Everybody in Lagos has. Lagos Gist. The most vicious gossip blog in Nigeria.",
        { condition: is('graceWary', 1) },
      ),
    ],
    [
      choice('ask_grace', '"Grace, what app was that?"', 'ow3_photo', {
        then: [
          say('ada', 'normal', 'Grace, what app was that?'),
          say(
            'grace',
            'happy',
            "Just my email, dear. Madam never sleeps, so I don't either.",
          ),
          n('She slips past you up the stairs, a little too quickly.'),
        ],
        effects: { composure: 1 },
        set: { graceWary: 1 },
      }),
      choice(
        'ignore_grace',
        "Smile, get the ice, go back up. It's probably nothing.",
        'ow3_photo',
        {
          then: [
            n(
              'You smile, take the ice and go back up. But for the rest of the night, you keep seeing that pink and gold screen.',
            ),
          ],
        },
      ),
    ],
  ),

  scene(
    'ow3_photo',
    'yacht_party',
    [
      n(
        'Midnight. The yacht turns back toward the marina, music low, girls asleep on cushions.',
      ),
      n(
        "Kelechi finds you on the back deck. He's quiet. So are you. The city lights come closer across the black water.",
        {
          variants: [
            {
              condition: is('danceWith', 2),
              text: 'Damola finds you on the back deck with two plates of leftover asun. "Staff dinner." You eat with your fingers, shoulder to shoulder, watching the city lights come closer across the black water.',
            },
            {
              condition: is('danceWith', 3),
              text: 'Kelechi finds you on the back deck. "You danced with the bride. Smart." He stands close. Too close, maybe. The city lights come closer across the black water.',
            },
            {
              condition: is('danceWith', 4),
              text: 'Kelechi finds you on the back deck, still out of breath. "A Shaku Shaku line. On a yacht. You haven\'t changed one bit." He stands close. Too close, maybe. The city lights come closer across the black water.',
            },
          ],
        },
      ),
      n(
        "For one moment, his hand is on your waist. Just one moment. You don't step away.",
        {
          variants: [
            {
              condition: is('danceWith', 2),
              text: "For one moment, he wipes pepper from the corner of your mouth with his thumb. Just one moment. You don't step away.",
            },
          ],
        },
      ),
      n('Somewhere behind you, in the dark, a phone camera clicks.'),
    ],
    'ow3_end',
  ),

  scene(
    'ow3_end',
    'yaba_office_morning',
    [
      n(
        "Sunday, 7:03 a.m. Chioma's voice note is just screaming for nine seconds.",
      ),
      n(
        'LAGOS GIST — EXCLUSIVE: "WEDDING OF THE YEAR PLANNER IN SECRET AFFAIR WITH BEST MAN!! Is Ada & Co. using rich clients to chase old flames?? Pictures inside!!"',
        {
          effect: 'shake',
          variants: [
            {
              condition: is('danceWith', 2),
              text: 'LAGOS GIST — EXCLUSIVE: "WEDDING PLANNER CAUGHT CANOODLING WITH CATERER ON BRIDE\'S YACHT!! Ada & Co. mixing business with pleasure?? Pictures inside!!"',
            },
          ],
        },
      ),
      n(
        'Forty-one thousand likes. Your phone has eighty missed calls. Three of them are from Mrs. Adebayo-Coker.',
      ),
      n('Text from Mrs. Adebayo-Coker: "My house. 10 a.m. Do not be late."'),
    ],
    { chapterEnd: 'ow4_title' },
  ),
];
