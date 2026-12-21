// The Bronze Job — Chapter 2: The Twin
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

export const chapter2: Scene[] = [
  titleCard(
    'bj2_title',
    'replica_workshop',
    'CHAPTER 2',
    'THE TWIN',
    'bj2_mark',
    { pov: 'osaro' },
  ),

  scene(
    'bj2_mark',
    'replica_workshop',
    [
      n(
        'Saturday, 3 a.m. The railway arch. The bronze you risked everything for sits on the workbench under a lamp, and it is a lie.',
      ),
      n(
        'A beautiful lie. Better than yours. Whoever made it knew bronze the way you know your own handwriting.',
      ),
      n(
        "You turn it over. Inside the neck, where nobody would ever look, there's a mark scratched in the metal. A small leopard. Three dots under it.",
        { effect: 'pulse', background: 'bronze_closeup' },
      ),
      n(
        "You have seen that mark ten thousand times. On the bottom of every pot and plaque in your grandfather's workshop on Igun Street.",
        { background: 'bronze_closeup' },
      ),
      say('osaro', 'shocked', 'Papa Nosa made this.'),
    ],
    [
      choice(
        'efe_now',
        'Go to Auntie Efe. Now. In the middle of the night.',
        'bj2_efe',
        {
          then: [
            n(
              'You drive to Peckham at 3 a.m. with the bronze wrapped in a towel on the passenger seat.',
            ),
          ],
          effects: { crew: 1 },
        },
      ),
      choice(
        'call_benin',
        'Call your mother in Benin City. Wake her up. Ask about 1994.',
        'bj2_efe',
        {
          then: [
            n(
              'Your mother picks up on the fifth ring, half asleep. When you say "1994" and "Papa Nosa", she goes very quiet.',
            ),
          ],
          set: { askedMum: 1 },
          effects: { planQuality: 1 },
        },
      ),
    ],
  ),

  scene(
    'bj2_efe',
    'efe_kitchen',
    [
      n(
        'Auntie Efe opens the restaurant door in a nightdress and a headtie, takes one look at your face, and puts the kettle on.',
      ),
      n(
        'Your mother cried on the phone. "Your grandfather never spoke about London. Ask Efe. Efe was there."',
        { condition: is('askedMum', 1) },
      ),
      say(
        'efe',
        'sad',
        'Your grandfather came to London in 1994. A man paid for the ticket. An English dealer. Young. Very polite. Said he wanted a copy of the iyoba for a museum shop.',
      ),
      say(
        'efe',
        'sad',
        'Nosa made it in six weeks in a garage in Lewisham. The best work of his life. He was so proud.',
      ),
      say(
        'efe',
        'angry',
        "The week of the Bond Street sale, the copy went into Ashcombe's case and the real one went out the back door, in the chaos my husband made. The polite young man was called Rennick.",
      ),
      say(
        'efe',
        'sad',
        'Nosa found out a year later. He never cast a single piece again. He made me swear not to tell you. He was ashamed.',
      ),
    ],
    [
      choice(
        'forgive_efe',
        'Take her hand. "You kept his promise. Now help me keep mine."',
        'bj2_police',
        {
          then: [
            n('You take her hand across the table.'),
            say(
              'osaro',
              'normal',
              'You kept his promise. Now help me keep mine.',
            ),
            say(
              'efe',
              'sad',
              'For thirty years I have been waiting for somebody to say that.',
            ),
          ],
          effects: { crew: 2 },
        },
      ),
      choice(
        'angry_efe',
        '"You let me risk prison for a copy, Auntie."',
        'bj2_police',
        {
          then: [
            say('osaro', 'angry', 'You let me risk prison for a copy, Auntie.'),
            say(
              'efe',
              'sad',
              "I let you risk prison for the truth. I didn't know it was a copy until you did. Sit down. Drink your tea. Then shout.",
            ),
          ],
          effects: { planQuality: 1, crew: -1 },
        },
      ),
    ],
  ),

  scene(
    'bj2_police',
    'police_interview',
    [
      n(
        'Monday. Harrowgate & Finch has called the Metropolitan Police. Sir Julian Ashcombe\'s "priceless Benin bronze" has been "tampered with."',
      ),
      n(
        'Nobody has said "stolen" yet. Because the thing in his case is still a bronze head. It\'s just not the same bronze head. And it never was.',
      ),
      n(
        'DS Harriet Okafor-Lee, Art and Antiques Unit, slides a photo across the table. Your replica.',
      ),
      n(
        '"Ms. Igbinedion. Somebody switched a forgery for a forgery. That\'s a first for me. You were the conservator. Help me understand."',
      ),
      n(
        'She has already spoken to Clara Voss. Voss told her nothing, and then texted you: "Say nothing. Rennick is the story."',
        { condition: is('exit', 3) },
      ),
    ],
    [
      choice('nothing', 'Say nothing useful. Ask for a lawyer.', 'bj2_bisi', {
        then: [
          say('osaro', 'normal', "I'd like a lawyer, please."),
          n(
            'DS Okafor-Lee nods as if she expected nothing else. "Of course. Take your time." She doesn\'t stop watching your hands.',
          ),
        ],
        effects: { cover: 1 },
      }),
      choice(
        'truth_half',
        'Tell her half the truth: the original was a copy long before Friday.',
        'bj2_bisi',
        {
          then: [
            say(
              'osaro',
              'normal',
              "The piece in that case was a copy long before Friday. Test the alloy. It's modern.",
            ),
            n(
              'DS Okafor-Lee stops writing. She looks at you for a long time. "Now that," she says, "is interesting."',
            ),
          ],
          effects: { planQuality: 1, risk: 1 },
          set: { policeKnow: 1 },
        },
      ),
      gemChoice(
        'perform',
        'Perform a flawless, outraged professional. "This is a disaster for the house!"',
        'bj2_bisi',
        10,
        {
          then: [
            say(
              'osaro',
              'angry',
              'This is a disaster for the house! Thirty years of reputation! Who would do this?',
            ),
            n(
              'You are magnificent. Somewhere, a drama teacher feels a disturbance. DS Okafor-Lee writes "very upset" in her notebook and underlines it.',
            ),
          ],
          effects: { cover: 3 },
        },
      ),
    ],
  ),

  scene(
    'bj2_bisi',
    'bisi_den',
    [
      n(
        "Peckham. Your flat. Four screens, two cats, and a fridge that's just energy drinks and one sad lemon.",
      ),
      n(
        "You've been inside Rennick's world for nineteen hours. Shell companies inside shell companies, like Russian dolls with offshore bank accounts.",
      ),
      n(
        "He wasn't buying Ashcombe's bronze to own it. He was buying it to bury it. A clean private sale in 2026. Fresh paperwork. Then the real iyoba, the one he's hidden since 1994, comes out of the dark with the new papers attached, worth thirty million.",
      ),
      n(
        "Osaro's swap broke his sale. Which means Rennick is very, very annoyed. And looking.",
      ),
    ],
    [
      choice(
        'dig_deeper',
        'Keep digging. Find where the real one is.',
        'bj2_found',
        {
          then: [
            n(
              "You open a fresh energy drink and go deeper. Shell company. Shell company. Shell company. Then, at 4 a.m., a name that isn't a shell at all.",
            ),
          ],
          effects: { planQuality: 2 },
        },
      ),
      choice(
        'cover_tracks',
        "First, cover the crew's tracks. Every camera, every card payment, every phone.",
        'bj2_found',
        {
          then: [
            n(
              'First, the crew. You wipe every camera, every card payment, every phone ping from Thursday night. Then, and only then, you go hunting.',
            ),
          ],
          effects: { risk: -2, cover: 1 },
        },
      ),
    ],
    { pov: 'bisi' },
  ),

  scene(
    'bj2_found',
    'bisi_den',
    [
      n(
        '4:12 a.m. A customs declaration. A crate. "Bronze sculpture, West African, 19th century, private collection." Stored since 1995 in Vault 7-C.',
      ),
      n(
        'Geneva Freeport. The most secure building in Switzerland, where rich people keep art they never look at, tax-free, forever.',
      ),
      n(
        'And a new booking: a private viewing in Vault 7-C, three weeks from Thursday. For buyers.',
      ),
      n(
        "You ring Osaro. She answers on the first ring. She wasn't sleeping either.",
      ),
      say(
        'bisi',
        'happy',
        'Babe. I found your queen. Do you own a winter coat?',
      ),
    ],
    { chapterEnd: 'bj3_title' },
  ),
];
