// Blood of the Orísà — Chapter 1: The Inheritance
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

export const chapter1: Scene[] = [
  titleCard(
    'bo1_title',
    'bookcover',
    'CHAPTER 1',
    'THE INHERITANCE',
    'bo1_box',
    { pov: 'amaka' },
  ),

  scene(
    'bo1_box',
    'ikoyi_bedroom_night',
    [
      n('Lagos. The third night of rain since your grandmother died.'),
      n(
        "You haven't slept properly since Sunday. Every time you close your eyes you hear her humming in the kitchen in Surulere, off-key, the same three lines of the same old song.",
      ),
      n(
        'On your bed is a carved wooden box Aunty Folake brought this afternoon. She put it in your hands, said "Mama wanted you to have this," and left before you could ask anything.',
      ),
      n(
        'Inside, on faded red velvet: a bronze pendant shaped like a crescent moon wearing a crown. Heavier than it looks. Warm, as if someone just took it off.',
        { background: 'pendant_in_hand' },
      ),
      n(
        'Under it, a note in Grandma Àdùnní\'s careful handwriting: "Amaka. Wear it. Listen to it. Don\'t ever let it go quiet."',
        { background: 'pendant_in_hand' },
      ),
      n('And then you hear it.', {
        effect: 'pulse',
        background: 'pendant_closeup',
      }),
      n(
        "A hum. Low and steady, under the rain, under the generator next door. You've spent eight years mixing sound for concerts. You know the hum of a cable, a fridge, a bad speaker. This is none of those.",
        { background: 'pendant_closeup' },
      ),
      n("It's coming from the bronze.", { background: 'pendant_closeup' }),
    ],
    [
      choice('wear_it', 'Put it on. She asked you to.', 'bo1_flicker', {
        then: [
          n(
            'The chain is cold for one second, then warm, as if it has been waiting for your neck.',
          ),
          n(
            'The hum settles under your collarbone, steady, like a second heartbeat.',
          ),
        ],
        set: { wearing: 1 },
        effects: { bond: 2 },
      }),
      choice(
        'box_it',
        "Close the box. You're tired, and this is too strange.",
        'bo1_flicker',
        {
          then: [
            n(
              "You close the lid and push the box to the far end of the bed. The hum doesn't care. It carries on through the wood.",
            ),
          ],
          effects: { bond: 0 },
        },
      ),
      choice(
        'record_it',
        'Get your field recorder. If it makes a sound, you can measure it.',
        'bo1_flicker',
        {
          then: [
            n(
              'You set up the recorder on the pillow, headphones on, levels up. Your hands are shaking. Your hands never shake at work.',
            ),
          ],
          effects: { bond: 1, evidence: 1 },
        },
      ),
    ],
  ),

  scene(
    'bo1_flicker',
    'room_flicker',
    [
      n(
        'The lights flicker. Once. Twice. The hum climbs, a semitone at a time, until your teeth ache.',
        { effect: 'shake' },
      ),
      n(
        "Your recorder's needle is pinned in the red. 432 hertz, steady as a tuning fork, from a piece of metal that has no battery.",
        { condition: is('evidence', 1) },
      ),
      n(
        'In the black glass of the window, behind your own reflection, there is a woman.',
        { background: 'room_dark_glow', effect: 'flash' },
      ),
      n("Tall. Old. Crowned in silver. Her eyes are your grandmother's eyes.", {
        background: 'room_dark_glow',
      }),
      say(
        'iya',
        'normal',
        'Ọmọ mi. My child. They are coming for what is ours.',
        { background: 'room_dark_glow' },
      ),
      n(
        'When the lights steady, she is gone. The pendant is warm against your skin.',
        {
          background: 'room_dark_glow',
          variants: [
            {
              condition: is('wearing', 0),
              text: 'When the lights steady, she is gone. Through the closed lid of the box, the hum goes on.',
            },
          ],
        },
      ),
      n('Your phone rings. AUNTY FOLAKE.', { background: 'phone_in_hand' }),
      say('folake', 'normal', 'Amaka. Did you open the box?', {
        phone: true,
        background: 'phone_in_hand',
      }),
      say(
        'folake',
        'sad',
        "Don't tell anyone what's in it. Not your friends. Not the police. Promise me.",
        { phone: true, background: 'phone_in_hand' },
      ),
    ],
    [
      choice(
        'tell_vision',
        '"Aunty, I just saw a woman in my window. She looked like Grandma."',
        'bo1_folake_reply',
        { effects: { folakeTrust: 1, bond: 1 } },
      ),
      choice(
        'lie_folake',
        '"I haven\'t opened it yet." Keep it to yourself for now.',
        'bo1_funeral',
        { effects: { folakeTrust: -1 } },
      ),
      gemChoice(
        'ask_folake',
        '"What was Grandma, Aunty? Really?"',
        'bo1_folake_slip',
        10,
        { effects: { folakeTrust: 1, bond: 1 } },
      ),
    ],
  ),

  scene(
    'bo1_folake_reply',
    'phone_in_hand',
    [
      n('A long silence on the line. You can hear her breathing.'),
      say('folake', 'sad', 'Then it has already started.'),
      say(
        'folake',
        'normal',
        "Keep it close. Lock your door. I'll see you at the church.",
      ),
      n('She hangs up before you can ask what has started.'),
    ],
    'bo1_funeral',
  ),

  scene(
    'bo1_folake_slip',
    'phone_in_hand',
    [
      say(
        'folake',
        'sad',
        "She was a keeper, Amaka. Like her mother. Like her mother's mother.",
      ),
      say('amaka', 'confused', 'A keeper of what?'),
      say(
        'folake',
        'angry',
        'Of something that should stay asleep. I was supposed to be next. I said no.',
      ),
      say(
        'folake',
        'sad',
        "And now it's you. I'm so sorry, my darling. Lock your door.",
      ),
    ],
    'bo1_funeral',
  ),

  scene(
    'bo1_funeral',
    'church_interior',
    [
      n(
        'Saturday. The Cathedral Church of Christ, Marina. Six hundred people in white lace and black gele. Grandma Àdùnní taught half of them to read.',
      ),
      n(
        'Kunle is beside you, in the only suit he owns, holding your hand so hard it hurts. Good. You need something to hurt in the right place.',
      ),
      say(
        'kunle',
        'sad',
        'She used to give me Bournvita every time I came to your house. Every single time. Even when I was thirty.',
      ),
      n(
        "After the service, a man in a dark jacket waits at the end of your pew. Short hair, careful beard, a face you'd know anywhere. Tunde Bakare. Three doors down. You haven't really talked in five years.",
      ),
      say(
        'tunde',
        'sad',
        "Amaka. I'm so sorry. She was... she used to chase us off her mango tree with a broom. I loved her.",
      ),
      say(
        'tunde',
        'normal',
        "I'm not here as a detective. But I have to ask. When you last saw her, did she seem afraid of anyone? Did anyone come to the house?",
      ),
      n('Under your blouse, the pendant hums one note higher.', {
        condition: is('wearing', 1),
      }),
    ],
    [
      choice(
        'tell_tunde',
        "Tell him about the box, the hum, Folake's warning.",
        'bo1_cemetery',
        {
          then: [
            say(
              'amaka',
              'normal',
              "There's a box. Grandma left me a pendant. It hums, Tunde. And Aunty Folake told me not to tell anyone, especially the police.",
            ),
            say(
              'tunde',
              'normal',
              "Then it's a good thing I'm not here as police.",
            ),
            n(
              "He writes nothing down. He just listens, the way he used to when you were children and you told him your mother's rules.",
            ),
          ],
          effects: { tunde: 2, heat: 1 },
        },
      ),
      choice(
        'deflect_tunde',
        '"She was eighty-one, Tunde. Her heart stopped."',
        'bo1_cemetery',
        {
          then: [
            say(
              'amaka',
              'normal',
              'She was eighty-one, Tunde. Her heart stopped.',
            ),
            say('tunde', 'sad', 'Maybe.'),
            n(
              "He nods slowly. He doesn't believe you. Worse, you can tell he doesn't believe it either.",
            ),
          ],
          effects: { tunde: -1 },
        },
      ),
      choice('ask_why', '"Why are you asking me that?"', 'bo1_cemetery', {
        then: [
          say('amaka', 'normal', 'Why are you asking me that?'),
          say(
            'tunde',
            'normal',
            "Because her death certificate was signed in four hours. I've never seen one signed in four hours.",
          ),
          n(
            'He says it quietly, and then he walks away before you can ask anything else.',
          ),
        ],
        effects: { tunde: 1, evidence: 1 },
      }),
    ],
  ),

  scene(
    'bo1_cemetery',
    'ikoyi_cemetery',
    [
      n(
        'Ikoyi Cemetery. Grey rain. Umbrellas like black flowers around the grave.',
        {
          variants: [
            {
              condition: atLeast('evidence', 1),
              text: 'Ikoyi Cemetery. Grey rain. Tunde\'s words keep circling in your head: "The death certificate was signed in four hours. I\'ve never seen one signed in four hours."',
            },
          ],
        },
      ),
      n(
        'As they lower her, you look up across the grave, and a man is looking straight at you.',
      ),
      n(
        'Indigo agbada. Dark fila. Very still, the way nothing in Lagos is ever still. A single bronze bead on a cord at his throat.',
      ),
      say(
        'stranger',
        'normal',
        'The moon remembers whose daughter you are, Amaka.',
      ),
      n(
        "He didn't shout. You heard him anyway, clearly, over the rain and the choir and forty metres of wet grass.",
        { effect: 'pulse' },
      ),
      say('stranger', 'normal', 'Do not let them take the hum.'),
      n('A row of mourners crosses between you. When they pass, he is gone.'),
    ],
    [
      choice('chase', 'Run after him.', 'bo1_chase', { effects: { bond: 1 } }),
      choice(
        'stay',
        'Stay at the graveside with Aunty Folake.',
        'bo1_reception',
        { effects: { folakeTrust: 1 } },
      ),
    ],
  ),

  scene(
    'bo1_chase',
    'ikoyi_cemetery',
    [
      n(
        'You run between the headstones in your funeral shoes, mud to the ankle, Kunle shouting your name behind you.',
      ),
      n(
        'At the cemetery gate there is no one. Only a single bronze bead, lying on the wet stone of the gatepost, like it was placed there for you.',
      ),
      n("It's warm."),
    ],
    'bo1_reception',
  ),

  scene(
    'bo1_reception',
    'reception_hall',
    [
      n(
        'The reception. Jollof, moi-moi, a highlife band playing too softly, aunties telling stories about Grandma that make you laugh and then cry and then laugh.',
        { background: 'reception_greeting' },
      ),
      n(
        'Then the room goes quiet the way rooms in Lagos go quiet for one kind of person.',
      ),
      n(
        'Four men carry in a wreath taller than any of them. White lilies, gold ribbon: "With deepest sympathy. Senator Olúṣẹ̀gun Akinlàdé."',
      ),
      n(
        "Senator Akinlàdé. Third term. Philanthropist. Everyone says he'll run for president.",
      ),
      n(
        "Aunty Folake drops her glass. It doesn't break. She just stands there, staring at the ribbon, while the orange juice spreads across the tiles.",
      ),
      n(
        "A smiling man in a perfect suit finds you by the buffet. The Senator's aide.",
      ),
      n(
        '"The Senator knew your grandmother many years ago. He would be honoured to help with anything. Her estate. Her papers. Her old things. Anything at all."',
      ),
    ],
    [
      choice('polite', 'Thank him politely and walk away.', 'bo1_suya', {
        then: [
          say('amaka', 'normal', "Thank you. That's very kind of the Senator."),
          n(
            'You walk away with a smile fixed on your face. Behind you, you can feel the aide watching you all the way to the door.',
          ),
        ],
      }),
      choice(
        'cold',
        '"My grandmother never mentioned the Senator. Not once."',
        'bo1_suya',
        {
          then: [
            say(
              'amaka',
              'normal',
              'My grandmother never mentioned the Senator. Not once.',
            ),
            n("The aide's smile doesn't move at all. That is somehow worse."),
            n(
              '"Then he will be delighted to tell you about her himself," he says, and slides a business card into your hand.',
            ),
          ],
          effects: { heat: 1, bond: 1 },
        },
      ),
    ],
  ),

  scene(
    'bo1_suya',
    'suya_spot_night',
    [
      n(
        'Night. Kunle drives you to Mallam Sani\'s suya spot on Allen Avenue because, he says, "grief is not an excuse to starve."',
        { background: 'suya_spot_arrival' },
      ),
      say(
        'kunle',
        'happy',
        'Extra yaji for you. Extra onions for me. Like old times.',
      ),
      say('kunle', 'confused', 'Amaka. Why is your chest glowing?', {
        condition: is('wearing', 1),
      }),
      say('kunle', 'confused', 'Amaka. Why is your bag humming?', {
        condition: is('wearing', 0),
      }),
      n('You look down. A faint gold light, pulsing like a heartbeat. Fast.'),
      n(
        "Your phone buzzes. Your flat's door camera: MOTION DETECTED. Then: CAMERA OFFLINE.",
        { effect: 'glitch' },
      ),
    ],
    [
      choice('go_home', '"Drive. Now."', 'bo1_flat', { effects: { kunle: 1 } }),
      choice('call_tunde', 'Call Tunde first.', 'bo1_flat', {
        effects: { tunde: 1, evidence: 1 },
      }),
    ],
  ),

  scene(
    'bo1_flat',
    'amaka_flat_doorway_night',
    [
      n('Your front door is open. Not broken. Opened.', { effect: 'shake' }),
      n(
        'Tunde is already there, torch in hand, because you called him and he drove like a madman.',
        { condition: atLeast('tunde', 2) },
      ),
      n(
        "Drawers pulled out. Mattress slit. Your laptop gone. Grandma's photo album gone. The wooden box on the floor, open, empty.",
      ),
      n("They didn't find what they came for. It's around your neck.", {
        variants: [
          {
            condition: is('wearing', 0),
            text: "They didn't find what they came for. When the camera went off, you grabbed it out of the box and into your bag without thinking. You don't remember doing that. Your hands did.",
          },
        ],
      }),
      n(
        "On your bedroom door handle, someone has tied one of Grandma's headscarves. The blue one she wore to church. Knotted three times.",
      ),
      say(
        'kunle',
        'shocked',
        "Amaka, that's a warning. That is a whole warning.",
      ),
      say('amaka', 'angry', "No. That's an invitation."),
    ],
    'bo1_case_file',
  ),

  scene(
    'bo1_case_file',
    'law_office',
    [
      n(
        "Monday, 2 a.m. Lagos State Police Command, Ikeja. The detectives' room is empty except for you and a dying fan.",
      ),
      n(
        'Àdùnní Ọláníyan. Eighty-one. Died at home. Natural causes. Certificate signed four hours later by a pathologist who usually takes three days.',
      ),
      n(
        'You turn the page. Hospital visitor log, the night she was admitted for "dizziness", two days before she died.',
      ),
      n(
        '09:42 p.m. Visitor: Mr. K. Dàda. Relationship: "family friend". Signed in with a VIP pass. You know that name. You\'ve seen it on press releases. Dàda is Senator Akinlàdé\'s chief of staff.',
        { effect: 'pulse' },
      ),
      say('tunde', 'normal', 'Mama Àdùnní. What were you mixed up in?'),
    ],
    [
      choice(
        'official',
        'Write it up officially. Request the autopsy be reopened.',
        'bo1_end',
        {
          then: [
            n(
              'You type the request at 2:40 a.m. and send it before you can talk yourself out of it. Request: autopsy to be reopened. Reason: irregularities.',
            ),
          ],
          effects: { evidence: 1, heat: 2 },
        },
      ),
      choice(
        'quiet',
        "Copy the file quietly. Don't tell anyone yet.",
        'bo1_end',
        {
          then: [
            n(
              'You photocopy every page on the old machine in the corridor, one page at a time, wincing every time it clunks. The copy goes into a brown envelope. The envelope goes under your shirt.',
            ),
          ],
          effects: { evidence: 2 },
        },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo1_end',
    'law_office',
    [
      n('By morning, the original file has gone missing from the cabinet.', {
        variants: [
          {
            condition: atLeast('heat', 3),
            text: 'By morning, your request is "under review", the original file has vanished from the cabinet, and your boss has asked twice, smiling, why you\'re so interested in an old woman\'s heart attack.',
          },
        ],
      }),
      n('Your copy is in your car, under the spare tyre.', {
        condition: atLeast('evidence', 3),
      }),
      n("Your phone lights up. A text from a number you don't know."),
      n(
        '"Professor Chidozie Eze. UNILAG, History, Room 214. She trusted him. So should Amaka. — A."',
        { effect: 'glitch' },
      ),
    ],
    { chapterEnd: 'bo2_title' },
  ),
];
