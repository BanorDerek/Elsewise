// Owambe Season, Part 2 — Chapter 4: Godmother
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  powerChoice,
  is,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

const office = (v: number) => is('office', v);
const officeBg = {
  backgroundVariants: [
    { condition: office(2), background: 'yaba_bank_office' },
  ],
};

export const chapter4: Scene[] = [
  titleCard(
    'dd4_title',
    'lekki_lounge_night',
    'CHAPTER 4',
    'GODMOTHER',
    'dd4_tail',
    { pov: 'ada' },
  ),

  scene(
    'dd4_tail',
    'lekki_lounge_night',
    [
      n(
        "Tuesday, 12:40 a.m. Lekki. You and Chioma, in Chioma's cousin's Corolla, because Femi knows your car.",
      ),
      n(
        "At 12:55, Femi's black Mercedes pulls into the lounge car park. He sits in it for six minutes before he gets out. A man walking to his own execution.",
      ),
      n(
        'Inside, through the glass: a low sofa, blue light, a woman in white. Simi.',
      ),
    ],
    [
      choice(
        'watch',
        'Stay in the car and watch. Photos only.',
        'dd4_tail_after',
        {
          then: [
            n(
              "Through the long lens of Chioma's phone: Femi does not sit close to her. He does not smile. He slides a brown envelope across the table, and she counts it in front of him.",
            ),
            say(
              'chioma',
              'normal',
              'Ada, that is not how a man looks at his girlfriend. That is how a man looks at his landlord.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
      gemChoice(
        'hostess',
        'Send Chioma in. She has a waitress wig in her bag. She always has a waitress wig in her bag.',
        'dd4_tail_after',
        15,
        {
          then: [
            n(
              'Chioma walks in with a tray of shisha she has borrowed from somewhere and nobody stops her, because nobody ever stops Chioma.',
            ),
            n(
              'She comes back eleven minutes later and gets in the car very quietly.',
            ),
            say(
              'chioma',
              'shocked',
              'Simi said: "Thirty million, and the archive stays in my drawer. Another ten by the twenty-first, or Mama Remi\'s whole life is on Lagos Gist." Ada. He is not cheating. He is paying her.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'confront',
        'Wait in the car park and confront Femi when he comes out.',
        'dd4_tail_after',
        {
          then: [
            n(
              'At 1:30, Femi comes out alone. You step out of the shadows. He nearly drops his keys.',
            ),
            say('ada', 'normal', 'Femi. Talk to me. Not to Lagos Gist. To me.'),
            say(
              'femi',
              'sad',
              'Ada, if I tell you, she publishes. Please. Please give me until Enugu. I am trying to fix it.',
            ),
            n(
              'He gets in his car. His hands are shaking so much it takes him two tries to start it.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
    { timer: 12 },
  ),

  scene(
    'dd4_tail_after',
    'lekki_lounge_night',
    [
      n(
        'Femi drives away. Simi stays. At the door of the lounge, she looks out at the car park, straight at the dark Corolla, and smiles.',
      ),
      say('chioma', 'shocked', 'Ada. Does she see us?'),
      say('ada', 'normal', 'She wants us to think she sees us. Drive.'),
      n('At 2:10 a.m., as you are falling into bed: the unknown number.', {
        effect: 'pulse',
      }),
      n(
        '"Look up who first registered Ivory Events. Not Lawson. The first name. Regards."',
      ),
      n(
        'You told nobody you were following Simi tonight. Nobody. You stare at the ceiling until 2:30, then get up.',
      ),
    ],
    'dd4_cac',
  ),

  // ── The first name ────────────────────────────────────────────────────────
  scene(
    'dd4_cac',
    'vi_office_night',
    [
      n(
        '2:40 a.m. The office. Chioma in your chair, you on the floor, the Corporate Affairs Commission website loading like it is being powered by a bicycle.',
      ),
      n(
        'Ivory Events Limited. Registered March 2023. Current director: Simi Lawson.',
      ),
      n(
        'You click "filing history". You click it four more times before it opens.',
      ),
      n('The first filing. March 2023. Director:', { effect: 'pulse' }),
      n('SIMISOLA GRACE OYEBANJI.', { effect: 'flash' }),
      say('chioma', 'shocked', 'Oyebanji. Ada. Oyebanji. Like...'),
      say('ada', 'shocked', 'Like Grace Oyebanji.'),
      n('The room is very quiet. Somewhere downstairs, a generator coughs.'),
      say(
        'chioma',
        'normal',
        'Aunty Bisola said, "I know that face. It\'s the eyes." Ada. They are Grace\'s eyes.',
      ),
      n(
        'You keep clicking. Paid-up share capital, March 2023: eighty million naira.',
      ),
      say(
        'chioma',
        'shocked',
        "Eighty million naira in 2023? Ada, where does a PA's daughter find eighty million naira? The wedding scam was only this year.",
      ),
      say(
        'chioma',
        'normal',
        'And that is how she undercuts everybody. Prices that do not make sense, because she does not need to make money. Somebody already gave it to her.',
      ),
      say('chioma', 'normal', 'One more. Let me check who owns Lagos Gist.'),
      n(
        'The website registration records load in seconds, because the internet enjoys gossip too. Lagos Gist: registered March 2023. Owner: Ivory Events Limited.',
      ),
      say(
        'ada',
        'normal',
        'Grace was not running Lagos Gist for herself. She was running it for her daughter.',
      ),
      say('chioma', 'shocked', 'So every bad thing in October...'),
      say(
        'ada',
        'normal',
        'Was for Simi. Grace stole to build Simi a company. And then Simi came back to finish it.',
      ),
    ],
    'dd4_mummy',
    {
      backgroundVariants: [
        { condition: office(2), background: 'yaba_bank_office_night' },
      ],
    },
  ),

  // ── Mummy ───────────────────────────────────────────────────────────────
  scene(
    'dd4_mummy',
    'ikoyi_garden_morning',
    [
      n(
        '6:30 a.m. The Adebayo-Coker garden. Mrs. Adebayo-Coker drinks her tea alone every morning at this hour. Today, Aunty Bisola is with her, in a dressing gown and sunglasses.',
      ),
      say('bisola', 'confused', 'Ada? At this hour? Who died?'),
      n(
        'You put the printout on the garden table. Mrs. Adebayo-Coker reads the name. She reads it again.',
      ),
      say('mummy', 'shocked', 'Simisola.'),
      say(
        'bisola',
        'shocked',
        'THE EYES! I said it was the eyes! Remi, I said!',
      ),
      say(
        'mummy',
        'sad',
        'Simisola Oyebanji. I held her at her christening. I am her godmother. I paid for London. She called me Mama Remi until she was fifteen.',
      ),
      say('ada', 'normal', 'Ma. There is more. The eighty million.'),
      n(
        'You tell her. Ivory Events. Lagos Gist. March 2023. Eighty million naira, long before the wedding.',
      ),
      say(
        'mummy',
        'sad',
        "I know where it came from. After Grace left, I had my accountant go through twenty-eight years of this house's books. He finished on Monday.",
      ),
      n(
        "Two drivers and a night guard on the household payroll for nine years. Not one of them exists. Their salaries went to accounts belonging to Grace's relatives.",
      ),
      n(
        "Every party Grace ever organised in this house, Mummy's sixtieth, Tolani's twenty-first, billed above cost, with the vendors paying her ten percent to keep the work.",
      ),
      n(
        'And the rent from two flats in Lekki. Grace collected it in cash for years and told Mummy they were empty.',
      ),
      say(
        'mummy',
        'sad',
        'Eighty-three million naira by the end of 2022. The wedding was not her first theft, Ada. It was only the first one anybody caught.',
      ),
      n(
        'Mrs. Adebayo-Coker puts down her cup so carefully that it does not make a sound.',
      ),
      say(
        'mummy',
        'angry',
        'Grace stole from me to build her daughter a company. To destroy me with.',
      ),
      say(
        'mummy',
        'normal',
        '"A group of investors." I almost sold you to her, Ada. Almost.',
        { condition: office(1) },
      ),
      say(
        'mummy',
        'normal',
        '"A group of investors" bought your building. I should have asked. I did not ask.',
        { condition: office(2) },
      ),
    ],
    [
      choice(
        'comfort',
        'Sit down beside her. Say nothing. Just stay.',
        'dd4_mummy_after',
        {
          then: [
            n(
              'You sit. The tea goes cold. A bird argues with another bird in the mango tree. Mrs. Adebayo-Coker does not cry, but she lets you stay while she does not cry.',
            ),
            say('mummy', 'normal', 'You are a strange girl, Ada Nwosu.'),
            say(
              'bisola',
              'happy',
              'Strange is good. Strange is how we caught Grace.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'plan',
        '"Then we use it. She doesn\'t know we know."',
        'dd4_mummy_after',
        {
          then: [
            say(
              'ada',
              'normal',
              "She doesn't know we know, Ma. That is the only advantage we have. Don't sell, don't refuse, don't call her. Let her keep thinking she's winning.",
            ),
            n(
              'Mrs. Adebayo-Coker looks at you for a long moment, then smiles a very small, very dangerous smile.',
            ),
            say('mummy', 'happy', 'You have been in Ikoyi too long, my dear.'),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd4_mummy_after',
    'ikoyi_garden_morning',
    [
      n(
        'As you leave, you remember the other thing. Tolani. Femi. The envelope.',
      ),
      n('You promised. Not a word to her mother.'),
      n(
        "In the car, you look at the unknown number for a long time. Every message has been right. Every message has arrived just before you needed it, as if whoever sends them can see Simi's diary.",
      ),
      n(
        "Whoever this is knows Dapo. Knows the books. Knows Femi. Knows Ivory's first filing.",
      ),
      n('Whoever this is used to sign every email "Regards."', {
        effect: 'pulse',
      }),
    ],
    [
      choice('call', 'Call the number.', 'dd4_lunch_invite', {
        then: [
          n(
            'It rings once. Twice. Somebody picks up. You hear breathing, and a television in the background, a Yoruba film.',
          ),
          say('ada', 'normal', 'Grace?'),
          n(
            'The line goes dead. A minute later, a text: "Not yet. Watch Dapo. Regards."',
          ),
        ],
        set: { calledNumber: 1 },
        effects: { trustGrace: 1 },
      }),
      choice(
        'leave_it',
        "Don't call. Whoever it is will come to you when they're ready.",
        'dd4_lunch_invite',
        {
          then: [
            n(
              'You put the phone face down on the passenger seat. Some doors you only open once.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  // ── Lunch with the enemy ─────────────────────────────────────────────────
  scene(
    'dd4_lunch_invite',
    'vi_office_morning',
    [
      n('At 11, a message from a number you know too well now. Simi.'),
      n('"Lunch? Let\'s talk like grown women. My office. One o\'clock. S."'),
      say(
        'chioma',
        'angry',
        'Do not go. Ada, do not go. That is how Nollywood films start, and then somebody is in a boot.',
      ),
      say('ada', 'normal', "If I don't go, she knows I know."),
    ],
    'dd4_lunch',
    officeBg,
  ),

  scene(
    'dd4_lunch',
    'ivory_office',
    [
      n(
        'Ivory Events. Lekki Phase 1. Everything is white: the walls, the sofas, the orchids, the staff. Including, at one desk, Bolu, who will not meet your eyes.',
      ),
      n('Simi pours you a glass of zobo from a crystal jug.'),
      say(
        'simi',
        'happy',
        'You look tired, Ada. December is hard on small companies.',
      ),
      say('ada', 'normal', 'My company is not small any more.'),
      say(
        'simi',
        'happy',
        "No. It isn't. It belongs to Mama Remi now. Fifty-one percent of it.",
        {
          variants: [
            {
              condition: office(2),
              text: "No. It isn't. Though it will need a new address soon, I hear.",
            },
          ],
        },
      ),
      n('She knows that you know she knows. She is enjoying it.'),
      say(
        'simi',
        'normal',
        'Let me tell you a story. A girl is in London. Her phone rings. A cousin, laughing: "Have you heard? They walked your mother out of the Ikoyi house between two security men, like a thief."',
      ),
      say(
        'simi',
        'normal',
        'Twenty-eight years. Mama Remi paid for my degree, and then she threw my mother out like a dirty plate. Because of you.',
      ),
      say('ada', 'normal', 'Your mother stole from that house for nine years.'),
      say(
        'simi',
        'happy',
        'And Mama Remi has a hundred times that. Who was really hurt, Ada?',
      ),
      say(
        'simi',
        'normal',
        'My mother kept copies of everything for twenty-eight years. Every letter. Every bank statement. Every secret in that house.',
      ),
      say(
        'simi',
        'happy',
        'On the twenty-first, Mama Remi gives me what I ask for. Or Lagos Gist publishes her whole life.',
      ),
    ],
    [
      powerChoice(
        'the_eighty',
        'Tell her you know exactly where the eighty million went: into Ivory Events.',
        'dd4_lunch_after',
        'composure',
        2,
        {
          then: [
            say(
              'ada',
              'normal',
              'March 2023. Paid-up share capital, eighty million naira. Nine years of ghost drivers, padded parties and missing rent, all landing in your company in one month. Publish what you like, Simisola. So can I.',
            ),
            n(
              'Her face does not move. But her hand does: the zobo glass stops halfway to her mouth and stays there.',
            ),
            say(
              'simi',
              'normal',
              'Nobody has called me Simisola in a long time.',
            ),
            say('ada', 'normal', 'I know. Your godmother told me.'),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'quiet',
        'Say nothing. Drink the zobo. Let her talk. Every word is information.',
        'dd4_lunch_after',
        {
          then: [
            n('You drink the zobo. It is very good zobo, which is annoying.'),
            n(
              'Simi talks. About Enugu. About the live stream. About "the twenty-first". She says the number three times, as if she is counting down to something.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
      choice(
        'appeal',
        '"Your mother made her choices. You can still make different ones."',
        'dd4_lunch_after',
        {
          then: [
            say(
              'ada',
              'normal',
              'Simi. Your mother made her choices. You can still make different ones.',
            ),
            n(
              'For one second, something crosses her face. Not anger. Something younger.',
            ),
            say(
              'simi',
              'happy',
              'Do you know what my mother told me when I was eight? "Never let them see you need anything." I learnt very well.',
            ),
          ],
          effects: { trustGrace: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd4_lunch_after',
    'ivory_office',
    [
      n('She walks you to the door herself.'),
      say(
        'simi',
        'happy',
        "Oh, one more thing. Enugu will be beautiful. I'll be there.",
      ),
      say('ada', 'confused', 'Why would you be at the Igba Nkwu?'),
      say(
        'simi',
        'happy',
        "JJ's manager hired Ivory Events to produce the live stream. Sixty cameras, darling. Didn't anybody tell you? Every moment filmed. Every tear sponsored.",
        {
          variants: [
            {
              condition: is('lostPitch', 1),
              text: "I'm JJ's planner, darling. Did you forget? And JJ's manager hired Ivory Events to stream Enugu too. Sixty cameras. Mrs. Daniels can ban me from her kitchen. She can't ban me from her son-in-law's contract.",
            },
            {
              condition: is('enuguDeal', 1),
              text: 'Kunle signed your little paper saying Enugu stays dark. Then the sponsors gave him a bigger paper. Bigger papers win, darling. Ivory Events is producing the live stream. Sixty cameras. Every tear sponsored.',
            },
          ],
        },
      ),
      say('ada', 'angry', 'He signed it. In front of Ifeoma.', {
        condition: is('enuguDeal', 1),
      }),
      n('The white door closes behind you very softly.'),
      n('In the car park, your phone buzzes. Not the unknown number. Chioma.'),
      n(
        '"Femi just called. He wants to tell us everything. In Enugu. He is coming."',
      ),
    ],
    { chapterEnd: 'dd5_title' },
  ),
];
