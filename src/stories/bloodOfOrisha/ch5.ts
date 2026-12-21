// Blood of the Orísà — Chapter 5: The Dark Moon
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

export const chapter5: Scene[] = [
  titleCard(
    'bo5_title',
    'freedom_park_day',
    'CHAPTER 5',
    'THE DARK MOON',
    'bo5_council',
    { pov: 'amaka' },
  ),

  scene(
    'bo5_council',
    'freedom_park',
    [
      n(
        'Sunday. Freedom Park, Lagos Island. Once a colonial prison; now a garden where people come to remember. You chose it on purpose.',
      ),
      n(
        'Baba Àdìó is already there, sitting very straight on a bench in the morning heat.',
        {
          variants: [
            {
              condition: is('adioWith', 0),
              text: 'Baba Àdìó is already there. He came from the spring overnight on three buses and a motorbike. "You should have brought me," he says, not unkindly.',
            },
          ],
        },
      ),
      n(
        "Two days to the eclipse. Folake taken. Professor Eze somewhere. And a key you still haven't found.",
      ),
      say(
        'amaka',
        'normal',
        '"Where Mama sang." Grandma sang in the cathedral choir for fifty-one years. Second soprano. She hid it in the church.',
      ),
      say(
        'tunde',
        'normal',
        "And I have the address of a warehouse in Apapa registered to Crescent Holdings. Same company that bought the full moon in London. If they're holding the professor anywhere, it's there.",
      ),
      say(
        'kunle',
        'confused',
        'So we split up. In a horror film. Wonderful. Great.',
      ),
    ],
    [
      choice(
        'segun',
        'Tunde takes Ṣẹ́gun and his security team to Apapa. You and Kunle take the cathedral.',
        'bo5_cathedral',
        { effects: { evidence: 1, kunle: 1 } },
      ),
      choice(
        'kunle_tunde',
        'Kunle goes with Tunde. You and Baba Àdìó take the cathedral.',
        'bo5_cathedral',
        { effects: { kunle: 1, bond: 1 } },
      ),
      gemChoice(
        'journalist',
        'Bring in Ijeoma Nwachukwu, the investigative journalist, before anyone moves.',
        'bo5_cathedral',
        15,
        { effects: { evidence: 2, tunde: 1 } },
      ),
    ],
  ),

  scene(
    'bo5_cathedral',
    'church_interior',
    [
      n(
        'Midnight. The Cathedral Church of Christ, Marina. The verger who has known you since you were four lets you in through the vestry door and asks no questions.',
      ),
      n(
        'The organ loft is up a spiral staircase that smells of dust and candle wax. The great pipes rise into the dark like a forest of silver trees.',
      ),
      n('"Somewhere you sing." You close your eyes. You listen.'),
      n(
        'Every pipe hums faintly with the night air. Except one. One small pipe on the left, second row, makes no sound at all. It swallows the air instead.',
        { effect: 'pulse' },
      ),
      n(
        "Behind its access panel, wrapped in Grandma's blue choir robe: a black bronze disc, no bigger than your palm. The dark moon.",
      ),
      n(
        "It's cold. Not cool. Cold, like a hole in the world. The crescent on your chest goes silent for the first time in weeks, and the silence is terrifying.",
        { effect: 'shake' },
      ),
    ],
    [
      choice(
        'together',
        'Hold both keys together. Make the crescent sing again.',
        'bo5_warehouse',
        {
          then: [
            n(
              'You hold them together, one in each hand. For a second, nothing. Then the crescent starts to hum again, louder than before, and the dark moon goes from cold to cool.',
            ),
            n('Somewhere very far away, something turns over in its sleep.'),
          ],
          effects: { bond: 2 },
        },
      ),
      choice(
        'separate',
        'Wrap the dark moon back in her robe. Keep them apart until you need them.',
        'bo5_warehouse',
        {
          then: [
            n(
              "You wrap the dark moon back in Grandma's choir robe and put it in a different pocket from the crescent. The hum comes back, slowly. You breathe again.",
            ),
          ],
          effects: { kunle: 1 },
        },
      ),
    ],
  ),

  scene(
    'bo5_warehouse',
    'warehouse_night',
    [
      n(
        'Same night. Apapa. A container warehouse behind the port, padlocked, with a fresh "CRESCENT HOLDINGS" sign and four guards who are very bad at cards.',
      ),
      n(
        "Through a gap in the corrugated iron: Professor Eze, tied to an office chair, glasses gone, talking. Of course he's talking. He's lecturing the guards about bronze alloys.",
      ),
      n(
        'Behind him, two men are loading something into a van. You catch one word: "Lekki." Another: "the woman."',
      ),
      n("Folake. That van is going to wherever they're holding Folake.", {
        effect: 'pulse',
      }),
    ],
    [
      choice(
        'stealth',
        'Wait for the card game to get loud. Cut the back fence. Get the professor out quietly.',
        'bo5_eze',
        { set: { profSaved: 1 }, effects: { evidence: 1 } },
      ),
      choice(
        'loud',
        "Go in fast and loud. You've waited long enough.",
        'bo5_eze',
        { set: { profSaved: 1 }, effects: { heat: 2, tunde: 1 } },
      ),
      choice(
        'follow_van',
        'Leave the professor for now. Follow the van to Folake.',
        'bo5_eze',
        { effects: { evidence: 2 } },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo5_eze',
    'folake_house',
    [
      n(
        "3 a.m. Aunty Folake's house, which has become your headquarters by accident.",
        {
          variants: [
            {
              condition: is('profSaved', 0),
              text: '3 a.m. Tunde calls from his car. The van went to a private jetty in Lekki and onto a boat. "She\'s at the shrine already. They\'re keeping her there till Tuesday." But the professor is still in that warehouse.',
            },
          ],
        },
      ),
      n(
        'Professor Eze sits wrapped in a blanket, drinking Milo with both hands, glasses taped together, more alive than you have ever seen him.',
        { condition: is('profSaved', 1) },
      ),
      say(
        'professor',
        'normal',
        'They kept asking me about the ritual. I lied about most of it. Here is the truth.',
        { condition: is('profSaved', 1) },
      ),
      say(
        'professor',
        'normal',
        "At totality, the three keys on the shrine stone. The keeper's hand on the crescent. If she says yes, it opens. If she says nothing, it opens anyway, slowly.",
        { condition: is('profSaved', 1) },
      ),
      say(
        'professor',
        'sad',
        'To seal it, she must give it something it cannot eat. It eats wanting. So she must give it a memory of love that wants nothing back.',
        { condition: is('profSaved', 1) },
      ),
      say(
        'adio',
        'normal',
        'Your grandmother told me once: to seal it, you must feed it a memory it cannot swallow. She never told me which one she used.',
        { condition: is('profSaved', 0) },
      ),
      say(
        'adio',
        'normal',
        'And if you know its true name, say it. A thing that is named can be held.',
        { condition: atLeast('journal', 2) },
      ),
    ],
    'bo5_bench',
    { pov: 'amaka' },
  ),

  scene(
    'bo5_bench',
    'freedom_park_bench',
    [
      n(
        "Monday night. Tomorrow is the eclipse. You can't sleep, so you walk, and somehow you end up back at Freedom Park, and somehow Tunde is already on the bench.",
      ),
      say(
        'tunde',
        'normal',
        "I couldn't sleep either. I kept thinking about your grandmother's mango tree.",
      ),
      say('amaka', 'happy', 'She chased you with a broom.'),
      say(
        'tunde',
        'happy',
        'She chased me with a broom because I was trying to impress you by climbing it. I was nine. I fell. You laughed so hard you fell too.',
      ),
      say(
        'tunde',
        'sad',
        "I don't know what happens tomorrow. I just know I want to be standing next to you when it does.",
      ),
      n(
        'The lamps hum. The crescent hums. For once, the two sounds are in tune.',
      ),
    ],
    [
      choice('kiss', 'Kiss him.', 'bo5_plan', {
        then: [
          n(
            'You kiss him. It tastes of the night air and something you should have done twenty years ago.',
          ),
          say('tunde', 'happy', 'I fell out of a tree for that.'),
        ],
        set: { romance: 1 },
        effects: { tunde: 3 },
      }),
      choice(
        'hands',
        'Take his hand and hold it until the lamps go off.',
        'bo5_plan',
        {
          then: [
            n(
              'You take his hand. Neither of you says anything. You stay like that until the park lamps click off at midnight.',
            ),
          ],
          set: { romance: 2 },
          effects: { tunde: 2 },
        },
      ),
      choice(
        'friends',
        '"Next to me. As my friend. I need my friend tomorrow."',
        'bo5_plan',
        {
          then: [
            say(
              'amaka',
              'normal',
              'Next to me. As my friend. I need my friend tomorrow.',
            ),
            say('tunde', 'normal', "Then that's what you'll have."),
            n(
              "He means it. You can tell, because he doesn't look disappointed. Only a little bit.",
            ),
          ],
          set: { romance: 3 },
          effects: { tunde: 1, kunle: 1 },
        },
      ),
    ],
  ),

  scene(
    'bo5_plan',
    'folake_house',
    [
      n(
        "Tuesday morning. Totality at 9:41 p.m. Everyone around Aunty Folake's table, and an empty chair where she should be.",
      ),
      say(
        'adio',
        'normal',
        "I can cast two false keys by tonight. Good enough to fool a man's eyes. Not good enough to fool the Hungry One.",
        { condition: is('adioWith', 1) },
      ),
      say(
        'tunde',
        'normal',
        "Or we let the world see it. I have a phone, Ijeoma has a hundred thousand followers, and he can't hurt anyone on live television.",
        { condition: atLeast('evidence', 3) },
      ),
      say(
        'kunle',
        'normal',
        "Or Amaka just takes the real keys and does the thing. Whatever the thing is. I believe in her. That's my whole plan.",
      ),
    ],
    [
      choice(
        'real_keys',
        "Take the real keys. You're the keeper. This is your job.",
        'bo5_end',
        {
          then: [
            say('amaka', 'normal', "I'm the keeper. I take the real keys."),
            n(
              'Baba Àdìó nods once, the way he must have nodded at your grandmother a hundred times.',
            ),
          ],
          set: { plan: 1 },
          effects: { bond: 1 },
        },
      ),
      choice(
        'fakes',
        "Take Baba Àdìó's fakes. Keep the real keys hidden until the last moment.",
        'bo5_end',
        {
          then: [
            n(
              "Baba Àdìó works all afternoon in Folake's back yard over a charcoal fire. By evening, two false keys are cooling on a towel. Kunle's jacket gets a new lining.",
            ),
          ],
          set: { plan: 2 },
          condition: is('adioWith', 1),
        },
      ),
      choice(
        'stream',
        'Take the real keys, and let Tunde stream every second.',
        'bo5_end',
        {
          then: [
            say(
              'tunde',
              'normal',
              "I'll stream every second of it. If he does anything, the whole country watches.",
            ),
            say('kunle', 'happy', 'Finally. My face on national television.'),
          ],
          set: { plan: 3 },
          effects: { tunde: 1, evidence: 1 },
          condition: atLeast('evidence', 3),
        },
      ),
    ],
  ),

  scene(
    'bo5_end',
    'lagoon_shrine_eclipse',
    [
      n(
        '9:02 p.m. A fishing boat on Lekki lagoon, engine off, drifting toward a small island of black rock with a stone platform at its peak.',
      ),
      n(
        'Torches on the island. A dozen figures. And above you, the full moon, with a sliver already bitten out of its edge.',
        { effect: 'pulse' },
      ),
      n(
        'The crescent is screaming now. Not humming. Screaming. Only you can hear it.',
      ),
      say(
        'kunle',
        'sad',
        'Amaka. Whatever happens. Your grandmother would be so proud of you. Even if you die. Especially if you die. No, wait, that came out wrong.',
      ),
      n(
        'You laugh. Of course you laugh. Then the boat scrapes rock, and the moon keeps going dark.',
      ),
    ],
    { chapterEnd: 'bo6_title' },
  ),
];
