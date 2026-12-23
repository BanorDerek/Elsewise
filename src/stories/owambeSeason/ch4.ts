// Owambe Season — Chapter 4: Lagos Gist
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  all,
  not,
  atLeast,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter4: Scene[] = [
  titleCard(
    'ow4_title',
    'yaba_office_night',
    'CHAPTER 4',
    'LAGOS GIST',
    'ow4_mummy',
    { pov: 'ada' },
  ),

  scene(
    'ow4_mummy',
    'ikoyi_mansion_parlour',
    [
      n(
        '10 a.m. The parlour. Mrs. Adebayo-Coker does not offer you a seat this time either.',
      ),
      say(
        'mummy',
        'angry',
        "My daughter's wedding is a joke on the internet. My friends are sending me voice notes. My pastor sent me a voice note.",
      ),
      say(
        'mummy',
        'angry',
        'I took a risk on a girl from Yaba. So tell me the truth now.',
      ),
      n(
        'Grace stands behind the sofa, clipboard to her chest, face full of sympathy.',
      ),
    ],
    [
      choice(
        'truth',
        'Tell her the truth. All of it. The ex, the caterer, the yacht, the woman on the stairs.',
        'ow4_tolani',
        {
          then: [
            say(
              'ada',
              'normal',
              'Yes, ma. Kelechi and I were together before he left for London. Damola and I are... becoming friends. The yacht photo is real. And somebody has been watching my office.',
            ),
            say(
              'mummy',
              'normal',
              'Thank you. At least you are not lying to me. Everybody else in this city is.',
            ),
          ],
          effects: { reputation: 1, composure: 1 },
        },
      ),
      choice(
        'blame_blog',
        '"Lagos Gist makes things up, ma. Everyone knows that."',
        'ow4_tolani',
        {
          then: [
            say(
              'mummy',
              'angry',
              'Everybody knows that. Everybody also read it.',
            ),
          ],
          effects: { reputation: -1 },
        },
      ),
      choice(
        'forty_eight',
        '"Give me forty-eight hours, ma. I\'ll bring you the person behind every sabotage, including this."',
        'ow4_tolani',
        {
          effects: { reputation: 2 },
          statRequirement: { stat: 'composure', minValue: 4 },
        },
      ),
    ],
  ),

  scene(
    'ow4_tolani',
    'ikoyi_mansion_parlour',
    [
      n(
        'Mummy gives you two days. Then, very quietly: "Don\'t disappoint me twice."',
      ),
      n(
        'Tolani catches you in the drive, sunglasses on, a coffee in each hand. She gives you one.',
      ),
      say(
        'tolani',
        'normal',
        "For the record, I don't care who you kiss. I care that you're the only person who's asked me what I want.",
        { condition: is('tolaniWish', 1) },
      ),
      say(
        'ada',
        'normal',
        "Tolani, the woman on my stairs was wearing your family's bracelet. Coral, with the gold crown.",
      ),
      say('tolani', 'shocked', "Then it's one of us."),
      say(
        'tolani',
        'normal',
        "Aunty Bisola's birthday party is tomorrow night at Eko Hotel. Every woman in my family will be there, and every one of them will be wearing that bracelet.",
      ),
      say(
        'ada',
        'sad',
        "And I can't go near it. Half your family knows my face from the blog.",
      ),
      say(
        'tolani',
        'happy',
        "Nobody looks at the waiters, though. And Mummy's caterer is short of staff. I could get one more name on the list.",
      ),
    ],
    'ow4_plan',
  ),

  scene(
    'ow4_plan',
    'yaba_office_night',
    [
      n('That night, you tell Chioma. She is quiet for exactly two seconds.'),
      say(
        'chioma',
        'excited',
        'Ada. I have been preparing for this moment my entire life.',
      ),
      say(
        'ada',
        'normal',
        'You have been watching Nollywood spy films your entire life.',
      ),
      say('chioma', 'happy', 'Same thing.'),
      n(
        "By midnight, the plan is on a sheet of A4 taped to the wall. Tolani has already put 'Blessing Okafor' on the caterer's staff list for tomorrow. The caterer's black uniform. A straight bob wig from Yaba market. Glasses with no lenses. A name tag that says BLESSING.",
      ),
      n(
        "And no spy gadgets. Chioma's phone stays on a call with yours, in her apron pocket, with one small earbud hidden under the wig. You'll be in the car park, listening.",
      ),
      say(
        'ada',
        'normal',
        "Rules. You look. You take photos. You do not catch anybody. Red-soled heels with a clicking left heel, and that bracelet, on the same woman: that's who we want.",
      ),
      say(
        'ada',
        'normal',
        'And if anybody recognises you, you leave. Immediately. Promise me.',
      ),
      say('chioma', 'normal', 'I promise. Copy that, Control.'),
      say('ada', 'confused', "Please don't call me Control."),
      say('chioma', 'happy', 'Copy that, Ada.'),
    ],
    'ow4_party',
  ),

  scene(
    'ow4_party',
    'party_hall',
    [
      n(
        "Eko Hotel ballroom. Three hundred guests in gold. A cake shaped like Aunty Bisola's face. Fireworks indoors, which feels illegal.",
      ),
      n(
        'You are Blessing tonight. Blessing carries a tray of champagne, smiles at nobody, and is invisible. It is the most powerful you have ever felt.',
      ),
      n(
        'In the earbud under your wig, Ada\'s voice from the car park: "Talk to me."',
      ),
      say(
        'chioma',
        'normal',
        "(whispering) Bracelets on eleven wrists. Aunty Bisola. Mummy. Four cousins. Tolani. Femi's sister. Two aunties I don't know.",
      ),
      say(
        'chioma',
        'normal',
        "(whispering) Now the shoes. I'm pretending I dropped an earring. Again.",
      ),
      n(
        "Four women in red-soled heels. Aunty Bisola's red soles are painted on; you can see the brush marks. Lagos.",
      ),
      n(
        'Then you see the eleventh wrist, by the cake, half hidden under a grey suit sleeve. Coral beads. A gold crown.',
        {
          effect: 'pulse',
          condition: not(all(not(is('stairCamera', 1)), is('mummyGuard', 1))),
          closeup: {
            item: 'coral_bracelet',
            caption:
              'The eleventh wrist. Coral beads. A gold crown. The bracelet from the stairs.',
          },
        },
      ),
      n(
        'Then you see the eleventh wrist, by the cake, half hidden under a grey suit sleeve. Coral beads. A gold crown.',
        {
          effect: 'pulse',
          condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)),
        },
      ),
      n(
        'Look closer. The beads are freshly restrung, on new thread, and the bracelet sits tighter than the others: three beads short. The crown clasp is brand new, still shiny. Sule broke the old one on your stairs.',
        {
          condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)),
          closeup: {
            item: 'restrung_bracelet',
            caption:
              'Restrung on new thread. Three beads short. A brand-new crown clasp.',
          },
        },
      ),
      n(
        'She had it mended in a hurry. Of course she did. Tonight every woman in the family is wearing one; a wrist without a bracelet would stand out more than a broken one.',
        { condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)) },
      ),
      say('chioma', 'shocked', "(whispering) Ada. It's Grace."),
      n(
        '"Grace wasn\'t wearing a bracelet on Friday," Ada says in your ear. "And she\'s staff. Why would she have one?"',
      ),
      say(
        'chioma',
        'normal',
        "(whispering) And under that boring grey suit? Red soles. Real ones. On a PA's salary.",
      ),
      n(
        'Grace crosses the marble floor towards the cake. Tap. Click. Tap. Click. The left heel. Metal on stone. The click from the stairs.',
        {
          closeup: {
            item: 'red_heel',
            caption:
              'The left heel, missing its tip. The click from the stairs.',
          },
          effect: 'pulse',
        },
      ),
      say(
        'chioma',
        'normal',
        "(whispering) Of course she wore them again. Nobody buys real red soles to keep them in a box. She hasn't even fixed the heel.",
      ),
      n(
        'Grace is typing on a phone you have never seen before. Not her work phone. A second one, in a pink case. Every few minutes she checks the room, then types again.',
      ),
    ],
    [
      choice(
        'photo_phone',
        'Walk past with the tray and snap her screen with your phone under the napkins.',
        'ow4_caught',
        {
          then: [
            n(
              'You glide past with the tray, your phone hidden under the napkins, and press the button three times. Click. Click. Click. Your heart is louder than the band.',
            ),
            n(
              'Behind a pillar, you zoom in. A pink and gold dashboard. LAGOS GIST. A draft post, waiting.',
            ),
          ],
          effects: { composure: 1 },
          set: { evidence: 1 },
        },
      ),
      choice(
        'follow_grace',
        "Follow her. Wherever she goes with that phone, that's the secret.",
        'ow4_caught',
        {
          then: [
            n(
              'Grace slips out to a quiet balcony. You follow with an empty tray, pretending to collect glasses.',
            ),
            n(
              'She makes a call, low and calm: "Post it at midnight. Not before. Use the photo from the yacht."',
            ),
            n(
              'You record all eleven seconds of it on the phone shaking inside your apron.',
            ),
          ],
          set: { evidence: 1, heardCall: 1 },
        },
      ),
      gemChoice(
        'spill',
        'Spill a whole glass of champagne on her. Accidentally. Get two minutes with that phone.',
        'ow4_caught',
        15,
        {
          then: [
            n(
              "You trip over absolutely nothing. A full glass of champagne lands on Grace's grey suit.",
            ),
            say('chioma', 'shocked', 'Ah! Sorry, ma! Sorry! Let me help!'),
            n(
              'In the chaos of napkins and apologies, the pink phone slides off the table and into your apron pocket, still unlocked from her typing.',
            ),
            n(
              'In the kitchen corridor, you film the screen with your own phone while you scroll: the blog, the emails, a spreadsheet. Ninety seconds. Your thumb is shaking so much you nearly drop both.',
            ),
            say(
              'chioma',
              'normal',
              'Ma! Your phone fell under the table. I found it.',
            ),
          ],
          set: { evidence: 2 },
          effects: { reputation: 1 },
        },
      ),
    ],
    { pov: 'chioma', change: { chioma: 'waitress' } },
  ),

  scene(
    'ow4_caught',
    'party_hall',
    [
      n(
        'Grace turns around, and her eyes meet yours. A long look. At the wig. At the glasses. At your face, which she has seen beside Ada at every planning meeting this month.',
        {
          variants: [
            {
              condition: is('evidence', 2),
              text: 'Grace takes the phone, checks the screen, and looks at it a beat too long. Then she looks at you. At the wig. At the glasses. At your face, which she has seen beside Ada at every planning meeting this month.',
            },
          ],
        },
      ),
      n('She walks toward you. Calm. Smiling. The clipboard smile.'),
      n('In your ear, Ada: "Chioma. Leave. Now."'),
      say(
        'grace',
        'happy',
        "Chioma, isn't it? Ada's girl? Funny place to find you.",
      ),
    ],
    [
      choice(
        'pidgin',
        'Go full Pidgin. "Aunty, na me be Chioma? Ah, you dey mistake me o. I be Blessing from Ajegunle."',
        'ow4_reveal',
        {
          then: [
            say(
              'chioma',
              'happy',
              'Aunty, na me be Chioma? Ah, you dey mistake me o. I be Blessing from Ajegunle. See my name tag.',
            ),
            n(
              'Grace looks at the name tag. At the wig. At the terrible glasses. For one long second, you are sure it is over.',
            ),
            say(
              'grace',
              'normal',
              'My mistake. Bring me a sparkling water, Blessing.',
            ),
            n(
              "You bring the water. Then you walk calmly to the kitchen, out of the back door and into Ada's car, where you scream into a cushion for a full minute.",
            ),
          ],
          effects: { composure: 1 },
        },
      ),
      choice(
        'run',
        'Put the tray down. Walk. Fast. Do not run. Run.',
        'ow4_reveal',
        {
          then: [
            n(
              "You put the tray on a stranger's table and walk. Through the kitchen, past a chef shouting in Igbo, out through a fire door into the car park.",
            ),
            n(
              "Then you run, wig in one hand, shoes in the other, straight into Ada's car.",
            ),
            say('chioma', 'shocked', 'Drive! DRIVE!'),
          ],
        },
      ),
    ],
    { pov: 'chioma', timer: 8 },
  ),

  scene(
    'ow4_reveal',
    'yaba_office_night',
    [
      n(
        'Midnight, back at the office. Chioma still has the uniform on and the wig sideways, and she has never looked happier.',
      ),
      say('chioma', 'happy', 'We got her, Ada. We actually got her.', {
        condition: atLeast('evidence', 1),
      }),
      n(
        "You go through the photos together on the laptop, zooming until the pixels give up. Grace's pink phone is logged into Lagos Gist as an editor. In the next tab, a second email account: the one-letter-off address that cancelled the band, the canopies and the lace.",
        {
          condition: is('evidence', 1),
          variants: [
            {
              condition: is('heardCall', 1),
              text: 'You play the recording eleven times. "Post it at midnight. Not before. Use the photo from the yacht." At exactly 12:00, Lagos Gist posts a new photo from the yacht. Grace\'s call. Grace\'s blog.',
            },
          ],
        },
      ),
      n(
        'Better than photos: ninety seconds of video, scrolling through the phone itself. Lagos Gist, the fake email account, and a spreadsheet called "W.O.Y. invoices." Every emergency replacement vendor billed at triple the price. Every one of them owned by Grace\'s cousins.',
        { condition: is('evidence', 2) },
      ),
      say(
        'ada',
        'shocked',
        "So that's how she does it. She cancels the real vendors from the fake email. Then, as the person who handles every invoice, she rushes in 'emergency replacements' at triple the price: her own cousins' companies. Madam pays, because there's no time to argue. And when it all goes wrong, the Yaba planner takes the blame.",
      ),
      say(
        'chioma',
        'angry',
        'Nine million naira on this one wedding, Ada. Nine million. And this is only what we can see.',
        { condition: is('evidence', 2) },
      ),
      n("Forty hours until Mummy's deadline."),
    ],
    [
      choice(
        'confront',
        'Go to Grace directly tomorrow. Give her a chance to confess.',
        'ow4_end',
        {
          then: [
            say(
              'ada',
              'normal',
              "Tomorrow, I'll talk to Grace. Alone. She has worked for that family for twenty-two years. She deserves one chance to tell the truth.",
            ),
            say('chioma', 'angry', 'She deserves one chance to go to prison.'),
            say('chioma', 'sad', '...But okay. One chance.'),
          ],
          set: { graceMethod: 1 },
          effects: { composure: -1 },
        },
      ),
      choice(
        'tell_mummy',
        'Take the evidence straight to Mrs. Adebayo-Coker.',
        'ow4_end',
        {
          then: [
            say(
              'ada',
              'normal',
              'First thing tomorrow, all of this goes to Mrs. Adebayo-Coker.',
            ),
            say(
              'chioma',
              'happy',
              'I want to be there when she reads it. I want to see her face move again.',
            ),
          ],
          set: { graceMethod: 2 },
          effects: { reputation: 1 },
        },
      ),
      gemChoice(
        'trap',
        'Set a trap: send Grace a fake "emergency" invoice and let her steal it on camera.',
        'ow4_end',
        15,
        {
          then: [
            say(
              'chioma',
              'happy',
              'A trap? Ada. I love you. I have always wanted to set a trap.',
            ),
            n(
              'You spend the next two hours designing the most tempting invoice in Lagos.',
            ),
          ],
          set: { graceMethod: 3 },
          effects: { composure: 2, reputation: 1 },
        },
      ),
    ],
    { pov: 'ada' },
  ),

  scene(
    'ow4_end',
    'yaba_office_morning',
    [
      n('Monday, 7 a.m. You arrive at the office with two coffees and a plan.'),
      n(
        'There\'s a new padlock on the door. A big one. And a notice from Chief Adewale: "PREMISES CLOSED FOR RENOVATION. ANY ENQUIRIES SEE MY LAWYER."',
      ),
      n(
        "Your laptop is inside. Every contract. Every seating chart. Every vendor's phone number.",
      ),
      say(
        'chioma',
        'shocked',
        'Renovation? This building has not been renovated since Shagari!',
      ),
      n(
        'Your phone pings. Unknown number. "Six days, Ada. Be smart. Walk away from this wedding. — a friend."',
        { effect: 'glitch' },
      ),
    ],
    { chapterEnd: 'ow5_title' },
    { change: { chioma: 'default' } },
  ),
];
