// The Bronze Job — Chapter 4: Rennick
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
  titleCard(
    'bj4_title',
    'rennick_dinner',
    'CHAPTER 4',
    'RENNICK',
    'bj4_dinner',
    { pov: 'osaro' },
  ),

  scene(
    'bj4_dinner',
    'rennick_dinner',
    [
      n(
        'The Beau-Rivage. A private dining room looking over the black lake. Silver. Candles. One other guest.',
      ),
      n(
        'Edward Rennick is sixty-two, slim, with a soft voice and soft hands. He stands when you come in. Of course he does.',
      ),
      say(
        'rennick',
        'happy',
        'Ms. Igbinedion. Your grandfather was the finest bronze caster I ever met. I was so sorry to hear he stopped working.',
      ),
      say(
        'rennick',
        'normal',
        "Let me save us both some time. You took my copy. I'd like it back. In return, I will offer you a job. Head of conservation, my private collection. Three hundred thousand a year.",
      ),
      say(
        'rennick',
        'normal',
        'Or I tell Detective Okafor-Lee about a foundry in Deptford, and a restaurant in Peckham that serves pepper soup to criminals.',
      ),
    ],
    [
      choice('play_along', 'Smile. "Tell me more about the job."', 'bj4_bisi', {
        then: [
          say('osaro', 'happy', 'Tell me more about the job.'),
          n(
            "He does. For forty minutes. Pension, private jet, a studio in Zurich. You nod at all the right moments. You don't touch your wine.",
          ),
        ],
        effects: { cover: 2 },
        set: { playedAlong: 1 },
      }),
      choice(
        'refuse',
        '"My grandfather\'s hands built your fortune. I\'d rather starve."',
        'bj4_bisi',
        {
          then: [
            say(
              'osaro',
              'angry',
              "My grandfather's hands built your fortune. I'd rather starve.",
            ),
            say(
              'rennick',
              'normal',
              "That can be arranged, Ms. Igbinedion. But let's have dessert first.",
            ),
          ],
          effects: { crew: 1, risk: 1 },
        },
      ),
      gemChoice(
        'record',
        "Keep him talking. Bisi's microphone is in your earring.",
        'bj4_bisi',
        15,
        { effects: { planQuality: 2 }, set: { recorded: 1 } },
      ),
    ],
  ),

  scene(
    'bj4_bisi',
    'geneva_hotel',
    [
      n(
        'You are in the hotel room with your headphones on, listening to Osaro have dinner with the devil.',
        {
          variants: [
            {
              condition: is('recorded', 1),
              text: "You are in the hotel room recording every word Rennick says through a microphone the size of a lentil in Osaro's earring. He just confessed to 1994, very politely, over the soup.",
            },
          ],
        },
      ),
      n(
        'Then your laptop chimes. Someone is inside your network. Someone good.',
        { effect: 'glitch' },
      ),
      n(
        "That's how Rennick found the hotel. Not Voss. Not Marcus. He hacked you. You. Ghost.",
      ),
    ],
    [
      choice('trace_back', 'Trace them back. Two can play.', 'bj4_traced', {
        then: [
          n(
            'You crack your knuckles and follow the intruder home, hop by hop, like a fox following a chicken back to its coop.',
          ),
        ],
        effects: { planQuality: 2 },
        set: { tracedHacker: 1 },
      }),
      choice(
        'feed_lies',
        'Leave the door open. Feed them a fake plan.',
        'bj4_traced',
        {
          then: [
            n(
              'You leave the door open, just a little. Then you start typing the most beautiful lie of your career.',
            ),
          ],
          effects: { risk: -2 },
          set: { fakePlan: 1 },
        },
      ),
    ],
    { pov: 'bisi' },
  ),

  scene(
    'bj4_traced',
    'bisi_den',
    [
      n(
        "Rennick's hacker is sitting in a Freeport office on the third floor. Which means, for eleven glorious minutes, you're sitting in it too.",
        { condition: is('tracedHacker', 1) },
      ),
      n(
        "You copy the floor plan, the viewing schedule, and the guard rota for Thursday. You leave a tiny smiley face in his log files. You can't help it.",
        { condition: is('tracedHacker', 1) },
      ),
      n(
        "You write a beautiful fake plan, full of rope, a helicopter and a sewer. Rennick's hacker downloads it in nine seconds. Bless him.",
        { condition: is('fakePlan', 1) },
      ),
      say(
        'bisi',
        'happy',
        "Nobody hacks Ghost. Nobody. I'm putting that on a T-shirt.",
      ),
    ],
    'bj4_end',
  ),

  scene(
    'bj4_end',
    'geneva_jetty_night',
    [
      n(
        'Midnight. The jetty by the lake. All of you. Even Auntie Efe, who flew in on the evening EasyJet because "nobody tells me anything."',
      ),
      say(
        'efe',
        'normal',
        'Rennick threatened my restaurant? Let him come. I have fed three generations of Peckham. They will stand at the door with ladles.',
      ),
      say(
        'voss',
        'normal',
        'Thursday. Private viewing, Vault 7-C. Four buyers. Rennick himself. The only time the vault door is open with the head inside it.',
        { condition: is('vossAlly', 1) },
      ),
      n(
        'Thursday, then. The private viewing. The vault will be open for exactly forty minutes.',
      ),
      say(
        'osaro',
        'normal',
        "We don't steal her this time. We swap her. Papa Nosa's copy goes back in. The real one comes home.",
      ),
      say('bisi', 'happy', 'A swap of a swap of a swap. I love this family.'),
    ],
    { chapterEnd: 'bj5_title' },
  ),
];
