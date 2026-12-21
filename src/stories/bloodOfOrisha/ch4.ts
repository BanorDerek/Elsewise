// Blood of the Orísà — Chapter 4: The Senator's Table
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  outfit,
  say,
  scene,
  titleCard,
  wardrobe,
} from '../dsl';

export const chapter4: Scene[] = [
  titleCard(
    'bo4_title',
    'ikoyi_mansion_day',
    'CHAPTER 4',
    "THE SENATOR'S TABLE",
    'bo4_plan',
    { pov: 'amaka' },
  ),

  scene(
    'bo4_plan',
    'folake_house',
    [
      n(
        "Saturday afternoon. Aunty Folake's dining table, the plastic finally off the chairs. Kunle, Tunde, and a plate of chin-chin nobody is eating.",
        {
          variants: [
            {
              condition: is('adioWith', 1),
              text: "Saturday afternoon. Aunty Folake's dining table, the plastic finally off the chairs. Kunle, Tunde, Baba Àdìó, and a plate of chin-chin only Baba Àdìó is eating.",
            },
          ],
        },
      ),
      say(
        'tunde',
        'normal',
        "I'm suspended, so I can't go in as police. But Ṣẹ́gun from my police college set runs private security for half of Ikoyi. Tonight he's short two men.",
      ),
      say(
        'kunle',
        'happy',
        "So you'll be inside, Amaka will be inside, and I will be outside in a car that may or may not start. Perfect. Wonderful plan.",
      ),
      say(
        'folake',
        'sad',
        "He won't hurt you at dinner. He needs you to say yes. That's what makes him dangerous. He will be charming.",
      ),
      n(
        'The crescent hums against your collarbone. The question is where it should be tonight.',
      ),
    ],
    [
      choice(
        'wear_open',
        "Wear it openly. Let him see you're not afraid.",
        'bo4_dress',
        { set: { wearing: 1 }, effects: { bond: 1, heat: 1 } },
      ),
      choice(
        'with_kunle',
        "Leave it with Kunle in the car. He can't take what isn't there.",
        'bo4_dress',
        { set: { wearing: 0 }, effects: { kunle: 2 } },
      ),
      choice('hidden', 'Wear it under your dress, out of sight.', 'bo4_dress', {
        set: { wearing: 1 },
      }),
    ],
  ),

  wardrobe(
    'bo4_dress',
    'folake_spare_room',
    [
      n(
        "Aunty Folake's spare room. She lays three outfits across the bed like cards in a hand of poker.",
      ),
      say(
        'folake',
        'normal',
        'He will be charming. So you will be something he did not expect.',
      ),
      n(
        "The last one is wrapped in tissue paper that smells of camphor. Emerald. Hand-woven. Your grandmother's.",
      ),
    ],
    {
      character: 'amaka',
      prompt: "What will Amaka wear to the Senator's table?",
      options: [
        outfit('black_dress'),
        outfit('iro_buba', 15, { effects: { bond: 1 }, set: { look: 2 } }),
        outfit('red_gown', 25, { effects: { evidence: 1 }, set: { look: 3 } }),
      ],
    },
    'bo4_arrival',
  ),

  scene(
    'bo4_arrival',
    'convoy_night',
    [
      n(
        "7:40 p.m. Bourdillon Road, Ikoyi. A convoy of black SUVs pulls into the Senator's compound, sirens chirping for no reason except that they can.",
      ),
      n(
        "You're at the gate in a borrowed black suit and an earpiece that smells of someone else's cologne. Ṣẹ́gun slaps your back. \"Don't embarrass me, detective. Smile at nobody.\"",
      ),
      n(
        'In your pocket: a recorder the size of a coin. One chance to place it.',
      ),
      n(
        "You watch Amaka arrive. Head up. Gold gele. She doesn't look at you, exactly as agreed. You feel it anyway.",
        { condition: atLeast('tunde', 3) },
      ),
    ],
    [
      choice(
        'plant_study',
        "Plant the recorder in the Senator's study.",
        'bo4_dinner',
        { effects: { evidence: 1 } },
      ),
      choice(
        'follow_dada',
        'Follow Dàda. Chiefs of staff know where the bodies are buried.',
        'bo4_dinner',
        { effects: { evidence: 2, heat: 1 } },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo4_dinner',
    'senator_dining',
    [
      n(
        'The dining room could seat forty. Tonight it seats three: the Senator at the head, Aunty Folake on his left, you on his right.',
      ),
      n(
        "When you walk in wearing your grandmother's emerald iro and buba, the Senator stops halfway out of his chair. For one second the politician is gone, and there is only an old man who has seen a ghost.",
        { condition: is('look', 2) },
      ),
      n(
        'The red gown does what Aunty Folake said it would. Every guard, every servant, the Senator himself: all eyes on you. Upstairs, Tunde has the hallway to himself.',
        { condition: is('look', 3) },
      ),
      n(
        'Senator Olúṣẹ̀gun Akinlàdé is smaller than his billboards. Soft-spoken. Beautiful agbada. He pours your wine himself.',
      ),
      say(
        'senator',
        'happy',
        "Amaka. A sound engineer. I listened to the live album you mixed for Asa's Lagos show. Extraordinary. Your grandmother would be proud.",
      ),
      say(
        'senator',
        'sad',
        "She and I disagreed about history. That's all. Two people who loved this country in different ways.",
      ),
      say(
        'senator',
        'normal',
        'I could build you a studio. The best in West Africa. Your name on the door. And all I would ask, one day, is a small favour.',
      ),
      n(
        'He nods to a servant, who draws back a curtain behind him. In a glass case on a marble plinth: a bronze disc. A full moon, crowned. The twin of yours.',
        { effect: 'pulse' },
      ),
      n('The crescent answers it so loudly you nearly drop your fork.', {
        variants: [
          {
            condition: is('wearing', 0),
            text: 'Out in the car park, Kunle will tell you later, the crescent on the passenger seat lit up like a torch.',
          },
        ],
      }),
    ],
    [
      choice(
        'play_along',
        'Smile. "A studio. That\'s very generous, Senator."',
        'bo4_dada',
        {
          then: [
            say('amaka', 'happy', "A studio. That's very generous, Senator."),
            n(
              'He smiles. He likes being told he is generous. Under the table, your hand is shaking so hard you have to hold your own knee.',
            ),
          ],
          effects: { heat: -1 },
        },
      ),
      choice(
        'accuse',
        '"You sent Dàda to the hospital the night before my grandmother died."',
        'bo4_dada',
        {
          then: [
            say(
              'amaka',
              'angry',
              'You sent Dàda to the hospital the night before my grandmother died.',
            ),
            n(
              'Aunty Folake goes grey. The servants freeze. The Senator only sighs, like a man whose dinner guest has used the wrong fork.',
            ),
            say(
              'senator',
              'normal',
              'Your grandmother had many visitors, Amaka. She was a very loved woman.',
            ),
          ],
          effects: { heat: 3, bond: 1 },
        },
      ),
      gemChoice(
        'listen',
        'Close your eyes and let the crescent listen to the full moon.',
        'bo4_listen',
        15,
        {
          set: { listened: 1 },
          effects: { bond: 3 },
          condition: is('wearing', 1),
        },
      ),
    ],
    { pov: 'amaka' },
  ),

  scene(
    'bo4_listen',
    'senator_dining',
    [
      n(
        "The room falls away. Under the clink of silver there is a voice, very close, in your grandmother's exact tone.",
        { effect: 'glitch' },
      ),
      say(
        'hungry',
        'normal',
        'Amaka. Sweetheart. I can bring her back, you know. Her hands. Her terrible singing. One word from you.',
      ),
      n(
        'It is not her. You know it is not her. You want it so badly your hands shake.',
      ),
      n(
        'And then, underneath, another voice. Smaller. A man\'s voice. The Senator, but young, terrified: "Please. I fed you my brother. I fed you my marriage. Please don\'t take my daughter too."',
        { effect: 'pulse' },
      ),
      n(
        'You open your eyes. The Senator is watching you, and for one second his face is the face from the voice.',
      ),
      say('senator', 'confused', 'You heard it.'),
      n("He isn't only the hunter. He's the meal."),
    ],
    'bo4_dada',
  ),

  scene(
    'bo4_dada',
    'mansion_hallway_night',
    [
      n(
        "Upstairs. Dàda's office. The door was locked; Ṣẹ́gun's master key was not.",
        {
          variants: [
            {
              condition: atLeast('evidence', 4),
              text: "Upstairs. You followed Dàda here twice during dinner. Both times he checked the hall before he unlocked the door. You don't need Ṣẹ́gun's key; you watched the code.",
            },
          ],
        },
      ),
      n(
        "Bottom drawer, under a stack of campaign leaflets: a pharmacy invoice. A compound that stops a heart and leaves almost no trace. Delivered the day before Grandma's hospital visit.",
      ),
      n(
        'Beneath it, a bank transfer slip. Two million naira to the pathologist who signed her death certificate in four hours.',
      ),
      n(
        'Your hands are perfectly steady. They always are, at the moment you finally know.',
      ),
    ],
    [
      choice(
        'photograph',
        'Photograph everything. Put it back exactly as it was.',
        'bo4_caught',
        {
          then: [
            n(
              'Click. Click. Click. You put every page back exactly where it was, the corners lined up with the dust marks, the way they taught you in training.',
            ),
          ],
          effects: { evidence: 2 },
        },
      ),
      choice(
        'take_it',
        'Take the originals. Photos can be called fakes.',
        'bo4_caught',
        {
          then: [
            n(
              'You fold the originals into your jacket. Photos can be called fakes. Paper with a pharmacy stamp is harder to argue with.',
            ),
          ],
          effects: { evidence: 3, heat: 2 },
        },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo4_caught',
    'mansion_hallway_night',
    [
      n('The door opens behind you.'),
      n('Dàda. Two guards. Ṣẹ́gun is not one of them.'),
      n(
        '"Officer Bakare. Or should I say: former officer Bakare." He smiles like a man who has been waiting all evening. "The Senator does love a guest who stays late."',
      ),
    ],
    'bo4_distraction',
  ),

  scene(
    'bo4_distraction',
    'senator_dining',
    [
      n(
        'Downstairs, the crescent goes cold against your skin. Ice cold. The way it went cold the night your flat was broken into.',
        {
          variants: [
            {
              condition: is('wearing', 0),
              text: 'Downstairs, your phone vibrates under the table. Kunle: "The crescent just went ICE cold. Something\'s wrong. Where is Tunde?"',
            },
          ],
        },
      ),
      n(
        "Tunde has been gone too long. Someone has just whispered in the Senator's ear, and he is smiling.",
      ),
    ],
    [
      choice(
        'smash_case',
        'Knock the glass case off the plinth. Every alarm in Ikoyi.',
        'bo4_escape',
        {
          then: [
            n(
              'You stand, take two steps and shove the glass case with both hands. It hits the marble and explodes.',
            ),
            n(
              'Every alarm in the house goes off at once. Somewhere, a dog starts barking. The Senator does not move. He is looking only at the full moon, rolling across the floor.',
            ),
          ],
          effects: { heat: 2, tunde: 1, bond: 1 },
        },
      ),
      choice(
        'faint',
        'Faint. Dramatically. Take the tablecloth with you.',
        'bo4_escape',
        {
          then: [
            n(
              "You put a hand to your forehead, sway, and go down, taking the tablecloth, the wine and the Senator's soup with you.",
            ),
            say(
              'folake',
              'shocked',
              "Somebody help her! She hasn't eaten since the funeral!",
            ),
            n('It is a terrible performance. It works anyway.'),
          ],
          effects: { folakeTrust: 1, tunde: 1 },
        },
      ),
      choice(
        'kunle_horn',
        'Text Kunle: "HORN. NOW. Don\'t stop."',
        'bo4_escape',
        {
          then: [
            n(
              'You type under the table without looking. Thirty seconds later, outside the gate, a car horn starts and does not stop.',
            ),
            n('Every guard in the house runs toward it.'),
          ],
          condition: is('wearing', 0),
          effects: { kunle: 2, tunde: 1 },
        },
      ),
    ],
    { pov: 'amaka' },
  ),

  scene(
    'bo4_escape',
    'car_escape_night',
    [
      n(
        'Chaos. Guards running toward the noise. In the confusion, Tunde comes down the back stairs two at a time, his lip split, a folder stuffed inside his jacket.',
      ),
      n(
        "Kunle's Corolla screams up to the side gate with its hazard lights on and its horn jammed.",
      ),
      say(
        'kunle',
        'happy',
        'Taxi for Okeke and the suspended detective! Get in, get in, get in!',
      ),
      n(
        'Aunty Folake insists on taking her own car home. "He won\'t touch me tonight. Too many witnesses." She squeezes your hand. "Go."',
      ),
      n(
        "In the back seat, Tunde presses a handkerchief to his lip and starts laughing, the way people laugh when they're still alive and didn't expect to be.",
      ),
      say(
        'tunde',
        'happy',
        "I have the pathologist's payment. I have the poison invoice. Amaka, I have him.",
        { condition: atLeast('evidence', 5) },
      ),
    ],
    [
      choice(
        'patch_lip',
        'Take the handkerchief. Hold it to his lip yourself.',
        'bo4_end',
        {
          then: [
            n(
              'You take the handkerchief and press it to his lip yourself. He goes very still.',
            ),
            say('tunde', 'happy', "That's... thank you."),
            say(
              'kunle',
              'normal',
              'Please. I am driving. Nobody needs to be romantic in my car.',
            ),
          ],
          effects: { tunde: 2 },
        },
      ),
      choice(
        'scold',
        '"You were supposed to be gone ten minutes, not thirty!"',
        'bo4_end',
        {
          then: [
            say(
              'amaka',
              'angry',
              'You were supposed to be gone ten minutes, not thirty!',
            ),
            say(
              'tunde',
              'happy',
              'I got distracted. By evidence. And a man with a gun.',
            ),
            n(
              'You hit his arm. He laughs. Then you both stop laughing, because you nearly lost him.',
            ),
          ],
          effects: { tunde: 1, kunle: 1 },
        },
      ),
    ],
  ),

  scene(
    'bo4_end',
    'folake_house',
    [
      n(
        '1 a.m. You drive to Gbagada to check on Aunty Folake before you go home.',
      ),
      n(
        "Her front door is open. The candle in front of Grandma's photo has been knocked over. Wax across the carpet.",
        { effect: 'shake' },
      ),
      n(
        'Her car is in the drive, engine still warm. Her handbag on the floor. She is gone.',
      ),
      n('On the dining table, folded once, a note in heavy cream paper.'),
      n(
        '"The eclipse. The shrine on Lekki lagoon. Bring the crescent and the dark moon. Come alone, keeper, or she forgets she ever had a family. — O.A."',
      ),
      n(
        'Her phone is on the floor, under a chair. One unsent message to you on the screen, three words, typed in a hurry:',
      ),
      n('"Where Mama sang."', { effect: 'pulse' }),
    ],
    { chapterEnd: 'bo5_title' },
  ),
];
