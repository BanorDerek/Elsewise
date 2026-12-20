// The Fourth Floor — Chapter 5: The Final Pour
import { Scene } from '../../engine/types';
import { choice, gemChoice, is, atLeast, n, say, scene, titleCard } from '../dsl';

export const chapter5: Scene[] = [
  titleCard('ff5_title', 'fourth_floor_server_room', 'CHAPTER 5', 'THE FINAL POUR', 'ff5_in', { pov: 'zainab' }),

  scene('ff5_in', 'payvault_side_gate_night', [
    n('2:47 a.m. The loading bay door opens before you knock. Baba Sule, torch under his arm, nods once. "Go, my daughter. God is awake."'),
    n('The service stairs. Twelve floors to the fourth. Tobi climbs beside you with a laptop bag and a face that is still purple around one eye.'),
    say('tobi', 'normal', 'For the record, this is the worst date I\'ve ever been on.'),
    say('zainab', 'happy', 'This isn\'t a date.'),
    say('tobi', 'happy', 'Then it\'s the worst not-date I\'ve ever been on.'),
  ], 'ff5_fourth'),

  scene('ff5_fourth', 'fourth_floor_server_room', [
    n('3:00. Tobi plugs into the rack. The camera feed on his screen freezes on an empty corridor. "Loop\'s running. Sixteen minutes, maybe seventeen."'),
    n('3:14. Every server on the floor brightens at once. The final pour. On the screen in the frosted-glass office: a ledger, opening line by line. Forty billion naira, moving.', { effect: 'pulse' }),
    n('You plug in the drive. COPYING: 2%.'),
    n('3:16. The lift chimes. Someone is coming up. Not one person. Several.', { effect: 'shake' }),
  ], [
    choice('hide', 'Pull the drive. Hide behind the racks.', 'ff5_funmi', { effects: { suspicion: -1 } }),
    choice('keep_copying', 'Leave the drive in. Hide, and pray the copy finishes.', 'ff5_funmi', { effects: { evidence: 2, nerve: 1 }, set: { copying: 1 } }),
  ]),

  scene('ff5_funmi', 'stakeout_car_night', [
    n('Outside, in Halima\'s car. A convoy turns off Ozumba Mbadiwe and stops at the front entrance. Three black SUVs.'),
    n('Kayode Martins gets out of the middle one. Shorter than his billboard. Laughing at something on his phone.'),
    n('Behind the convoy, a white Hilux with no plates.', { condition: is('sawLanyard', 1) }),
    say('halima', 'angry', 'That\'s my Deputy Director\'s car.', { condition: is('sawLanyard', 1) }),
    say('halima', 'sad', 'They\'re early. They\'re never early.'),
  ], [
    choice('warn', 'Call Zee. Two rings, hang up. The signal for "get out."', 'ff5_confront', { effects: { nerve: 1 } }),
    choice('go_in', 'Get out of the car. You\'re going in.', 'ff5_confront', { set: { funmiIn: 1 }, effects: { nerve: 2 } }),
    gemChoice('film', 'Film the convoy, plates, faces, the Hilux. Live, to a cloud folder only Halima can open.', 'ff5_confront', 15, { effects: { evidence: 3 } }),
  ], { pov: 'funmi' }),

  scene('ff5_confront', 'fourth_floor_server_room', [
    n('They walk into the server floor like they own it, because they do. Martins. Obiano, grey-faced. Two bodyguards.'),
    n('From behind the racks you can see the frosted glass, the open ledger, and your drive, still blinking in the port. COPYING: 61%.', { condition: is('copying', 1) }),
    n('One of the bodyguards stops. He looks at the camera on the ceiling, then at the laptop on the corridor feed. "Sir. The cameras are frozen."'),
    say('obiano', 'normal', 'Old system. It does that.'),
    n('He\'s covering for you.', { condition: is('obianoDeal', 1) }),
    n('Martins turns slowly toward the racks.'),
    n('"Miss Bello," he says, pleasantly, as if greeting you at a fundraiser. "Come out. Let\'s talk like adults."', { effect: 'pulse' }),
  ], [
    choice('talk', 'Step out. Talk. Every second you talk, the drive copies.', 'ff5_end', { effects: { evidence: 1 }, statRequirement: { stat: 'nerve', minValue: 5 } }),
    choice('run', 'Grab the drive and run for the stairs.', 'ff5_end', { effects: { nerve: 1 } }),
    gemChoice('fire_alarm', 'Hit the fire alarm on the wall beside you. Every floor. Every sprinkler.', 'ff5_end', 20, { effects: { evidence: 1, suspicion: -2 } }),
  ], { pov: 'zainab' }),

  scene('ff5_end', 'fourth_floor_server_room', [
    n('Everything happens at once.'),
    n('You step out from behind the racks. You talk about compliance law, slowly, like it\'s a seminar. Martins laughs. The drive reaches 100%. You pull it. He stops laughing.', {
      variants: [
        { condition: is('funmiIn', 1), text: 'The stairwell door bangs open and Funmi walks in. "Kayode. You\'ve put on weight." Every head turns. In that half second, you pull the drive and run.' },
      ],
    }),
    n('Obiano steps between you and the bodyguards. Just one step. It\'s enough.', { condition: is('obianoDeal', 1) }),
    n('You hit the stairwell door at full speed, the drive in your fist.'),
    n('And every light in PayVault Tower goes out.', { effect: 'glitch' }),
  ], { chapterEnd: 'ff6_title' }),
];
