// The Fourth Floor — Chapter 6: Daylight
import { Scene } from '../../engine/types';
import { choice, is, atLeast, n, say, scene, titleCard } from '../dsl';

export const chapter6: Scene[] = [
  titleCard(
    'ff6_title',
    'third_mainland_morning',
    'CHAPTER 6',
    'DAYLIGHT',
    'ff6_stairs',
    { pov: 'zainab' },
  ),

  scene(
    'ff6_stairs',
    'stairwell_emergency_red',
    [
      n(
        'Pitch dark. The emergency lights flicker on, red, one floor at a time.',
      ),
      n(
        "Footsteps above you. Footsteps below you. Tobi's voice somewhere: \"It's me! It's me! Don't hit me, I'm already hit!\"",
      ),
      n(
        'A hand grabs your wrist on the third-floor landing. Warm. Steady. You know that hand. It used to stick notes on your monitor that said "Zee, eat lunch."',
      ),
      say('funmi', 'normal', "Keep going. Don't stop. I've got you."),
      n(
        "The lobby. Baba Sule has locked the front doors with Martins's bodyguards on the wrong side of them, and is sitting calmly at the desk with his torch, like a man on an ordinary shift.",
      ),
      say('sule', 'happy', 'Power cut, sirs. Very sorry. Lagos.'),
    ],
    'ff6_dawn',
  ),

  scene(
    'ff6_dawn',
    'third_mainland_morning',
    [
      n(
        '5:40 a.m. The Third Mainland Bridge. The lagoon silver again, exactly like the morning this started.',
      ),
      n(
        "Halima drives. Funmi sits in the back with Tobi asleep on her shoulder. You hold the drive in both hands like it's alive.",
      ),
      n(
        'Forty billion naira. Every deposit, every agent, every shell company, every name. Including a Deputy Director of the Financial Crimes Unit.',
        { condition: atLeast('evidence', 6) },
      ),
      say('funmi', 'normal', 'So. What do we do with it, Head of Risk?', {
        condition: is('headOfRisk', 1),
      }),
      say(
        'funmi',
        'normal',
        "So. What do we do with it, Zee? It's your call. You earned it.",
        { condition: is('headOfRisk', 0) },
      ),
    ],
    [
      choice(
        'court',
        "Take it to a judge and the press at the same time. Halima's way, done right.",
        'ff6_end_whistle',
      ),
      choice(
        'inside',
        'Give Obiano his deal. He testifies, PayVault survives, and you clean it from the inside.',
        'ff6_end_inside',
        { condition: is('obianoDeal', 1) },
      ),
      choice(
        'leak',
        'Publish everything. All of it. At 3:14 tonight.',
        'ff6_end_leak',
        { condition: atLeast('evidence', 7) },
      ),
    ],
  ),

  scene(
    'ff6_end_whistle',
    'fcu_office',
    [
      n(
        'By 9 a.m., the drive is in front of a Federal High Court judge, a copy is with three newspapers, and a fourth copy is in a safe deposit box in Abuja that only Halima knows about.',
      ),
      n(
        'By noon, Kayode Martins has suspended his campaign "for personal reasons."',
      ),
      n(
        'By evening, the Deputy Director of the Financial Crimes Unit has been arrested at Murtala Muhammed Airport with a one-way ticket to Dubai.',
        { condition: is('sawLanyard', 1) },
      ),
      say(
        'halima',
        'happy',
        "You're going to be in court for about three years. I'm sorry. And thank you.",
      ),
      say('funmi', 'happy', 'Eat lunch, Zee. Every day. For three years.'),
    ],
    { ending: 'the-whistleblower' },
  ),

  scene(
    'ff6_end_inside',
    'payvault_open_office',
    [
      n(
        'Three months later. Chukwuma Obiano testifies for nine days. His children watch from London.',
      ),
      n(
        'PayVault survives, barely: new board, new auditors, and a new Head of Risk who is twenty-six and audits the dormant pool every night at 3:14 for fun.',
      ),
      n(
        'Funmi comes back as Chief Risk Officer. Her plant is back on her desk. So is a sticky note on yours: "Zee, eat lunch."',
      ),
      n(
        'Tobi asks you out properly, on a real date, in daylight. You say yes.',
        { condition: atLeast('trustTobi', 5) },
      ),
    ],
    { ending: 'the-insider' },
  ),

  scene(
    'ff6_end_leak',
    'yaba_flat_night',
    [
      n(
        '3:14 a.m. You, Funmi, Tobi and Halima around your kitchen table with four laptops and a pot of tea.',
      ),
      n(
        'Three hundred and twelve dormant accounts. Every deposit. Every agent. Every name. A searchable website, mirrored on eleven servers in six countries.',
      ),
      n(
        "You press publish together. All four hands on the trackpad. It's very silly. You do it anyway.",
      ),
      n(
        'By sunrise it has been read four million times. By noon, Martins has resigned, the Deputy Director has fled, and there are crowds outside PayVault Tower demanding their money.',
      ),
      n(
        'You were never going to be able to unpublish it. That was the whole point.',
      ),
    ],
    { ending: 'the-leak' },
  ),
];
