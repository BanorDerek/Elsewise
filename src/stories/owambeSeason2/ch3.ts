// Owambe Season, Part 2 — Chapter 3: Content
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

const office = (v: number) => is('office', v);
const officeBg = {
  backgroundVariants: [
    { condition: office(2), background: 'yaba_bank_office' },
  ],
};
const officeNightBg = {
  backgroundVariants: [
    { condition: office(2), background: 'yaba_bank_office_night' },
  ],
};

export const chapter3: Scene[] = [
  titleCard(
    'dd3_title',
    'ada_bedroom_dawn',
    'CHAPTER 3',
    'CONTENT',
    'dd3_leak',
    { pov: 'ada' },
  ),

  scene(
    'dd3_leak',
    'ada_bedroom_dawn',
    [
      n(
        'Monday, 6:02 a.m. Your phone is ringing so hard it is walking across the bedside table.',
      ),
      n(
        'Lagos Gist. A video. Ifeoma at her dress fitting last Thursday, alone in the mirror, crying.',
        {
          effect: 'glitch',
          variants: [
            {
              condition: is('lostPitch', 1),
              text: 'Lagos Gist. A video. Ifeoma at her Igba Nkwu fitting last Thursday, in the wine-red velvet her mother chose, alone in the mirror, crying.',
            },
          ],
        },
      ),
      n(
        '"I don\'t know if I can do this. I don\'t know if I can do this without him."',
      ),
      n(
        'The headline: "IFEOMA IN TEARS: IS THE JJ WEDDING OFF?" Nine million views by 6 a.m. Seventeen million by seven.',
      ),
      n(
        "You know that video. Your team filmed it, for Ifeoma's private wedding album. It never went online. It was on a memory card, in the top drawer of your desk.",
        {
          variants: [
            {
              condition: is('lostPitch', 1),
              text: "You know that video. Your team filmed it, for Mrs. Daniels' family album. It never went online. It was on a memory card, in the top drawer of your desk.",
            },
          ],
        },
      ),
      n('JJ calls. He is not shouting. That is worse.', { effect: 'pulse' }),
      say(
        'jj',
        'sad',
        "She has locked herself in the guest room. My manager says it's great for streams. I threw my phone at the wall, Ada. This is my second phone.",
        { phone: true },
      ),
    ],
    [
      choice(
        'ifeoma_speaks',
        'Go to Ifeoma. Help her tell the world the truth, in her own words.',
        'dd3_leak_after',
        {
          then: [
            n(
              'Banana Island. You knock on the guest room door and say your name, and nothing else. After a long time, it opens.',
              { background: 'jj_living_room' },
            ),
            say(
              'ifeoma',
              'sad',
              'I was crying because my father will not be there. That is all. That is all it was.',
              { background: 'jj_living_room' },
            ),
            say(
              'ada',
              'normal',
              'Then say that. Not to Lagos Gist. To the people who love you.',
              { background: 'jj_living_room' },
            ),
            n(
              'She records sixty seconds on her own phone. No make-up. No filter. "My father was supposed to carry the wine with me."',
              { background: 'jj_living_room' },
            ),
            n(
              "By noon, it has more views than the leak. The comments are full of other people's fathers.",
              { background: 'jj_living_room' },
            ),
          ],
          set: { leak: 1 },
          effects: { reputation: 2 },
        },
      ),
      choice(
        'statement',
        "Take the blame publicly. It came from Ada & Co.'s office; own it.",
        'dd3_leak_after',
        {
          then: [
            n(
              'You write the statement yourself. No lawyer. "A private video was stolen from our company. We are sorry, and we will find out how."',
            ),
            say(
              'chioma',
              'shocked',
              'Ada, you just told Lagos that we were robbed!',
            ),
            say(
              'ada',
              'normal',
              'I told Lagos the truth. Ifeoma will know who protected her.',
            ),
            n(
              'Two brides cancel by lunch. Ifeoma sends you one message: "Thank you for not lying."',
            ),
          ],
          set: { leak: 2 },
          effects: { composure: 1, reputation: -1 },
        },
      ),
      gemChoice(
        'takedown',
        'Call the best media lawyer in Lagos and have it taken down within the hour.',
        'dd3_leak_after',
        15,
        {
          then: [
            n(
              'Barrister Funmi Ajayi charges more per hour than your first car. She is worth it. By 8:40, the video is gone from Lagos Gist, from Instagram and from three blogs you had never heard of.',
            ),
            say(
              'jj',
              'happy',
              'Ada. I will name a song after you. A slow one.',
              { phone: true },
            ),
          ],
          set: { leak: 3 },
          effects: { reputation: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd3_leak_after',
    'vi_office_morning',
    [
      n(
        'Someone took that memory card out of your desk drawer. You need to know who, and you need proof.',
      ),
      say(
        'tobi',
        'sad',
        'Ma... On Friday, Bolu called me. She asked where we keep the camera cards now. I told her. I thought she wanted to come back.',
        { condition: is('tobiStays', 1) },
      ),
      n(
        'Tobi is shaking. Chioma puts a hand on her shoulder. "You did not steal anything," she says. "The thief is the one who asked."',
        { condition: is('tobiStays', 1) },
      ),
      n(
        "Your email logs already point at Bolu: she logged in the morning after she resigned. But logs aren't proof she took a memory card out of a drawer.",
        {
          condition: is('passwords', 1),
        },
      ),
      say(
        'chioma',
        'normal',
        "The building has cameras. JJ's people have a van full of screens. And JJ's people have... a Tunde.",
      ),
      say('ada', 'happy', 'Chioma. Are you volunteering?'),
      say(
        'chioma',
        'normal',
        'I am a partner. Partners do night shifts. For the company.',
      ),
    ],
    'dd3_van',
    officeBg,
  ),

  // ── The van (Chioma) ──────────────────────────────────────────────────────
  scene(
    'dd3_van',
    'security_van_night',
    [
      n(
        "11 p.m. The back of JJ's security van, parked outside your office building. Six screens. One very serious man. One bag of suya.",
      ),
      n(
        'The building manager would not give his camera footage to a wedding planner. He gave it to Tunde in four minutes. Security men talk to security men.',
      ),
      n(
        'You go through it night by night: the camera over the gate, the camera in the stairwell, the camera in the corridor outside your door. Tunde does not blink. You blink enough for both of you.',
      ),
      n(
        '2:47 a.m., last Saturday. The corridor camera. A girl lets herself into your office with a keycard. Bolu. She never gave hers back. Nine minutes later, she comes out with something small in her hand.',
        {
          effect: 'pulse',
        },
      ),
      n(
        '2:58 a.m. The gate camera. Bolu hands it to someone in a white Range Rover.',
      ),
      say(
        'tunde',
        'normal',
        'Same Range Rover as in my photo. I ran the plate. It belongs to Ivory Events.',
      ),
      say(
        'chioma',
        'angry',
        'Bolu. She always said she wanted a Range Rover. I did not know she meant a ride in one.',
      ),
      n('It is 1 a.m. The suya is finished. Neither of you moves to go home.'),
    ],
    [
      choice(
        'shoulder',
        'Let your head fall onto his shoulder. You are tired. Allegedly.',
        'dd3_van_after',
        {
          then: [
            n(
              'You close your eyes and lean. He goes very, very still, like a man holding a bird.',
            ),
            n(
              'After a minute, he moves his arm so that your head fits better. He does not say anything. He does not have to.',
            ),
          ],
          effects: { romanceTunde: 1 },
        },
      ),
      choice(
        'why',
        "Ask him why a soldier became somebody's bodyguard.",
        'dd3_van_after',
        {
          then: [
            say(
              'chioma',
              'normal',
              'Tunde. Why this job? Following a musician around Lagos?',
            ),
            say(
              'tunde',
              'normal',
              'In the army, I protected people I never met. Here, I know their names. JJ is a child. But he is a good child.',
            ),
            say('chioma', 'happy', 'And you? Who protects you?'),
            n(
              'He looks at you as though nobody has ever asked him that. Maybe nobody has.',
            ),
          ],
          effects: { romanceTunde: 1, composure: 1 },
        },
      ),
      gemChoice(
        'movie',
        "Make him watch your favourite scene from Ifeoma's old film, 'Love in Asaba'.",
        'dd3_van_after',
        12,
        {
          then: [
            n(
              'You put it on one of the six screens: the rain scene, the bus park, "I will wait for you, Obinna."',
            ),
            n(
              'Tunde watches without a word. When it ends, he clears his throat.',
            ),
            say(
              'tunde',
              'normal',
              'Obinna should have stayed. The bus was not important.',
            ),
            say(
              'chioma',
              'shocked',
              'Oga Tunde. Have you seen this film before?',
            ),
            say('tunde', 'normal', 'Three times.'),
            n(
              'The hardest man in Lagos is a romantic. You will take this secret to your grave. Or at least to breakfast.',
            ),
          ],
          effects: { romanceTunde: 2 },
        },
      ),
    ],
    { pov: 'chioma' },
  ),

  scene(
    'dd3_van_after',
    'security_van_night',
    [
      say(
        'tunde',
        'normal',
        'Chioma. These people are not playing. Your partner should be careful. You too.',
      ),
      say('chioma', 'happy', 'Are you worried about me, Oga Tunde?'),
      say('tunde', 'normal', 'I am worried about everybody. It is my job.'),
      n(
        'But he walks you all the way to your car, and he waits until you have driven off before he turns round.',
      ),
    ],
    'dd3_meeting',
  ),

  // ── Clause 14 ─────────────────────────────────────────────────────────────
  scene(
    'dd3_meeting',
    'ikoyi_mansion_parlour',
    [
      n(
        "Friday. The Adebayo-Coker parlour. The same sofa, the same marble, the same feeling of being a schoolgirl outside the principal's office.",
      ),
      n(
        'Mrs. Adebayo-Coker. Dapo with his leather folder. You. Chioma, holding her bag like a weapon.',
      ),
      say(
        'dapo',
        'happy',
        "I'll be brief. Clause 14, page 9. Aunty Remi's fifty-one percent may be sold to any buyer, with notice to the founder. And there is a buyer. A group of investors. One hundred and fifty million naira.",
        {
          variants: [
            {
              condition: office(2),
              text: "I'll be brief. The building on your street has been sold to a group of investors. Clause 14, page 9 of your lease: a new owner may end the lease with thirty days' notice. I am afraid they have.",
            },
          ],
        },
      ),
      n(
        'Fifty-one percent. You had read "fifty". You had read it a hundred times. Fifty million naira. Not fifty-one percent.',
        { condition: office(1) },
      ),
      say(
        'mummy',
        'shocked',
        "Fifty-one? Dapo, I asked for forty-nine. I told you forty-nine. I did not want to own the girl's company.",
        {
          condition: office(1),
        },
      ),
      say(
        'dapo',
        'happy',
        'A typing error, Aunty. A small one. It works in your favour.',
        { condition: office(1) },
      ),
      say(
        'chioma',
        'normal',
        'And the papers he brought to your office that Friday, the ones in small letters? "Waiver of the founder\'s right of first refusal." If Ada had signed, she could not even match the offer.',
        {
          condition: office(1),
        },
      ),
      n(
        'If Ada had signed. You did sign. Your stomach drops through the marble.',
        { condition: is('signedDapo', 1) },
      ),
      say(
        'mummy',
        'normal',
        'One hundred and fifty million naira is a great deal of money, Ada. Even for me. I have not decided.',
        {
          condition: office(1),
        },
      ),
      say(
        'mummy',
        'normal',
        'Thirty days. In December. In Lagos. Who bought that building, Dapo?',
        { condition: office(2) },
      ),
      say('dapo', 'normal', 'A group of investors, Aunty. Private.', {
        condition: office(2),
      }),
      say(
        'dapo',
        'happy',
        "Oh, and Aunty, before I forget. The uncles want the family meeting about Uncle Babatunde's estate moved to January. They are asking questions about the shares. Who gets what. Who is family.",
      ),
      say('mummy', 'angry', 'The uncles can wait until they die, Dapo.'),
      n(
        'Dapo smiles and writes something in his folder. "Who is family." It is a strange thing to say about a dead man\'s estate.',
      ),
    ],
    [
      choice(
        'ask',
        'Look Mrs. Adebayo-Coker in the eye. "Are you going to sell me, Ma?"',
        'dd3_meeting_after',
        {
          then: [
            say('ada', 'normal', 'Ma. Are you going to sell me?'),
            n('The room goes quiet. Even Dapo stops smiling.'),
            say(
              'mummy',
              'normal',
              'I am going to think. That is the most anybody will get from me today. Including you.',
            ),
          ],
          condition: office(1),
          effects: { reputation: 1 },
        },
      ),
      choice(
        'ask_lease',
        'Look Mrs. Adebayo-Coker in the eye. "Ma, did you know anything about this building?"',
        'dd3_meeting_after',
        {
          then: [
            say(
              'ada',
              'normal',
              'Ma. Your nephew drafted my lease. Did you know anything about this building?',
            ),
            n('The room goes quiet. Even Dapo stops smiling.'),
            say(
              'mummy',
              'normal',
              'No. And I do not enjoy finding things out in my own parlour. I am going to think. That is the most anybody will get from me today.',
            ),
          ],
          condition: office(2),
          effects: { reputation: 1 },
        },
      ),
      choice(
        'dapo_typo',
        'Ask Dapo, in front of his aunt, exactly how a "typing error" turns 49 into 51.',
        'dd3_meeting_after',
        {
          then: [
            say(
              'ada',
              'happy',
              'Dapo. Help me. Which key do you press to turn forty-nine into fifty-one by mistake?',
            ),
            n(
              'Dapo opens his mouth. Closes it. Mrs. Adebayo-Coker turns her head and looks at her nephew for the first time this afternoon. Really looks.',
            ),
            say(
              'dapo',
              'happy',
              'Aunty, it was late, I was tired, the printer...',
            ),
            say(
              'mummy',
              'normal',
              'Thank you, Dapo. That will be all for today.',
            ),
          ],
          condition: office(1),
          statRequirement: { stat: 'composure', minValue: 3 },
          effects: { trustGrace: 1, composure: 1 },
        },
      ),
      choice(
        'who_bought',
        'Ask Dapo for the name of the "group of investors". Out loud.',
        'dd3_meeting_after',
        {
          then: [
            say('ada', 'normal', 'Dapo. The investors. Their name.'),
            say(
              'dapo',
              'happy',
              'Confidential, unfortunately. Very confidential.',
            ),
            say('chioma', 'normal', 'Is "confidential" spelt I-V-O-R-Y?'),
            n('Dapo laughs a little too long.'),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd3_meeting_after',
    'ikoyi_mansion_parlour',
    [
      n(
        "Mrs. Adebayo-Coker's phone has been buzzing on the side table for ten minutes. She has not looked at it once. Then Tolani calls three times in a row, and she does.",
      ),
      n(
        'Her face changes. For the first time since you have known her, Remi Adebayo-Coker looks old.',
      ),
      say('mummy', 'normal', 'Meeting over. Everybody go home.'),
    ],
    'dd3_femi',
  ),

  scene(
    'dd3_femi',
    'vi_office_night',
    [
      n('9 p.m. You find out why. Everybody in Lagos finds out why.'),
      n(
        "Lagos Gist. Two photos. A lounge in Lekki, 1 a.m., blue light, low sofas. Femi Adeyemi, Tolani's husband of barely two months, leaning close to a woman in white.",
        { effect: 'glitch' },
      ),
      n('Simi Lawson.'),
      n(
        '"NOT EVEN TWO MONTHS MARRIED, AND ALREADY...?" Two million views in an hour.',
      ),
      n(
        'At 11 p.m., someone knocks on your office door. Sunglasses. At night. Tolani.',
      ),
      say(
        'tolani',
        'sad',
        'Do not say anything. Do not say "are you okay". I am not okay. I am never going to be okay.',
      ),
      say(
        'tolani',
        'sad',
        "Femi says it isn't what it looks like. He says he can't tell me what it is. Ada, you found Grace. You found everything. Find out what my husband is doing with that woman. And do not tell Mummy.",
      ),
      n(
        'Your phone has been buzzing all evening. Buried under the missed calls, a message from the unknown number, sent the minute the photos went up.',
        { effect: 'pulse' },
      ),
      n('"Ask Femi where his money is going. Regards."'),
    ],
    [
      choice(
        'promise',
        'Take her hands. "I will find out. And I won\'t tell your mother."',
        'dd3_end',
        {
          then: [
            say(
              'ada',
              'normal',
              "I will find out. And I won't tell your mother. You have my word.",
            ),
            n(
              'Tolani takes off the sunglasses. Her eyes are worse than you imagined. She hugs you so hard your earring falls off.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'talk_first',
        'Show her the text. "Somebody knows something. Ask Femi about money, tonight."',
        'dd3_end',
        {
          then: [
            n('You show her the message. "Ask Femi where his money is going."'),
            say(
              'tolani',
              'confused',
              "Money? Femi doesn't care about money. He wears the same three shirts.",
            ),
            say('ada', 'normal', 'Then ask him why there is less of it.'),
            n(
              'Tolani reads the text again. "Regards." She frowns, as if the word reminds her of someone.',
            ),
          ],
          effects: { trustGrace: 1 },
        },
      ),
    ],
    { ...officeNightBg, wear: { tolani: 'heartbroken' } },
  ),

  scene(
    'dd3_end',
    'vi_office_night',
    [
      n(
        'After Tolani leaves, Chioma comes out of the storeroom, where she has obviously been listening the whole time.',
      ),
      say(
        'chioma',
        'normal',
        "Ada. Staff, venue, video, company, and now Tolani's husband. Everything that woman touches is ours.",
        {
          variants: [
            {
              condition: is('lostPitch', 1),
              text: "Ada. Staff, the JJ job, our chairs, the video, the company, and now Tolani's husband. Everything that woman touches is ours.",
            },
          ],
        },
      ),
      say(
        'ada',
        'normal',
        "Not ours. Mrs. Adebayo-Coker's. Look at it, Chioma. The company she invested in. The daughter she loves. Her nephew. All of it is hers.",
        {
          variants: [
            {
              condition: office(2),
              text: "Not ours. Mrs. Adebayo-Coker's. Look at it, Chioma. The girl she tried to invest in. The daughter she loves. Her nephew. All of it is hers.",
            },
          ],
        },
      ),
      say('chioma', 'shocked', 'So this is not about you at all?'),
      say(
        'ada',
        'normal',
        'I think I am just the door she is using to get in.',
      ),
      n('Neither of you sleeps.'),
    ],
    { chapterEnd: 'dd4_title' },
    officeNightBg,
  ),
];
