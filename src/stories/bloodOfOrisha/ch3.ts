// Blood of the Orísà — Chapter 3: The Keeper's Road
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

export const chapter3: Scene[] = [
  titleCard(
    'bo3_title',
    'amaka_kunle_drive_out',
    'CHAPTER 3',
    "THE KEEPER'S ROAD",
    'bo3_road',
    { pov: 'amaka' },
  ),

  scene(
    'bo3_road',
    'amaka_kunle_driving',
    [
      n(
        'Wednesday, 5 a.m. The Lagos–Abẹ́òkúta expressway, empty in the blue before dawn. Kunle drives. Baba Àdìó sits in the back seat with his hands folded, like a man in church.',
      ),
      say(
        'adio',
        'normal',
        'The spring is at Ìgbó-Àrà. Two hours. Your grandmother went every year on the first new moon. She never missed. Not even the year of the floods.',
      ),
      n(
        'Kunle has been quiet since Berger. Too quiet. He keeps checking his phone.',
      ),
      say(
        'kunle',
        'sad',
        'Amaka, I have to tell you something before we get there.',
      ),
      say(
        'kunle',
        'sad',
        'Since the funeral, someone has been texting me. A number from Abuja. Five million naira if I tell them where you go and who you see.',
      ),
      say(
        'kunle',
        'angry',
        "I haven't answered. I swear on my mother. But I didn't delete them either. I don't know why. Five million is... it's five million.",
      ),
    ],
    [
      choice(
        'thank_kunle',
        '"Thank you for telling me. That\'s what matters."',
        'bo3_rearview',
        {
          then: [
            say(
              'amaka',
              'normal',
              "Thank you for telling me. That's what matters.",
            ),
            say(
              'kunle',
              'sad',
              "I'm deleting them now. Watch me. Gone. All gone.",
            ),
            n(
              'He drives the next ten kilometres with both hands on the wheel and his eyes wet, and you pretend not to notice.',
            ),
          ],
          effects: { kunle: 2 },
        },
      ),
      choice(
        'angry_kunle',
        '"You didn\'t delete them? Kunle!"',
        'bo3_rearview',
        {
          then: [
            say('amaka', 'angry', "You didn't delete them? Kunle!"),
            say(
              'kunle',
              'sad',
              "I know! I know. I'm deleting them. Look, I'm deleting them.",
            ),
            n(
              'In the back seat, Baba Àdìó says nothing at all, which is somehow the loudest thing in the car.',
            ),
          ],
          effects: { kunle: -1, bond: 1 },
        },
      ),
      gemChoice(
        'use_it',
        '"Answer them. Tell them we\'re going to Ibadan. Let them chase shadows."',
        'bo3_rearview',
        12,
        {
          then: [
            say('kunle', 'shocked', 'Lie to a senator? Amaka. I love it.'),
            n(
              'He types with one thumb while overtaking a trailer: "Good evening. They are going to Ibadan."',
            ),
          ],
          effects: { kunle: 2, heat: -2 },
        },
      ),
    ],
  ),

  scene(
    'bo3_rearview',
    'amaka_kunle_rareview',
    [
      n(
        'Twenty kilometres from Abẹ́òkúta, a black SUV sits in the rear-view mirror. It has sat there for eleven kilometres.',
        {
          variants: [
            {
              condition: atLeast('kunle', 3),
              text: 'Twenty kilometres from Abẹ́òkúta, Kunle\'s phone buzzes. "Thank you, our friend. We are on our way to Ibadan." He laughs so hard he nearly drives into a goat. The road behind you stays empty.',
            },
          ],
        },
      ),
      say(
        'adio',
        'normal',
        'They are not following the car. They are following the crescent. It sings, and they have a man who can hear it badly.',
        { condition: atLeast('heat', 1) },
      ),
    ],
    [
      choice(
        'back_roads',
        '"Kunle, take the farm road. The red one. Now."',
        'bo3_spring',
        {
          then: [
            n(
              'Kunle swings off the expressway onto red laterite, the Corolla bouncing like a danfo. Dust everywhere. Goats everywhere.',
            ),
            n('When you check the mirror again, the SUV is gone.'),
          ],
          effects: { kunle: 1 },
        },
      ),
      choice(
        'stay_calm',
        "Stay on the expressway. They won't try anything in daylight.",
        'bo3_spring',
        {
          then: [
            n(
              'You stay on the expressway. The SUV stays behind you, never closer, never further, all the way to the turning for Ìgbó-Àrà. Then it simply drives past.',
            ),
          ],
          effects: { heat: 1 },
        },
      ),
    ],
  ),

  scene(
    'bo3_spring',
    'sacred_spring',
    [
      n(
        'The spring at Ìgbó-Àrà is smaller than you imagined. A clear pool between grey rocks, ferns, a white cloth tied to a tree, the water so still it looks like glass.',
      ),
      n(
        'And the hum. Here, the hum is everywhere. In the rock, in the water, in the ground under your feet.',
        { effect: 'pulse' },
      ),
      say(
        'adio',
        'normal',
        'Your grandmother said a keeper does not command. A keeper listens. The crescent remembers every hand that held it. Put it in the water, and let it show you.',
      ),
      say(
        'kunle',
        'confused',
        "I'll... stand over here. With the camera. Facing the other way. Respectfully.",
      ),
      n('You kneel. You lower the crescent into the cold water.'),
      n('The world goes white.', { effect: 'flash' }),
      n(
        '1983. A younger Grandma Àdùnní, in a green wrapper, standing in a parlour full of men. One of them, heavy, rich, polite, holds out an envelope thick with money. "Name your price, Madam. My son will be president one day. Help us."',
        { background: 'memory_parlour_1983' },
      ),
      n(
        'She tears the envelope in half. "My price is that you leave my house."',
        { background: 'memory_parlour_1983' },
      ),
    ],
    [
      choice(
        'go_deeper',
        'Stay under. Follow the memory further.',
        'bo3_deeper',
        { effects: { bond: 2 }, set: { sawMemory: 1 } },
      ),
      choice('pull_out', "Pull your hands out. It's too much.", 'bo3_adio', {
        effects: { kunle: 1 },
      }),
    ],
  ),

  scene(
    'bo3_deeper',
    'sacred_spring',
    [
      n(
        'Night. Same house. Grandma kneeling beside a little girl with plaits. Folake. Eight years old, crying.',
        { background: 'memory_parlour_1983' },
      ),
      n('"I don\'t want to be the keeper, Mama. It\'s cold. It talks to me."', {
        background: 'memory_parlour_1983',
      }),
      n(
        'Grandma wraps something black and round in a cloth. The third key. The dark moon. "Then you don\'t have to be, my darling. But you will hide this for me. Somewhere you sing. Somewhere no one would think to look."',
        { background: 'memory_parlour_1983' },
      ),
      n(
        'You come up gasping. Kunle is holding your shoulders. Àdìó is smiling for the first time.',
        { effect: 'shake' },
      ),
      say('adio', 'happy', 'You went where she went. Good. Good.'),
      say(
        'amaka',
        'shocked',
        'Folake. Folake hid the third key. "Somewhere you sing."',
      ),
    ],
    'bo3_adio',
  ),

  scene(
    'bo3_adio',
    'sacred_spring',
    [
      say(
        'adio',
        'normal',
        'Listen carefully now. Akinlàdé has the full moon. It was in a London museum until a company bought it in a private sale last year.',
      ),
      say(
        'adio',
        'normal',
        'At the eclipse, with all three keys, a keeper can seal Ẹni-Ebi for another five hundred years. Or open it.',
      ),
      say(
        'adio',
        'sad',
        "His family has fed it for four generations. Every time an Akinlàdé wanted a seat, a contract, an election, they fed it. And it ate. Wives, brothers, sons. It ate the Senator's twin brother in 1991.",
      ),
      say(
        'adio',
        'angry',
        'It is nearly free. It wants out. And he believes that if he opens it, it will make him president, and he will finally stop paying.',
      ),
      say(
        'amaka',
        'confused',
        'Why does he need me? He could just steal the crescent.',
      ),
      say(
        'adio',
        'normal',
        "Because only a keeper's hand can turn it. Your grandmother refused him. So he killed her, and now he needs you to say yes.",
      ),
      n(
        "He hands you a leather half-notebook. The other half of Grandma's journal.",
        { condition: is('journal', 1) },
      ),
      n(
        "Fitted together, the torn pages complete a single word written in red ink across both halves. A name. The Hungry One's true name. Grandma underlined it three times.",
        { condition: is('journal', 1) },
      ),
      n(
        'He hands you half of a leather notebook, torn down the spine. Across the tear runs a word in red ink, cut in two. Without the other half, you can only read the end of it.',
        { condition: is('journal', 0) },
      ),
    ],
    [
      choice(
        'adio_come',
        '"Come back to Lagos with us. I can\'t do this without you."',
        'bo3_tunde',
        { set: { adioWith: 1 }, effects: { bond: 1, journal: 1 } },
      ),
      choice(
        'adio_stay',
        '"Stay here. If something happens to me, someone has to be left."',
        'bo3_tunde',
        { effects: { kunle: 1, journal: 1 } },
      ),
    ],
  ),

  scene(
    'bo3_tunde',
    'law_office',
    [
      n(
        'Same day, Lagos. You arrive at the office to find your desk cleared into a cardboard box.',
      ),
      n(
        '"Suspended pending investigation," the ACP says, not looking up. "Unauthorised access to medical records of a public figure. Badge and service weapon. Now."',
      ),
      n(
        "Senator Akinlàdé's medical records. You never touched his medical records. You touched a hospital visitor log.",
      ),
      n(
        "In the car park, sitting in your car with your badge gone, you realise two things. One: someone very senior is scared. Two: you are no longer bound by anyone's rules.",
      ),
    ],
    [
      choice(
        'tell_amaka',
        'Call Amaka. Tell her everything: the visitor log, Dàda, the suspension.',
        'bo3_folake',
        {
          then: [
            n(
              'You call Amaka from the car park and tell her everything: the visitor log, Dàda, the suspension.',
            ),
            say('amaka', 'normal', "So they're scared."),
            say('tunde', 'normal', "They're scared."),
          ],
          effects: { tunde: 2, evidence: 1 },
        },
      ),
      choice(
        'protect_amaka',
        "Don't drag her further in. Work it alone.",
        'bo3_folake',
        {
          then: [
            n(
              "You start to call Amaka. You stop. She is burying her grandmother and being followed by a senator. She doesn't need your problems too.",
            ),
            n(
              'You put the phone face down on the passenger seat and start the engine.',
            ),
          ],
          effects: { evidence: 2, tunde: -1 },
        },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo3_folake',
    'folake_house',
    [
      n(
        "Evening. Aunty Folake's house in Gbagada. Plastic still on the dining chairs from 1998. A framed photo of Grandma by the TV with a candle in front of it.",
      ),
      n(
        "You tell her about the spring. About the little girl with plaits who didn't want to be keeper.",
        { condition: is('sawMemory', 1) },
      ),
      say(
        'folake',
        'sad',
        'She showed you that? Of course she did. She never let me hide from anything.',
        { condition: is('sawMemory', 1) },
      ),
      n(
        'You tell her about the spring, and the vision of 1983, and the envelope Grandma tore in half.',
        { condition: is('sawMemory', 0) },
      ),
      say(
        'folake',
        'sad',
        'I was there that night. Hiding under the dining table. I was eight.',
        { condition: is('sawMemory', 0) },
      ),
      say(
        'folake',
        'normal',
        'Yes. I was supposed to be next. When I was eight it spoke to me at night, through the crescent. It knew my name. It promised me my father back.',
      ),
      say(
        'folake',
        'sad',
        "I begged Mama to let me go. She did. She carried it alone for thirty years because I was a coward, Amaka. And now she's dead and it's you.",
      ),
      say(
        'folake',
        'angry',
        'And yes. I know where the dark moon is. And I have never, ever told anyone, because the only thing worse than one person having it is the wrong person having it.',
      ),
    ],
    [
      choice(
        'forgive',
        'Sit beside her. "You were eight, Aunty. You weren\'t a coward. You were a child."',
        'bo3_end',
        {
          then: [
            say(
              'amaka',
              'normal',
              "You were eight, Aunty. You weren't a coward. You were a child.",
            ),
            n(
              "Folake puts her face in her hands. You sit beside her on the sofa until the candle in front of Grandma's photo burns down.",
            ),
          ],
          effects: { folakeTrust: 2, bond: 1 },
        },
      ),
      choice(
        'demand',
        '"I need the dark moon. Tonight. Where is it?"',
        'bo3_end',
        {
          then: [
            say(
              'amaka',
              'angry',
              'I need the dark moon. Tonight. Where is it?',
            ),
            say(
              'folake',
              'sad',
              'Not tonight, Amaka. Not on the phone, not in this house. They are listening to everything now.',
            ),
            n(
              'She looks at the ceiling as she says it, and you suddenly understand that she means it literally.',
            ),
          ],
          effects: { folakeTrust: -1 },
        },
      ),
      gemChoice(
        'teach_me',
        '"Then teach me. Everything she taught you before you left. Please."',
        'bo3_end',
        15,
        {
          then: [
            say('folake', 'sad', 'Everything? I was eight.'),
            say(
              'amaka',
              'normal',
              'Then everything an eight-year-old remembers.',
            ),
            n(
              "She teaches you the casters' song, properly, in tune. She makes you sing it back three times. On the third time, the crescent hums along.",
            ),
          ],
          effects: { folakeTrust: 2, bond: 3 },
        },
      ),
    ],
    { pov: 'amaka' },
  ),

  scene(
    'bo3_end',
    'folake_house',
    [
      n(
        "Folake's phone rings on the coffee table. No name. A number she doesn't know.",
      ),
      n(
        "She looks at it the way you'd look at a snake. Then she puts it on speaker.",
      ),
      say(
        'senator',
        'normal',
        "Folake. It's been a long time. Thirty-five years? You were a little girl in plaits.",
        { phone: true },
      ),
      say(
        'senator',
        'happy',
        "I hear your niece has been travelling. Please, bring her to dinner. Saturday. My house in Ikoyi. Eight o'clock.",
        { phone: true },
      ),
      say(
        'senator',
        'normal',
        'I would hate for her to make the same mistake her grandmother made. Good night.',
        { phone: true },
      ),
    ],
    { chapterEnd: 'bo4_title' },
  ),
];
