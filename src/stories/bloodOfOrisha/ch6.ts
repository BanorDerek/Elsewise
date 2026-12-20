// Blood of the Orísà — Chapter 6: Moonrise
import { Scene } from '../../engine/types';
import { all, any, choice, gemChoice, is, atLeast, n, say, scene, titleCard } from '../dsl';

export const chapter6: Scene[] = [
  titleCard('bo6_title', 'lagoon_shrine_eclipse', 'CHAPTER 6', 'MOONRISE', 'bo6_shrine', { pov: 'amaka' }),

  scene('bo6_shrine', 'lagoon_shrine_eclipse', [
    n('The shrine stone is older than Lagos. Three hollows carved in its face: a crescent, a full circle, an empty circle.'),
    n('Aunty Folake stands beside it in her house dress, barefoot, perfectly still. Her eyes are open and empty.', { effect: 'pulse' }),
    say('folake', 'confused', 'Good evening. Do I know you?'),
    n('The Senator steps out of the torchlight in a white agbada, the full moon already set in its hollow on the stone.'),
    say('senator', 'sad', 'It has been eating her memories since Saturday. Slowly. One a day. I told it to stop at your name. I can tell it to stop now.'),
    say('senator', 'normal', 'Put the crescent and the dark moon in the stone, Amaka. Put your hand on it. Say yes. And she remembers everything.'),
    n('Behind him, Dàda holds a gun loosely at his side, like an afterthought.'),
    n('The keys in your bag are Baba Àdìó\'s fakes. The real ones are sewn into the lining of Kunle\'s jacket, ten metres behind you.', { condition: is('plan', 2) }),
  ], 'bo6_tunde'),

  scene('bo6_tunde', 'lagoon_shrine_eclipse', [
    n('You are flat on the wet rocks below the platform with a phone propped against a stone.'),
    n('Live. 48,000 watching. 61,000. Ijeoma is narrating from the boat in a voice so calm it makes you calmer. The comments are scrolling too fast to read.', { condition: is('plan', 3) }),
    n('In your jacket: the poison invoice, the pathologist\'s payment slip, and a recording of Dàda telling the Senator "the old woman won\'t be a problem after Thursday."', { condition: atLeast('evidence', 5) }),
    n('Dàda\'s gun hand is drifting toward Amaka. The moon is three-quarters gone.'),
  ], [
    choice('move_now', 'Move now. Take Dàda down before the moon goes dark.', 'bo6_ritual', { effects: { tunde: 1, heat: 1 } }),
    choice('wait', 'Wait for Amaka\'s signal. She knows what she\'s doing.', 'bo6_ritual', { effects: { tunde: 2 } }),
  ], { pov: 'tunde' }),

  scene('bo6_ritual', 'lagoon_shrine_eclipse', [
    n('Below the platform, a shout, a scuffle, a gun skittering across the rock into the lagoon. Tunde has Dàda face-down on the stone.', {
      variants: [{ condition: atLeast('tunde', 7), text: 'You don\'t give a signal. You don\'t have to. You glance once at the rocks and Tunde is already moving, and Dàda is face-down on the stone before he knows what hit him.' }],
    }),
    n('Totality. The moon goes black. The lagoon goes black. The torches gutter out all at once.', { effect: 'flash' }),
    n('The three keys are on the stone. You don\'t remember putting them there. Your hand is on the crescent.'),
    n('And the dark rises. Not smoke. Not shadow. A hunger with a thousand voices, and every one of them is someone you\'ve lost.', { effect: 'glitch' }),
    say('hungry', 'happy', 'Amaka. My darling girl. I can come home, you know. Kitchen. Surulere. The song. Just say yes.'),
    n('It is wearing your grandmother\'s voice like a borrowed coat.'),
  ], [
    choice('refuse', '"You\'re not her. You\'ve never been her."', 'bo6_turn', { effects: { bond: 1 } }),
    choice('name_it', 'Say the name from Grandma\'s journal. The real one.', 'bo6_turn', { effects: { bond: 3 }, condition: atLeast('journal', 2) }),
    gemChoice('sing', 'Sing her song. The three off-key lines. Loud.', 'bo6_turn', 20, { effects: { bond: 3, folakeTrust: 1 } }),
  ], { pov: 'amaka' }),

  scene('bo6_turn', 'lagoon_shrine_eclipse', [
    n('The voices falter.', {
      variants: [
        { condition: atLeast('bond', 9), text: 'The voices falter. Then they shriek, all thousand of them, because something is singing back. Behind you, faint, then stronger: a ring of women, clay on their arms, singing the casters\' song with you. And your grandmother, off-key, in the middle of them.' },
      ],
    }),
    n('The hunger turns away from you, looking for something easier to eat. It finds the Senator.'),
    say('senator', 'shocked', 'No. No, no. I fed you. I fed you my brother. My wife. I gave you everything!'),
    say('hungry', 'normal', 'And you have nothing left, Olúṣẹ̀gun. So now I will have you.'),
    n('He falls to his knees in his white agbada, and for the first time he looks like what he is: a frightened old man who sold everything for a chair.'),
    say('folake', 'confused', 'Amaka?', { condition: atLeast('folakeTrust', 2) }),
    n('Folake is looking at you. Really looking. Something has come back into her eyes, just for a moment.', { condition: atLeast('folakeTrust', 2) }),
    n('The keys are blazing under your hand. Whatever you do next, you do it now.'),
  ], 'bo6_final'),

  scene('bo6_final', 'lagoon_shrine_eclipse', [
    n('To seal it: a memory of love that wants nothing back.'),
    n('Your grandmother in a kitchen in Surulere, singing three lines wrong, stirring a pot, not knowing you were watching from the doorway. Not wanting anything. Just singing.'),
  ], [
    choice('seal_together', 'Call Tunde up onto the stone. "Hold the dark moon. Don\'t let go."', 'bo6_end_together', {
      condition: any(is('plan', 3), all(atLeast('tunde', 6), atLeast('evidence', 5))),
    }),
    choice('seal_alone', 'Give it the kitchen. Seal it yourself, keeper.', 'bo6_end_keeper', { condition: atLeast('bond', 6) }),
    choice('folake_takes', 'Folake\'s hand closes over yours. Let her take it.', 'bo6_end_sacrifice', { condition: atLeast('folakeTrust', 2) }),
    choice('break_it', 'Break the crescent on the stone.', 'bo6_end_broken'),
  ]),

  scene('bo6_end_together', 'lagoon_shrine_eclipse', [
    n('Tunde climbs onto the stone with blood on his knuckles and puts his hand flat over the dark moon. It is so cold it burns.'),
    say('tunde', 'normal', 'I don\'t believe in any of this.'),
    say('amaka', 'happy', 'You don\'t have to. Just don\'t let go.'),
    n('You give it the kitchen. He gives it something too: you never find out what. Later he\'ll only say, "A mango tree."'),
    n('The hunger folds in on itself like a fist closing, and sinks into the stone, and the stone goes quiet.', { effect: 'flash' }),
    n('The moon comes back, a white rim of fire. On sixty thousand phones across Nigeria, a senator in a white agbada is weeping and confessing to a murder in front of a police detective holding the evidence.', {
      variants: [{ condition: is('plan', 3), text: 'The moon comes back, a white rim of fire. On a hundred and ninety thousand phones across Nigeria, a senator in a white agbada is weeping and confessing to the murder of Àdùnní Ọláníyan, live, while a suspended detective reads him his rights anyway.' }],
    }),
    n('Tunde\'s hand finds yours.', { condition: is('romance', 1) }),
  ], { ending: 'together' }),

  scene('bo6_end_keeper', 'lagoon_shrine_eclipse', [
    n('You give it the kitchen.'),
    n('The hunger tries to swallow the memory and can\'t. There\'s nothing in it to eat. No wanting. Just a woman singing badly to a pot of stew.', { effect: 'pulse' }),
    n('It chokes on love. It folds. It sinks into the stone, and the stone goes quiet, and the crescent under your hand settles into a hum so soft it\'s almost a heartbeat.'),
    n('The moon returns. Aunty Folake blinks, looks at you, and bursts into tears. "Amaka. Amaka, my darling."', { condition: atLeast('folakeTrust', 1) }),
    n('Tunde has the Senator in handcuffs he technically isn\'t allowed to carry.', { condition: atLeast('evidence', 5) }),
  ], { ending: 'the-keeper' }),

  scene('bo6_end_sacrifice', 'lagoon_shrine_eclipse', [
    say('folake', 'sad', 'No, my darling. This one is mine. It was always mine.'),
    say('folake', 'happy', 'Mama carried it for me for thirty years. Let me carry it for you.'),
    n('Before you can stop her, she gives it her own kitchen. Her own Surulere. Her own mother, singing.', { effect: 'flash' }),
    n('The hunger seals. The stone goes quiet. Folake sits down on the rock, very gently, like someone who has walked a long way.'),
    n('When she looks up at you, she smiles the polite, warm smile you\'d give a kind stranger.'),
    say('folake', 'happy', 'Thank you, my dear. Do you know the way home?'),
  ], { ending: 'the-sacrifice' }),

  scene('bo6_end_broken', 'lagoon_shrine_eclipse', [
    n('You lift the crescent and bring it down on the shrine stone with everything you have.'),
    n('It breaks. Five hundred years of bronze, in two pieces, then twenty, then a thousand, flying out into the dark water like sparks.', { effect: 'shake' }),
    n('The hunger screams, and splits, and scatters with them.'),
    n('The moon returns. The Senator is unconscious on the rock. Folake is crying and saying your name over and over, so that\'s something.'),
    n('Driving home at dawn, you pass a billboard, a man in a nice suit promising everything. And just for a second, under the radio, you hear it. A very small hum. Hungry.', { effect: 'glitch' }),
  ], { ending: 'the-broken-moon' }),
];
