// Owambe Season 2 — Chapter 2: The Two Mothers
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

const office = (v: number) => is('office', v);
const heart = (v: number) => is('heart', v);
const officeBg = {
  backgroundVariants: [
    { condition: office(2), background: 'yaba_bank_office' },
  ],
};

export const chapter2: Scene[] = [
  titleCard(
    'dd2_title',
    'jj_living_room',
    'CHAPTER 2',
    'THE TWO MOTHERS',
    'dd2_mother',
    { pov: 'ada' },
  ),

  scene(
    'dd2_mother',
    'jj_living_room',
    [
      n(
        "Monday. JJ's living room again. This time, there is a cooler of ugba on the marble floor, and a woman sitting very straight beside it.",
      ),
      n(
        "Mrs. Ngozi Daniels. Ifeoma's mother. Retired headmistress. Thirty-one years of making grown men stand outside the classroom.",
      ),
      say(
        'jj',
        'happy',
        'So the plan is: white wedding on the twentieth, Eko Atlantic, live stream, fireworks. Then Christmas. Then Enugu, traditional, the twenty-seventh. Easy!',
      ),
      say('mrsdaniels', 'normal', 'Jaiye.'),
      n(
        'JJ stops talking immediately. Forty million followers. One headmistress.',
      ),
      say(
        'mrsdaniels',
        'angry',
        "My daughter will not be carried to a glass house in Lagos like a parcel before her father's people have seen her. In our tradition, the wine is carried first. Igba Nkwu first. In my compound. In Enugu.",
      ),
      say('jj', 'confused', 'But the sponsors, Ma...'),
      say(
        'mrsdaniels',
        'normal',
        'Sponsors did not carry her for nine months.',
      ),
      n(
        'Ifeoma looks at the ceiling. JJ looks at his manager. Everybody looks at you.',
      ),
    ],
    [
      choice(
        'igbo',
        'Kneel, greet her in Igbo, and ask what her husband would have wanted.',
        'dd2_mother_after',
        {
          then: [
            n(
              'You go down on one knee on the marble, the way your mother taught you.',
            ),
            say(
              'ada',
              'normal',
              "Nne, ndewo. What would Ifeoma's father have wanted?",
            ),
            n(
              'Mrs. Daniels looks at you for a long moment. Then she answers you in Igbo, fast, testing you. You answer back. She nods, once.',
            ),
            say('mrsdaniels', 'happy', 'Nwosu. Where are your people from?'),
            say('ada', 'happy', 'Nnewi, Ma.'),
            say(
              'mrsdaniels',
              'happy',
              'Hmm. Good. At least somebody in this house has been raised.',
            ),
          ],
          set: { mrsDaniels: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'dates',
        "Solve it with the calendar: Igba Nkwu on the 21st, the white wedding on New Year's Eve.",
        'dd2_mother_after',
        {
          then: [
            say(
              'ada',
              'normal',
              "Igba Nkwu first, in Enugu, on the twenty-first. Then the white wedding in Lagos on the thirty-first: New Year's Eve, fireworks at midnight. Tradition first. Cameras second.",
            ),
            say(
              'jj',
              'shocked',
              "New Year's Eve? Fireworks at midnight? My guy. MY GUY.",
            ),
            say('mrsdaniels', 'normal', 'At least somebody here can count.'),
          ],
          effects: { composure: 1 },
        },
      ),
      gemChoice(
        'empty_chair',
        "Promise her an empty chair at both weddings, with her husband's photograph.",
        'dd2_mother_after',
        15,
        {
          then: [
            say(
              'ada',
              'normal',
              'Ma, at the Igba Nkwu and at the white wedding, there will be a chair beside you. His chair. With his photograph. Nobody sits there.',
            ),
            n(
              'Mrs. Daniels does not cry. Headmistresses do not cry. She takes off her glasses and cleans them for a very long time.',
            ),
            say(
              'mrsdaniels',
              'sad',
              'His name was Emeka. You will put his name on the chair.',
            ),
            say('ifeoma', 'sad', 'Thank you, Ada.'),
          ],
          set: { mrsDaniels: 1, emptyChair: 1 },
          effects: { reputation: 2 },
        },
      ),
    ],
  ),

  scene(
    'dd2_mother_after',
    'jj_living_room',
    [
      n(
        "By the time the ugba cooler is empty, it is settled. Igba Nkwu in Enugu on December 21st. White wedding in Lagos on New Year's Eve, at the glass hall in Eko Atlantic.",
      ),
      say(
        'mrsdaniels',
        'normal',
        "And that Simi girl. The one in white. I saw her at the airport, talking to Jaiye's manager. She smiled at me like she was selling something.",
      ),
      say('ifeoma', 'normal', 'Mummy thinks everybody is selling something.'),
      say('mrsdaniels', 'normal', 'Everybody is.'),
    ],
    'dd2_office',
  ),

  scene(
    'dd2_office',
    'vi_office_morning',
    [
      n(
        'Tuesday, 7 a.m. Three emails arrived at 2:14 in the morning. Both new planners and the accountant. Three resignations. Same wording, same full stops.',
      ),
      n(
        'By eight, their LinkedIn profiles say the same thing: "Excited to join Ivory Events!"',
      ),
      say(
        'chioma',
        'angry',
        'Ada, they took the client files. The Bello wedding. The Okonjo anniversary. Everything from the shared drive.',
      ),
      n('At nine, a fourth email. From Eko Atlantic.', { effect: 'pulse' }),
      n(
        '"As requested by your office this morning, your booking for December 31st has been cancelled. The date has now been taken by another client."',
      ),
      say(
        'ada',
        'shocked',
        "As requested by my office? I didn't request anything!",
      ),
      say('chioma', 'normal', 'Ada. Who is the other client?'),
      n(
        'You call. The events manager is very sorry. Very, very sorry. The other client is Ivory Events.',
      ),
      n('By lunchtime, a message from the unknown number.', {
        effect: 'pulse',
      }),
      n(
        '"The venue was cancelled from your own company email. Check who still has your password. Regards."',
      ),
      n('Whoever this is knew about the venue before you did.'),
    ],
    [
      choice(
        'passwords',
        'Lock everything down first. Every password, every account, right now.',
        'dd2_venue',
        {
          then: [
            n(
              'You and Chioma change every password in the company. Email, drive, bank, Instagram. Chioma makes hers "Chiamaka123" out of spite.',
            ),
            n(
              'In the email logs: a login at 8:51 this morning. From the account of Bolu, your former assistant. She resigned at 2:14 and kept the keys.',
            ),
            say(
              'chioma',
              'angry',
              'That small girl! I bought her suya on her first day!',
            ),
          ],
          set: { passwords: 1 },
          effects: { trustGrace: 1, composure: 1 },
        },
      ),
      choice(
        'venue_first',
        'No time. Find a new venue first; passwords can wait till tonight.',
        'dd2_venue',
        {
          then: [
            n(
              "You put the text face down. A venue for six hundred people on New Year's Eve, in Lagos, in December. Passwords can wait.",
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
    ],
    officeBg,
  ),

  scene(
    'dd2_venue',
    'vi_office_morning',
    [
      n(
        "New Year's Eve in Lagos. Every hall, every hotel, every beach with a generator has been booked since July.",
      ),
      say('chioma', 'normal', 'So. Who do we call?'),
    ],
    [
      choice(
        'mummy',
        'Call Mrs. Adebayo-Coker. She knows everybody with a lawn.',
        'dd2_venue_done',
        {
          then: [
            n(
              'She answers on the first ring. She listens. She hangs up without a word. Eleven minutes later, she calls back.',
            ),
            say(
              'mummy',
              'normal',
              'The old Polo Club lawn. Ikoyi. The chairman owes my late husband a favour. He has just remembered it.',
              { phone: true },
            ),
            say('ada', 'happy', 'Ma, thank you.'),
            say('mummy', 'normal', 'Do not thank me. Win.', { phone: true }),
          ],
          set: { venue: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'kelechi',
        "Call Kelechi. His London firm's biggest client owns half of Lagos Island.",
        'dd2_venue_done',
        {
          then: [
            say(
              'kelechi',
              'happy',
              'The Boatyard. Old warehouse on the water at Lagos Island, newly renovated, nobody has booked it yet because nobody knows it exists. Give me one hour.',
              { phone: true },
            ),
            n('He needs forty minutes.'),
          ],
          condition: heart(1),
          set: { venue: 2 },
          effects: { romanceKelechi: 1 },
        },
      ),
      choice(
        'damola',
        'Call Damola. His fish supplier owns a private beach in Ilashe.',
        'dd2_venue_done',
        {
          then: [
            say(
              'damola',
              'happy',
              "Mama Titi's beach. Fifteen minutes by boat. She will say no, then I will send her my stew, then she will say yes.",
              { phone: true },
            ),
            n(
              'She says no at 11. Damola sends the stew at 12. She says yes at 12:20.',
            ),
          ],
          condition: heart(2),
          set: { venue: 3 },
          effects: { romanceDamola: 1 },
        },
      ),
      choice(
        'chioma',
        'Let Chioma call her cousin. She has a cousin for everything.',
        'dd2_venue_done',
        {
          then: [
            say(
              'chioma',
              'happy',
              'Ngozi! My sister! You still manage that Landmark beachfront? ...Yes. ...Yes. Thirty-first. ...Ehen. ...Ehen. I will owe you my life.',
            ),
            say(
              'chioma',
              'happy',
              'We have a beach. I also now owe Ngozi my life. It is fine. She has owed me hers since 2009.',
            ),
          ],
          set: { venue: 4 },
          effects: { reputation: 1 },
        },
      ),
    ],
    officeBg,
  ),

  scene(
    'dd2_venue_done',
    'vi_office_morning',
    [
      n('By six, you have a new venue, a new contract and a new headache.'),
      n(
        "By seven, JJ's manager has sent you a link. Lagos Gist, the blog that nearly destroyed you in October, is back online.",
        { effect: 'glitch' },
      ),
      n('The banner says: "UNDER NEW MANAGEMENT. WATCH THIS SPACE."'),
      n(
        'And underneath, the first post: "Which overrated Yaba planner just lost her staff AND her venue in one day? Detty December don start!"',
      ),
      say(
        'chioma',
        'angry',
        'Ada. Who is running this thing now? Grace is gone.',
      ),
      say(
        'ada',
        'normal',
        "I don't know. But they know everything we did today. Today.",
      ),
      n(
        "You hadn't changed the passwords yet when you found the venue. You change them tonight. Every single one.",
        { condition: is('passwords', 0) },
      ),
    ],
    'dd2_walk',
    officeBg,
  ),

  // ── The walkthrough (Chioma) ─────────────────────────────────────────────
  scene(
    'dd2_walk',
    'lagos_beach_night',
    [
      n(
        "Wednesday night. The new venue. JJ's security team needs a walkthrough, and Ada needs to sleep, so it is you.",
      ),
      n('Also, it is Tunde.'),
      n(
        'He walks the whole site twice in silence, counting gates, counting lights, counting things you did not know could be counted.',
      ),
      say('chioma', 'normal', 'Oga Tunde. Do you talk, or do you only count?'),
      say(
        'tunde',
        'normal',
        'I grew up with five sisters in Ogbomosho. Nobody ever let me finish a sentence. So I stopped starting them.',
      ),
      n(
        'It is the longest thing he has ever said to you. You are a little bit in shock.',
      ),
    ],
    [
      choice(
        'joke',
        'Tell him your best joke. The one about the goat and the BRT bus.',
        'dd2_walk_after',
        {
          then: [
            n(
              'You tell it with actions. The goat voice. The conductor voice. The goat getting off at Obalende.',
            ),
            n('Tunde looks at the lagoon. His shoulders move once. Just once.'),
            say('chioma', 'shocked', 'You laughed. Your shoulders laughed!'),
            say('tunde', 'normal', 'It was the wind.'),
          ],
          effects: { romanceTunde: 1 },
        },
      ),
      choice(
        'scar',
        'Ask him, gently, about the scar on his hand.',
        'dd2_walk_after',
        {
          then: [
            say('chioma', 'normal', 'That scar. On your hand. Where?'),
            say(
              'tunde',
              'normal',
              'Jos. 2019. A school bus. There was a boy who could not get out.',
            ),
            say('chioma', 'sad', 'Did he get out?'),
            say(
              'tunde',
              'normal',
              'He is in university now. He sends me his results every semester. Mostly Bs.',
            ),
            n('He almost smiles when he says "mostly Bs". Almost.'),
          ],
          effects: { romanceTunde: 2 },
        },
      ),
      gemChoice(
        'race',
        'Race him to the end of the jetty. Loser buys suya.',
        'dd2_walk_after',
        12,
        {
          then: [
            say(
              'chioma',
              'happy',
              'Last one to the end of the jetty buys suya. GO!',
            ),
            n(
              'You run. He walks. He is somehow there before you, standing at the end, not even breathing hard.',
            ),
            say(
              'tunde',
              'normal',
              'You cheated. You said "go" while you were already going.',
            ),
            say('chioma', 'happy', 'And you still won. So buy the suya.'),
            say('tunde', 'normal', 'That is not how races work.'),
            n(
              'He buys the suya. He buys extra onions, because he noticed you like extra onions.',
            ),
          ],
          effects: { romanceTunde: 2 },
        },
      ),
    ],
    { pov: 'chioma' },
  ),

  scene(
    'dd2_walk_after',
    'lagos_beach_night',
    [
      say(
        'tunde',
        'normal',
        "One more thing. Simi Lawson's people were here this afternoon. Two men with a tape measure. They said they were from the council.",
      ),
      say(
        'chioma',
        'shocked',
        'The council does not measure anything in December. The council is on holiday from November.',
      ),
      say('tunde', 'normal', 'That is what I thought.'),
      n(
        'He hands you a photo on his phone: two men, a tape measure, and, at the edge of the frame, a white Range Rover.',
      ),
    ],
    'dd2_heart_route',
  ),

  // ── Ada's heart ─────────────────────────────────────────────────────────
  scene(
    'dd2_heart_route',
    'vi_office_morning',
    [n('Thursday. Ada.')],
    {
      branches: [
        branch(heart(1), 'dd2_kelechi'),
        branch(heart(2), 'dd2_damola'),
      ],
      otherwise: 'dd2_bisola',
    },
    { pov: 'ada', ...officeBg },
  ),

  scene(
    'dd2_kelechi',
    'kelechi_flat',
    [
      n(
        'Kelechi is on a video call with his mother when you arrive. He turns the phone to you before you can run.',
      ),
      n(
        'Mrs. Okafor. Enugu. Head tie. Reading glasses on a chain. She looks at you like you are a goat at the market.',
      ),
      say('kelechi', 'happy', 'Mummy, this is Ada.'),
      n(
        "She asks you, in Igbo, what your father does, how many siblings you have, whether you can make ofe onugbu, and whether you are 'still doing this party business'.",
      ),
    ],
    [
      choice(
        'honest',
        'Answer every question honestly, including "I burn ofe onugbu".',
        'dd2_end',
        {
          then: [
            say(
              'ada',
              'happy',
              'Mma, I can make it. But I burn it. Every time.',
            ),
            n(
              'Silence. Then Mrs. Okafor laughs, a big, shocked laugh, the same laugh as her son.',
            ),
            say(
              'kelechi',
              'happy',
              'She likes you. That laugh means she likes you. Or she is planning something. With my mother, it is the same thing.',
            ),
          ],
          effects: { romanceKelechi: 1 },
        },
      ),
      choice(
        'business',
        'Tell her proudly about "this party business": JJ\'s wedding, in her own Enugu.',
        'dd2_end',
        {
          then: [
            say(
              'ada',
              'normal',
              "Mma, my party business is doing the Igba Nkwu of Ifeoma Daniels, Ngozi Daniels' daughter. In Enugu. On the twenty-first.",
            ),
            say(
              'kelechi',
              'shocked',
              "Mummy knows Mrs. Daniels. They have been in the same church women's group for twenty years.",
            ),
            n(
              'On the screen, Mrs. Okafor puts down her glasses very slowly. Now you are not a goat. Now you are a project.',
            ),
          ],
          effects: { reputation: 1, romanceKelechi: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd2_damola',
    'smoke_pepper_lekki',
    [
      n(
        'Smoke & Pepper, after closing. Damola is counting receipts with his tongue between his teeth.',
      ),
      say(
        'damola',
        'normal',
        'Simi Lawson came back. She offered forty million. For forty percent.',
      ),
      say('ada', 'shocked', 'Forty million?'),
      say(
        'damola',
        'normal',
        'With forty million I can open in Abuja. I can pay my staff properly. I can stop shouting at the generator. I said I would think about it.',
      ),
      n(
        'He is not asking your permission. He is asking you something harder: to understand.',
      ),
    ],
    [
      choice(
        'understand',
        '"I understand. Just promise you\'ll read every page."',
        'dd2_end',
        {
          then: [
            say(
              'ada',
              'normal',
              'I understand. Truly. Only promise me you will read every page. Every small letter.',
            ),
            say(
              'damola',
              'happy',
              'I read recipes for a living. I can read a contract.',
            ),
            n('He kisses your hand like it is a peace treaty.'),
          ],
          effects: { romanceDamola: 1 },
        },
      ),
      choice(
        'fight',
        '"She is using you to get to me. I know it."',
        'dd2_end',
        {
          then: [
            say(
              'ada',
              'angry',
              'Damola, she is using you to get to me. She took my staff. She took my venue. Now she wants my... she wants you.',
            ),
            say(
              'damola',
              'angry',
              'Not everything in Lagos is about you, Ada.',
            ),
            n(
              'It hurts because it is half true. He sees that it hurts. He puts the receipts down.',
            ),
            say(
              'damola',
              'normal',
              'I will not sign anything this week. That is all I can promise.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd2_bisola',
    'vi_office_morning',
    [
      n(
        'Aunty Bisola arrives without warning, in a gold kaftan, with a fruit basket nobody asked for.',
      ),
      say(
        'bisola',
        'happy',
        'I was passing. I am always passing. Ada, my dear, you look tired. Eat a pear.',
      ),
      n(
        'You tell her about Ivory Events. About Simi Lawson. She stops peeling her pear.',
      ),
      say(
        'bisola',
        'confused',
        "Simi Lawson. Hmm. I know that face. I know it from somewhere, and not from Lekki. It's the eyes.",
      ),
      say('ada', 'normal', 'From where, Aunty?'),
      say(
        'bisola',
        'normal',
        'If I remember, I will tell you. At my age, remembering is a part-time job.',
      ),
    ],
    'dd2_end',
    officeBg,
  ),

  scene(
    'dd2_end',
    'vi_office_morning',
    [
      n('Friday, 6 p.m. An email from Dapo.'),
      n(
        '"Dear Ada, Aunty Remi would like a meeting next Friday to discuss the future of the company. There has been an offer. Kind regards, Dapo."',
        {
          variants: [
            {
              condition: office(2),
              text: '"Dear Ada, a matter has come up regarding the building and your lease. Aunty Remi would like a meeting next Friday. Kind regards, Dapo."',
            },
          ],
        },
      ),
      say('chioma', 'normal', 'An offer? What offer? For what?'),
      n('At midnight, the unknown number.', { effect: 'pulse' }),
      n('"Read it before Friday. Clause 14. Page 9. Regards."'),
      n(
        'The folder Dapo left on Monday is still in your drawer. You open it. Page 9 is missing.',
        { condition: is('signedDapo', 0) },
      ),
      n(
        "You signed Dapo's papers on Monday without reading them. You do not have a copy.",
        { condition: is('signedDapo', 1) },
      ),
      n(
        'Dapo took his folder back on Monday, after Chioma started reading the small letters. Page 9 of what, exactly?',
        { condition: is('signedDapo', 2) },
      ),
    ],
    { chapterEnd: 'dd3_title' },
    officeBg,
  ),
];
