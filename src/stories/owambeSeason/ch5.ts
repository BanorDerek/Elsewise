// Owambe Season — Chapter 5: Six Days
import { Scene } from '../../engine/types';
import {
  atMost,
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

export const chapter5: Scene[] = [
  titleCard(
    'ow5_title',
    'yaba_office_morning',
    'CHAPTER 5',
    'SIX DAYS',
    'ow5_padlock',
  ),

  scene(
    'ow5_padlock',
    'yaba_office_morning',
    [
      n(
        'Six days to the wedding, and your whole business is behind a padlock the size of a dinner plate.',
      ),
      say(
        'chioma',
        'angry',
        'Somebody paid Chief Adewale. That man has never paid for renovation in his life; he is too stingy to buy a bulb.',
      ),
    ],
    [
      choice(
        'call_kelechi',
        'Call Kelechi. "You said you were a contracts lawyer."',
        'ow5_open',
        {
          effects: { romanceKelechi: 2 },
          set: { openedBy: 1 },
          statRequirement: { stat: 'romanceKelechi', minValue: 3 },
        },
      ),
      choice(
        'call_damola',
        'Call Damola. His cousin is a locksmith in Mushin.',
        'ow5_open',
        {
          effects: { romanceDamola: 2 },
          set: { openedBy: 2 },
          statRequirement: { stat: 'romanceDamola', minValue: 3 },
        },
      ),
      choice(
        'chioma_chief',
        "Send Chioma to talk to Chief Adewale's wife.",
        'ow5_open',
        { effects: { composure: 1 }, set: { openedBy: 3 } },
      ),
    ],
  ),

  scene(
    'ow5_open',
    'yaba_office_morning',
    [
      n('By noon, the padlock is gone.', {
        variants: [
          {
            condition: is('openedBy', 1),
            text: "Kelechi arrives in a suit at 9:40 with a printed copy of the Lagos State Tenancy Law, highlighted in three colours. By 10:15, Chief Adewale is apologising and handing over the key, and Kelechi is pretending it wasn't the most fun he's had in a year.",
          },
          {
            condition: is('openedBy', 2),
            text: 'Damola arrives with his cousin Tunji, a toolbox, and a cooler of puff-puff for the neighbours. The padlock is off in four minutes. "It\'s not breaking in," he says, "if it\'s your own office. I checked. Mostly."',
          },
          {
            condition: is('openedBy', 3),
            text: 'Chioma comes back from Chief Adewale\'s house with the key and a story. His wife had no idea about the "renovation." She had a lot of ideas about her husband\'s new car, though.',
          },
        ],
      }),
      n(
        'By evening, Chief Adewale has confessed everything. A woman paid him five hundred thousand naira to lock you out for a week. Grey suit. Reading glasses on a chain.',
      ),
      n('Grace.'),
    ],
    {
      branches: [
        branch(is('graceMethod', 3), 'ow5_trap'),
        branch(is('graceMethod', 1), 'ow5_confront'),
      ],
      otherwise: 'ow5_mummy',
    },
  ),

  scene(
    'ow5_trap',
    'ikoyi_mansion_parlour',
    [
      n(
        'The trap. You email Grace an "emergency" invoice: a backup generator company, ₦12 million, "Madam already approved verbally, please pay today."',
      ),
      n(
        "The generator company is Chioma's cousin's phone number. The camera is in Mummy's study, pointing at Grace's desk.",
      ),
      n(
        "At 2:17 p.m., on a laptop in Mummy's parlour, the three of you watch Grace change the bank details on the invoice to her own nephew's account.",
        { effect: 'pulse' },
      ),
      n(
        'Mrs. Adebayo-Coker watches the whole thing without blinking. Then she takes off her reading glasses.',
      ),
      say(
        'mummy',
        'sad',
        "Twenty-eight years. I paid for her son's university. I was godmother to her daughter.",
      ),
    ],
    'ow5_exposed',
  ),

  scene(
    'ow5_confront',
    'ikoyi_mansion_parlour',
    [
      n(
        'You find Grace alone in the study, filing. Chioma rang about the caterer just as you walked in, and your phone is still on the call, face down in your bag. You put the evidence on the desk in front of her.',
      ),
      say(
        'ada',
        'normal',
        'Grace. I know. The emails, the blog, the vendors, the padlock. Tell her yourself, before I do.',
      ),
      say(
        'grace',
        'angry',
        "You think she'll believe a girl from Yaba over me? Twenty-eight years, Ada.",
      ),
      n(
        'No shame. No tears. She is not going to confess. In your bag, very faintly, the call beeps twice: someone else has joined it.',
      ),
      say('ada', 'normal', 'Why, Grace?'),
      say(
        'grace',
        'angry',
        "Because I have run this house for twenty-eight years, and she still introduces me as 'my PA.' Do you know what a PA earns, Ada? Do you know what a hospital costs?",
      ),
      n(
        'Behind you, the study door opens. Tolani, her phone still at her ear. "Chioma added me to the call," she says quietly. "I heard every word, Aunty Grace."',
      ),
      say(
        'tolani',
        'angry',
        'Mummy is in the parlour. You can walk there and tell her yourself, or I can tell her what I just heard. You have one minute.',
      ),
      n(
        'Grace looks at Tolani for a long time. Then she takes off her reading glasses, folds them, and walks to the parlour.',
      ),
    ],
    'ow5_exposed',
  ),

  scene(
    'ow5_mummy',
    'ikoyi_mansion_parlour',
    [
      n(
        "You put everything in front of Mrs. Adebayo-Coker: the photos, the invoices, the landlord's confession, the blog dashboard.",
      ),
      n(
        'She reads every page. Slowly. Grace stands by the door the whole time, her face going from grey to white.',
      ),
      say('mummy', 'sad', 'Twenty-eight years.'),
    ],
    'ow5_exposed',
  ),

  scene(
    'ow5_exposed',
    'ikoyi_mansion_parlour',
    [
      n(
        'Aunty Bisola has arrived for tea in the middle of it all. She stands frozen in the parlour doorway, gold kaftan, sunglasses pushed up, teacup halfway to her mouth.',
      ),
      say(
        'grace',
        'sad',
        "Madam, I was going to pay it back. My son's visa, my husband's hospital...",
      ),
      say(
        'mummy',
        'angry',
        'You could have asked me. I would have given it to you. You made me shout at an honest girl instead.',
      ),
      say('bisola', 'shocked', 'Grace. The lace.'),
      say(
        'bisola',
        'angry',
        "You rang me that afternoon, laughing. 'Alhaja Kudi has disgraced the Yaba girl.' I told half of Ikoyi by dinner. I thought it was gossip. I didn't know I was your loudspeaker.",
      ),
      say('ada', 'normal', 'So that is who told you about the lace, Aunty.', {
        condition: is('bisolaSuspect', 1),
      }),
      say(
        'bisola',
        'sad',
        'Remi, I owe this girl an apology too. Me, Bisola. Write the date down.',
      ),
      n(
        'Grace leaves with a security guard on either side and her clipboard left behind on the sofa.',
      ),
      n(
        'Then Mrs. Remi Adebayo-Coker, Ikoyi royalty, who has never said sorry in her life, turns to you.',
      ),
      say(
        'mummy',
        'sad',
        'Miss Nwosu. I owe you an apology. And a great deal more than that.',
      ),
      say(
        'bisola',
        'happy',
        'I said she was younger than your driver, Remi. I did not say she was cleverer than all of us. She is.',
      ),
    ],
    'ow5_offers',
  ),

  scene(
    'ow5_offers',
    'yaba_office_morning',
    [
      n(
        'Wednesday. Three days to the wedding. Your phone has never been busier.',
      ),
      n(
        'Kelechi sends a long message at midnight: a London events company wants a Lagos-side partner. "They saw the introduction ceremony photos. They want you. I swear I didn\'t send them. Okay, I sent them one."',
        { condition: atLeast('romanceKelechi', 3) },
      ),
      n(
        'Damola sends a menu with a new restaurant name at the top: SMOKE & PEPPER — LEKKI — REOPENING. "I need someone to plan the opening night. And maybe sit at table one with me after."',
        { condition: atLeast('romanceDamola', 3) },
      ),
      n(
        'And at 7 a.m., Mrs. Adebayo-Coker calls you herself, which is somehow more terrifying than anything.',
      ),
      say(
        'mummy',
        'normal',
        'I would like to invest in Ada & Co. Fifty million naira. A real office. Staff. Chioma as a partner, if she wants it. Think about it.',
        { phone: true, condition: atLeast('reputation', 6) },
      ),
      say(
        'mummy',
        'normal',
        'When this is over, I would like to talk about the future of your little company. Think about what you want.',
        { phone: true, condition: atMost('reputation', 5) },
      ),
    ],
    [
      choice(
        'accept_mummy',
        "Accept Mummy's offer. Ada & Co. goes big.",
        'ow5_end',
        {
          then: [
            say('ada', 'happy', 'Yes, ma. Thank you. Ada & Co. accepts.'),
            n(
              'Chioma screams so loudly that the phone-repair man downstairs runs up the stairs to ask who has died.',
            ),
          ],
          set: { business: 1 },
          effects: { reputation: 2 },
        },
      ),
      choice(
        'stay_small',
        'Thank her, and say no. You want to build it yourself.',
        'ow5_end',
        {
          then: [
            say(
              'ada',
              'normal',
              'Thank you, ma. Truly. But I want to build this myself. Slowly, and properly.',
            ),
            n('There is a pause on the line.'),
            say(
              'mummy',
              'normal',
              'Good. I would have thought a little less of you if you had said yes.',
              { phone: true },
            ),
          ],
          set: { business: 2 },
          effects: { composure: 2 },
        },
      ),
      gemChoice(
        'chioma_partner',
        'Make Chioma a full partner today, offer or no offer.',
        'ow5_end',
        10,
        {
          then: [
            n(
              'You print a new sign on A4 paper and tape it over the old one: ADA & CO. EVENTS. Underneath, in your best handwriting: "Co. = Chioma, Partner."',
            ),
            say(
              'chioma',
              'sad',
              "Ada. Ada, I'm not crying. It's the generator smoke.",
            ),
            say('chioma', 'happy', '...Print it again. Bigger.'),
          ],
          set: { business: 3 },
          effects: { composure: 1, reputation: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow5_end',
    'yaba_office_night',
    [
      n(
        'Friday night. Rehearsal dinner done. Seating chart done. One thousand two hundred coral fans stacked in boxes taller than Chioma.',
      ),
      n(
        'Your phone buzzes one last time before bed. Your weather app, the one you check before every outdoor event.',
      ),
      n(
        '"Severe weather alert: late-season thunderstorms expected across Lagos Saturday afternoon. Strong winds near the lagoon."',
        { effect: 'shake' },
      ),
      n('The wedding is at 2 p.m. Outdoors. On the lagoon.'),
      n(
        'A second message, from Tolani: "Ada. Please. Not inside. I\'ve waited since I was six."',
      ),
      n('Then a third: "Sorry. I know you can\'t control the sky. Goodnight."'),
      say(
        'chioma',
        'shocked',
        'Ada. Ada. Who prays for rain in November? Who did this?',
      ),
    ],
    { chapterEnd: 'ow6_title' },
  ),
];
