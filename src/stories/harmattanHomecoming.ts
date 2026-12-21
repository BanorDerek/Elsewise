// src/stories/harmattanHomecoming.ts
//
// "Harmattan Homecoming" — Chapter 1: "The First Daughter"
// Family drama with a slow-burn romance. Enugu State.
//
// Nneka Okonkwo, a nurse in Atlanta, flies home for the first time in six
// years to bury her father. Her uncle wants the family land. Her brother has
// already taken his money. Her childhood friend is now a lawyer. And on the
// morning after she arrives, a young woman at the gate says Chief Okonkwo
// was her father too.
//
// Endings: two daughters (stand with Adaku), the case (go to court with
// Chidi), the return flight (give up the land and go back to Atlanta).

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
import { chapter2 } from './harmattanHomecoming/ch2';
import { chapter3 } from './harmattanHomecoming/ch3';
import { chapter4 } from './harmattanHomecoming/ch4';
import { chapter5 } from './harmattanHomecoming/ch5';
import { chapter6 } from './harmattanHomecoming/ch6';

export const harmattanHomecoming = defineStory(
  {
    id: 'harmattan-homecoming',
    title: 'Harmattan Homecoming',
    tagline:
      'She came home to bury her father. She found a sister, and a fight.',
    synopsis:
      'Nneka has not been home to Enugu in six years. Now her father is dead, her uncle wants the family land, and her brother has already taken his money. ' +
      'Then a young woman arrives at the gate in mourning black and says Chief Okonkwo was her father too.',
    genre: ['Drama', 'Romance', 'Family'],
    coverImage: 'cover',
    estimatedPlayTime: 25,
    matureContent: false,
    protagonist: 'nneka',
    chapters: [
      {
        number: 1,
        title: 'The First Daughter',
        startSceneId: 'hh_title',
        teaser: 'A geology report from 1987, and a second letter from Papa.',
      },
      {
        number: 2,
        title: 'What Lies Under the Hill',
        startSceneId: 'hh2_title',
        teaser:
          'Eleven old men under the ube tree, and one widow who refuses to sit down.',
      },
      {
        number: 3,
        title: 'Umunna',
        startSceneId: 'hh3_title',
        teaser: 'A cotton swab, a bribed lab, and a fire on the hill.',
      },
      {
        number: 4,
        title: 'Blood',
        startSceneId: 'hh4_title',
        teaser: 'Twelve billion naira on a white tablecloth.',
      },
      {
        number: 5,
        title: 'The Offer',
        startSceneId: 'hh5_title',
        teaser: 'The New Yam festival, when the village tells the truth.',
      },
      { number: 6, title: 'New Yam', startSceneId: 'hh6_title' },
    ],
    transition: {
      type: 'fade',
      duration: 2400,
      colors: { primary: '#BF8040', secondary: '#E0C097', accent: '#FFF3E0' },
      title: 'Harmattan Homecoming',
    },

    stats: [
      {
        id: 'family',
        label: 'Family',
        color: '#E0A96D',
        icon: 'heart',
        hud: true,
        description: 'How much her family trusts her, and she them.',
      },
      {
        id: 'roots',
        label: 'Roots',
        color: '#8D6E63',
        icon: 'bond',
        hud: true,
        description:
          "How deeply Nneka reconnects with home and her father's memory.",
      },
      {
        id: 'resolve',
        label: 'Resolve',
        color: '#90CAF9',
        icon: 'shield',
        hud: true,
        description: 'Her strength to stand up to the uncle and the umunna.',
      },
      {
        id: 'chidi',
        label: 'Chidi',
        color: '#F48FB1',
        icon: 'heart',
        hud: true,
        description: 'What is rekindling between Nneka and Chidi.',
      },
      {
        id: 'readLetter',
        label: 'Opened the letter early',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'signedPaper',
        label: "Signed the uncle's paper",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'exposedUncle',
        label: 'Made the uncle read it aloud',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'chidiLawyer',
        label: 'Chidi is on the case',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'welcomedAdaku',
        label: 'Welcomed Adaku',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'recordedUncle',
        label: 'Recorded the uncle',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'stoodWithAdaku',
        label: 'Stood with Adaku at the burial',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'extendedLeave',
        label: 'Asked for more time off',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'path',
        label: 'What Nneka did when Uncle came to measure',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          '1 stood with Adaku, 2 went to court, 3 flew back to Atlanta',
      },
      {
        id: 'sisters',
        label: 'How close the sisters are',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'samples',
        label: 'Adaku tested the rock',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'stayHome',
        label: 'Nneka is staying',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'promisedFarms',
        label: 'Promised Nne Ugo',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'ikeWitness',
        label: 'Ike will testify',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'sawLawyer',
        label: 'Spotted the lab bribe',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'rallied',
        label: 'Rallied the village at the fire',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'fireEvidence',
        label: 'Filmed the arson truck',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'offer',
        label: 'Answer to Greenrock',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 sell, 2 lease, 3 refuse',
      },
      {
        id: 'coop',
        label: "Adaku's cooperative plan",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'uncleTurned',
        label: 'Uncle Obiora came back to the family',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
    ],

    characters: {
      nneka: {
        id: 'nneka',
        name: 'Nneka',
        playable: true,
        role: 'Nneka Okonkwo, 32. ICU nurse in Atlanta. First daughter. Home for the first time in six years.',
        intro:
          "You are Nneka Okonkwo, 32, an ICU nurse in Atlanta and the first daughter of Chief Emeka Okonkwo. You haven't been home to Enugu in six years. You came back to bury your father.",
      },
      ike: {
        id: 'ike',
        name: 'Ike',
        role: 'Her younger brother, 27. Lagos hustler, generous, always broke, always late.',
      },
      mama: {
        id: 'mama',
        name: 'Mama',
        role: 'Mama Nkechi, 60s. Retired headmistress. Quiet grief, sharp tongue, a secret kept for 25 years.',
      },
      obiora: {
        id: 'obiora',
        name: 'Uncle Obiora',
        role: "Her father's younger brother. Big laugh, big agbada, bigger plans for the land.",
      },
      chidi: {
        id: 'chidi',
        name: 'Chidi',
        role: 'Chidi Nwankwo, 33. Childhood friend, now a lawyer in Enugu. Wrote her letters for a year after she left.',
      },
      adaku: {
        id: 'adaku',
        name: 'Adaku',
        playable: true,
        role: "Adaku, 24. Final-year geology student in Nsukka. Chief Okonkwo's daughter nobody knew about.",
        intro:
          "You are Adaku, 24, a final-year geology student at the University of Nigeria, Nsukka. Your mother died in August. Your father died in November. For twenty-four years, his family didn't know you existed.",
      },
    },

    endings: {
      'two-daughters': {
        id: 'two-daughters',
        title: 'Two Daughters',
        description:
          'The hill belongs to the people who live on it, and the Okonkwo sisters run it together. On Sundays you walk to the top and count the stars, like your father did.',
      },
      'the-case': {
        id: 'the-case',
        title: 'The Case',
        description:
          'Okonkwo v. Greenrock Minerals. Forgery, arson, a bribed laboratory. The licence is revoked and the hill is yours, for good.',
      },
      'home-for-good': {
        id: 'home-for-good',
        title: 'Home for Good',
        description:
          'You married Chidi under the mango tree. You run the clinic at Amaeze. You came home to bury your father, and stayed to bring something back to life.',
      },
      'the-return-flight': {
        id: 'the-return-flight',
        title: 'The Return Flight',
        description:
          "Adaku runs the hill. You fly back to Atlanta, and come home every Christmas. For the first time, leaving doesn't feel like running.",
      },
    },

    unlocks: [
      {
        id: 'papas_letter',
        name: "Papa's Letter",
        icon: '✉️',
        description:
          "Three pages in his careful headmaster's handwriting, sealed until after the burial.",
        condition: atLeast('roots', 0),
      },
      {
        id: 'adaku_sister',
        name: 'Adaku (Sister)',
        icon: '🖤',
        description: 'The half-sister nobody told you about. She has his eyes.',
        condition: any(is('welcomedAdaku', 1), is('stoodWithAdaku', 1)),
      },
      {
        id: 'chidi_counsel',
        name: 'Chidi Nwankwo, Esq.',
        icon: '⚖️',
        description:
          'Your childhood friend, now the sharpest lawyer in Enugu. And still the boy from the mango tree.',
        condition: any(is('chidiLawyer', 1), atLeast('chidi', 3)),
      },
      {
        id: 'the_recording',
        name: 'The Recording',
        icon: '🎙️',
        description:
          'Uncle Obiora, on tape, admitting what he paid your brother.',
        condition: is('recordedUncle', 1),
      },
      {
        id: 'the_offer',
        name: 'The Offer',
        icon: '🛢️',
        description:
          "Somebody wants your father's land very badly. And they wrote to your uncle first.",
        condition: atLeast('resolve', 0),
      },
    ],
  },
  {
    1: [
      titleCard(
        'hh_title',
        'cover',
        'CHAPTER 1',
        'THE FIRST DAUGHTER',
        'hh_airport',
        { pov: 'nneka' },
      ),

      scene(
        'hh_airport',
        'enugu_airport_harmattan',
        [
          n(
            'Akanu Ibiam Airport, Enugu. The doors open and the harmattan hits you like a memory.',
          ),
          n(
            'Dry wind. Red dust in the air, soft as smoke. The sun a pale coin behind it.',
          ),
          n(
            'Six years in Atlanta. Twelve-hour shifts in the ICU, cold apartments, a church where nobody knew how to pronounce your name. You told yourself you would come home for Christmas. Every Christmas.',
          ),
          n('You came home for his funeral instead.'),
          n(
            'Forty minutes later, a dusty Camry swings in with music blasting. Your brother leans out of the window.',
          ),
          say(
            'ike',
            'happy',
            'Nneka! Ada m! Look at you, you\'ve become American! Where is your accent? Say "water."',
          ),
          say(
            'nneka',
            'normal',
            "Ike. You are forty minutes late to collect me for our father's burial.",
          ),
          say(
            'ike',
            'sad',
            'Traffic at Nike Lake junction. And I had to see somebody. Come, come.',
          ),
        ],
        [
          choice(
            'hug_ike',
            'Drop your bags and hug him. It has been six years.',
            'hh_drive',
            {
              then: [
                n(
                  "You drop both bags on the pavement and hold him. He smells of dust and cologne and the Camry's air freshener. He holds on longer than you do.",
                ),
                say(
                  'ike',
                  'sad',
                  "Welcome home, Ada m. I'm sorry it's like this.",
                ),
              ],
              effects: { family: 1 },
            },
          ),
          choice('who_somebody', '"See who?"', 'hh_drive', {
            then: [
              say('nneka', 'normal', 'See who?'),
              say(
                'ike',
                'normal',
                'Somebody. Business. Get in the car, the sun is hot.',
              ),
            ],
            effects: { resolve: 1 },
          }),
        ],
      ),

      scene(
        'hh_drive',
        'car_road_harmattan',
        [
          n(
            'The road to Amaeze runs through hills gone gold and brown with dry season. Women with basins on their heads. A goat considering the traffic.',
          ),
          say(
            'ike',
            'normal',
            "Uncle Obiora has been very helpful. Very, very helpful. He's handling the canopies, the cows, the band.",
          ),
          say(
            'ike',
            'normal',
            'He wants to have a small meeting with you. About the land. Just to keep things peaceful.',
          ),
          say('nneka', 'confused', 'The land? Papa is not even in the ground.'),
          say(
            'ike',
            'sad',
            "That's how it works here. You've been away too long.",
          ),
          n('He hesitates. Then the real thing comes out.'),
          say(
            'ike',
            'sad',
            "The burial budget is eleven million. I've put in what I have. Uncle has put in some. We need four million more by Friday.",
          ),
        ],
        [
          choice(
            'send_money',
            "Open your banking app. Send it now. He's your brother.",
            'hh_compound',
            {
              then: [
                n(
                  'You open your banking app and send it before you can think. Four million naira. Your savings for a deposit on a house in Decatur.',
                ),
                say(
                  'ike',
                  'happy',
                  "Ada m. God bless you. I'll show you every receipt.",
                ),
              ],
              effects: { family: 1 },
            },
          ),
          choice(
            'see_budget',
            '"Send me the budget. Line by line. Then I\'ll send it."',
            'hh_compound',
            {
              then: [
                say(
                  'nneka',
                  'normal',
                  "Send me the budget. Line by line. Then I'll send it.",
                ),
                say(
                  'ike',
                  'sad',
                  'Line by line? Nneka, this is a burial, not an audit.',
                ),
                say('nneka', 'normal', 'Then it should be easy.'),
              ],
              effects: { resolve: 1 },
            },
          ),
        ],
      ),

      scene(
        'hh_compound',
        'father_parlour',
        [
          n(
            'The compound. The red gate with the dent from when Ike learned to drive. The orange trees your father planted the year you were born.',
            { background: 'compound_gate_day' },
          ),
          n(
            'Inside, the parlour smells of camphor and Lux soap. His armchair is covered with a white cloth.',
          ),
          n(
            'Mama is sitting very straight on the sofa, the way she sat in front of her students for thirty years.',
          ),
          say('mama', 'sad', 'Nwa m. You have come.'),
          n('She holds you so tightly you can feel her bones.'),
          say(
            'mama',
            'normal',
            'Sit. Before your uncle arrives with his noise.',
          ),
          n(
            "She takes a thick envelope from the pocket of her wrapper. Your name on the front in your father's careful headmaster's hand.",
          ),
          say(
            'mama',
            'normal',
            'He wrote this in October. He said: "Give it to Nneka. She must open it after I am buried. Not one day before."',
          ),
          say('mama', 'sad', 'He made me promise twice.'),
        ],
        [
          choice(
            'open_now',
            'Open it now. You need to know what he wanted.',
            'hh_letter',
            { effects: { resolve: 1, family: -1 }, set: { readLetter: 1 } },
          ),
          choice('keep_sealed', 'Keep it sealed, as he asked.', 'hh_umunna', {
            then: [
              n(
                "You slide the envelope into your blouse, against your skin. Mama nods once, as if you have passed a test she didn't tell you about.",
              ),
            ],
            effects: { roots: 1 },
          }),
          gemChoice(
            'ask_mama',
            "Hold Mama's hands and ask her what she knows about this letter.",
            'hh_mama_hint',
            12,
            { effects: { roots: 2, family: 1 } },
          ),
        ],
      ),

      scene(
        'hh_letter',
        'father_study_lamp',
        [
          n(
            'You open it in his study, under his old reading lamp, while Mama stands in the doorway and does not say a word.',
          ),
          n(
            '"My Nneka. If you are reading this, I am gone, and you have probably opened it too early, because you are my daughter."',
          ),
          n(
            '"The land at Ugwu Ọma is not mine to give to Obiora. It is not even mine to give to you. It belongs to the one I failed."',
          ),
          n('"You will understand soon. Be kind when you do. I was not."'),
          n(
            'The second page is a survey plan of the land. The third is folded and sealed again, separately. On it: "After."',
          ),
          say('nneka', 'confused', 'Mama. Who did Papa fail?'),
          say('mama', 'sad', 'Not today, Nneka. Today we bury him.'),
        ],
        'hh_umunna',
      ),

      scene(
        'hh_mama_hint',
        'father_parlour',
        [
          say(
            'mama',
            'sad',
            'Your father was a good man. He was not a perfect man. Those are different things.',
          ),
          say(
            'mama',
            'normal',
            'The letter is about the land at Ugwu Ọma. And about something he should have told you many years ago. And told me sooner than he did.',
          ),
          say(
            'mama',
            'sad',
            'When the truth comes to this gate, Nneka, and it will come, open the door. For me.',
          ),
          n(
            'She pats your hand twice, the way she used to when you passed an exam, and goes to see about the rice.',
          ),
        ],
        'hh_umunna',
      ),

      scene(
        'hh_umunna',
        'ube_tree_meeting',
        [
          n(
            "That afternoon, under the old ube tree. Plastic chairs in a half circle. Eleven of your father's kinsmen, the umunna, in caps and wrappers, kola nut on a saucer.",
          ),
          n(
            'Uncle Obiora stands in the middle in a blue agbada so wide it has its own weather.',
          ),
          say(
            'obiora',
            'happy',
            'Our daughter from America! Nnọọ! Welcome, welcome! Sit, my dear, sit!',
          ),
          say(
            'obiora',
            'sad',
            'We are all grieving. My brother, my senior brother. Chineke.',
          ),
          say(
            'obiora',
            'normal',
            'But we must keep peace in this family. Before he died, my brother told me the land at Ugwu Ọma would come to me, to develop for the whole family. Everybody here heard him.',
          ),
          n('Three of the old men nod. Eight of them look at the ground.'),
          say(
            'obiora',
            'normal',
            'Ike has already signed. As first daughter, you only need to sign here, and we can all bury him in peace.',
          ),
          n("He holds out a paper and a pen. Ike won't look at you."),
          n(
            'Under your blouse, the envelope is against your heart like a second heartbeat.',
            { condition: is('readLetter', 1) },
          ),
        ],
        [
          choice(
            'refuse_sign',
            '"I will not sign anything until my father is buried."',
            'hh_chidi',
            {
              then: [
                say(
                  'nneka',
                  'normal',
                  'I will not sign anything until my father is buried.',
                ),
                n(
                  "The ube tree goes quiet. Uncle Obiora's smile stays exactly where it is.",
                ),
                say(
                  'obiora',
                  'normal',
                  'Of course, my daughter. Of course. After the burial. We have time.',
                ),
              ],
              effects: { resolve: 2 },
            },
          ),
          choice(
            'sign_peace',
            'Sign. Peace matters more than land.',
            'hh_chidi',
            { effects: { family: 1, roots: -2 }, set: { signedPaper: 1 } },
          ),
          choice(
            'read_aloud',
            '"Uncle, please read the paper aloud. Every word. So the umunna can hear what I\'m signing."',
            'hh_chidi',
            {
              effects: { resolve: 1, roots: 1 },
              set: { exposedUncle: 1 },
              statRequirement: { stat: 'resolve', minValue: 2 },
            },
          ),
        ],
      ),

      scene(
        'hh_chidi',
        'compound_evening_veranda',
        [
          n(
            'Evening on the veranda. The generator hums. Somewhere a radio plays Oliver De Coque.',
            {
              variants: [
                {
                  condition: is('exposedUncle', 1),
                  text: 'Evening on the veranda. Under the ube tree, Uncle Obiora read the paper aloud, and halfway through, old Mazi Okafor stood up and said, "That is not what Emeka told us." The meeting ended in shouting. You are still shaking.',
                },
                {
                  condition: is('signedPaper', 1),
                  text: "Evening on the veranda. Your signature is on Uncle Obiora's paper. Everybody congratulated you on keeping the peace. It does not feel like peace.",
                },
              ],
            },
          ),
          n(
            "A man is standing at the gate with a basket of oranges, like he isn't sure he's allowed in.",
          ),
          say('chidi', 'sad', "Nneka. Ndo. I'm so sorry about your father."),
          n(
            'Chidi Nwankwo. The boy who taught you to climb the mango tree and then got stuck in it himself. The boy who wrote you a letter every month for a year after you left. You answered three.',
          ),
          n(
            "He is not a boy now. He is in a lawyer's white shirt and glasses, and he still stands with one foot turned in when he's nervous.",
          ),
          say(
            'chidi',
            'normal',
            'Your father helped pay my law school fees. Did you know that? He never let me tell anybody.',
          ),
          say('nneka', 'sad', "No. I didn't know."),
          say(
            'chidi',
            'happy',
            'He used to read me your messages from Atlanta. "My daughter is saving lives in America." Every time.',
          ),
        ],
        [
          choice(
            'ask_legal',
            "Ask him to look at Uncle Obiora's paper. As a lawyer.",
            'hh_adaku',
            {
              then: [
                n(
                  "You hand him Uncle's paper. He reads it twice under the veranda bulb, and his face changes the second time.",
                ),
                say(
                  'chidi',
                  'normal',
                  "Nneka. Did anybody explain what this is? This isn't a family agreement. This is a sale.",
                ),
              ],
              effects: { chidi: 1, resolve: 1 },
              set: { chidiLawyer: 1 },
            },
          ),
          choice(
            'just_talk',
            "Don't talk about land tonight. Just talk.",
            'hh_adaku',
            {
              then: [
                n(
                  "You don't talk about land. You talk about the mango tree, and Atlanta, and the teacher who made you both kneel in the sun in Primary Four. You laugh until the generator goes off.",
                ),
              ],
              effects: { chidi: 2 },
            },
          ),
          gemChoice(
            'mango_tree',
            'Walk with him to the old mango tree at the edge of the compound, like when you were kids.',
            'hh_mango',
            15,
            { effects: { chidi: 3, roots: 1 } },
          ),
        ],
      ),

      scene(
        'hh_mango',
        'mango_tree_dusk',
        [
          n(
            'The mango tree is smaller than you remember, and bigger. The branch where you carved your initials is still there, healed over.',
          ),
          say(
            'chidi',
            'happy',
            "N.O. and C.N. 2004. You did it with my mother's kitchen knife. She flogged me for it.",
          ),
          say('nneka', 'happy', 'You told her it was you.'),
          say('chidi', 'normal', 'I would have told her anything.'),
          n(
            "The harmattan wind moves through the leaves. He doesn't say anything else. He doesn't need to.",
            { effect: 'pulse' },
          ),
        ],
        'hh_adaku',
      ),

      scene(
        'hh_adaku',
        'compound_gate_morning',
        [
          n(
            'The next morning, a commotion at the gate. Ike shouting. The gateman shouting back.',
          ),
          n(
            "A young woman is standing outside in a black dress, a small travel bag at her feet. Early twenties. Straight back. And your father's eyes. Exactly his eyes.",
            { effect: 'pulse' },
          ),
          say(
            'adaku',
            'sad',
            'My name is Adaku. My mother was Ogechi Eze, from Nsukka. She died in August.',
          ),
          say(
            'adaku',
            'normal',
            'Chief Emeka Okonkwo was my father. He paid my school fees for twenty years and visited twice a year and made us promise never to come here.',
          ),
          say('adaku', 'sad', 'I came anyway. I want to bury him too.'),
          n(
            'Behind you, a sound. Mama has come out onto the veranda. She looks at Adaku for a long, long time.',
          ),
          n('Then she turns around and goes back inside without a word.'),
          say(
            'ike',
            'angry',
            'Nneka, tell her to go. Tell her before the whole village hears.',
          ),
        ],
        [
          choice(
            'let_in',
            'Open the gate. "Come in, Adaku. You are grieving too."',
            'hh_mama_truth',
            { effects: { roots: 1 }, set: { welcomedAdaku: 1 } },
          ),
          choice(
            'ask_leave',
            '"Please. Give us one day. The family needs to talk."',
            'hh_mama_truth',
            {
              then: [
                say(
                  'nneka',
                  'normal',
                  'Please. Give us one day. The family needs to talk.',
                ),
                n(
                  'Adaku nods. She picks up her bag and walks to the bus stop at the end of the road. She sits there all day. You can see her from every window.',
                ),
              ],
              effects: { family: 1, resolve: 1 },
            },
          ),
          choice(
            'ask_proof',
            '"Do you have any proof of this?"',
            'hh_mama_truth',
            {
              then: [
                say('nneka', 'normal', 'Do you have any proof of this?'),
                n(
                  'Adaku opens her bag without a word and hands you a photo: your father, younger, holding a baby girl in a yellow dress. On the back, in his headmaster handwriting: "Adaku, one year."',
                ),
              ],
              effects: { resolve: 1 },
            },
          ),
        ],
      ),

      scene(
        'hh_mama_truth',
        'mama_bedroom_night',
        [
          n(
            'That night, Mama calls you into her room. She is sitting on the edge of the bed in her nightdress, his photo in her lap.',
            {
              variants: [
                {
                  condition: is('welcomedAdaku', 1),
                  text: 'That night, Adaku is asleep in the guest room and the house is holding its breath. Mama calls you into her room. She is sitting on the edge of the bed in her nightdress, his photo in her lap.',
                },
              ],
            },
          ),
          say('mama', 'sad', 'I knew. Twenty-four years ago, I knew.'),
          say('nneka', 'shocked', 'Mama...'),
          say(
            'mama',
            'normal',
            'He told me himself. He cried in this room. He said it was a mistake from a time when we were not well, and he would take care of the child, and he would never bring shame to this house.',
          ),
          say(
            'mama',
            'sad',
            'I forgave him. Slowly. Then all at once. And then I spent twenty-four years being angry that he made me carry it alone.',
          ),
          say(
            'mama',
            'sad',
            'That girl did nothing wrong, Nneka. She was a baby.',
          ),
        ],
        [
          choice(
            'hold_hand',
            'Sit beside her. Hold her hand. Say nothing.',
            'hh_atlanta',
            {
              then: [
                n(
                  'You sit beside her and hold her hand. Neither of you says anything. After a while, she rests her head on your shoulder, the way you used to rest yours on hers.',
                ),
              ],
              effects: { family: 2, roots: 1 },
            },
          ),
          choice(
            'why_secret',
            '"Why didn\'t you ever tell us?"',
            'hh_atlanta',
            {
              then: [
                say('nneka', 'sad', "Why didn't you ever tell us?"),
                say(
                  'mama',
                  'sad',
                  'Because you loved him, and I wanted you to keep loving him. That was my gift to him. Maybe it was a mistake.',
                ),
              ],
              effects: { resolve: 1, family: 1 },
            },
          ),
        ],
      ),

      scene(
        'hh_atlanta',
        'compound_evening_veranda',
        [
          n(
            'Midnight. You step out onto the veranda to breathe. Your phone buzzes: a WhatsApp call from Atlanta. Denise, your charge nurse.',
          ),
          n(
            'It is 6 p.m. there. You can hear the ICU behind her: monitors, a code being called on another floor, someone laughing too loudly in the break room.',
          ),
          n(
            "\"Nneka, honey, I am so sorry about your dad. I hate to do this. We're four nurses short and corporate says if you're not back on Monday, they can't hold your line on the night schedule.\"",
          ),
          n(
            'Monday. The burial is Saturday. The land, the will, Adaku, Uncle Obiora: none of it will be settled by Monday.',
          ),
          n(
            "Through the window, you can see Mama asleep sitting up in Papa's chair, his photo still in her lap.",
          ),
          say('nneka', 'sad', 'Denise, I...'),
        ],
        [
          choice(
            'ask_leave',
            '"I need two more weeks. Unpaid if I have to. My family needs me."',
            'hh_wake',
            {
              then: [
                n('A long pause. You can hear Denise deciding.'),
                n(
                  '"Two weeks. Unpaid. I\'ll fight for it. Don\'t make me regret it, honey."',
                ),
              ],
              effects: { roots: 1, resolve: 1 },
              set: { extendedLeave: 1 },
            },
          ),
          choice(
            'promise_monday',
            '"I\'ll be back Monday. I\'ll make it work."',
            'hh_wake',
            { effects: { family: -1 } },
          ),
          choice(
            'call_later',
            '"Let me bury my father first. I\'ll call you Sunday."',
            'hh_wake',
            {
              then: [
                n(
                  '"Okay," Denise says, very gently. "Bury your daddy. Call me Sunday." You don\'t know whether that was a yes.',
                ),
              ],
              effects: { resolve: 1 },
            },
          ),
        ],
      ),

      scene(
        'hh_wake',
        'wake_keeping_night',
        [
          n(
            'The wake-keeping. Canopies across the compound, a highlife band, the smell of nkwobi and palm wine, two hundred people who loved your father and a hundred who are here for the food.',
          ),
          n(
            'Near midnight, you find Ike behind the kitchen, sitting on an upturned bucket, very drunk.',
          ),
          say('ike', 'sad', 'Nneka. I did something.'),
          say(
            'ike',
            'sad',
            'Uncle gave me two million naira. Last month. Before Papa even died. He said it was "a gift for my business." He said all I had to do was agree about the land.',
          ),
          say(
            'ike',
            'angry',
            "My business is owing everybody in Lagos, Nneka! I needed it! You were in America. You don't know.",
          ),
          n('He puts his face in his hands.'),
        ],
        [
          choice(
            'forgive_ike',
            'Sit on the next bucket. Put your arm around him. "We\'ll fix it."',
            'hh_burial',
            {
              then: [
                n(
                  "You sit on the next bucket and put your arm around him. He cries into your shoulder like he did when he was seven and broke Papa's radio.",
                ),
                say('nneka', 'normal', "We'll fix it. Together."),
              ],
              effects: { family: 2 },
            },
          ),
          choice(
            'blame_ike',
            '"You sold Papa\'s memory for two million naira."',
            'hh_burial',
            {
              then: [
                say(
                  'nneka',
                  'angry',
                  "You sold Papa's memory for two million naira.",
                ),
                n(
                  "Ike flinches as if you have slapped him. He doesn't argue. That is somehow worse.",
                ),
              ],
              effects: { resolve: 1, family: -1 },
            },
          ),
          gemChoice(
            'record_uncle',
            'Sober him up. Then send him to Uncle Obiora with your phone recording in his pocket.',
            'hh_recording',
            12,
            { effects: { resolve: 2 }, set: { recordedUncle: 1 } },
          ),
        ],
      ),

      scene(
        'hh_recording',
        'wake_keeping_night',
        [
          n(
            'Twenty minutes later, Ike comes back from the canopy where Uncle Obiora is holding court. He hands you your phone. His hands are steady for the first time all night.',
          ),
          n(
            'You press play. Music, laughter, then your uncle\'s big voice, very close: "Two million is small money for a whole hill, my son. When the people from Lagos pay, you will see real money."',
          ),
          say('nneka', 'shocked', 'What people from Lagos?'),
          say('ike', 'confused', "I don't know. I swear I don't know."),
        ],
        'hh_burial',
      ),

      scene(
        'hh_burial',
        'burial_ground',
        [
          n(
            'The burial. Midday, the sun white through the harmattan haze. His casket is lowered into the earth behind the house he built.',
          ),
          n('As first daughter, you are to speak.', {
            variants: [
              {
                condition: is('welcomedAdaku', 1),
                text: 'Adaku stands at the very back, beside the orange trees, in her black dress. Mama, in front, has turned her head twice to find her. As first daughter, you are to speak.',
              },
            ],
          }),
          n(
            'You stand at the graveside with a page of notes you can no longer read.',
          ),
        ],
        [
          choice(
            'speak_flaws',
            'Speak about him as he really was. The good and the hard.',
            'hh_after',
            {
              then: [
                n(
                  'You tell them about the man who read the newspaper aloud to the whole house every morning, and who also never once said sorry first. The man who was hard, and fair, and sometimes neither. The old men nod. Mama closes her eyes.',
                ),
              ],
              effects: { roots: 2 },
            },
          ),
          choice(
            'speak_chief',
            'Speak about the Chief everybody respected: the headmaster, the elder.',
            'hh_after',
            {
              then: [
                n(
                  "You tell them about Chief Emeka Okonkwo, headmaster, elder, the man who paid half the village's school fees. It's all true. It isn't the whole truth. Everybody claps.",
                ),
              ],
              effects: { family: 1 },
            },
          ),
          choice(
            'call_adaku',
            'Stop. Look to the back of the crowd. "Adaku. Come and stand with me."',
            'hh_after',
            {
              effects: { roots: 2, family: 1 },
              set: { stoodWithAdaku: 1, welcomedAdaku: 1 },
              statRequirement: { stat: 'roots', minValue: 3 },
            },
          ),
        ],
      ),

      scene(
        'hh_after',
        'father_study_lamp',
        [
          n(
            'After. The guests are gone. The canopies are down. The house is quieter than it has ever been.',
            {
              variants: [
                {
                  condition: is('stoodWithAdaku', 1),
                  text: "After. You stood together at the graveside, and when Adaku's voice broke, Mama walked forward and took her other hand. The whole village saw it. The house is quieter than it has ever been.",
                },
              ],
            },
          ),
          n(
            'You open his letter at last, under his lamp. Three pages. The first says the land is not his to give. The last is sealed again, marked "After."',
            {
              variants: [
                {
                  condition: is('readLetter', 1),
                  text: 'You open the last sealed page of his letter, the one marked "After", under his lamp.',
                },
              ],
            },
          ),
          n(
            '"The land at Ugwu Ọma is for Adaku, the daughter I failed. The house is for your mother, who forgave me more than I deserved. Everything else is for you and Ike to share."',
          ),
          n(
            '"Obiora will fight you. He has always wanted that hill, and now he has a reason I do not understand. Protect them both, Nneka. You are the strongest of us."',
          ),
          n(
            'At 6 a.m. the next morning, a convoy pulls up at the gate. Uncle Obiora, four men, and a surveyor with a tripod.',
            { effect: 'shake', background: 'compound_gate_morning' },
          ),
          say(
            'obiora',
            'normal',
            'Good morning, my daughter. We are just going to measure the land. The people from Lagos need the size by Monday.',
            { background: 'compound_gate_morning' },
          ),
          n(
            "Chidi's car is pulling in right behind them. He has a folder under his arm.",
            {
              condition: any(is('chidiLawyer', 1), atLeast('chidi', 3)),
              background: 'compound_gate_morning',
            },
          ),
        ],
        [
          choice(
            'stand_adaku',
            'Wake Adaku. Walk to the gate together.',
            'hh_end_sisters',
            {
              condition: any(is('welcomedAdaku', 1), atLeast('roots', 4)),
              set: { path: 1 },
            },
          ),
          choice(
            'go_court',
            'Nod to Chidi. "Show him the folder."',
            'hh_end_court',
            {
              condition: any(is('chidiLawyer', 1), atLeast('chidi', 3)),
              set: { path: 2, chidiLawyer: 1 },
            },
          ),
          choice(
            'give_up',
            'Let them measure. Book your flight back to Atlanta.',
            'hh_end_leave',
            { set: { path: 3 } },
          ),
        ],
      ),

      scene(
        'hh_end_sisters',
        'compound_gate_morning',
        [
          n(
            'Adaku comes out in a borrowed wrapper, barefoot, her face still swollen from crying. She stands beside you at the gate.',
          ),
          say(
            'adaku',
            'normal',
            "Good morning, Uncle. I am Emeka Okonkwo's daughter. That land is mine.",
          ),
          say(
            'nneka',
            'normal',
            'And she is my sister. So you will have to go through both of us.',
          ),
          say(
            'obiora',
            'angry',
            "You people don't know what you are doing! Do you know what is under that hill?",
            { effect: 'shake' },
          ),
          n('He hears himself say it. He shuts his mouth too late.'),
        ],
        { chapterEnd: 'hh2_title' },
      ),

      scene(
        'hh_end_court',
        'compound_gate_morning',
        [
          say(
            'chidi',
            'normal',
            'Good morning, sir. Chidi Nwankwo, counsel to the estate of Chief Emeka Okonkwo. This is a copy of his will, lodged at the probate registry in Enugu in October.',
          ),
          say(
            'chidi',
            'normal',
            "And this is a letter your Lagos buyers sent you in September, offering eight hundred million naira for the land at Ugwu Ọma. Before my client's father died.",
          ),
          n("Uncle Obiora's face goes from brown to grey."),
          say(
            'nneka',
            'normal',
            'Eight hundred million, Uncle. For a hill you said you wanted to "develop for the family."',
          ),
          n(
            'Chidi glances at you. Just once. It is the look of the boy in the mango tree: we are in trouble now, and we are in it together.',
            { condition: atLeast('chidi', 3) },
          ),
        ],
        { chapterEnd: 'hh2_title' },
      ),

      scene(
        'hh_end_leave',
        'enugu_airport_harmattan',
        [
          n(
            'Three days later. Akanu Ibiam Airport. The harmattan is lifting.',
            {
              variants: [
                {
                  condition: is('extendedLeave', 0),
                  text: "Sunday night. Akanu Ibiam Airport. You promised Denise you'd be on the floor by Monday, and you keep your promises. Mostly. The harmattan is lifting.",
                },
              ],
            },
          ),
          n('Mama holds your face in both hands at the departure gate.'),
          say(
            'mama',
            'sad',
            'You can run to America, Nneka. The land will still be here. And so will that girl.',
          ),
          n(
            'As the plane climbs, your phone finds one last bar of network. A message from an unknown number.',
          ),
          n(
            '"This is Adaku. I found something in my mother\'s things. A second letter from Papa. It has your name on it."',
            { effect: 'pulse' },
          ),
        ],
        { chapterEnd: 'hh2_title' },
      ),
    ],
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
