// Harmattan Homecoming — Chapter 2: What Lies Under the Hill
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
    'hh2_title',
    'nsukka_room',
    'CHAPTER 2',
    'WHAT LIES UNDER THE HILL',
    'hh2_adaku',
    { pov: 'adaku' },
  ),

  scene(
    'hh2_adaku',
    'nsukka_room',
    [
      n(
        "Nsukka. Your mother's two rooms behind the university, still smelling of her camphor and her Bibles.",
      ),
      n(
        "You haven't packed anything since the burial. You've just sat here, on the edge of her bed, holding things.",
      ),
      n(
        'Under the mattress, in a plastic folder, you find two things she never showed you.',
      ),
      n(
        'The first: a letter in Papa\'s headmaster handwriting, sealed. "For Nneka and Adaku. To be read together."',
      ),
      n(
        'The second: a report, bound, yellowed, 1987. "Preliminary Mineral Survey, Ugwu Ọma, Udi Highlands." You\'re a final-year geology student. You read the summary three times to be sure.',
        { effect: 'pulse' },
      ),
      n(
        '"Pegmatite intrusions with significant spodumene content." Lithium. The metal in every phone battery on earth. Under your father\'s hill.',
      ),
    ],
    [
      choice('call_nneka', 'Call Nneka right now.', 'hh2_nneka', {
        effects: { family: 1 },
        set: { sisters: 1 },
      }),
      gemChoice(
        'samples',
        'Take your rock hammer to the hill first. Be sure before you say anything.',
        'hh2_nneka',
        12,
        { effects: { resolve: 1 }, set: { samples: 1 } },
      ),
    ],
  ),

  scene(
    'hh2_nneka',
    'compound_evening_veranda',
    [n("That same night, your phone lights up with your sister's name.")],
    {
      branches: [branch(is('path', 3), 'hh2_atlanta')],
      otherwise: 'hh2_home',
    },
    { pov: 'nneka' },
  ),

  scene(
    'hh2_atlanta',
    'atlanta_icu',
    [
      n(
        'Atlanta. Grady Memorial, 4 a.m. Bed 12 is crashing and you are doing compressions while a resident reads the protocol out loud too slowly.',
      ),
      n(
        'Your phone buzzes in your scrub pocket. Eleven times. When bed 12 is stable, you look.',
      ),
      n(
        'Photos from Adaku. A sealed letter in Papa\'s handwriting. A geology report. And a message: "I\'m not asking for anything. I just think you should know what Uncle knows."',
      ),
      n(
        'You stand in the hospital stairwell and read "lithium" on a phone screen and think about the Lagos buyers and the surveyor\'s tripod at the gate.',
      ),
    ],
    [
      choice(
        'quit',
        "Walk into your manager's office and resign. You're going home.",
        'hh2_letter',
        {
          then: [
            n(
              "You walk into your manager's office still wearing your scrubs. Ten minutes later you walk out without a job and with a plane ticket on your phone. Your hands are shaking. You feel lighter than you have in six years.",
            ),
          ],
          effects: { roots: 2, resolve: 1 },
          set: { stayHome: 1 },
        },
      ),
      choice(
        'leave_unpaid',
        'Ask for six weeks unpaid. Keep the door open.',
        'hh2_letter',
        {
          then: [
            n(
              'Six weeks, unpaid. Denise signs it with a sigh and a hug. "Keep the door open, honey," she says. "Just don\'t forget where it is."',
            ),
          ],
          effects: { roots: 1 },
        },
      ),
    ],
  ),

  scene(
    'hh2_home',
    'compound_evening_veranda',
    [
      n(
        "Three days after Uncle's convoy at the gate. The surveyor's pegs are still in the ground on the hill. Nobody has pulled them out.",
        {
          variants: [
            {
              condition: is('path', 2),
              text: 'Three days after Chidi filed the papers. Uncle Obiora has stopped coming to the compound, which is worse than when he came every day.',
            },
          ],
        },
      ),
      n('Adaku calls. Her voice is shaking.'),
      say(
        'adaku',
        'normal',
        "Nneka. I found something in my mother's room. I'm getting the bus. Don't tell Uncle.",
        { phone: true },
      ),
    ],
    'hh2_letter',
  ),

  scene(
    'hh2_letter',
    'father_study_lamp',
    [
      n(
        "Papa's study. Two daughters, one lamp, one letter. You open it together, one edge each.",
      ),
      n(
        '"My daughters. If you are reading this together, then something good has finally come from my mistakes."',
      ),
      n(
        '"In 1987 a company told me what is under Ugwu Ọma. They offered me more money than our village has seen in a hundred years. To dig, they needed the farms of Amaeze, Umuezi and Ogbu. Four hundred families. I said no. I have said no every year since."',
      ),
      n(
        '"I left the hill to Adaku because Obiora would never think to fight a girl he does not know exists. Forgive me for using you as a hiding place, my daughter. You were always more than that."',
      ),
      n('"Protect the farms. Protect each other. — Papa."'),
    ],
    [
      choice('hug_adaku', 'Put your arms around your sister.', 'hh2_hill', {
        then: [
          n(
            'You put your arms around your sister. She stiffens for a second, then holds on so hard you both nearly fall off the chair.',
          ),
        ],
        effects: { family: 2 },
        set: { sisters: 2 },
      }),
      choice(
        'hard_question',
        '"He used you. He used all of us. And we\'re supposed to clean it up?"',
        'hh2_hill',
        {
          then: [
            say(
              'nneka',
              'angry',
              "He used you. He used all of us. And now we're supposed to clean it up?",
            ),
            say(
              'adaku',
              'sad',
              "Yes. But he also trusted us to. I think that's the only apology he knew how to give.",
            ),
          ],
          effects: { resolve: 2 },
        },
      ),
    ],
  ),

  scene(
    'hh2_hill',
    'ugwu_oma_hill',
    [
      n(
        'Ugwu Ọma. Red earth, palm trees, cassava in neat rows, women bent over yam mounds in the pale harmattan sun. Pink survey pegs marching straight through all of it.',
      ),
      n(
        'Adaku crouches by an outcrop and taps it with a hammer. Pale, glassy crystals as long as your finger.',
      ),
      say(
        'adaku',
        'happy',
        "Spodumene. That's the lithium. Papa wasn't exaggerating; this whole ridge is a battery.",
        { condition: is('samples', 1) },
      ),
      say(
        'adaku',
        'normal',
        "Spodumene. I think. I'd need a lab. But I think.",
        { condition: is('samples', 0) },
      ),
      n(
        'An old woman straightens up from her yam mound and comes over, wiping her hands. Nne Ugo. She taught you to make abacha when you were six.',
      ),
      n(
        '"The surveyors say we will all be moved. To a nice new place, they say. Near the road. My mother is buried here, Nneka. My husband."',
      ),
    ],
    [
      choice(
        'promise',
        '"Nobody is moving you, Nne. I promise you that."',
        'hh2_chidi',
        {
          then: [
            say(
              'nneka',
              'normal',
              'Nobody is moving you, Nne. I promise you that.',
            ),
            n(
              'Nne Ugo holds your face in her rough hands, the way she did when you were six and burnt the abacha.',
            ),
          ],
          effects: { roots: 2, family: 1 },
          set: { promisedFarms: 1 },
        },
      ),
      choice(
        'honest',
        '"I don\'t know yet, Nne. But I won\'t lie to you."',
        'hh2_chidi',
        {
          then: [
            say(
              'nneka',
              'normal',
              "I don't know yet, Nne. But I won't lie to you.",
            ),
            say(
              'nneka',
              'normal',
              "And I won't let anybody else lie to you either.",
            ),
            n('Nne Ugo nods slowly. "That is a start," she says.'),
          ],
          effects: { resolve: 1, roots: 1 },
        },
      ),
    ],
  ),

  scene(
    'hh2_chidi',
    'compound_evening_veranda',
    [
      n(
        'Chidi arrives at dusk with a folder, as always, and a bag of oranges, as always.',
      ),
      say(
        'chidi',
        'normal',
        'The Lagos buyers are a company called Greenrock Minerals. Registered in Lagos, money from abroad. Last month they filed a "family consent" with the State Ministry of Mines. Every Okonkwo adult agreeing to sell.',
      ),
      say(
        'chidi',
        'sad',
        'Your signature is on it, Nneka. The paper you signed under the ube tree. He attached it.',
        { condition: is('signedPaper', 1) },
      ),
      say(
        'chidi',
        'angry',
        "Your signature is on it, Nneka. Except you never signed anything. It's forged.",
        { condition: is('signedPaper', 0) },
      ),
    ],
    [
      choice(
        'fight',
        '"Then we fight it. In court, in the umunna, everywhere."',
        'hh2_end',
        {
          then: [
            say(
              'nneka',
              'normal',
              'Then we fight it. In court, in the umunna, everywhere.',
            ),
            say(
              'chidi',
              'happy',
              "I was hoping you'd say that. I already started the paperwork.",
            ),
          ],
          effects: { resolve: 1, chidi: 1 },
          set: { chidiLawyer: 1 },
        },
      ),
      choice(
        'talk_uncle',
        '"Let me talk to Uncle first. Family to family."',
        'hh2_end',
        {
          then: [
            say(
              'nneka',
              'normal',
              'Let me talk to Uncle first. Family to family.',
            ),
            say(
              'chidi',
              'sad',
              "Talk to him. But don't sign anything. Don't drink anything he pours. I'm only half joking.",
            ),
          ],
          effects: { family: 1 },
        },
      ),
    ],
  ),

  scene(
    'hh2_end',
    'compound_evening_veranda',
    [
      n("Near midnight, Ike calls. He's whispering."),
      say(
        'ike',
        'sad',
        "Nneka. I'm at Uncle's house. I came to give him back his two million. I didn't have it all, but I came.",
        { phone: true, condition: is('recordedUncle', 1) },
      ),
      say(
        'ike',
        'sad',
        "Nneka. I'm at Uncle's house. I came to tell him I'm out. I don't want his money.",
        { phone: true, condition: is('recordedUncle', 0) },
      ),
      say(
        'ike',
        'shocked',
        'There\'s a man here from Greenrock. I heard them. He said if Adaku doesn\'t sign by Sunday, "the company will handle the problem."',
        { phone: true },
      ),
      say(
        'ike',
        'sad',
        "Uncle didn't say anything. He just poured him another drink.",
        { phone: true },
      ),
    ],
    { chapterEnd: 'hh3_title' },
  ),
];
