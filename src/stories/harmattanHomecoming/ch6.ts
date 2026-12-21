// Harmattan Homecoming — Chapter 6: New Yam
import { Scene } from '../../engine/types';
import {
  all,
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter6: Scene[] = [
  titleCard(
    'hh6_title',
    'new_yam_festival',
    'CHAPTER 6',
    'NEW YAM',
    'hh6_festival',
    { pov: 'nneka' },
  ),

  scene(
    'hh6_festival',
    'new_yam_festival',
    [
      n(
        'The Iri Ji. The New Yam festival. The village square at Amaeze, packed from the church to the market.',
      ),
      n(
        "Masquerades in raffia and mirrors dancing between the crowds. Drummers. Children on their fathers' shoulders. Pyramids of yams on palm fronds, the first of the harvest, which nobody may eat until the Igwe has blessed them.",
      ),
      n(
        'The Igwe sits under a red canopy in a beaded crown. On his left, Engineer Okoro and three Greenrock men in suits, sweating. On his right, the Okonkwos. All of them. Mama. Ike. Adaku. You.',
      ),
      n('Uncle Obiora is sitting with your family, not with Greenrock.', {
        condition: is('uncleTurned', 1),
      }),
      n(
        "Okoro speaks first. Twelve billion naira. New houses. A clinic. A road. People murmur. It's a good speech. You'd probably vote for him.",
      ),
      n('Then the Igwe turns to you. "Daughter of Emeka. Speak."'),
    ],
    [
      choice(
        'papa',
        'Speak about Papa. Thirty-seven years of saying no, and why.',
        'hh6_adaku',
        {
          then: [
            n(
              'You speak about Papa. Thirty-seven years of saying no, to money that would have made him the richest man in the state, so that four hundred families could keep farming. When you finish, nobody claps. They are too quiet.',
            ),
          ],
          effects: { roots: 2 },
        },
      ),
      choice(
        'farms',
        'Speak about Nne Ugo, and the six yam barns, and the trucks with their lights off.',
        'hh6_adaku',
        {
          then: [
            n(
              'You speak about Nne Ugo, and the six yam barns, and the truck with its lights off reversing down the hill at 2 a.m. A green logo on the door. Every head in the square turns to Engineer Okoro.',
            ),
          ],
          effects: { resolve: 2 },
          condition: atLeast('roots', 4),
        },
      ),
      gemChoice(
        'coop_speech',
        'Hold up Adaku\'s plan. "The hill should belong to the people who live on it. All of them."',
        'hh6_adaku',
        20,
        {
          then: [
            n(
              'You hold up Adaku\'s plan. Eleven pages, then forty. "The hill should belong to the people who live on it. All of them." Behind you, Adaku is mouthing every word.',
            ),
          ],
          effects: { roots: 2, family: 2 },
          condition: atLeast('coop', 1),
        },
      ),
    ],
  ),

  scene(
    'hh6_adaku',
    'new_yam_festival',
    [
      n('The Igwe raises his staff. Silence across the square.'),
      n(
        '"In this village, the first yam of the harvest is broken by the eldest of the house. Emeka Okonkwo\'s house has a new member."',
      ),
      n(
        'He is looking at you. You. The girl from Nsukka who was told for twenty-four years never to come here.',
        { effect: 'pulse' },
      ),
      n("Nneka's hand finds your back. Pushes, very gently."),
    ],
    [
      choice('break_yam', 'Step forward and break the yam.', 'hh6_decision', {
        then: [
          n(
            'You step forward and lift the first yam. Your hands are shaking. You break it clean, in one movement, the way your mother broke bread on Sundays.',
          ),
        ],
        effects: { family: 2, roots: 1 },
        set: { sisters: 4 },
      }),
      choice(
        'with_nneka',
        "Take Nneka's hand. Break it together.",
        'hh6_decision',
        {
          then: [
            n(
              "You take Nneka's hand and pull her forward with you. Two hands on one yam. You break it together.",
            ),
          ],
          effects: { family: 3 },
          set: { sisters: 4 },
        },
      ),
    ],
    { pov: 'adaku' },
  ),

  scene(
    'hh6_decision',
    'new_yam_festival',
    [
      n(
        'The yam breaks clean. The square erupts. The masquerades go wild. Somewhere, a woman is ululating so loudly the drummers stop to laugh.',
      ),
      n(
        'The Igwe holds up a hand. "The hill is the Okonkwo daughters\' to decide. Decide, and the village will stand with you."',
      ),
      n(
        "Your sister looks at you. Chidi, in the crowd, looks at you. Mama looks at the sky, the way she does when she's talking to Papa.",
      ),
    ],
    [
      choice(
        'coop',
        "The cooperative. The hill belongs to the people who live on it, and you'll both run it.",
        'hh6_end_sisters',
        { condition: atLeast('family', 6) },
      ),
      choice(
        'court',
        'Take Greenrock to court for the fire and the forgery, and win the hill for good.',
        'hh6_end_case',
        { condition: atLeast('resolve', 5) },
      ),
      choice(
        'home',
        'Stay. All of it: the hill, the village, Chidi. Home for good.',
        'hh6_end_home',
        { condition: all(atLeast('chidi', 5), is('stayHome', 1)) },
      ),
      choice(
        'return',
        "Leave the hill in Adaku's hands and fly back to Atlanta. You'll come every Christmas.",
        'hh6_end_return',
      ),
    ],
    { pov: 'nneka' },
  ),

  scene(
    'hh6_end_sisters',
    'ugwu_oma_hill',
    [
      n(
        'A year later. Ugwu Ọma Community Minerals Cooperative has four hundred and twelve members, one geologist, and two directors who argue about everything.',
      ),
      n(
        'The cassava still grows on top of the hill. The money stays in the valley. Nne Ugo got a new yam barn with a tin roof and a plaque with her name on it, which she pretends to hate.',
      ),
      n(
        'On Sundays, you and Adaku walk up the hill together and count the stars, like your father did.',
      ),
    ],
    { ending: 'two-daughters' },
  ),

  scene(
    'hh6_end_case',
    'enugu_courthouse',
    [
      n(
        'Eighteen months later. The Federal High Court, Enugu. Chidi stands up, adjusts his glasses, and says "My Lord" for the last time in Okonkwo v. Greenrock Minerals.',
      ),
      n(
        "Forgery. Arson. Bribery of a medical laboratory. Greenrock's licence is revoked. Engineer Okoro's watch doesn't help him at all.",
      ),
      n(
        "On the courthouse steps, Adaku hugs you so hard your gele falls off. Mama picks it up and puts it back on your head, crooked, and doesn't fix it.",
      ),
    ],
    { ending: 'the-case' },
  ),

  scene(
    'hh6_end_home',
    'mango_tree_dusk',
    [
      n(
        'Harmattan again, a year later. The haze, the pale sun, the dust soft as smoke.',
      ),
      n(
        'You married Chidi under the mango tree, because where else. N.O. and C.N., 2004, healed over in the bark above your heads.',
      ),
      n(
        'You run the clinic at Amaeze now. Adaku runs the cooperative. Ike runs, mostly, from Mama, who has opinions about his girlfriend.',
      ),
      n(
        'You came home to bury your father. You stayed to bring something back to life.',
      ),
    ],
    { ending: 'home-for-good' },
  ),

  scene(
    'hh6_end_return',
    'enugu_airport_harmattan',
    [
      n(
        "Akanu Ibiam Airport. The harmattan is lifting again. Adaku drives you this time, in Papa's old Peugeot, which she has somehow made run.",
      ),
      say(
        'adaku',
        'happy',
        'Christmas. You promised. And Easter. And every time I call you crying about the cooperative.',
      ),
      say('nneka', 'happy', 'Every time.'),
      n(
        "On the plane, you look down at the brown hills of Enugu and, for the first time in six years, leaving doesn't feel like running. It feels like going to work, and knowing where home is.",
      ),
    ],
    { ending: 'the-return-flight' },
  ),
];
