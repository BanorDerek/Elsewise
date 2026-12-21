// Harmattan Homecoming — Chapter 4: Blood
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

export const chapter4: Scene[] = [
  titleCard('hh4_title', 'hospital_enugu', 'CHAPTER 4', 'BLOOD', 'hh4_test', {
    pov: 'adaku',
  }),

  scene(
    'hh4_test',
    'hospital_enugu',
    [
      n(
        'University of Nigeria Teaching Hospital, Ituku-Ozalla. A lab technician runs a cotton swab around the inside of your cheek and tells you to stop looking so worried.',
      ),
      n(
        "Your father is dead, so the test compares you with Nneka and Ike. Half-siblings share about a quarter of their DNA. You know that from second-year genetics. You never thought you'd need it.",
      ),
      n(
        "Nneka holds your hand while they do hers. She doesn't need to. She does it anyway.",
      ),
      n(
        "In the corridor, a man in a suit is talking to the lab manager, low and friendly. Greenrock's lawyer. You'd know that cufflink anywhere now.",
      ),
    ],
    [
      choice('tell_nneka', 'Tell Nneka what you saw.', 'hh4_job', {
        effects: { family: 1 },
        set: { sawLawyer: 1 },
      }),
      choice(
        'confront_lawyer',
        'Walk up to them. "Is there a problem with my test?"',
        'hh4_job',
        { effects: { resolve: 2 }, set: { sawLawyer: 1 } },
      ),
    ],
  ),

  scene(
    'hh4_job',
    'father_study_lamp',
    [
      n('That night, an email from Atlanta. Subject: "Your position."', {
        variants: [
          {
            condition: is('stayHome', 1),
            text: 'That night, an email from Atlanta. Subject: "Exit paperwork." You resigned three weeks ago. It still makes your stomach drop to read it.',
          },
        ],
      }),
      n(
        "\"Nneka, we've held your line as long as we can. If you can't confirm a return date by Friday, we'll have to fill it. We'd hate to lose you. — Denise.\"",
        { condition: is('stayHome', 0) },
      ),
      n(
        'Twelve years of nursing. A flat in Decatur with your name on the lease. A life you built from nothing, alone.',
      ),
    ],
    [
      choice(
        'resign',
        'Write back. "Thank you for everything. I\'m staying home."',
        'hh4_fire',
        {
          then: [
            n(
              "You type it and press send before you can change your mind. Twelve years. One sentence. Then you sit in your father's chair and cry, and you don't know which part you are crying for.",
            ),
          ],
          effects: { roots: 2 },
          set: { stayHome: 1 },
          condition: is('stayHome', 0),
        },
      ),
      choice(
        'return_date',
        'Give them a date. Six weeks from now.',
        'hh4_fire',
        {
          then: [
            n(
              'Six weeks from now. You put it in your calendar like an appointment you might not keep.',
            ),
          ],
          effects: { resolve: 1 },
          condition: is('stayHome', 0),
        },
      ),
      choice('not_tonight', 'Close the laptop. Not tonight.', 'hh4_fire', {
        then: [
          n(
            "You close the laptop. Not tonight. Tonight you are your father's daughter, not anybody's employee.",
          ),
        ],
        effects: { roots: 1 },
      }),
    ],
    { pov: 'nneka' },
  ),

  scene(
    'hh4_fire',
    'ugwu_oma_night_fire',
    [
      n("2 a.m. The church bell in Amaeze is ringing, and it isn't Sunday."),
      n(
        'The yam barns on the eastern slope of Ugwu Ọma are burning. Six of them. A season of harvest, stacked and drying, going up in orange sheets against the dark.',
        { effect: 'shake' },
      ),
      n(
        'Nobody is hurt. Everyone is there: farmers with buckets, Ike with a hose from the borehole, Chidi in pyjamas, Adaku passing water hand to hand in a line of strangers who are, she is finding out, her neighbours.',
      ),
      n(
        'On the road below, a truck with its lights off is reversing fast. A green logo on the door. Greenrock.',
      ),
    ],
    [
      choice(
        'police',
        "Get the truck's number. Report it in Enugu tomorrow.",
        'hh4_results',
        {
          then: [
            n(
              'You write the number on your arm in biro, because there is no paper. Tomorrow you will take it to Enugu. Tonight you pass buckets.',
            ),
          ],
          effects: { resolve: 1 },
        },
      ),
      choice(
        'rally',
        'Climb onto a water drum and speak to everyone. "This is what they\'ll do to all of us."',
        'hh4_results',
        {
          then: [
            n(
              'You climb onto a water drum, soot on your face, and speak to everyone in the light of the burning barns. "This is what they will do to all of us." When you climb down, the farmers are not just angry. They are together.',
            ),
          ],
          effects: { roots: 2, family: 1 },
          set: { rallied: 1 },
        },
      ),
      gemChoice(
        'film',
        'Film the truck, the logo, the plate, the barns, everything, and send it to Chidi.',
        'hh4_results',
        15,
        { effects: { resolve: 2 }, set: { fireEvidence: 1 } },
      ),
    ],
  ),

  scene(
    'hh4_results',
    'igwe_palace',
    [
      n(
        "Two weeks later. The Igwe's palace. The envelope is opened in front of everyone.",
      ),
      n(
        'Chidi stops the reading before it starts. He has a second envelope: the same lab, the same samples, re-tested at a private lab in Lagos at his own expense.',
        { condition: is('sawLawyer', 1) },
      ),
      say(
        'chidi',
        'angry',
        'Your Highness. The palace copy says "no relation." The independent test says 99.9 per cent half-siblings. One of these was paid for by Greenrock Minerals.',
        { condition: is('sawLawyer', 1) },
      ),
      n(
        "The palace copy says Adaku is Emeka Okonkwo's daughter. 99.9 per cent. Somebody's bribe didn't work, or somebody didn't take it.",
        { condition: is('sawLawyer', 0) },
      ),
      n('The Igwe looks at Uncle Obiora for a very long time.'),
      n(
        '"The matter of the girl is closed. She is Emeka\'s daughter. She is Amaeze\'s daughter. Let anyone who disagrees say so now, to my face."',
      ),
      n('Nobody does.'),
    ],
    'hh4_end',
  ),

  scene(
    'hh4_end',
    'compound_evening_veranda',
    [
      n('That evening, an embossed card arrives. Heavy paper, gold edges.'),
      n(
        '"Greenrock Minerals requests the pleasure of the company of Miss Nneka Okonkwo and Miss Adaku Okonkwo for dinner at Nike Lake Resort, Enugu. Friday, 7 p.m. A conversation about the future."',
      ),
      say('adaku', 'normal', 'Okonkwo. They wrote my name as Okonkwo.'),
      n("She says it like she's trying it on. It fits."),
    ],
    { chapterEnd: 'hh5_title' },
  ),
];
