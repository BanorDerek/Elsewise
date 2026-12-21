// Harmattan Homecoming — Chapter 3: Umunna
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

export const chapter3: Scene[] = [
  titleCard('hh3_title', 'ube_tree_meeting', 'CHAPTER 3', 'UMUNNA', 'hh3_ike', {
    pov: 'nneka',
  }),

  scene(
    'hh3_ike',
    'compound_gate_morning',
    [
      n(
        "Saturday morning. Ike is sitting on the bonnet of his dusty Camry outside the gate. He's been there since 5 a.m. The gateman told you.",
      ),
      say(
        'ike',
        'sad',
        "I sold Papa's hill for two million naira and a promise. I'm his only son. I'm supposed to be the one who protects it.",
      ),
      say(
        'ike',
        'normal',
        "Whatever you need from me, I'll say it. In front of the umunna, in front of a judge. All of it.",
      ),
    ],
    [
      choice(
        'forgive',
        'Sit on the bonnet beside him. "You\'re my brother. That\'s the end of it."',
        'hh3_meeting',
        {
          then: [
            n(
              'You sit on the bonnet beside him. The metal is cold from the harmattan night.',
            ),
            say('nneka', 'normal', "You're my brother. That's the end of it."),
            say('ike', 'sad', "It's not the end of it. But thank you."),
          ],
          effects: { family: 2 },
          set: { ikeWitness: 1 },
        },
      ),
      choice(
        'witness',
        '"Then you\'ll stand up today and tell them what Uncle paid you."',
        'hh3_meeting',
        {
          then: [
            say(
              'nneka',
              'normal',
              "Then you'll stand up today and tell them what Uncle paid you.",
            ),
            n(
              'Ike swallows. Then he nods, once, like a man agreeing to his own surgery.',
            ),
          ],
          effects: { resolve: 1 },
          set: { ikeWitness: 1 },
        },
      ),
    ],
  ),

  scene(
    'hh3_meeting',
    'ube_tree_meeting',
    [
      n(
        'The ube tree. The umunna again, all eleven, and today there are more chairs. People from Umuezi and Ogbu have come. The farmers. Nne Ugo, in the front row, with her walking stick across her knees.',
      ),
      say(
        'obiora',
        'normal',
        "My people. We are here because a girl from Nsukka claims my brother's land. A girl nobody in this family has ever seen.",
      ),
      say(
        'obiora',
        'angry',
        'In our tradition, land passes to sons. To brothers. Not to strangers with a sad story and a letter anyone could write.',
      ),
      n(
        "Murmurs. Some of the old men nod. Adaku sits very straight beside you, the way you sit when you've decided not to cry in public.",
      ),
    ],
    [
      choice(
        'law',
        'Nod to Chidi. Let him tell them what the Supreme Court said in 2014: daughters inherit.',
        'hh3_mama',
        {
          then: [
            say(
              'chidi',
              'normal',
              'With respect to the umunna: in 2014, the Supreme Court of Nigeria ruled that a daughter inherits from her father. Every daughter. Any custom that says otherwise is void.',
            ),
            n(
              'Murmurs. One old man says, loudly, that Abuja does not know Amaeze. Another tells him to keep quiet.',
            ),
          ],
          effects: { resolve: 2, chidi: 1 },
          condition: is('chidiLawyer', 1),
        },
      ),
      choice(
        'memory',
        'Stand up and speak about Papa. What he told these men, every year, under this tree.',
        'hh3_mama',
        {
          then: [
            say(
              'nneka',
              'normal',
              'Every year, under this tree, my father told you the same thing: this hill feeds Amaeze, Umuezi and Ogbu. It is not for sale. Some of you were here. Some of you agreed with him.',
            ),
            n('Three old men look at the ground. One of them nods.'),
          ],
          effects: { roots: 2 },
        },
      ),
      choice('ike_speaks', 'Look at Ike. "Brother. Tell them."', 'hh3_mama', {
        then: [
          say('nneka', 'normal', 'Brother. Tell them.'),
          say(
            'ike',
            'sad',
            "Uncle gave me two million naira last month. Before Papa died. To agree about the land. I took it. I'm ashamed. That's all.",
          ),
          n("Uncle Obiora's face goes very still."),
        ],
        effects: { family: 1, resolve: 1 },
        condition: is('ikeWitness', 1),
      }),
      gemChoice(
        'adaku_speaks',
        'Squeeze Adaku\'s hand. "They should hear it from you."',
        'hh3_mama',
        12,
        {
          then: [
            say(
              'adaku',
              'normal',
              "My name is Adaku Okonkwo. My mother raised me alone. My father came twice a year and never let me come here. I didn't come for land. I came to bury him.",
            ),
            say(
              'adaku',
              'normal',
              'But he left me this hill to protect, and I will.',
            ),
          ],
          effects: { family: 2 },
          set: { sisters: 3 },
        },
      ),
    ],
  ),

  scene(
    'hh3_mama',
    'ube_tree_meeting',
    [
      n(
        'Then something happens that has not happened under this tree in living memory.',
      ),
      n(
        "Mama Nkechi stands up. A widow. In her black mourning wrapper. In the men's circle.",
        { effect: 'pulse' },
      ),
      say(
        'mama',
        'normal',
        'Obiora. You were nineteen when your brother paid your school fees. Twenty-six when he paid for your wedding. Forty when he paid your debts in Onitsha, the first time.',
      ),
      say(
        'mama',
        'angry',
        "That girl is Emeka's daughter. I knew before any of you. I forgave him for her before any of you were brave enough to know.",
      ),
      say(
        'mama',
        'sad',
        'If you want to call her a stranger, you will have to call me one too.',
      ),
      n(
        'Nobody speaks. Nne Ugo bangs her stick on the ground, twice. Then the woman next to her does. Then the next.',
      ),
    ],
    'hh3_adaku_night',
  ),

  scene(
    'hh3_adaku_night',
    'compound_back_step_night',
    [
      n(
        "Night. You can't sleep in your dead father's guest room, so you're sitting on the back step in the dark, counting stars like your mother taught you.",
      ),
      n(
        "You're twenty-four, and you've never had a sister. The one you have now has known you for two weeks, and she has already fought for you in front of eleven old men.",
      ),
      n('The door creaks. Nneka, in a wrapper, with two cups of Lipton.'),
      say(
        'nneka',
        'normal',
        "You're counting stars. Papa did that. Did you know?",
      ),
    ],
    [
      choice(
        'tell_fear',
        "\"I'm scared they'll be right. That I don't belong here.\"",
        'hh3_chidi',
        {
          then: [
            say(
              'adaku',
              'sad',
              "I'm scared they'll be right. That I don't belong here.",
            ),
            say(
              'nneka',
              'normal',
              'You were born with his eyes. You belong wherever you decide to sit down.',
            ),
            n(
              'She hands you a cup. You drink tea on the back step until the stars fade.',
            ),
          ],
          effects: { family: 1 },
          set: { sisters: 3 },
        },
      ),
      choice(
        'joke',
        '"I\'m counting how many ways Uncle Obiora could fall in a well."',
        'hh3_chidi',
        {
          then: [
            say(
              'adaku',
              'happy',
              "I'm counting how many ways Uncle Obiora could fall in a well.",
            ),
            say('nneka', 'happy', 'How many so far?'),
            say('adaku', 'happy', 'Eleven. One for each member of the umunna.'),
          ],
          effects: { resolve: 1 },
        },
      ),
    ],
    { pov: 'adaku' },
  ),

  scene(
    'hh3_chidi',
    'mango_tree_dusk',
    [
      n(
        "Sunday evening. The mango tree again. Chidi, again. You're starting to think the tree is a kind of appointment.",
      ),
      say(
        'chidi',
        'normal',
        'Your mother stood up under the ube tree. Do you understand? My grandmother would have fainted. My grandmother would have cheered, then fainted.',
      ),
      say(
        'chidi',
        'sad',
        'Nneka, I have to say this before I lose my nerve. I wrote you every month for a year when you left. You answered three letters.',
      ),
      say(
        'chidi',
        'normal',
        "I'm not angry. I just need to know if you're going to leave again.",
      ),
    ],
    [
      choice('kiss', 'Kiss him under the mango tree.', 'hh3_end', {
        then: [
          n(
            "You kiss him under the mango tree. He makes a small, surprised sound, as if he's been waiting twenty years and still wasn't ready.",
          ),
        ],
        effects: { chidi: 3 },
      }),
      choice(
        'honest',
        "\"I don't know yet. But I'm not running this time. Whatever I decide, I'll tell you to your face.\"",
        'hh3_end',
        {
          then: [
            say('chidi', 'normal', "To my face. Okay. That's all I wanted."),
          ],
          effects: { chidi: 2, resolve: 1 },
        },
      ),
      choice(
        'friends',
        '"I need my friend right now, Chidi. Just my friend."',
        'hh3_end',
        {
          then: [
            say(
              'chidi',
              'normal',
              "Your friend. I can do that. I've had practice.",
            ),
          ],
          effects: { chidi: 1, family: 1 },
        },
      ),
    ],
    { pov: 'nneka' },
  ),

  scene(
    'hh3_end',
    'compound_gate_morning',
    [
      n(
        "Monday. A letter arrives from the Igwe's palace, delivered by a boy on a motorbike.",
      ),
      n(
        "Uncle Obiora has formally challenged Adaku's paternity. The Igwe has ruled that a DNA test will settle it. Results in two weeks.",
      ),
      n(
        '"If the girl is Emeka\'s daughter, the land is hers and the matter is closed. If not, the land returns to the umunna, and the umunna will decide."',
      ),
      n(
        'And the umunna, you know, has already been offered two hundred million naira each.',
      ),
    ],
    { chapterEnd: 'hh4_title' },
  ),
];
