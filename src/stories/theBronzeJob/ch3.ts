// The Bronze Job — Chapter 3: Geneva
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  any,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter3: Scene[] = [
  titleCard('bj3_title', 'geneva_lake', 'CHAPTER 3', 'GENEVA', 'bj3_arrive', {
    pov: 'osaro',
  }),

  scene(
    'bj3_arrive',
    'geneva_lake',
    [
      n(
        'Geneva in November. Grey lake, white mountains, a fountain shooting a hundred and forty metres into the cold just to show it can.',
      ),
      n(
        'Everything is clean. Everything is quiet. Everything costs nine francs.',
      ),
      n(
        'You took a week\'s leave from Harrowgate & Finch. Nobody argued. Since the "incident", people look at you like you\'re either a suspect or a saint.',
      ),
      say(
        'bisi',
        'normal',
        "I've booked us as two art-handling consultants from Lagos. Very fancy. You're called Dr. Adesuwa Okoro. I'm your assistant, Precious.",
      ),
      say(
        'bisi',
        'happy',
        'I wanted to be the doctor but you have the face for it.',
      ),
    ],
    [
      choice(
        'recon',
        'Start with the Freeport. Walk the outside. Learn it.',
        'bj3_freeport',
        { effects: { planQuality: 1 } },
      ),
      choice(
        'marcus_call',
        'Call Marcus. Whatever happened, he knows Swiss security better than anyone.',
        'bj3_marcus',
        { effects: { crew: 1 } },
      ),
    ],
  ),

  scene(
    'bj3_marcus',
    'geneva_lake',
    [
      n(
        "Marcus picks up on the first ring. He sounds like he's been waiting by the phone.",
      ),
      say('marcus', 'sad', "I wondered when you'd call.", {
        condition: is('marcusFate', 2),
      }),
      say(
        'marcus',
        'happy',
        "Geneva? I installed half the cameras in that Freeport in 2014. I'll be on the next flight.",
        { condition: any(is('marcusFate', 1), is('marcusFate', 3)) },
      ),
      say(
        'marcus',
        'normal',
        'Osaro, you cut me loose and you were right to. Rennick called me the day after. He wants to know who did the swap.',
        { condition: is('marcusFate', 2) },
      ),
      say(
        'marcus',
        'normal',
        "I didn't tell him. I want you to know that. Let me come. Let me fix it.",
        { condition: is('marcusFate', 2) },
      ),
    ],
    [
      choice('marcus_yes', '"Get on the plane."', 'bj3_freeport', {
        then: [
          say('osaro', 'normal', 'Get on the plane.'),
          say(
            'marcus',
            'happy',
            "Already packing. I'll bring the good coffee.",
          ),
        ],
        effects: { crew: 2, planQuality: 2 },
        set: { marcusIn: 1 },
      }),
      choice(
        'marcus_no',
        '"Not this time, Marcus. Stay safe."',
        'bj3_freeport',
        {
          then: [
            say('osaro', 'normal', 'Not this time, Marcus. Stay safe.'),
            say(
              'marcus',
              'sad',
              "Understood. If you change your mind, I'm one flight away.",
            ),
          ],
          effects: { risk: -1 },
        },
      ),
    ],
  ),

  scene(
    'bj3_freeport',
    'geneva_freeport',
    [
      n(
        "The Geneva Freeport looks like a warehouse in an industrial park. That's the trick. Inside, there's more art than in the Louvre.",
      ),
      n(
        'Biometric gates. Customs officers. Cameras every four metres. A lift that only goes to the floor your fingerprint is allowed to see.',
      ),
      n(
        'Marcus points out what nobody else would: the cameras on the loading dock are his old model. He knows their blind spot. Ninety seconds every twelve minutes.',
        { condition: is('marcusIn', 1) },
      ),
      n(
        'At the gate, a woman in a grey coat is arguing politely with a customs officer in French.',
        { effect: 'pulse' },
      ),
      n('Clara Voss.'),
    ],
    [
      choice('approach_voss', 'Walk straight up to her.', 'bj3_voss', {
        then: [
          n(
            'You walk straight up to her. She turns before you reach her, as if she heard you coming in the next country.',
          ),
          say('voss', 'normal', 'Ms. Igbinedion. Of course. Coffee?'),
        ],
        effects: { risk: 1 },
      }),
      choice('follow_voss', 'Follow her. See where she goes.', 'bj3_voss', {
        then: [
          n(
            'You follow her along the Rhône, three bridges and a tram stop. At the fourth bridge, she stops, turns round and waves at you.',
          ),
          say('voss', 'normal', "You're terrible at this. Let's get a coffee."),
        ],
        effects: { planQuality: 1 },
      }),
    ],
  ),

  scene(
    'bj3_voss',
    'geneva_cafe',
    [
      n("A café by the Rhône. Voss orders black coffee and doesn't drink it."),
      say(
        'voss',
        'normal',
        "I resigned the morning after you walked past me. Sir Julian guarded a fake for thirty years and called it heritage. I couldn't look at him.",
        { condition: is('exit', 3) },
      ),
      say(
        'voss',
        'normal',
        "Sir Julian fired me the morning after. He needed someone to blame. I don't mind. I needed something to do.",
        { condition: any(is('exit', 1), is('exit', 2)) },
      ),
      say(
        'voss',
        'normal',
        "Rennick has been laundering looted art through Geneva for thirty years. Interpol has a file on him as thick as a Bible. Nobody can touch him, because nobody can prove what's in Vault 7-C.",
      ),
      say(
        'voss',
        'normal',
        'You want the bronze. I want Rennick. Our interests overlap, Ms. Igbinedion. For now.',
      ),
    ],
    [
      choice('partner_voss', 'Shake her hand.', 'bj3_end', {
        then: [
          n('You shake her hand. Her grip is dry and firm, like a contract.'),
        ],
        effects: { planQuality: 2 },
        set: { vossAlly: 1 },
      }),
      choice(
        'wary_voss',
        '"You caught me in a vault a month ago." Keep her at arm\'s length.',
        'bj3_end',
        {
          then: [
            say(
              'osaro',
              'normal',
              "You caught me in a vault a month ago, Ms. Voss. Forgive me if I keep you at arm's length.",
            ),
            say('voss', 'normal', "I'd think less of you if you didn't."),
          ],
          effects: { cover: 1 },
        },
      ),
      gemChoice(
        'test_voss',
        "Give her a fake vault number and see if Rennick's people show up there.",
        'bj3_end',
        12,
        {
          effects: { planQuality: 1, risk: -1 },
          set: { vossAlly: 1, testedVoss: 1 },
        },
      ),
    ],
  ),

  scene(
    'bj3_end',
    'geneva_hotel',
    [
      n(
        "Your hotel room. 11 p.m. On the desk, an envelope that wasn't there when you left. Cream paper. Beautiful handwriting.",
      ),
      n(
        '"Dr. Okoro — or should I say Ms. Igbinedion? I believe you\'ve met my bronze. Twice. Dinner tomorrow, eight o\'clock, the Beau-Rivage. Come alone. Do bring your appetite. — E. Rennick"',
        { effect: 'pulse' },
      ),
      n(
        "Voss's test came back clean: nobody went to the fake vault. Whoever told Rennick, it wasn't her.",
        { condition: is('testedVoss', 1) },
      ),
      say(
        'bisi',
        'shocked',
        "How does he know where we're staying? I booked this with a card that doesn't exist.",
      ),
    ],
    { chapterEnd: 'bj4_title' },
  ),
];
