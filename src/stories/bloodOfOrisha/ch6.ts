// Blood of the Orísà — Chapter 6: Moonrise
import { Scene } from '../../engine/types';
import {
  all,
  any,
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  not,
  powerChoice,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter6: Scene[] = [
  titleCard(
    'bo6_title',
    'lagoon_shrine_eclipse',
    'CHAPTER 6',
    'MOONRISE',
    'bo6_shrine',
    { pov: 'amaka' },
  ),

  scene(
    'bo6_shrine',
    'lagoon_shrine_eclipse',
    [
      n(
        'The shrine stone is older than Lagos. Three hollows carved in its face: a crescent, a full circle, an empty circle.',
      ),
      n(
        'Aunty Folake stands beside it in her house dress, barefoot, perfectly still. Her eyes are open and empty.',
        { effect: 'pulse' },
      ),
      say('folake', 'confused', 'Good evening. Do I know you?'),
      n(
        'The Senator steps out of the torchlight in a white agbada, the full moon already set in its hollow on the stone.',
      ),
      say(
        'senator',
        'sad',
        'It has been eating her memories since Saturday. Slowly. One a day. I told it to stop at your name. I can tell it to stop now.',
      ),
      say(
        'senator',
        'normal',
        'Put the crescent and the dark moon in the stone, Amaka. Put your hand on it. Say yes. And she remembers everything.',
      ),
      n(
        'Behind him, Dàda holds a gun loosely at his side, like an afterthought.',
      ),
      n(
        "The keys in your bag are Baba Àdìó's fakes. The real ones are sewn into the lining of Kunle's jacket, ten metres behind you.",
        { condition: is('plan', 2) },
      ),
      say('senator', 'angry', 'Dàda. Help her decide.'),
      n(
        'Dàda lifts the gun. Not at you. At Aunty Folake, who smiles at him politely, the way she smiles at strangers.',
        { effect: 'shake' },
      ),
      n(
        'Under your shirt, the crescent burns. Every keeper who ever wore it is awake, and waiting to see what you do.',
      ),
    ],
    [
      powerChoice(
        'blast',
        'Call on the crescent. Let every keeper before you strike through your hand.',
        'bo6_blast',
        'bond',
        4,
        { effects: { folakeTrust: 1 }, set: { dada: 1 } },
      ),
      choice(
        'shield',
        'Step in front of Folake. Hold the crescent up like a shield.',
        'bo6_shield',
        { effects: { folakeTrust: 1, heat: 1 }, set: { dada: 2 } },
      ),
      choice('rush', 'Throw yourself at Dàda before he can fire.', 'bo6_rush', {
        effects: { heat: 2 },
        set: { dada: 3 },
      }),
    ],
  ),

  scene(
    'bo6_blast',
    'lagoon_shrine_eclipse',
    [
      n("You don't decide to do it. You just open your hand."),
      n(
        'Light comes out of the crescent like a struck match the size of a house. White, then gold, then the deep brass colour of the bronze itself.',
        { effect: 'flash' },
      ),
      n(
        'It hits Dàda in the chest and lifts him off his feet. He lands in the shallows ten metres away. The gun goes somewhere at the bottom of Lekki lagoon and stays there.',
        { effect: 'shake' },
      ),
      n(
        "For one second you hear them: a hundred women's voices, laughing, the way your grandmother laughed when she won at ludo.",
      ),
      say(
        'senator',
        'shocked',
        'That is not possible. The keeper does not fight. The keeper opens.',
      ),
      say('amaka', 'angry', 'This keeper does both.'),
      n(
        'The crescent cools against your skin. It feels lighter. It cost you something. You can feel the gap where it was.',
      ),
      say('folake', 'confused', 'That was very bright, dear.', {
        condition: atLeast('folakeTrust', 2),
      }),
    ],
    'bo6_tunde',
  ),

  scene(
    'bo6_shield',
    'lagoon_shrine_eclipse',
    [
      n(
        'You step in front of Aunty Folake and hold up the crescent, and you are absolutely sure you are about to die.',
      ),
      n(
        'The gun goes off. The crescent flares. The bullet hits something that is not quite air and spins away into the dark.',
        { effect: 'flash' },
      ),
      n(
        "The second shot does not miss completely. It tears across your upper arm, hot and then cold. You stay standing. You don't know how.",
        { effect: 'shake' },
      ),
      say(
        'amaka',
        'angry',
        "You will have to shoot through me. And I don't think it will let you.",
      ),
      n(
        "Dàda looks at the gun as if it has betrayed him. He doesn't fire again. But he doesn't drop it either.",
      ),
    ],
    'bo6_tunde',
  ),

  scene(
    'bo6_rush',
    'lagoon_shrine_eclipse',
    [
      n(
        'You run. Three steps on wet rock. You hit Dàda at the waist and the two of you go down hard.',
        { effect: 'shake' },
      ),
      n(
        'The gun fires once into the sky. Somewhere behind you, Kunle screams a word your grandmother would have washed his mouth out for.',
      ),
      n(
        'Dàda is twice your size. He rolls, pins you, and his forearm is across your throat, and the moon is still going dark above his head.',
      ),
      say('senator', 'normal', "Don't hurt her hands. I need her hands."),
    ],
    'bo6_tunde',
  ),

  scene(
    'bo6_tunde',
    'lagoon_shrine_eclipse',
    [
      n(
        'You are flat on the wet rocks below the platform with a phone propped against a stone.',
      ),
      n(
        'Live. 48,000 watching. 61,000. Ijeoma is narrating from the boat in a voice so calm it makes you calmer. The comments are scrolling too fast to read.',
        { condition: is('plan', 3) },
      ),
      n(
        'In your jacket: the poison invoice, the pathologist\'s payment slip, and a recording of Dàda telling the Senator "the old woman won\'t be a problem after Thursday."',
        { condition: atLeast('evidence', 5) },
      ),
      n(
        "Dàda's gun hand is drifting toward Amaka. The moon is three-quarters gone.",
        {
          variants: [
            {
              condition: is('dada', 1),
              text: 'Dàda is on his back in the shallows, gun gone, groaning. Amaka did that. With light. You are going to need a very long time to process this. The moon is three-quarters gone.',
            },
            {
              condition: is('dada', 2),
              text: 'Amaka is bleeding. She is standing in front of her aunt with her arm running red and the pendant blazing, and Dàda still has the gun. The moon is three-quarters gone.',
            },
            {
              condition: is('dada', 3),
              text: 'Dàda has Amaka pinned on the rock with his arm across her throat. Her heels are kicking. The moon is three-quarters gone.',
            },
          ],
        },
      ),
    ],
    [
      choice(
        'secure',
        'Get to Dàda before he gets up. Tie his hands with your belt.',
        'bo6_ritual',
        { effects: { tunde: 1, evidence: 1 }, condition: is('dada', 1) },
      ),
      choice(
        'move_now',
        'Move now. Take Dàda down before the moon goes dark.',
        'bo6_ritual',
        { effects: { tunde: 1, heat: 1 }, condition: not(is('dada', 1)) },
      ),
      choice(
        'wait',
        "Wait for Amaka's signal. She knows what she's doing.",
        'bo6_ritual',
        { effects: { tunde: 2 } },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo6_ritual',
    'lagoon_shrine_eclipse',
    [
      n(
        'Below the platform, a shout, a scuffle, a gun skittering across the rock into the lagoon. Tunde has Dàda face-down on the stone.',
        {
          variants: [
            {
              condition: is('dada', 1),
              text: 'In the shallows, Tunde sits on a groaning Dàda and ties his wrists with a belt. The gun is at the bottom of the lagoon, where you sent it. The Senator is alone now, and he knows it.',
            },
            {
              condition: is('dada', 3),
              text: 'The weight comes off your throat all at once. Tunde has Dàda by the collar and drives him face-first into the rock, and the gun goes skittering into the lagoon. You breathe. It hurts. You breathe anyway.',
            },
            {
              condition: atLeast('tunde', 7),
              text: "You don't give a signal. You don't have to. You glance once at the rocks and Tunde is already moving, and Dàda is face-down on the stone before he knows what hit him.",
            },
          ],
        },
      ),
      n(
        'Totality. The moon goes black. The lagoon goes black. The torches gutter out all at once.',
        { effect: 'flash' },
      ),
      n(
        "The three keys are on the stone. You don't remember putting them there. Your hand is on the crescent.",
      ),
      n(
        "And the dark rises. Not smoke. Not shadow. A hunger with a thousand voices, and every one of them is someone you've lost.",
        { effect: 'glitch' },
      ),
      say(
        'hungry',
        'happy',
        'Amaka. My darling girl. I can come home, you know. Kitchen. Surulere. The song. Just say yes.',
      ),
      n("It is wearing your grandmother's voice like a borrowed coat."),
    ],
    [
      choice(
        'refuse',
        '"You\'re not her. You\'ve never been her."',
        'bo6_turn',
        {
          then: [
            say(
              'amaka',
              'angry',
              "You're not her. You've never been her. She would never ask me for anything.",
            ),
          ],
          effects: { bond: 1 },
        },
      ),
      choice(
        'name_it',
        "Say the name from Grandma's journal. The real one.",
        'bo6_turn',
        {
          then: [
            n(
              'You say it. The name from the journal, the one Grandma underlined three times. It comes out of your mouth like a stone.',
            ),
            n(
              'The thousand voices stop. For one second, there is only one, and it sounds afraid.',
            ),
          ],
          effects: { bond: 3 },
          condition: atLeast('journal', 2),
        },
      ),
      gemChoice(
        'sing',
        'Sing her song. The three off-key lines. Loud.',
        'bo6_turn',
        20,
        { effects: { bond: 3, folakeTrust: 1 } },
      ),
    ],
    { pov: 'amaka' },
  ),

  scene(
    'bo6_turn',
    'lagoon_shrine_eclipse',
    [
      n('The voices falter.', {
        variants: [
          {
            condition: atLeast('bond', 9),
            text: "The voices falter. Then they shriek, all thousand of them, because something is singing back. Behind you, faint, then stronger: a ring of women, clay on their arms, singing the casters' song with you. And your grandmother, off-key, in the middle of them.",
          },
        ],
      }),
      n(
        'The hunger turns away from you, looking for something easier to eat. It finds the Senator.',
      ),
      say(
        'senator',
        'shocked',
        'No. No, no. I fed you. I fed you my brother. My wife. I gave you everything!',
      ),
      say(
        'hungry',
        'normal',
        'And you have nothing left, Olúṣẹ̀gun. So now I will have you.',
      ),
      n(
        'He falls to his knees in his white agbada, and for the first time he looks like what he is: a frightened old man who sold everything for a chair.',
      ),
      say('folake', 'confused', 'Amaka?', {
        condition: atLeast('folakeTrust', 2),
      }),
      n(
        'Folake is looking at you. Really looking. Something has come back into her eyes, just for a moment.',
        { condition: atLeast('folakeTrust', 2) },
      ),
      n(
        'The keys are blazing under your hand. Whatever you do next, you do it now.',
      ),
    ],
    'bo6_final',
  ),

  scene(
    'bo6_final',
    'lagoon_shrine_eclipse',
    [
      n('To seal it: a memory of love that wants nothing back.'),
      n(
        'Your grandmother in a kitchen in Surulere, singing three lines wrong, stirring a pot, not knowing you were watching from the doorway. Not wanting anything. Just singing.',
      ),
    ],
    [
      choice(
        'seal_together',
        'Call Tunde up onto the stone. "Hold the dark moon. Don\'t let go."',
        'bo6_end_together',
        {
          condition: any(
            is('plan', 3),
            all(atLeast('tunde', 6), atLeast('evidence', 5)),
          ),
        },
      ),
      choice(
        'seal_alone',
        'Give it the kitchen. Seal it yourself, keeper.',
        'bo6_end_keeper',
        { condition: atLeast('bond', 6) },
      ),
      choice(
        'folake_takes',
        "Folake's hand closes over yours. Let her take it.",
        'bo6_end_sacrifice',
        { condition: atLeast('folakeTrust', 2) },
      ),
      choice('break_it', 'Break the crescent on the stone.', 'bo6_end_broken'),
    ],
  ),

  scene(
    'bo6_end_together',
    'lagoon_shrine_eclipse',
    [
      n(
        'Tunde climbs onto the stone with blood on his knuckles and puts his hand flat over the dark moon. It is so cold it burns.',
      ),
      say('tunde', 'normal', "I don't believe in any of this."),
      say('amaka', 'happy', "You don't have to. Just don't let go."),
      n(
        'You give it the kitchen. He gives it something too: you never find out what. Later he\'ll only say, "A mango tree."',
      ),
      n(
        'The hunger folds in on itself like a fist closing, and sinks into the stone, and the stone goes quiet.',
        { effect: 'flash' },
      ),
      n(
        'The moon comes back, a white rim of fire. On sixty thousand phones across Nigeria, a senator in a white agbada is weeping and confessing to a murder in front of a police detective holding the evidence.',
        {
          variants: [
            {
              condition: is('plan', 3),
              text: 'The moon comes back, a white rim of fire. On a hundred and ninety thousand phones across Nigeria, a senator in a white agbada is weeping and confessing to the murder of Àdùnní Ọláníyan, live, while a suspended detective reads him his rights anyway.',
            },
          ],
        },
      ),
      n("Tunde's hand finds yours.", { condition: is('romance', 1) }),
    ],
    { ending: 'together' },
  ),

  scene(
    'bo6_end_keeper',
    'lagoon_shrine_eclipse',
    [
      n('You give it the kitchen.'),
      n(
        "The hunger tries to swallow the memory and can't. There's nothing in it to eat. No wanting. Just a woman singing badly to a pot of stew.",
        { effect: 'pulse' },
      ),
      n(
        "It chokes on love. It folds. It sinks into the stone, and the stone goes quiet, and the crescent under your hand settles into a hum so soft it's almost a heartbeat.",
      ),
      n(
        'The moon returns. Aunty Folake blinks, looks at you, and bursts into tears. "Amaka. Amaka, my darling."',
        { condition: atLeast('folakeTrust', 1) },
      ),
      n(
        "Tunde has the Senator in handcuffs he technically isn't allowed to carry.",
        { condition: atLeast('evidence', 5) },
      ),
    ],
    { ending: 'the-keeper' },
  ),

  scene(
    'bo6_end_sacrifice',
    'lagoon_shrine_eclipse',
    [
      say(
        'folake',
        'sad',
        'No, my darling. This one is mine. It was always mine.',
      ),
      say(
        'folake',
        'happy',
        'Mama carried it for me for thirty years. Let me carry it for you.',
      ),
      n(
        'Before you can stop her, she gives it her own kitchen. Her own Surulere. Her own mother, singing.',
        { effect: 'flash' },
      ),
      n(
        'The hunger seals. The stone goes quiet. Folake sits down on the rock, very gently, like someone who has walked a long way.',
      ),
      n(
        "When she looks up at you, she smiles the polite, warm smile you'd give a kind stranger.",
      ),
      say('folake', 'happy', 'Thank you, my dear. Do you know the way home?'),
    ],
    { ending: 'the-sacrifice' },
  ),

  scene(
    'bo6_end_broken',
    'lagoon_shrine_eclipse',
    [
      n(
        'You lift the crescent and bring it down on the shrine stone with everything you have.',
      ),
      n(
        'It breaks. Five hundred years of bronze, in two pieces, then twenty, then a thousand, flying out into the dark water like sparks.',
        { effect: 'shake' },
      ),
      n('The hunger screams, and splits, and scatters with them.'),
      n(
        "The moon returns. The Senator is unconscious on the rock. Folake is crying and saying your name over and over, so that's something.",
      ),
      n(
        'Driving home at dawn, you pass a billboard, a man in a nice suit promising everything. And just for a second, under the radio, you hear it. A very small hum. Hungry.',
        { effect: 'glitch' },
      ),
    ],
    { ending: 'the-broken-moon' },
  ),
];
