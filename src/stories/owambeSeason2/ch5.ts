// Owambe Season, Part 2 — Chapter 5: Enugu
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
  wardrobe,
  outfit,
} from '../dsl';

const heart = (v: number) => is('heart', v);
const office = (v: number) => is('office', v);

export const chapter5: Scene[] = [
  titleCard('dd5_title', 'enugu_road', 'CHAPTER 5', 'ENUGU', 'dd5_road', {
    pov: 'ada',
  }),

  scene(
    'dd5_road',
    'enugu_road',
    [
      n(
        "Thursday. Six vehicles in a line on the Benin–Ore road: JJ's convoy, two vans of decorations, a bus of dancers and your car, with Chioma asleep with her mouth open.",
        {
          variants: [
            {
              condition: is('lostPitch', 1),
              text: "Thursday. The Benin–Ore road. Ahead of you, JJ's convoy and three white Ivory Events vans. Behind them, your car, with Chioma asleep with her mouth open, and Sunday's cousin's truck of eight hundred chairs in four colours.",
            },
          ],
        },
      ),
      n(
        'In the back seat, Tobi has the run sheet on her knees and a highlighter in her mouth. She has checked the chair count three times since Ore.',
        { condition: is('tobiStays', 1) },
      ),
      n(
        'In the back seat, Funke, the freelance coordinator, is on her second phone call to the canopy man since Ore. She is good at this.',
        { condition: is('tobiStays', 0) },
      ),
      n(
        'Eight hours. Potholes the size of swimming pools. A goat that refuses to cross the road and refuses not to cross the road.',
      ),
      n('Somewhere past Onitsha, your phone buzzes. The unknown number.', {
        effect: 'pulse',
      }),
      n(
        '"Saturday night. A black Prado. Tell the tall one to watch Chioma. Regards."',
      ),
      n('Chioma is still asleep. You look at her for a long time.'),
    ],
    [
      choice(
        'warn',
        'Forward the message to Tunde. Right now.',
        'dd5_compound',
        {
          then: [
            n('You forward it. The reply comes in nine seconds.'),
            n('Tunde: "Understood."'),
            n('Then, one minute later: "Is she sleeping with her mouth open?"'),
            n(
              'You look at Chioma. You reply: "Yes." He sends back nothing. But he read it twice.',
            ),
          ],
          set: { warnedTunde: 1 },
          effects: { trustGrace: 1 },
        },
      ),
      choice(
        'wait',
        "It's from Grace. Probably. Grace lied to everybody for twenty-eight years. Wait and see.",
        'dd5_compound',
        {
          then: [
            n(
              'You put the phone away. You check the mirrors more than usual for the rest of the drive. Every black car is a Prado.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd5_compound',
    'daniels_compound_day',
    [
      n(
        'Ngwo, outside Enugu. The Daniels compound: a red-earth courtyard, a bungalow with sliding glass windows, two mango trees, and eight hundred chairs that have not arrived yet.',
      ),
      n(
        'Mrs. Daniels meets you at the gate with a clipboard of her own. Of course she has a clipboard.',
      ),
      say('mrsdaniels', 'happy', 'My daughter. You have come.', {
        variants: [
          {
            condition: is('mrsDaniels', 0),
            text: 'Nwosu. You are late. The chairs are late. Everybody is late. Come.',
          },
        ],
      }),
      n(
        'Ifeoma takes you round the compound. She shows you where her father used to sit in the evenings, and the mango tree she fell out of when she was nine.',
      ),
      say(
        'ifeoma',
        'normal',
        "Ada. I know about the live stream. Simi. Sixty cameras. JJ's manager signed it without asking me.",
      ),
      say(
        'ifeoma',
        'normal',
        'My mother does not know yet. Please. I want one moment on Sunday that nobody films.',
      ),
    ],
    {
      branches: [
        branch(heart(1), 'dd5_kelechi'),
        branch(heart(2), 'dd5_damola'),
      ],
      otherwise: 'dd5_caterer',
    },
  ),

  scene(
    'dd5_kelechi',
    'daniels_compound_day',
    [
      n(
        "At four o'clock, a car pulls into the compound. Then another. Then a bus.",
      ),
      n(
        'It is Kelechi. And his mother. And two aunties, an uncle, a cousin with a baby, and a grandmother on a walking stick who outranks everybody.',
      ),
      say(
        'kelechi',
        'happy',
        'I said I would come and help. They heard. I am sorry. There was nothing I could do.',
      ),
      n(
        "Mrs. Okafor and Mrs. Daniels see each other across the courtyard and scream like schoolgirls. Twenty years of the same church women's group.",
      ),
      n(
        'Then Mrs. Okafor turns, slowly, and looks at you. In real life she is even more of a headmistress than on the phone.',
      ),
    ],
    [
      choice(
        'greet',
        'Greet the grandmother first, on your knees, before anybody else.',
        'dd5_kelechi_after',
        {
          then: [
            n(
              'You kneel in the red dust in front of the old woman with the walking stick. "Nne-nne, ndewo."',
            ),
            n(
              'She taps your head twice with her stick, which you are later told is the highest honour available in the Okafor family.',
            ),
            say(
              'kelechi',
              'shocked',
              'She has never done that to me. Not once. I am her grandson!',
            ),
          ],
          effects: { romanceKelechi: 1, reputation: 1 },
        },
      ),
      choice(
        'work',
        'Give the whole Okafor family jobs. Eight hundred chairs will not arrange themselves.',
        'dd5_kelechi_after',
        {
          then: [
            n(
              'Within ten minutes, the uncle is supervising chairs, the aunties are tying ribbons and Mrs. Okafor is shouting at the tent men in a voice that could be heard in Onitsha.',
            ),
            say('kelechi', 'happy', 'You have weaponised my family.'),
            say(
              'ada',
              'happy',
              'Your family was already a weapon. I only pointed it.',
            ),
          ],
          effects: { romanceKelechi: 1, composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd5_kelechi_after',
    'daniels_compound_day',
    [
      n('At sunset, Kelechi finds you alone by the mango tree.'),
      say(
        'kelechi',
        'normal',
        'My mother says I am to tell you something. She says, "If you have been carrying something in your pocket for four years, Kelechi, either give it to her or give it to the church."',
      ),
      n('He says it as a joke. He is not laughing.'),
    ],
    'dd5_knock',
  ),

  scene(
    'dd5_damola',
    'daniels_compound_day',
    [
      n(
        "At three o'clock, your phone rings. The caterer. Madam Comfort, eight hundred plates, booked since September.",
      ),
      n(
        'She is very sorry. She has had "a better offer". A party in Abuja on Sunday, paid double, cash. Booked by a company in Lekki.',
      ),
      n('You do not need to ask which company.'),
      n('Eight hundred guests. Two days. Enugu.'),
    ],
    [
      choice(
        'call_damola',
        'Call Damola. Ask him. You have never asked him for anything this big.',
        'dd5_damola_after',
        {
          then: [
            say(
              'ada',
              'sad',
              'Damola. I need eight hundred plates in Enugu by Sunday. I know what I am asking.',
            ),
            n(
              'Silence on the line. Then the sound of a man already picking up his car keys.',
            ),
            say(
              'damola',
              'normal',
              "I told Simi no this morning. I read every page, like you said. Page 9 says she owns my name if I miss a payment. So I said no. Then I sat in my car for an hour, wondering how to tell you. Now I know. I'm coming.",
              { phone: true },
            ),
            n(
              'He drives eight hours with two cooks, four bags of rice and a goat in the back of a borrowed bus. The goat is for Sunday. The goat does not know this.',
            ),
          ],
          effects: { romanceDamola: 2 },
          statRequirement: { stat: 'romanceDamola', minValue: 4 },
        },
      ),
      choice(
        'church',
        "Don't put this on him. Ask Mrs. Daniels' church women instead.",
        'dd5_damola_after',
        {
          then: [
            n(
              'Mrs. Daniels makes four phone calls. By seven, forty women of the Catholic Women Organisation have arrived with their own pots.',
            ),
            n(
              'At eleven that night, Damola arrives anyway. He heard. Chioma told him. Of course Chioma told him.',
            ),
            say(
              'damola',
              'happy',
              'You think I will let forty women cook in Enugu without supervision? Shift. I am here.',
            ),
          ],
          effects: { romanceDamola: 1, reputation: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd5_damola_after',
    'daniels_compound_night',
    [
      n(
        'Midnight. Smoke rising from twelve fires in the back of the compound. Damola, covered in pepper, arguing with Mrs. Daniels about the correct amount of crayfish in ofe owerri.',
      ),
      n('He is losing. He is loving it.'),
      say(
        'damola',
        'happy',
        "Ada. This woman is the first person in Nigeria who has ever corrected my seasoning and been right. I want to marry her. Don't tell her.",
      ),
    ],
    'dd5_knock',
  ),

  scene(
    'dd5_caterer',
    'daniels_compound_day',
    [
      n(
        'At three o\'clock, the caterer cancels. "A better offer." A party in Abuja. Booked by a company in Lekki.',
      ),
      n(
        "By seven, Mrs. Daniels has forty women from her church in the back of the compound with their own pots, their own firewood and opinions about everybody else's firewood.",
      ),
      say(
        'mrsdaniels',
        'normal',
        'In Enugu, we do not need Lekki. We have women.',
      ),
      n(
        'Your phone buzzes twice. Kelechi: "Heard about Enugu. Need anything?" Damola: "Heard about the caterer. Say the word."',
      ),
    ],
    [
      choice(
        'kelechi',
        'Tell Kelechi to come. You could use somebody who knows Enugu.',
        'dd5_knock',
        {
          then: [
            n(
              'He arrives on Friday morning with his entire family, because in Enugu, nobody arrives alone.',
            ),
          ],
          set: { heart: 1 },
          effects: { romanceKelechi: 2 },
        },
      ),
      choice(
        'damola',
        'Tell Damola to come. Forty women need one man to shout at.',
        'dd5_knock',
        {
          then: [
            n(
              'He drives through the night with two cooks and a goat. Mrs. Daniels shouts at him within five minutes. He has never been happier.',
            ),
          ],
          set: { heart: 2 },
          effects: { romanceDamola: 2 },
        },
      ),
      choice(
        'neither',
        'Tell them both no. You can do this. You are Ada Nwosu.',
        'dd5_knock',
        {
          then: [
            n(
              'You put the phone in your pocket and pick up a pot. Mrs. Daniels nods. That is better than any man.',
            ),
          ],
          effects: { reputation: 1, composure: 1 },
        },
      ),
    ],
  ),

  // ── The knocking ─────────────────────────────────────────────────────────
  scene(
    'dd5_knock',
    'daniels_compound_day',
    [
      n(
        'Friday, 10 a.m. Three cars stop at the gate of the Daniels compound. Nobody in the courtyard breathes.',
        { effect: 'pulse' },
      ),
      n(
        "Mrs. Daniels' letter worked. Or Sunday did: he sat outside Chief Kalu's gate in Independence Layout until the gate opened.",
        { condition: is('fatherPlan', 1) },
      ),
      n(
        'JJ called his father eleven times after you told him to. On the twelfth, his father picked up. They talked for two hours. JJ will not say what about.',
        { condition: is('fatherPlan', 2) },
      ),
      n(
        "Mama Uloma said she knew where all her husband's doors were. She was right.",
        { condition: is('fatherPlan', 3) },
      ),
      n(
        'Out of the first car: Chief Okechukwu Kalu, in a red cap and a black-and-gold isiagu, with a walking stick he does not need. Behind him, three of his kinsmen, and Mama Uloma in navy blue.',
      ),
      n(
        "They carry what the groom's people carry when they come to knock: kola nuts, a keg of palm wine, two bottles of schnapps and crates of malt and beer.",
      ),
      n(
        'JJ is standing by the mango tree in a borrowed white kaftan. Forty million followers. He looks about twelve years old.',
      ),
      say('jj', 'sad', 'Daddy.'),
      say('chiefkalu', 'normal', 'Chijioke.'),
      n('That is all. But Mama Uloma is already crying.'),
      n(
        "Inside, on the veranda, the Daniels umunna are waiting: Ifeoma's late father's brothers and cousins, in red caps, in a straight line of plastic chairs. In the middle, Uncle Obinna, Emeka's eldest brother, with a carved walking stick and an ivory horn.",
      ),
      n(
        "Beside him is an empty chair with Emeka's photograph on it. Before he sits, Uncle Obinna touches the frame.",
        { condition: is('emptyChair', 1) },
      ),
      n(
        'Chief Kalu\'s eldest kinsman stands up and clears his throat. "We were walking past your compound," he says, "and we saw a beautiful flower. We have come to ask if we may pluck it." It is the oldest line in Igboland. Everybody knows it. Everybody still smiles.',
      ),
      n('Uncle Obinna does not smile.'),
      say(
        'obinna',
        'normal',
        "Before we talk about flowers. I hear this young man has not entered his father's house for six years. So I will ask his father myself. Okechukwu: is he your son? Or is he a stranger you met on the road this morning?",
      ),
      n(
        'Silence. The kind of silence where you can hear a goat thinking. Every face on the veranda turns to Chief Kalu.',
      ),
    ],
    [
      choice(
        'kneel',
        'Catch JJ\'s eye across the courtyard, and mouth one word: "Kneel."',
        'dd5_knock_after',
        {
          then: [
            n(
              'JJ sees you. For one second, he does not understand. Then he does.',
            ),
            n(
              'He walks to the veranda in front of everybody and goes down on both knees in front of his father. In the red earth. In the white kaftan.',
            ),
            say(
              'jj',
              'sad',
              'Daddy, I left your house badly. I am sorry. I did not come here for the cameras. I came here for you.',
            ),
            n(
              "Chief Kalu looks down at him for a long time. Then he puts one hand on top of his son's head.",
            ),
            say(
              'chiefkalu',
              'sad',
              'Get up, Chijioke. Your knees are not for the floor.',
            ),
            say(
              'chiefkalu',
              'normal',
              'Obinna. He is my son. He has always been my son. I was only waiting for him to come home.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'wait',
        'Stay at the back. This is not your ceremony. Let the families speak.',
        'dd5_knock_after',
        {
          then: [
            n(
              'You stay by the gate with your clipboard. A planner can book chairs. She cannot answer that question.',
            ),
            n("Mama Uloma puts her hand on her husband's arm. Very lightly."),
            say(
              'chiefkalu',
              'normal',
              'He is my son. He has always been my son. I was only waiting for him to come home.',
            ),
            n(
              'JJ makes a sound you have never heard a grown man make. Ifeoma, watching from the window, puts her hand over her mouth.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd5_knock_after',
    'daniels_compound_day',
    [
      n(
        'Uncle Obinna breaks the kola nut himself, says the prayer in deep Igbo and passes the pieces down the line. The drinks are accepted. The knocking is done.',
      ),
      n(
        'Normally the bride price is a different visit, weeks later. But it is December, and everybody here has a plane to catch, so the two families agree to settle it the same afternoon.',
      ),
      n(
        "JJ's uncle reads out the list: wrappers and a headtie for Mrs. Daniels, tubers of yam, a goat, cartons of drinks, a box of clothes for the bride. Mrs. Daniels checks each item off on her own clipboard.",
      ),
      n(
        'Then the money for the bride price, in an envelope. Uncle Obinna opens it, takes out one thousand-naira note and gives the rest back.',
      ),
      say(
        'obinna',
        'normal',
        'We are not selling our daughter. We are taking a son.',
      ),
      n(
        'On Sunday, Ifeoma will carry the wine. And nobody on this veranda will refuse it.',
      ),
      n('Later, JJ finds you behind the bungalow, sitting on a crate of malt.'),
      say('jj', 'happy', 'Ada. My father said my name. My real name.'),
      say('ada', 'happy', 'I heard, Chijioke.'),
      say(
        'jj',
        'happy',
        "Don't. Only my mother is allowed to call me that. And him. Now.",
      ),
    ],
    'dd5_chioma_dress',
  ),

  // ── Chioma's night ────────────────────────────────────────────────────────
  wardrobe(
    'dd5_chioma_dress',
    'daniels_compound_night',
    [
      n(
        'Saturday, 7 p.m. One night before the Igba Nkwu. You are counting chairs for the ninth time when a shadow falls over your clipboard.',
      ),
      say(
        'tunde',
        'normal',
        'Chioma. There is a restaurant in the town. On a roof. It has a view.',
      ),
      say('chioma', 'confused', 'Okay?'),
      say(
        'tunde',
        'normal',
        'I am asking you to dinner. I am not good at asking. I practised in the van. JJ heard me. It was very bad.',
      ),
      n(
        'Behind him, in the van, JJ gives you two thumbs up through the window.',
      ),
      say(
        'chioma',
        'happy',
        'Give me twenty minutes. No. Thirty. No. Twenty-five.',
      ),
    ],
    {
      character: 'chioma',
      prompt: 'What will Chioma wear to dinner with Tunde?',
      options: [
        outfit('coral_wrap', 0, {
          effects: { romanceTunde: 1 },
          set: { chiomaLook: 1 },
        }),
        outfit('gold_two_piece', 15, {
          effects: { romanceTunde: 2 },
          set: { chiomaLook: 2 },
        }),
      ],
    },
    'dd5_dinner',
    { pov: 'chioma' },
  ),

  scene(
    'dd5_dinner',
    'enugu_rooftop_night',
    [
      n(
        'A rooftop in Independence Layout. Coal City lights below. Fairy lights above. Fish pepper soup between you, so hot it is a test.',
      ),
      n(
        'Tunde looks at you when you arrive and then looks at the table, very quickly, like the table has done something wrong.',
        {
          variants: [
            {
              condition: is('chiomaLook', 2),
              text: 'Tunde looks at you when you arrive. Every fairy light on the roof is in your gold sequins. He looks at the table, very quickly, like the table has done something wrong.',
            },
          ],
        },
      ),
      say('tunde', 'normal', 'You look... It is a nice... You are...'),
      say('chioma', 'happy', 'Take your time, Oga. Five sisters. I know.'),
      n(
        "He talks. Really talks. About Ogbomosho. His mother's amala. The day he decided to leave the army. How quiet it is when JJ is asleep.",
      ),
      say(
        'tunde',
        'normal',
        'You talk all the time. I thought it would make me tired. It does not make me tired.',
      ),
    ],
    [
      choice(
        'honest',
        '"You don\'t make me tired either. You make me... quiet. Nobody makes me quiet."',
        'dd5_prado',
        {
          then: [
            n(
              'He looks at you for a long time. Then he reaches across the pepper soup and moves a curl off your face, very carefully, like it is evidence.',
            ),
          ],
          effects: { romanceTunde: 1 },
        },
      ),
      choice(
        'joke',
        'Make a joke about his five sisters to save yourself from the moment.',
        'dd5_prado',
        {
          then: [
            say(
              'chioma',
              'happy',
              'So when I meet your five sisters, do I bring five gifts, or one big gift they must share?',
            ),
            say('tunde', 'normal', 'Five. They will compare.'),
            n(
              'Then he realises what he said. "When I meet." He does not take it back.',
            ),
          ],
          effects: { romanceTunde: 1, composure: 1 },
        },
      ),
    ],
    { pov: 'chioma' },
  ),

  scene(
    'dd5_prado',
    'enugu_rooftop_night',
    [
      n(
        '11 p.m. The street outside the restaurant is quiet. Too quiet for Enugu on a Saturday in December.',
      ),
      n('A black Prado is parked across the road with its lights off.', {
        effect: 'pulse',
      }),
      n(
        'Tunde has already seen it. He has been watching it since you sat down. His hand finds your elbow, very calm, and moves you behind him.',
        { condition: is('warnedTunde', 1) },
      ),
      n(
        'The doors open. Two men. One of them goes straight for your bag, the bag with your phone, the phone with the footage of Bolu and the white Range Rover.',
        { effect: 'shake' },
      ),
      n(
        "Tunde is between you before you can scream. It is over in four seconds. One man is on the ground. The other runs. There is a knife on the tarmac. And a long red line on Tunde's forearm.",
        {
          variants: [
            {
              condition: is('warnedTunde', 0),
              text: 'Tunde turns too late. You are knocked against the wall. Your phone hits the road. Then Tunde is there, and it is two men against one, and the one wins, but not before a knife opens his arm from the wrist to the elbow.',
            },
          ],
        },
      ),
    ],
    'dd5_clinic',
    { pov: 'chioma' },
  ),

  scene(
    'dd5_clinic',
    'enugu_clinic_night',
    [
      n(
        "A private clinic on Ogui Road. Midnight. A doctor sewing Tunde's arm as if she is mending a shirt.",
      ),
      n('Seven stitches.', {
        variants: [
          {
            condition: is('warnedTunde', 0),
            text: 'Twenty-two stitches. The doctor says, "You are lucky." Tunde says, "Yes." You want to hit him.',
          },
        ],
      }),
      say('chioma', 'angry', 'You stupid man. You stupid, stupid, brave man.'),
      say(
        'tunde',
        'normal',
        'In the army, they teach you to protect the mission.',
      ),
      say('chioma', 'sad', 'I am not a mission.'),
      say('tunde', 'normal', 'Tonight you were the only mission.'),
    ],
    [
      choice('kiss', 'Kiss him. Stitches and all.', 'dd5_dapo', {
        then: [
          n(
            'You kiss him. The doctor sighs and keeps sewing. Tunde, for once in his life, has absolutely nothing to count.',
          ),
        ],
        set: { chiomaKiss: 1 },
        effects: { romanceTunde: 2 },
      }),
      choice(
        'hand',
        'Hold his good hand and refuse to let go until the doctor finishes.',
        'dd5_dapo',
        {
          then: [
            n(
              'You hold his hand. He lets you. When the doctor finishes, he still does not let go. Neither do you.',
            ),
          ],
          effects: { romanceTunde: 1 },
        },
      ),
    ],
    { pov: 'chioma' },
  ),

  // ── Dapo ──────────────────────────────────────────────────────────────────
  scene(
    'dd5_dapo',
    'daniels_compound_night',
    [
      n(
        "1:30 a.m. Tunde's team caught the man who ran, at a police checkpoint on the Abakaliki road. His phone tells the whole story.",
      ),
      n(
        'A bank transfer on Thursday. Five hundred thousand naira. From D. ADEBAYO.',
        { effect: 'pulse' },
      ),
      say('chioma', 'shocked', "Dapo? Mummy's Dapo? Folder Dapo?"),
      n(
        'Mrs. Adebayo-Coker arrived in Enugu tonight, with Tolani, and with Dapo, who drove them. You call her. She is in the guest house across the courtyard. She puts you on speaker.',
      ),
      say('ada', 'normal', 'Ma. The man who attacked Chioma was paid by Dapo.'),
      n(
        "Through the phone: silence. Then a chair scraping. Then Dapo's voice, high and fast.",
      ),
      say(
        'dapo',
        'shocked',
        'Aunty, I can explain, it was only supposed to be the phone, nobody was supposed to...',
        { phone: true },
      ),
      say('mummy', 'angry', 'Explain clause 14, then. Explain fifty-one.', {
        phone: true,
      }),
      say(
        'dapo',
        'sad',
        'She said when she owned the company, I would run it. CEO. She said you would never notice. You never notice me, Aunty. Thirty-five years and you have never once noticed me.',
        { phone: true },
      ),
      say('mummy', 'normal', 'A job. You did all this for a job?', {
        phone: true,
      }),
      say(
        'dapo',
        'angry',
        "Not only the job. Simi showed me a letter. About Tolani. About who her father really was. If Tolani is not an Adebayo by blood, Uncle Babatunde's shares come back to the family. To the uncles. To me. It is the law of our people, Aunty. I only wanted what is ours.",
        { phone: true },
      ),
      n(
        'Through the phone, a silence so complete you can hear the fires crackling behind the guest house.',
      ),
      say(
        'mummy',
        'normal',
        "I notice you now. Give me my car keys. Get out of my family's business. Get a lawyer. A better one than you. You will need him, because you are going to lose.",
        { phone: true },
      ),
      say(
        'mummy',
        'normal',
        'Ada. Any paper Dapo ever made you sign is void. I will have it in writing by morning.',
        { phone: true, condition: is('signedDapo', 1) },
      ),
    ],
    'dd5_femi',
    { pov: 'ada' },
  ),

  // ── Femi ────────────────────────────────────────────────────────────────
  scene(
    'dd5_femi',
    'daniels_compound_night',
    [
      n(
        '2 a.m. Femi arrives in a taxi from the airport. He looks like he has not slept since October.',
      ),
      n(
        'Tolani comes out of the guest house in a wrapper and a T-shirt. She does not run to him. She stands by the mango tree with her arms crossed.',
      ),
      say(
        'femi',
        'sad',
        'Simi and I dated at UNILAG. Four years before I met you. It was over. I promise you it was over.',
      ),
      say(
        'femi',
        'sad',
        'In September, she called me. Her mother kept copies of everything from your house for twenty-eight years. Simi showed me one letter. Only one. She said if I paid her, the rest stayed in her drawer.',
      ),
      say(
        'femi',
        'sad',
        'Thirty million naira, Tola. Everything I saved. I was going to pay the last ten by Saturday.',
      ),
      say(
        'tolani',
        'angry',
        'What letter, Femi? What could be so bad you would lie to me since our wedding?',
      ),
      n(
        'Femi looks at the ground. Then he looks past Tolani, at the door of the guest house.',
      ),
      say(
        'femi',
        'sad',
        'It is about your father. I am sorry. It is not mine to tell.',
      ),
      say(
        'femi',
        'sad',
        'But it was never only Lagos Gist, Tola. If the wrong people in your family saw that letter, they could go to court and take everything your father left you. I could not let that happen. I did not know how to stop it without lying.',
      ),
      n(
        'In the doorway of the guest house, in the dark, Mrs. Adebayo-Coker is standing very still. She has heard every word.',
        { effect: 'pulse' },
      ),
      n(
        'Tolani turns and sees her mother. Then she turns to you. Of everybody in this courtyard, she turns to you.',
      ),
      say('tolani', 'sad', 'Ada. What do I do?'),
    ],
    [
      choice(
        'forgive',
        '"He lied to protect you, not to hurt you. That still counts for something."',
        'dd5_end',
        {
          then: [
            say(
              'ada',
              'normal',
              'Tolani, he lied. But he lied to protect you, not to hurt you. That is not nothing.',
            ),
            n(
              'Tolani looks at her husband for a long time. Then she uncrosses her arms. She does not hug him. But she lets him stand next to her.',
            ),
            say('tolani', 'sad', 'No more secrets, Femi. Not one. Not ever.'),
          ],
          set: { femi: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'mummy',
        '"Not him. Ask the person who can tell you. She\'s standing right there."',
        'dd5_end',
        {
          then: [
            say(
              'ada',
              'normal',
              'Not Femi, Tolani. The person who can tell you is standing in that doorway.',
            ),
            n(
              'Tolani turns. Mrs. Adebayo-Coker comes down the steps into the courtyard, slowly, barefoot, in her nightdress. Remi Adebayo-Coker, who has never once been seen without her shoes.',
            ),
            say(
              'mummy',
              'sad',
              'Not tonight, my darling. Tomorrow, at sunrise. I promise you. Tomorrow, before the wine.',
            ),
          ],
          set: { femi: 2 },
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd5_end',
    'daniels_compound_night',
    [
      n(
        '3 a.m. Eight hundred chairs. Twelve fires. One goat, still not aware. Nobody in the compound is asleep.',
      ),
      n('Across the road, a white Range Rover with its engine running.'),
      n(
        'Your phone buzzes. The unknown number. For the first time, it is not a warning.',
        { effect: 'pulse' },
      ),
      n('"I am coming. Regards."'),
    ],
    { chapterEnd: 'dd6_title' },
  ),
];
