// The Fourth Floor — Chapter 5: The Final Pour
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  powerChoice,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter5: Scene[] = [
  titleCard(
    'ff5_title',
    'fourth_floor_server_room',
    'CHAPTER 5',
    'THE FINAL POUR',
    'ff5_in',
    { pov: 'zainab' },
  ),

  scene(
    'ff5_in',
    'payvault_side_gate_night',
    [
      n(
        '2:47 a.m. The loading bay door opens before you knock. Baba Sule, torch under his arm, nods once. "Go, my daughter. God is awake."',
      ),
      n(
        'The service stairs. Twelve floors to the fourth. Tobi climbs beside you with a laptop bag and a face that is still purple around one eye.',
      ),
      say(
        'tobi',
        'normal',
        "For the record, this is the worst date I've ever been on.",
      ),
      say('zainab', 'happy', "This isn't a date."),
      say('tobi', 'happy', "Then it's the worst not-date I've ever been on."),
    ],
    'ff5_fourth',
  ),

  scene(
    'ff5_fourth',
    'fourth_floor_server_room',
    [
      n(
        '3:00. Tobi plugs into the rack. The camera feed on his screen freezes on an empty corridor. "Loop\'s running. Sixteen minutes, maybe seventeen."',
      ),
      n(
        '3:14. Every server on the floor brightens at once. The final pour. On the screen in the frosted-glass office: a ledger, opening line by line. Forty billion naira, moving.',
        { effect: 'pulse' },
      ),
      n('You plug in the drive. COPYING: 2%.'),
      n(
        '3:16. The lift chimes. Someone is coming up. Not one person. Several.',
        { effect: 'shake' },
      ),
    ],
    [
      choice('hide', 'Pull the drive. Hide behind the racks.', 'ff5_funmi', {
        then: [
          n(
            'You pull the drive at 6% and dive behind the racks. You can hear your own heartbeat over the servers.',
          ),
        ],
        effects: { suspicion: -1 },
      }),
      choice(
        'keep_copying',
        'Leave the drive in. Hide, and pray the copy finishes.',
        'ff5_funmi',
        {
          then: [
            n(
              'You leave the drive blinking and press yourself into the gap behind the racks. 9%. 11%. Footsteps.',
            ),
          ],
          effects: { evidence: 2, nerve: 1 },
          set: { copying: 1 },
        },
      ),
    ],
  ),

  scene(
    'ff5_funmi',
    'stakeout_car_night',
    [
      n(
        "Outside, in Halima's car. A convoy turns off Ozumba Mbadiwe and stops at the front entrance. Three black SUVs.",
      ),
      n(
        'Kayode Martins gets out of the middle one. Shorter than his billboard. Laughing at something on his phone.',
      ),
      n('Behind the convoy, a white Hilux with no plates.', {
        condition: is('sawLanyard', 1),
      }),
      say('halima', 'angry', "That's my Deputy Director's car.", {
        condition: is('sawLanyard', 1),
      }),
      say('halima', 'sad', "They're early. They're never early."),
    ],
    [
      choice(
        'warn',
        'Call Zee. Two rings, hang up. The signal for "get out."',
        'ff5_confront',
        {
          then: [
            n(
              "Two rings. Hang up. Twelve floors up, Zee's phone buzzes twice against her hip.",
            ),
          ],
          effects: { nerve: 1 },
        },
      ),
      choice('go_in', "Get out of the car. You're going in.", 'ff5_confront', {
        set: { funmiIn: 1 },
        effects: { nerve: 2 },
      }),
      gemChoice(
        'film',
        'Film the convoy, plates, faces, the Hilux. Live, to a cloud folder only Halima can open.',
        'ff5_confront',
        15,
        {
          then: [
            n(
              "You hold the phone against the window and film everything: plates, faces, the white Hilux. Every second goes straight to Halima's cloud folder.",
            ),
          ],
          effects: { evidence: 3 },
        },
      ),
    ],
    { pov: 'funmi' },
  ),

  scene(
    'ff5_confront',
    'fourth_floor_server_room',
    [
      n(
        'They walk into the server floor like they own it, because they do. Martins. Obiano, grey-faced. Two bodyguards.',
      ),
      n(
        'From behind the racks you can see the frosted glass, the open ledger, and your drive, still blinking in the port. COPYING: 61%.',
        { condition: is('copying', 1) },
      ),
      n(
        'One of the bodyguards stops. He looks at the camera on the ceiling, then at the laptop on the corridor feed. "Sir. The cameras are frozen."',
      ),
      say('obiano', 'normal', 'Old system. It does that.'),
      n("He's covering for you.", { condition: is('obianoDeal', 1) }),
      n('Martins turns slowly toward the racks.'),
      n(
        '"Miss Bello," he says, pleasantly, as if greeting you at a fundraiser. "Come out. Let\'s talk like adults."',
        { effect: 'pulse' },
      ),
    ],
    [
      powerChoice(
        'talk',
        'Step out and bluff. Tell him the EFCC already has a copy.',
        'ff5_bluff',
        'nerve',
        4,
        { effects: { evidence: 2, suspicion: -1 }, set: { escape: 1 } },
      ),
      choice('run', 'Grab the drive and run for the stairs.', 'ff5_run', {
        effects: { suspicion: 2 },
        set: { escape: 2 },
      }),
      gemChoice(
        'fire_alarm',
        'Hit the fire alarm on the wall beside you. Every floor. Every sprinkler.',
        'ff5_end',
        20,
        { effects: { evidence: 1, suspicion: -2 }, set: { escape: 3 } },
      ),
    ],
    { pov: 'zainab' },
  ),

  scene(
    'ff5_bluff',
    'fourth_floor_server_room',
    [
      n(
        'You step out from behind the racks. Your hands are shaking. Your voice, somehow, is not.',
      ),
      say(
        'zainab',
        'normal',
        "Good evening, Mr. Martins. Before your friends do anything, you should know the EFCC got a copy of that ledger at 11:52. Timestamped. If I don't walk out of this building, it goes public at midnight.",
      ),
      n(
        'It is not true. Not yet. You hold his eyes and you let him see nothing at all.',
      ),
      n('Behind you, the drive blinks. 78%. 84%. 91%.'),
      say('martins', 'normal', 'You are bluffing, Miss Bello.'),
      say('zainab', 'normal', 'Then call it. Call it, and find out.'),
      n(
        "He doesn't. Three long seconds. The drive reaches 100%. You pull it out, slowly, and put it in your pocket while he watches.",
        { effect: 'pulse' },
      ),
      n('Your knees will give out later. Not now.'),
    ],
    'ff5_end',
  ),

  scene(
    'ff5_run',
    'fourth_floor_server_room',
    [
      n(
        'You lunge for the port and pull the drive. 61%. It will have to be enough.',
        { effect: 'shake' },
      ),
      n(
        'A bodyguard gets a hand on your bag strap. You twist out of it, and your phone goes skidding across the floor under the racks. You leave it. You have to leave it.',
      ),
      say('martins', 'angry', 'Get her!'),
      n(
        'You run for the stairwell door with heavy feet slamming the floor behind you.',
      ),
    ],
    'ff5_end',
  ),

  scene(
    'ff5_end',
    'fourth_floor_server_room',
    [
      n('Everything happens at once.'),
      n(
        "You step out from behind the racks. You talk about compliance law, slowly, like it's a seminar. Martins laughs. The drive reaches 100%. You pull it. He stops laughing.",
        {
          variants: [
            {
              condition: is('escape', 1),
              text: 'You walk to the stairwell door. Not fast. Martins is already on his phone, calling someone to check whether the EFCC really has a copy. You start running the second the door closes behind you.',
            },
            {
              condition: is('funmiIn', 1),
              text: 'The stairwell door bangs open and Funmi walks in. "Kayode. You\'ve put on weight." Every head turns. In that half second, you pull the drive and run.',
            },
            {
              condition: is('escape', 2),
              text: 'A hand closes on your shoulder and slips off. You are through the stairwell door with a bodyguard one step behind you.',
            },
            {
              condition: is('escape', 3),
              text: 'The alarm screams. Every sprinkler on the floor opens at once and the server room turns into a monsoon. In the chaos, you pull the drive and run.',
            },
          ],
        },
      ),
      n(
        "Obiano steps between you and the bodyguards. Just one step. It's enough.",
        { condition: is('obianoDeal', 1) },
      ),
      n('You hit the stairwell door at full speed, the drive in your fist.'),
      n('And every light in PayVault Tower goes out.', { effect: 'glitch' }),
    ],
    { chapterEnd: 'ff6_title' },
  ),
];
