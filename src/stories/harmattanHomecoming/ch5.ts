// Harmattan Homecoming — Chapter 5: The Offer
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
    'hh5_title',
    'nike_lake_dinner',
    'CHAPTER 5',
    'THE OFFER',
    'hh5_dinner',
    { pov: 'nneka' },
  ),

  scene(
    'hh5_dinner',
    'nike_lake_dinner',
    [
      n(
        'Nike Lake Resort. A private dining room over the water, the lake black and still, a waiter for every guest.',
      ),
      n(
        "Greenrock's managing director is a smooth Lagosian called Engineer Felix Okoro, with a voice like a radio presenter and a watch that costs more than Papa's house.",
      ),
      n(
        '"Ladies. I\'ll be direct. Twelve billion naira for the mineral rights to Ugwu Ọma. Six each. Generational wealth. You never have to work another night shift, Miss Okonkwo."',
      ),
      n(
        '"And the farmers will be resettled to brand-new houses by the expressway. Electricity. Running water. Better than they have now."',
      ),
      n('He slides a contract across the white tablecloth. A gold pen on top.'),
    ],
    [
      choice(
        'sell',
        'Pick up the pen. Twelve billion naira is twelve billion naira.',
        'hh5_adaku',
        { set: { offer: 1 } },
      ),
      choice(
        'lease',
        '"We\'ll talk about a lease. The community keeps the land and a share of every tonne."',
        'hh5_adaku',
        {
          then: [
            say(
              'nneka',
              'normal',
              "We'll talk about a lease. The community keeps the land and a share of every tonne.",
            ),
            n(
              "Engineer Okoro's smile stays exactly where it is. His eyes go cold.",
            ),
          ],
          set: { offer: 2 },
          effects: { resolve: 1, roots: 1 },
        },
      ),
      choice(
        'refuse',
        'Push the contract back across the table. "Papa said no for thirty-seven years."',
        'hh5_adaku',
        {
          then: [
            n(
              'You push the contract back across the white tablecloth, gold pen and all.',
            ),
            say(
              'nneka',
              'normal',
              "Papa said no for thirty-seven years. I'm not going to undo that over dessert.",
            ),
          ],
          set: { offer: 3 },
          effects: { roots: 2 },
        },
      ),
    ],
  ),

  scene(
    'hh5_adaku',
    'nsukka_room',
    [
      n(
        'At the dinner, Nneka picked up the gold pen. She held it over the contract for a long time. Then she looked at you, and put it down. "Not without my sister." Okoro smiled like a man who has heard "not yet" before.',
        { condition: is('offer', 1) },
      ),
      n(
        'You lie awake in Nsukka after the dinner, doing maths on the ceiling.',
      ),
      n(
        "You've read every paper on small-scale lithium mining in Africa. Zimbabwe. Ghana. Most of the time, the company takes the money and the village gets a road and a cough.",
      ),
      n(
        'But not always. In two places, communities formed cooperatives and hired the miners, instead of the other way round. The farmers kept their land on the surface. The money stayed in the valley.',
      ),
      n(
        'You get up and start writing. By sunrise you have eleven pages and a name: Ugwu Ọma Community Minerals Cooperative.',
        { effect: 'pulse' },
      ),
    ],
    [
      choice(
        'send_nneka',
        'Send it to Nneka and Chidi before you lose your nerve.',
        'hh5_uncle',
        { effects: { resolve: 1, family: 1 }, set: { coop: 1 } },
      ),
      gemChoice(
        'professor',
        'Take it to your geology professor first. Make it bulletproof.',
        'hh5_uncle',
        15,
        { effects: { resolve: 2 }, set: { coop: 2 } },
      ),
    ],
    { pov: 'adaku' },
  ),

  scene(
    'hh5_uncle',
    'compound_evening_veranda',
    [
      n(
        "Wednesday. Uncle Obiora comes to the compound alone. No convoy. No agbada. A plain shirt, and his shoulders lower than you've ever seen them.",
      ),
      say(
        'obiora',
        'sad',
        "Nneka. I owe Greenrock four hundred million naira. Advances. Loans. Onitsha again. If the land isn't signed by the end of the month, they take my house, and my children's school fees, and my name.",
      ),
      say(
        'obiora',
        'sad',
        'Your father paid my debts three times. I hated him for it every time. I wanted, just once, to be the brother who had something.',
      ),
      say(
        'obiora',
        'normal',
        "I'm not asking for anything. I came to say sorry to your mother. And to the girl.",
      ),
    ],
    [
      choice(
        'forgive_uncle',
        'Pour him a glass of water. Tell him he can still be that brother. Help you protect the farms.',
        'hh5_chidi',
        {
          then: [
            n('You pour him a glass of water. Your hand is steadier than his.'),
            say(
              'nneka',
              'normal',
              'You can still be that brother, Uncle. Help us protect the farms.',
            ),
            n('He looks at the glass for a long time. Then he drinks it.'),
          ],
          effects: { family: 3 },
          set: { uncleTurned: 1 },
        },
      ),
      choice(
        'expose_uncle',
        '"You burned Nne Ugo\'s yam barns, Uncle. Sorry isn\'t enough."',
        'hh5_chidi',
        {
          then: [
            say(
              'nneka',
              'angry',
              "You burned Nne Ugo's yam barns, Uncle. Sorry isn't enough.",
            ),
            n(
              "He doesn't deny it. He stands up, very slowly, like an old man, and walks out of the gate without looking back.",
            ),
          ],
          effects: { resolve: 2 },
        },
      ),
    ],
    { pov: 'nneka' },
  ),

  scene(
    'hh5_chidi',
    'mango_tree_dusk',
    [
      n('The mango tree. Of course.'),
      n(
        "Chidi has read Adaku's eleven pages three times. He's written forty more.",
        { condition: atLeast('coop', 1) },
      ),
      say(
        'chidi',
        'normal',
        'It can work. Legally, it can work. It needs one more thing: someone the community trusts to run it. Someone who stays.',
      ),
      say(
        'chidi',
        'sad',
        'And I need to know something for myself, not as your lawyer. Are you staying, Nneka?',
      ),
    ],
    [
      choice('stay', '"I\'m staying."', 'hh5_end', {
        then: [
          say('nneka', 'normal', "I'm staying."),
          n(
            "Chidi takes off his glasses and cleans them on his shirt, which is what he does when he doesn't trust his face.",
          ),
        ],
        effects: { chidi: 2, roots: 2 },
        set: { stayHome: 1 },
      }),
      choice(
        'undecided',
        '"Ask me again after the New Yam festival. I\'ll have an answer."',
        'hh5_end',
        {
          then: [
            say(
              'chidi',
              'normal',
              "After the New Yam festival. I'll be here. I'm always here.",
            ),
          ],
          effects: { chidi: 1 },
        },
      ),
      choice(
        'atlanta',
        '"I have to go back. For a while. That doesn\'t mean I\'m leaving."',
        'hh5_end',
        {
          then: [
            say('chidi', 'sad', 'For a while.'),
            say(
              'chidi',
              'normal',
              "Then I'll learn how to use WhatsApp video properly. My mother says I hold the phone like a radio.",
            ),
          ],
          effects: { resolve: 1 },
          set: { stayHome: 0 },
        },
      ),
    ],
  ),

  scene(
    'hh5_end',
    'compound_gate_morning',
    [
      n(
        "Friday. The Igwe's messenger again, on the same motorbike, grinning this time.",
      ),
      n(
        '"The Igwe will hear the matter of Ugwu Ọma at the New Yam festival. Before all of Amaeze, Umuezi and Ogbu. Greenrock may speak. The family may speak. The people will listen, and then he will decide."',
      ),
      n(
        'Mama reads the message twice and laughs out loud for the first time since the burial.',
      ),
      say(
        'mama',
        'happy',
        'Your father always said the New Yam was when this village told the truth. Too full of food to lie.',
      ),
    ],
    { chapterEnd: 'hh6_title' },
  ),
];
