// The Fourth Floor — Chapter 2: Lekki Horizon
import { Scene } from '../../engine/types';
import {
  branch,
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
    'ff2_title',
    'safehouse_ibadan',
    'CHAPTER 2',
    'LEKKI HORIZON',
    'ff2_funmi',
    { pov: 'funmi' },
  ),

  scene(
    'ff2_funmi',
    'safehouse_ibadan',
    [
      n(
        "Ìbàdàn. Your sister's flat in Bodija. Rust-coloured roofs to the horizon, a generator coughing downstairs, your twins arguing over the TV remote in the next room.",
      ),
      n(
        'You have been gone eight days. You have not slept a full night in any of them.',
      ),
      n(
        'Monday, 1:58 a.m., you went up to the fourth floor to copy one more file. Two of Obiano\'s security men were waiting. They drove you toward Ilashe "to talk." At the Ojota checkpoint, you opened the door and ran, and you didn\'t stop until you were on a bus to Ìbàdàn.',
      ),
      n('On the TV, the news is all about PayVault.', {
        variants: [
          {
            condition: is('path', 3),
            text: 'On the TV, PayVault is the only story. #PayVault has trended for three days. A spokesman calls the leak "malicious fabrication by a disgruntled former staff member." You know who they mean. You also know they\'re lying, because the leak is your data. Zee sent it.',
          },
          {
            condition: is('path', 2),
            text: "On the TV, nothing about PayVault. Nothing at all. Which means Zee hasn't talked. Either she's scared or she's clever. You trained her. You hope it's clever.",
          },
          {
            condition: is('path', 1),
            text: 'On the TV, nothing about PayVault. But last night a woman called your sister\'s phone and said, "Tell Funmi that Zainab came to us. Tell her she did the right thing." Halima.',
          },
        ],
      }),
      n(
        "In your notebook, the name you didn't put in the voice note. Lekki Horizon Ltd belongs, through three shell companies, to Dr. Kayode Martins.",
      ),
      n(
        'The man on every billboard in Lagos. The next governor, if the polls are right.',
      ),
    ],
    [
      choice(
        'direct',
        'Message Zee directly. New SIM, one message, then destroy it.',
        'ff2_zee',
        {
          then: [
            n(
              'You buy a SIM from a boy at the junction, type one message, and drop the SIM in the gutter before you can change your mind.',
            ),
          ],
          set: { contact: 1 },
          effects: { nerve: 1 },
        },
      ),
      choice(
        'via_halima',
        'Go through Halima. Slower, but safer for Zee.',
        'ff2_zee',
        {
          then: [
            n(
              'You call Halima from your sister\'s phone. "Tell her I\'m alive," you say. "Tell her not to come looking. Not yet."',
            ),
          ],
          set: { contact: 2 },
        },
      ),
      choice(
        'wait',
        'Wait. Every message is a risk to your children.',
        'ff2_zee',
        {
          then: [
            n(
              "You write the message three times and delete it three times. Taiwo climbs into your lap and asks why you're crying. You say it's the pepper.",
            ),
          ],
          set: { contact: 3 },
        },
      ),
    ],
  ),

  scene(
    'ff2_zee',
    'third_mainland_morning',
    [
      n(
        'Lagos. The same week. Two hundred kilometres from Funmi, and no idea where she is.',
      ),
    ],
    {
      branches: [
        branch(is('path', 1), 'ff2_path_whistle'),
        branch(is('path', 3), 'ff2_path_leak'),
      ],
      otherwise: 'ff2_path_inside',
    },
    { pov: 'zainab' },
  ),

  scene(
    'ff2_path_whistle',
    'fcu_office',
    [
      n(
        'The Financial Crimes Unit, Ikoyi. A room with no windows, a kettle, and Agent Halima Musa, who has read every page you gave her twice.',
      ),
      say(
        'halima',
        'normal',
        "It's good. It isn't enough. Logs prove money moved. They don't prove who told it to move.",
      ),
      say(
        'halima',
        'normal',
        'I need you back inside. Same desk, same smile. Wearing this.',
      ),
      n("She slides a pen across the table. It isn't a pen."),
    ],
    [
      choice('wear_wire', 'Take the pen.', 'ff2_site', {
        then: [
          n(
            'You clip the pen into your blazer pocket. It weighs nothing. It feels like a brick.',
          ),
        ],
        effects: { nerve: 1, evidence: 1 },
      }),
      choice(
        'no_wire',
        '"I\'ll go back. No wire. If they find it, I\'m dead."',
        'ff2_site',
        {
          then: [
            say(
              'halima',
              'normal',
              'Then remember everything. Every word, every name, every time.',
            ),
          ],
          effects: { suspicion: -1 },
        },
      ),
    ],
    { pov: 'zainab' },
  ),

  scene(
    'ff2_path_inside',
    'obiano_office',
    [
      n(
        'Friday lunch with Chukwuma Obiano. The private room at the top of the tower, the lagoon glittering below.',
      ),
      say(
        'obiano',
        'happy',
        "Zainab. I'll be direct. Funmi left a hole in Risk. I want you to fill it. Head of Risk, at twenty-six. You'd be the youngest in the industry.",
      ),
      say(
        'obiano',
        'normal',
        'All I ask is discretion. Some of our clients are very private people. Very important people.',
      ),
      n("He is offering you Funmi's chair. In exchange for Funmi's silence."),
    ],
    [
      choice(
        'accept_role',
        "Accept. Inside the Risk office, you'll see everything.",
        'ff2_site',
        {
          then: [
            say('zainab', 'normal', 'Thank you, sir. I accept.'),
            say('obiano', 'happy', 'Wonderful. Welcome to the family.'),
            n("He shakes your hand. His palm is dry. Yours isn't."),
          ],
          effects: { evidence: 2, suspicion: -1 },
          set: { headOfRisk: 1 },
        },
      ),
      choice('ask_time', '"Let me think about it, sir."', 'ff2_site', {
        then: [
          say('zainab', 'normal', 'Let me think about it, sir.'),
          say(
            'obiano',
            'normal',
            'Of course. Take the weekend. Only the weekend.',
          ),
        ],
        effects: { nerve: 1 },
      }),
    ],
    { pov: 'zainab' },
  ),

  scene(
    'ff2_path_leak',
    'yaba_flat_night',
    [
      n(
        'The knock on your door, that first morning, was not the men in the SUV. It was Halima Musa, with a bag of agege bread and a very tired face.',
      ),
      say(
        'halima',
        'normal',
        "That was brave and stupid. Mostly stupid. Pack a bag. You're sleeping somewhere else.",
      ),
      n(
        'Four days later: PayVault has suspended you for "data theft", filed a police complaint, and hired the most expensive lawyers in Lagos. Your face is on Instagram. Half the comments call you a hero. The other half have your home address.',
      ),
      say(
        'halima',
        'normal',
        "The good news: now they can't make you disappear quietly. Everybody's watching.",
      ),
    ],
    [
      choice('lie_low', 'Lie low. Let the story do the work.', 'ff2_site', {
        then: [
          n(
            "You stay in Halima's spare room for three days, eating her terrible noodles and watching strangers argue about you online.",
          ),
        ],
        effects: { suspicion: -1 },
      }),
      choice('interview', 'Give one interview. On your terms.', 'ff2_site', {
        then: [
          n(
            "One interview, with one journalist you trust. You say Funmi's name once, and you don't cry. The clip gets two million views by morning.",
          ),
        ],
        effects: { nerve: 2, suspicion: 1 },
      }),
    ],
    { pov: 'zainab' },
  ),

  scene(
    'ff2_site',
    'lekki_plot',
    [
      n(
        "Lekki Horizon Ltd's registered address: Plot 44, Admiralty Way, Lekki Phase 1.",
      ),
      n(
        "It's a plot of sand behind a blue zinc fence. No building. No sign. No company. Just a security man asleep in a plastic chair and, rising over the fence, a billboard twenty metres high.",
      ),
      n(
        '"KAYODE MARTINS FOR GOVERNOR. A NEW LAGOS." His face, smiling, three storeys tall.',
        { effect: 'pulse' },
      ),
      n(
        '₦4.2 billion a night goes to a sandy plot that belongs to the next governor of Lagos.',
      ),
    ],
    [
      choice(
        'photo_plot',
        'Photograph everything: fence, plot number, billboard.',
        'ff2_tobi',
        {
          then: [
            n(
              "You photograph the fence, the plot number, the sleeping guard, and Martins' smiling face three storeys tall. He looks very pleased with himself.",
            ),
          ],
          effects: { evidence: 1 },
        },
      ),
      gemChoice(
        'wake_guard',
        'Wake the security man with a cold Malta and a smile.',
        'ff2_guard',
        12,
        { effects: { evidence: 2 } },
      ),
    ],
  ),

  scene(
    'ff2_guard',
    'lekki_plot',
    [
      n(
        'Mallam Isa has guarded this sand for two years. Nobody has ever asked him anything.',
      ),
      n(
        '"Every month, one night, big trucks come. Black. Plenty boys. They bring boxes inside that container at the back, they collect other boxes, they go." He shrugs. "I no dey look. Na my work be not to look."',
      ),
      n('A shipping container behind the billboard. Padlocked. New padlock.'),
    ],
    'ff2_tobi',
  ),

  scene(
    'ff2_tobi',
    'buka_lunch',
    [
      n(
        'That night a text from Tobi: "Can\'t talk at the office. Mama Ronke\'s. 9pm. Please."',
      ),
      n(
        'The buka is closed, shutters half down. Tobi is sitting on an upturned bench in the dark.',
      ),
      say(
        'tobi',
        'sad',
        'They called my mother. At the hospital. A man said her treatment "might become complicated" if her son doesn\'t cooperate.',
      ),
      say(
        'tobi',
        'angry',
        "O. wants a name, Zainab. Whoever is still pulling the dormant pool logs. He knows someone is. He thinks it's me.",
        { condition: is('mirrorScript', 1) },
      ),
      say(
        'tobi',
        'angry',
        "O. wants a name. Who still has copies of the logs. I haven't said anything. I don't know how long I can keep not saying anything.",
        { condition: is('mirrorScript', 0) },
      ),
    ],
    [
      choice(
        'trust_tobi',
        'Tell him the truth: Halima, the plot, Lekki Horizon, all of it.',
        'ff2_message',
        {
          then: [
            n(
              'You tell him everything: Halima, the plot, Lekki Horizon. He listens to all of it with his food going cold.',
            ),
            say('tobi', 'sad', 'Thank God. I thought I was the only one.'),
          ],
          effects: { trustTobi: 2 },
        },
      ),
      choice(
        'test_tobi',
        'Tell him one small lie, and watch whether it comes back.',
        'ff2_message',
        {
          then: [
            n(
              "You tell him Halima is meeting you at the Ikeja mall on Saturday. It isn't true. Now you wait, and see who turns up.",
            ),
          ],
          effects: { nerve: 1 },
          set: { testedTobi: 1 },
        },
      ),
    ],
  ),

  scene(
    'ff2_message',
    'yaba_flat_night',
    [
      n(
        "Midnight. A message arrives on your phone from a number you've never seen.",
        {
          variants: [
            {
              condition: is('contact', 2),
              text: 'Midnight. Halima calls. "A message for you, from a mutual friend. She says: Epe fish market. Thursday. Six a.m. The woman who sells catfish under the blue umbrella."',
            },
            {
              condition: is('contact', 3),
              text: 'Midnight. Nothing. Then, at 3:14 a.m. exactly, your phone buzzes once. A photo of an orange umbrella, the ugly one Funmi kept behind the water dispenser. And a location pin: Epe fish market.',
            },
          ],
        },
      ),
      n(
        '"Epe fish market. Thursday, 6 a.m. Blue umbrella, catfish lady. Come alone. Eat lunch. — F."',
        { condition: is('contact', 1) },
      ),
      n('Funmi always told you to eat lunch.', { effect: 'pulse' }),
    ],
    'ff2_end',
  ),

  scene(
    'ff2_end',
    'yaba_flat_night',
    [
      n("Wednesday. Tobi doesn't come to work. He doesn't answer his phone."),
      n(
        "At 9 p.m., an unknown number. A woman's voice, frail, frightened, speaking Yoruba and then English.",
      ),
      n(
        '"This is Tobi\'s mother. You are Zainab? He said if something happened, call Zainab. Two men came to the hospital. They took my son."',
        { effect: 'shake' },
      ),
    ],
    { chapterEnd: 'ff3_title' },
  ),
];
