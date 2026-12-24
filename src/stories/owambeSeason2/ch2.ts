// Owambe Season, Part 2 — Chapter 2: The Two Mothers
import { Scene } from '../../engine/types';
import {
  branch,
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  not,
  say,
  scene,
  titleCard,
  all,
} from '../dsl';

const office = (v: number) => is('office', v);
const heart = (v: number) => is('heart', v);
const lost = is('lostPitch', 1);
const won = not(lost);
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
    'dd2_route',
    {
      pov: 'ada',
      backgroundVariants: [
        { condition: all(lost, office(2)), background: 'yaba_bank_office' },
        { condition: lost, background: 'vi_office_morning' },
      ],
    },
  ),

  scene(
    'dd2_route',
    'jj_living_room',
    [n('The weekend goes by in a blur of phone calls.')],
    {
      branches: [branch(lost, 'dd2_mother_lost')],
      otherwise: 'dd2_mother',
    },
    {
      pov: 'ada',
      backgroundVariants: [
        { condition: all(lost, office(2)), background: 'yaba_bank_office' },
        { condition: lost, background: 'vi_office_morning' },
      ],
    },
  ),

  // ── Lost the pitch: Mrs. Daniels comes to Ada ────────────────────────────
  scene(
    'dd2_mother_lost',
    'vi_office_morning',
    [
      n(
        'Monday, 10 a.m. Nobody in Lagos is calling Ada & Co. today. Then the door opens without a knock.',
      ),
      n(
        "A woman in a wine-coloured headtie, sitting very straight before you have even offered her a chair. Mrs. Ngozi Daniels. Ifeoma's mother. Retired headmistress. Thirty-one years of making grown men stand outside the classroom.",
      ),
      n('Behind her, Ifeoma. She does not quite look at you.'),
      say(
        'mrsdaniels',
        'normal',
        'My daughter tells me two things about you, Miss Nwosu. The first is that you told that manager whatever he wanted to hear.',
      ),
      say(
        'mrsdaniels',
        'normal',
        'The second is that you were the only person in that Banana Island house who knew that the wine comes last.',
      ),
      say(
        'mrsdaniels',
        'angry',
        "That Simi girl can do whatever she likes in Lagos on New Year's Eve. My daughter will not be carried to a glass house like a parcel before her father's people have seen her. The Igba Nkwu is mine. In my compound. In Enugu. On the twenty-first. No sponsors. No cameras.",
      ),
      say(
        'mrsdaniels',
        'normal',
        'I am offering you the job. I am also watching you. Both things are true.',
      ),
    ],
    [
      choice(
        'sorry',
        'Apologise to Ifeoma first, before you say one word about the job.',
        'dd2_mother_after',
        {
          then: [
            say(
              'ada',
              'sad',
              'Ifeoma, I am sorry. You asked me a real question and I answered his. It will not happen again.',
            ),
            n(
              'Ifeoma finally looks at you. Then she nods, once, like her mother.',
            ),
            say('ifeoma', 'normal', 'Then plan my wine, Ada.'),
          ],
          set: { mrsDaniels: 1 },
          effects: { reputation: 1, composure: 1 },
        },
      ),
      choice(
        'igbo',
        "Answer her in Igbo, and ask what Ifeoma's father would have wanted.",
        'dd2_mother_after',
        {
          then: [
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
              'Hmm. Good. At least somebody in Lagos has been raised.',
            ),
          ],
          set: { mrsDaniels: 1 },
          effects: { reputation: 1 },
        },
      ),
      gemChoice(
        'empty_chair',
        "Promise her an empty chair at the Igba Nkwu, with her husband's photograph.",
        'dd2_mother_after',
        15,
        {
          then: [
            say(
              'ada',
              'normal',
              'Ma, at the Igba Nkwu, there will be a chair beside you. His chair. With his photograph. Nobody sits there.',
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
    officeBg,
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
        {
          variants: [
            {
              condition: lost,
              text: 'By the time Chioma has brought out the good cups, it is settled. You are planning the Igba Nkwu, in Enugu, on December 21st. Simi has the white wedding in Lagos on New Year\'s Eve. Mrs. Daniels says Simi\'s name the way other people say "malaria".',
            },
          ],
        },
      ),
      say(
        'mrsdaniels',
        'normal',
        "And that Simi girl. The one in white. I saw her at the airport, talking to Jaiye's manager. She smiled at me like she was selling something.",
      ),
      say('ifeoma', 'normal', 'Mummy thinks everybody is selling something.'),
      say('mrsdaniels', 'normal', 'Everybody is.'),
      say(
        'mrsdaniels',
        'normal',
        'One more thing, Jaiye. Before the twenty-first, your people will come to my house to knock. Your father. Not your manager. Not your cameras. Your father.',
        { condition: won },
      ),
      n(
        'JJ opens his mouth. Nothing comes out. For the first time since you met him, JJ has no answer at all.',
        { condition: won },
      ),
      say(
        'mrsdaniels',
        'normal',
        "And before the twenty-first, Jaiye's people must come to my house to knock. His father. Not his manager. You know what that means, Nwosu.",
        { condition: lost },
      ),
      say('ada', 'normal', "It means JJ's father has to come home, Ma.", {
        condition: lost,
      }),
      n(
        'Ifeoma looks at the floor. "His father has not spoken to him in six years," she says quietly.',
        { condition: lost },
      ),
    ],
    'dd2_night',
    {
      backgroundVariants: [
        { condition: all(lost, office(2)), background: 'yaba_bank_office' },
        { condition: lost, background: 'vi_office_morning' },
      ],
    },
  ),

  // ── 2:14 a.m. ────────────────────────────────────────────────────────────
  scene(
    'dd2_night',
    'vi_office_night',
    [
      n(
        'Tuesday, 2:14 a.m. You are asleep on the office sofa, because the Daniels file is still open on your laptop. Your phone buzzes. Then again. Then again.',
        { effect: 'pulse' },
      ),
      n(
        'Three emails. Bolu, your planner. Tobi, your other planner. And the accountant. Three resignations. Same wording. Same full stops. All sent in the same minute.',
      ),
      n(
        'Nobody writes a resignation at 2:14 a.m. Somebody wrote these for them, and told them when to press "send".',
      ),
      n('At 2:16, your phone rings. Chioma.'),
      say(
        'chioma',
        'angry',
        'Ada. Are you seeing these emails? I was asleep. I was sleeping peacefully, Ada! Who sends a resignation at two in the morning? Only a coward. Or three cowards.',
        { phone: true },
      ),
      say('ada', 'normal', 'Chioma. Simi.', { phone: true }),
      say(
        'chioma',
        'angry',
        'I know it is Simi. I am coming. I am wearing my wrapper and I am coming.',
        { phone: true },
      ),
    ],
    'dd2_office',
    {
      backgroundVariants: [
        { condition: office(2), background: 'yaba_bank_office_night' },
      ],
    },
  ),

  scene(
    'dd2_office',
    'vi_office_morning',
    [
      n(
        'Tuesday, 7 a.m. Chioma arrived at 3 a.m. in her wrapper and has not stopped pacing since.',
      ),
      n(
        "By eight, Bolu's and the accountant's LinkedIn profiles say the same thing: \"Excited to join Ivory Events!\" Tobi's says nothing at all.",
      ),
      say(
        'chioma',
        'angry',
        'Ada, they took the client files. The Bello wedding. The Okonjo anniversary. Everything from the shared drive.',
      ),
      n('At nine, a fourth email.', { effect: 'pulse' }),
      n(
        '"As requested by your office this morning, your booking for December 31st has been cancelled. The date has now been taken by another client." It is from Eko Atlantic.',
        {
          variants: [
            {
              condition: lost,
              text: '"As requested by your office this morning, your order of 800 chairs and 12 canopies for December 21st has been cancelled. The stock has now been hired by another client." It is from the only big rental company in Enugu.',
            },
          ],
        },
      ),
      say(
        'ada',
        'shocked',
        "As requested by my office? I didn't request anything!",
      ),
      say('chioma', 'normal', 'Ada. Who is the other client?'),
      n(
        'You call. The manager is very sorry. Very, very sorry. The other client is Ivory Events.',
      ),
      n(
        "Simi does not need eight hundred chairs in Enugu. She has a white wedding in Lagos. She hired them so that you can't.",
        { condition: lost },
      ),
      n(
        'Then the office door opens. Sunday, the errand boy, with a crate of Fanta on his head and no idea that the world has ended.',
      ),
      say(
        'sunday',
        'happy',
        'Good morning, Aunty Ada! Why everybody face be like funeral?',
      ),
      say(
        'chioma',
        'normal',
        'Sunday. Bolu, Tobi and the accountant have gone to Ivory Events. Did they call you?',
      ),
      say(
        'sunday',
        'normal',
        'Omo, dem call me o. I first think say na scam, but dem call again. I reason the thing well well, the pattern no just clear. So I decline. I dey comfortable where I dey. E no easy to see good people like una.',
      ),
      say(
        'sunday',
        'happy',
        'Besides, na my area be this. And Aunty Chioma still dey owe me one plate of rice. I no fit comot before she pay.',
      ),
      say(
        'chioma',
        'shocked',
        'Sunday! The office is on fire and you are calculating rice?',
      ),
      say('sunday', 'happy', 'Fire no dey cancel debt, Aunty.'),
      n(
        'Chioma hugs him so hard he nearly drops the Fanta. Then she promises him two plates. With meat.',
      ),
      n(
        'At ten, there is a knock. A small one. Nobody at Ada & Co. knocks; they just walk in. Chioma opens the door.',
        { effect: 'pulse' },
      ),
      n(
        'Tobi. Red eyes. She stays on the doormat, as if the office floor might not let her in.',
      ),
      say('chioma', 'angry', 'Ehen? You forgot something at your new job?'),
      say(
        'tobi',
        'sad',
        'Ma, please. I came to apologise. Not to collect anything. Just to say it to your face.',
      ),
      say(
        'tobi',
        'sad',
        'They called me on Sunday night and offered me three times my salary. My landlord wants the balance of my rent before January, and I was short. I said yes before I even finished thinking. They wrote the email for me. They told me to send it at 2:14, so I did.',
      ),
      say(
        'tobi',
        'sad',
        "Then I couldn't sleep. At six this morning, I called Ivory and declined.",
      ),
      say(
        'tobi',
        'normal',
        "Ma, I am sorry. In this Lagos, it is not easy to find a boss who cares about how you grow in your work, and about you too. Who tells you to go home and rest when you're tired. Who notices when you're not well. You taught me everything I know about this work. Not everything is about money.",
      ),
      n('She looks at the floor.'),
      say(
        'tobi',
        'sad',
        "I know I don't have a job here any more. I just didn't want you to think I'm like them.",
      ),
    ],
    [
      choice(
        'welcome_back',
        'Bring her inside. "Your desk is still your desk."',
        'dd2_office_after',
        {
          then: [
            say(
              'ada',
              'normal',
              'Tobi. Come inside. Your desk is still your desk.',
            ),
            n(
              'Tobi stares at you. Then she cries properly, the way people only cry when they have been holding it in since 2:14 a.m.',
            ),
            say(
              'ada',
              'normal',
              'And next time your landlord is pressing you, you come to me first. We will find the money together. Okay?',
            ),
            say('tobi', 'happy', 'Okay, Ma. Thank you, Ma.'),
            n(
              'Chioma folds her arms for exactly four seconds. Then she pulls Tobi in and hugs her too.',
            ),
          ],
          set: { tobiStays: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'probation',
        'Take her back, but make it clear: trust is earned again.',
        'dd2_office_after',
        {
          then: [
            say(
              'ada',
              'normal',
              "You can come back, Tobi. I'm glad you called them back. But you sent that email. So for now, you don't touch the client files or the passwords. You earn it again.",
            ),
            say('tobi', 'normal', "That's fair, Ma. I'll earn it. I promise."),
            n(
              'She sits down at her old desk and asks Sunday where the stapler went. Just like that, she is back.',
            ),
          ],
          set: { tobiStays: 1 },
          effects: { composure: 1 },
        },
      ),
      choice(
        'let_go',
        'Thank her for coming. But the answer is no.',
        'dd2_office_after',
        {
          then: [
            say(
              'ada',
              'sad',
              "Thank you for coming to say it to my face, Tobi. That took courage. But I can't have anyone here who says yes to Simi first and thinks about it later. Not this December.",
            ),
            n('Tobi nods. She does not argue. That is somehow worse.'),
            say('tobi', 'sad', 'I understand, Ma. I am sorry.'),
            n(
              'She goes. Chioma watches the door for a long time after it closes.',
            ),
            say('chioma', 'normal', 'That girl was telling the truth, Ada.'),
          ],
          effects: { composure: -1 },
        },
      ),
    ],
    officeBg,
  ),

  scene(
    'dd2_office_after',
    'vi_office_morning',
    [
      n(
        'Chioma looks at the empty desks. "Ada, December does not wait. We need hands." By eleven, she has called Funke, a freelance coordinator she trained with. Funke can start on Thursday, for the rest of December. She is not Tobi. She is what you have.',
        { condition: is('tobiStays', 0) },
      ),
      n('By lunchtime, a message from the unknown number.', {
        effect: 'pulse',
      }),
      n(
        '"The venue was cancelled from your own company email. Check who still has your password. Regards."',
        {
          variants: [
            {
              condition: lost,
              text: '"The chairs were cancelled from your own company email. Check who still has your password. Regards."',
            },
          ],
        },
      ),
      n('Whoever this is knew about it before you did.'),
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
              'In the email logs: a login at 8:51 this morning. From the account of Bolu, your former planner. She resigned at 2:14 and kept the keys.',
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
        'No time. Fix the booking first; passwords can wait till tonight.',
        'dd2_venue',
        {
          then: [
            n(
              "You put the text face down. A venue for six hundred people on New Year's Eve, in Lagos, in December. Passwords can wait.",
              {
                variants: [
                  {
                    condition: lost,
                    text: 'You put the text face down. Eight hundred chairs in Enugu, in December. Passwords can wait.',
                  },
                ],
              },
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
    [n('Tuesday afternoon.')],
    {
      branches: [branch(lost, 'dd2_chairs')],
      otherwise: 'dd2_venue_call',
    },
    officeBg,
  ),

  scene(
    'dd2_venue_call',
    'vi_office_morning',
    [
      n("2 p.m. Your phone rings. Kunle, JJ's manager.", { effect: 'pulse' }),
      say(
        'kunle',
        'normal',
        'Ada. I hear you lost Eko Atlantic. I also hear Simi has a venue ready for the same night. I am a fair man, so: you have until 6 p.m. Venue by six, or I give the white wedding to Simi.',
        { phone: true },
      ),
      say('ada', 'normal', 'Kunle, JJ hired me.', { phone: true }),
      say('kunle', 'normal', 'JJ signs what I put in front of him. Six p.m.', {
        phone: true,
      }),
      n(
        "New Year's Eve in Lagos. Every hall, every hotel, every beach with a generator has been booked since July. You have four hours.",
      ),
      say('chioma', 'normal', 'So. Who do we call? Quick, quick!'),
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
          statRequirement: { stat: 'romanceKelechi', minValue: 3 },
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
          statRequirement: { stat: 'romanceDamola', minValue: 3 },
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
    { ...officeBg, timer: 15 },
  ),

  // ── Lost path: the chairs ───────────────────────────────────────────────
  scene(
    'dd2_chairs',
    'vi_office_morning',
    [
      n(
        'Eight hundred chairs. Twelve canopies. In Enugu. In December, when every family from Lagos, Abuja and Houston is going home for Christmas, and every one of them is having a party.',
      ),
      n(
        'Sunday is already on the floor with a notepad, drawing chairs. "Aunty, na chair we dey count or na leg?"',
      ),
      say('chioma', 'normal', 'So. Who do we call?'),
    ],
    [
      choice(
        'mummy',
        'Call Mrs. Adebayo-Coker. She knows everybody, even in Enugu.',
        'dd2_venue_done',
        {
          then: [
            n(
              'She answers on the first ring. She listens. She hangs up without a word. Fourteen minutes later, she calls back.',
            ),
            say(
              'mummy',
              'normal',
              'The Catholic cathedral in Enugu has nine hundred chairs and a parish priest who went to school with my late husband. You will make a donation. A generous one.',
              { phone: true },
            ),
            say('mummy', 'normal', 'Do not thank me. Win.', { phone: true }),
          ],
          set: { venue: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'kelechi',
        "Call Kelechi. His mother knows every women's group in Enugu.",
        'dd2_venue_done',
        {
          then: [
            say(
              'kelechi',
              'happy',
              "My mother's church women's group owns six hundred chairs and four canopies. They rent them out for funerals. They will be very happy to rent them out for a wedding. Give me one hour.",
              { phone: true },
            ),
            n(
              "He needs forty minutes. Sunday finds the other two hundred chairs at a hall in Ogui. Don't ask him how.",
            ),
          ],
          condition: heart(1),
          statRequirement: { stat: 'romanceKelechi', minValue: 3 },
          set: { venue: 2 },
          effects: { romanceKelechi: 1 },
        },
      ),
      choice(
        'damola',
        'Call Damola. Caterers always know who has chairs.',
        'dd2_venue_done',
        {
          then: [
            say(
              'damola',
              'happy',
              'Chairs? Caterers always know who has chairs. My friend Obiora does parties in Enugu. He has five hundred. He will say no, then I will send him my stew, then he will say yes.',
              { phone: true },
            ),
            n(
              'Obiora says no at 3. Damola sends the stew at 4. Obiora says yes at 4:20. Sunday finds the other three hundred.',
            ),
          ],
          condition: heart(2),
          statRequirement: { stat: 'romanceDamola', minValue: 3 },
          set: { venue: 3 },
          effects: { romanceDamola: 1 },
        },
      ),
      choice(
        'sunday',
        'Send Sunday. He says he has a cousin in Enugu with a truck.',
        'dd2_venue_done',
        {
          then: [
            say(
              'sunday',
              'happy',
              'My cousin Ikenna get truck for Enugu. Him know every chair for Ogbete market. Give me two hours.',
            ),
            n(
              'Two hours later, Sunday sends a photo: Ikenna, grinning, on top of a truck full of plastic chairs, eight hundred of them, in four colours.',
            ),
            say(
              'chioma',
              'happy',
              'Four colours. Mrs. Daniels will kill us. But we have chairs.',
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
      n(
        'At 5:51 p.m., you send Kunle the new venue and a signed contract. He replies with one word: "Fine." You have a new venue, a new contract and a new headache.',
        {
          variants: [
            {
              condition: lost,
              text: 'By six, you have eight hundred chairs, a truck to Enugu on Thursday and a new headache.',
            },
          ],
        },
      ),
      n(
        "By seven, JJ's manager has sent you a link. Lagos Gist, the blog that nearly destroyed you in October, is back online.",
        {
          effect: 'glitch',
          variants: [
            {
              condition: lost,
              text: 'By seven, Ifeoma has sent you a link. Lagos Gist, the blog that nearly destroyed you in October, is back online.',
            },
          ],
        },
      ),
      n('The banner says: "UNDER NEW MANAGEMENT. WATCH THIS SPACE."'),
      n(
        'And underneath, the first post: "Which overrated Yaba planner just lost her staff AND her venue in one day? Detty December don start!"',
        {
          variants: [
            {
              condition: lost,
              text: 'And underneath, the first post: "Which overrated Yaba planner just lost her staff AND the JJ wedding in one week? Detty December don start!"',
            },
          ],
        },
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
        "You hadn't changed the passwords yet when you sorted the booking. You change them tonight. Every single one.",
        { condition: is('passwords', 0) },
      ),
    ],
    'dd2_orchid',
    officeBg,
  ),

  // ── The night visitor ───────────────────────────────────────────────────
  scene(
    'dd2_orchid',
    'vi_office_night',
    [
      n(
        '11:40 p.m. Chioma has gone home to sleep in a real bed. Sunday has gone home. You are alone, rebuilding the client files Bolu took, one by one.',
        {
          variants: [
            {
              condition: is('tobiStays', 1),
              text: '11:40 p.m. Chioma has gone home to sleep in a real bed. Tobi and Sunday have gone home too; Tobi tried to stay, and you sent her home. You are alone, rebuilding the client files Bolu took, one by one.',
            },
          ],
        },
      ),
      n('Footsteps in the corridor outside.', { effect: 'pulse' }),
      n(
        'Slow ones. Heels. Not the security man, who wears slippers and sings. Whoever this is, is not singing.',
      ),
      n('The footsteps stop outside your door.'),
    ],
    [
      choice('call_out', 'Call out: "Who is there?"', 'dd2_orchid_after', {
        then: [
          say('ada', 'normal', 'Who is there?'),
          n('Nothing. Then, very slowly, the door handle turns. It is locked.'),
          n(
            'It turns again. Then the heels walk away, slowly, as if they have all the time in the world.',
          ),
        ],
        effects: { composure: 1 },
      }),
      choice(
        'lights',
        'Switch off the light and stay very still.',
        'dd2_orchid_after',
        {
          then: [
            n('You switch off the lamp. You do not breathe.'),
            n('The door handle turns. Slowly. It is locked.'),
            n(
              'Someone on the other side waits. You can feel them waiting. Then the heels walk away.',
            ),
          ],
        },
      ),
      choice(
        'record',
        'Start recording on your phone, and walk to the door.',
        'dd2_orchid_after',
        {
          then: [
            n(
              'You press record. You walk to the door. The handle turns just as you reach it.',
            ),
            n(
              'By the time you get the lock open, the corridor is empty. On your phone: forty seconds of your own breathing, and the sound of heels.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
    {
      backgroundVariants: [
        { condition: office(2), background: 'yaba_bank_office_night' },
      ],
    },
  ),

  scene(
    'dd2_orchid_after',
    'vi_office_night',
    [
      n(
        'When you finally open the door, there is nobody there. Just a white orchid in a white pot, on your doormat.',
        { effect: 'pulse' },
      ),
      n('A card, in silver ink: "Welcome to December. S."'),
      n(
        'You call the security man downstairs. He did not see anybody come in. He did not see anybody go out. He was watching football, but still.',
      ),
      n(
        'You sleep on the office sofa again. With the orchid outside the door, where it belongs.',
      ),
    ],
    'dd2_walk',
    {
      backgroundVariants: [
        { condition: office(2), background: 'yaba_bank_office_night' },
      ],
    },
  ),

  // ── The walkthrough (Chioma) ─────────────────────────────────────────────
  scene(
    'dd2_walk',
    'lagos_beach_night',
    [
      n(
        "Wednesday night. The new venue. JJ's security team needs a walkthrough, and Ada needs to sleep, so it is you.",
        {
          variants: [
            {
              condition: lost,
              text: "Wednesday night. Elegushi Beach, where Simi's team is building JJ's New Year's Eve stage. JJ's security has to check every planner going to the Enugu compound, including Mrs. Daniels' planner, so Tunde asked for a meeting. With you. Specifically.",
            },
          ],
        },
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
        {
          variants: [
            {
              condition: lost,
              text: 'One more thing. When I dropped your security forms at your office this afternoon, there were two men measuring outside your door. With a tape measure. They said they were from the council.',
            },
          ],
        },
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
    'dd2_father',
  ),

  // ── JJ's father ─────────────────────────────────────────────────────────
  scene(
    'dd2_father',
    'vi_office_morning',
    [
      n(
        'Thursday, 1:12 a.m. A text from JJ. No greeting. Just a phone number and one word: "Daddy."',
      ),
      n('At 7 a.m., you call it.'),
      say('chiefkalu', 'normal', 'Hello. Who is this?', { phone: true }),
      say(
        'ada',
        'normal',
        "Good morning, sir. My name is Ada Nwosu. I'm calling about your son JJ's wedding.",
        { phone: true },
      ),
      say('chiefkalu', 'angry', 'I have no son called JJ.', { phone: true }),
      say('ada', 'normal', "Sir. I'm calling about Chijioke.", { phone: true }),
      n(
        'A long silence. You can hear a church choir rehearsing somewhere behind him.',
      ),
      say(
        'chiefkalu',
        'normal',
        'Chijioke left the university his father paid for, to sing in nightclubs in Lagos. I told him that if he walked out of my gate, he would not walk back in. He walked. Six years.',
        { phone: true },
      ),
      say(
        'chiefkalu',
        'normal',
        "Now he wants me to carry wine and knock on a stranger's door, so he can put it on the internet.",
        { phone: true },
      ),
      n('He hangs up.', { effect: 'shake' }),
      n(
        "No father, no knocking. No knocking, no bride price. No bride price, and Uncle Obinna will never let Ifeoma carry the wine. The whole Igba Nkwu rests on a man who won't stay on the phone.",
      ),
    ],
    [
      choice(
        'letter',
        'Ask Mrs. Daniels to write to him. One parent to another.',
        'dd2_heart_route',
        {
          then: [
            n(
              'Mrs. Daniels listens, says "Hmm", and asks for paper. Real paper. She writes two pages in Igbo, in blue ink, and does not let you read them.',
            ),
            say(
              'mrsdaniels',
              'normal',
              'I buried my husband. I will not let a living man hide from his own son. Send it by hand.',
              { phone: true },
            ),
            n(
              'Sunday takes the night bus to Enugu with the letter in a plastic folder inside his shirt.',
            ),
          ],
          set: { fatherPlan: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'jj_calls',
        'Tell JJ the truth: a planner cannot knock for him. He has to call his father himself.',
        'dd2_heart_route',
        {
          then: [
            say(
              'ada',
              'normal',
              'JJ, I can book chairs. I can find canopies. I cannot knock for you. Call him.',
              { phone: true },
            ),
            say(
              'jj',
              'sad',
              "And say what? Sorry I became famous? He'll hang up.",
              { phone: true },
            ),
            say(
              'ada',
              'normal',
              "Then he hangs up. Then you call again. You're Chijioke Kalu. You've never in your life stopped at one no.",
              { phone: true },
            ),
            n(
              'There is a long pause. Then: "Okay." It is the quietest thing JJ has ever said.',
            ),
          ],
          set: { fatherPlan: 2 },
          effects: { composure: 1 },
        },
      ),
      choice(
        'uloma',
        'Find his mother. Ifeoma says she still texts JJ every Sunday.',
        'dd2_heart_route',
        {
          then: [
            n(
              'Ifeoma sends you a number. "Mama Uloma. She texts him every Sunday. He never replies."',
            ),
            say(
              'uloma',
              'sad',
              'Every Sunday, I tell him the weather in Enugu. Six years. He has never answered. But he reads them. The phone tells me.',
              { phone: true },
            ),
            say(
              'uloma',
              'normal',
              'Leave his father to me. Thirty-five years of marriage. I know where all his doors are.',
              { phone: true },
            ),
          ],
          set: { fatherPlan: 3 },
          effects: { reputation: 1 },
        },
      ),
    ],
    officeBg,
  ),

  // ── Ada's heart ─────────────────────────────────────────────────────────
  scene(
    'dd2_heart_route',
    'vi_office_morning',
    [n('Later that Thursday.')],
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
        'Tell her proudly about "this party business": an Igba Nkwu, in her own Enugu.',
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
              {
                variants: [
                  {
                    condition: lost,
                    text: 'Damola, she is using you to get to me. She took my staff. She took my job. She took my chairs. Now she wants my... she wants you.',
                  },
                ],
              },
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
        'The folder Dapo left last Friday is still in your drawer. You open it. Page 9 is missing.',
        { condition: is('signedDapo', 0) },
      ),
      n(
        "You signed Dapo's papers last Friday without reading them. You do not have a copy.",
        { condition: is('signedDapo', 1) },
      ),
      n(
        'Dapo took his folder back last Friday, after Chioma started reading the small letters. Page 9 of what, exactly?',
        { condition: is('signedDapo', 2) },
      ),
    ],
    { chapterEnd: 'dd3_title' },
    officeBg,
  ),
];
