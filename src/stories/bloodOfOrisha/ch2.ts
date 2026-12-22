// Blood of the Orísà — Chapter 2: The Professor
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

export const chapter2: Scene[] = [
  titleCard(
    'bo2_title',
    'university_hallway',
    'CHAPTER 2',
    'THE PROFESSOR',
    'bo2_unilag',
    { pov: 'amaka' },
  ),

  scene(
    'bo2_unilag',
    'university_hallway',
    [
      n(
        'University of Lagos, Akoka. Tuesday afternoon. Students drift past with laptops and gala, arguing about a strike.',
        {
          variants: [
            {
              condition: atLeast('tunde', 2),
              text: 'University of Lagos, Akoka. Tuesday afternoon. Tunde forwarded you the text at 6 a.m. with three words: "Go. Be careful."',
            },
          ],
        },
      ),
      n(
        "Kunle walks beside you with his camera bag, pretending he isn't scanning every face.",
      ),
      say(
        'kunle',
        'normal',
        "If this professor turns out to be a 419 man, I'm taking his picture and posting it everywhere.",
      ),
      n(
        'Room 214. The door is half open. Inside: books to the ceiling, bronze masks on every shelf, and a small grey-haired man with round glasses who looks up and goes completely still.',
      ),
      say(
        'professor',
        'shocked',
        "Àdùnní's granddaughter. You have her face. God help you, you have her face.",
      ),
    ],
    'bo2_study',
  ),

  scene(
    'bo2_study',
    'professor_study',
    [
      say('professor', 'normal', 'May I see it?'),
      n(
        "You hold out the crescent. He doesn't take it. He leans over it with a magnifying glass, his hands behind his back like a boy at a museum.",
        { background: 'professor_pendant_closeup' },
      ),
      say(
        'professor',
        'normal',
        'Five hundred years old, at least. Lost-wax casting, the old guild technique. Women casters. History forgot their names. I have spent forty years trying to remember them.',
        { background: 'professor_pendant_closeup' },
      ),
      say(
        'professor',
        'normal',
        'There were three keys. The crescent, the full moon, the dark moon. Together they hold something down.',
      ),
      say('amaka', 'confused', 'Hold what down?'),
      say(
        'professor',
        'sad',
        'Your grandmother called it Ẹni-Ebi. The Hungry One. Not a god. Never a god. A hunger. It finds people who want things, and it gives them what they want, and it eats what they love in exchange.',
      ),
      say(
        'professor',
        'normal',
        "The keepers, your grandmother's line, kept it sleeping. As long as a keeper listens to the crescent, it stays down.",
      ),
      n('"Don\'t ever let it go quiet." Her note. Of course.', {
        effect: 'pulse',
      }),
    ],
    [
      choice(
        'believe',
        '"I believe you. I saw her. The first one. In my window."',
        'bo2_journal',
        {
          then: [
            say(
              'amaka',
              'normal',
              'I believe you. I saw her. The first one. In my window.',
            ),
            n(
              'The professor sits down very slowly, as if his knees have decided for him.',
            ),
            say('professor', 'sad', 'Then it is later than I thought.'),
          ],
          effects: { bond: 2 },
        },
      ),
      choice(
        'skeptic',
        '"Professor, with respect, I mix concerts. I don\'t do spirits."',
        'bo2_journal',
        {
          then: [
            say(
              'amaka',
              'normal',
              "Professor, with respect, I mix concerts. I don't do spirits.",
            ),
            say(
              'professor',
              'normal',
              'Neither did I. For thirty years. Then your grandmother let me hold it.',
            ),
            n('The crescent hums in your palm, as if it is laughing at you.'),
          ],
          effects: { kunle: 1 },
        },
      ),
      gemChoice(
        'let_listen',
        'Hold the crescent near his oldest bronze mask and listen.',
        'bo2_mask',
        12,
        { effects: { bond: 3 } },
      ),
    ],
  ),

  scene(
    'bo2_mask',
    'professor_study',
    [
      n(
        'The moment the crescent comes near the mask, the hum changes key. A second note answers it. Older. Deeper.',
        { effect: 'pulse' },
      ),
      n(
        'For one second, you are somewhere else: firelight, a courtyard, a ring of women with clay on their arms, pouring bright metal and singing the song your grandmother hummed off-key in her kitchen. The same three lines.',
        { effect: 'flash' },
      ),
      say(
        'professor',
        'shocked',
        "You heard them. Didn't you. She said the keeper would hear the casters.",
      ),
      say('amaka', 'shocked', "They were singing Grandma's song."),
    ],
    'bo2_journal',
  ),

  scene(
    'bo2_journal',
    'professor_study',
    [
      say(
        'professor',
        'sad',
        'Three weeks ago she posted me this. Registered mail. Your grandmother never posted anything; she said NIPOST was a conspiracy.',
      ),
      n(
        'A single page torn from a notebook. Her handwriting, shakier than you remember.',
      ),
      n(
        '"Chidi. Akinlàdé\'s son has come back for the crescent. His father asked in 1983 and I said no. The son does not ask. If I die suddenly, it was him. Amaka must go to the spring before the eclipse. Àdìó will take her."',
      ),
      say('kunle', 'shocked', 'Senator Akinlàdé. The wreath man.'),
      say(
        'professor',
        'normal',
        'There is an eclipse in eighteen days. A total one. The first over Lagos in a hundred years.',
      ),
      n('The pendant is very warm now.'),
    ],
    'bo2_tunde_boss',
  ),

  scene(
    'bo2_tunde_boss',
    'law_office',
    [
      n(
        "Same afternoon. Assistant Commissioner Okafor's office. Air conditioning so cold it hurts, and a framed photo of the ACP shaking hands with Senator Akinlàdé.",
      ),
      n(
        '"Bakare. The Ọláníyan file. Old woman, heart attack. Why is it on my desk with your name on it?"',
        {
          variants: [
            {
              condition: atLeast('heat', 3),
              text: "\"Bakare. You requested an autopsy on a senator's friend's friend's grandmother. Do you know how many phone calls I've had this morning? Eleven. Eleven, Bakare.\"",
            },
          ],
        },
      ),
      n('"Case closed. Go and find me some armed robbers."'),
      n(
        'Back at your desk, you find a pawnshop receipt clipped to your copy of the file. A neighbour of the old woman reported it last week: someone sold a "leather notebook with old writing" at a shop in Ọ̀jọ́ for petrol money. Nobody followed up.',
      ),
    ],
    [
      choice(
        'pawn_alone',
        'Go to the pawnshop alone. Tonight.',
        'bo2_pawnshop',
        {
          then: [
            n(
              "You don't tell anyone. You sign out at six like a man going home, and drive the other way, to Ọ̀jọ́.",
            ),
          ],
          effects: { evidence: 1 },
        },
      ),
      choice(
        'pawn_call',
        'Call Amaka first. She should know.',
        'bo2_pawnshop',
        {
          then: [
            n('Amaka picks up on the first ring.'),
            say(
              'amaka',
              'normal',
              'Her notebook? Grandma never let anyone touch that notebook.',
            ),
            say(
              'tunde',
              'normal',
              "Then I'll get it back for her. I'll call you from the shop.",
            ),
          ],
          effects: { tunde: 2 },
        },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo2_pawnshop',
    'pawn_shop',
    [
      n(
        'Ọ̀jọ́, 8 p.m. A pawnshop the size of a wardrobe, crammed with radios, rice cookers and a wedding dress in a plastic bag.',
      ),
      n(
        'The owner, Alhaji Bello, recognises a policeman when he sees one, and decides helpfulness is cheaper than a raid.',
      ),
      n(
        '"The notebook? Small boy sold it. Area boy. Said he found it. I gave him three thousand naira."',
      ),
      n(
        "He produces half of it. Literally half: the leather cover torn down the spine. Grandma Àdùnní's handwriting, dated entries, and a list of names going back to 1923.",
      ),
      n(
        '"The other half, one man bought yesterday. Old man. Agbada like night. He had a bronze bead here." He touches his throat.',
      ),
      say('tunde', 'confused', 'Did he say why?'),
      n(
        '"He said, \'So the dogs cannot read it.\' Then he paid me ten times what I asked."',
      ),
    ],
    [
      choice(
        'take_half',
        'Bag it as evidence. Chain of custody, properly.',
        'bo2_eze_gone',
        {
          then: [
            n(
              'Evidence bag. Label. Date, time, signature. If this ever reaches a courtroom, nobody will be able to say you planted it.',
            ),
          ],
          effects: { journal: 1, evidence: 2 },
        },
      ),
      choice(
        'give_amaka',
        "Take it to Amaka. It's her grandmother's, not the state's.",
        'bo2_eze_gone',
        {
          then: [
            n(
              'You wrap it in a clean handkerchief instead of an evidence bag. Some things belong to a family before they belong to a case.',
            ),
          ],
          effects: { journal: 1, tunde: 2, evidence: 1 },
        },
      ),
      choice(
        'warrant',
        'Do it by the book: leave it, come back tomorrow with a warrant.',
        'bo2_eze_gone',
        {
          then: [
            n(
              'You leave it on the counter and tell Alhaji Bello you will be back tomorrow, with paper. He promises to keep it safe. He looks at the door when he says it.',
            ),
          ],
          effects: { evidence: 1 },
        },
      ),
    ],
    { pov: 'tunde' },
  ),

  scene(
    'bo2_eze_gone',
    'professor_study',
    [
      n('11:40 p.m. Professor Eze calls you, whispering.'),
      say(
        'professor',
        'shocked',
        "Amaka. There are men outside my office. Three of them. They've been there twenty minutes.",
        { phone: true },
      ),
      say(
        'professor',
        'normal',
        'Listen to me. Whatever happens, the full moon is not in a museum anymore. It was sold in London last year to a company called Crescent Holdings. Find out who owns...',
        { phone: true },
      ),
      n('The line goes dead.', { effect: 'glitch' }),
      n(
        'Kunle drives the twelve minutes to Akoka in seven. Room 214 is wrecked. Books everywhere. The bronze masks smashed. His round glasses on the floor, one lens cracked.',
      ),
      n(
        'Outside, a car engine. Tail lights turning out of the faculty car park.',
        { background: 'university_hallway' },
      ),
    ],
    [
      choice('follow', '"Kunle. Follow them."', 'bo2_chase', {
        effects: { kunle: 1, heat: 1 },
      }),
      choice(
        'call_police',
        "Call Tunde and stay put. Don't lose the scene.",
        'bo2_wait',
        { effects: { tunde: 1, evidence: 1 } },
      ),
    ],
    { pov: 'amaka' },
  ),

  scene(
    'bo2_chase',
    'car_escape_night',
    [
      n(
        "Kunle's Corolla has no business doing what he makes it do on the Third Mainland Bridge.",
      ),
      say(
        'kunle',
        'angry',
        'If I die tonight, tell my mother it was for a good cause and the car was already bad!',
      ),
      n(
        "A black SUV, no plates. You get close enough to see a passenger door window roll down. Professor Eze's face, pale, pressed to the glass.",
        { effect: 'shake' },
      ),
      n(
        'Then a tanker swings across two lanes in front of you, and by the time Kunle stops screaming, the SUV is gone.',
      ),
      n(
        "But you got something. In your mixing brain, you replayed it three times: the SUV's horn, a strange double tone. Custom. Expensive. You'd know it again anywhere.",
        { condition: atLeast('bond', 3) },
      ),
    ],
    'bo2_end',
  ),

  scene(
    'bo2_wait',
    'professor_study',
    [
      n(
        'Tunde arrives with two uniforms and a forensics kit he clearly brought from home.',
      ),
      say(
        'tunde',
        'normal',
        "Don't touch anything. Amaka. Look at me. Are you hurt?",
      ),
      say(
        'tunde',
        'normal',
        'I found half her journal. In a pawnshop. Someone bought the other half before me. An old man in an indigo agbada.',
        { condition: is('journal', 1) },
      ),
      n(
        'He photographs every boot print on the wet floor. One of them has a cracked sole in a shape you can see from across the room.',
      ),
    ],
    'bo2_end',
  ),

  scene(
    'bo2_end',
    'amaka_kunle_out',
    [
      n(
        '2 a.m. Kunle drops you at your flat. You stand at the gate in the rain, too tired to open it.',
      ),
      n(
        'A man is standing under the almond tree across the street. Indigo agbada. Bronze bead.',
      ),
      n('This time he walks toward you.'),
      say(
        'stranger',
        'normal',
        'My name is Àdìó. I stood beside your grandmother for forty years. I was not there the night she died. I will never forgive myself.',
      ),
      say(
        'stranger',
        'sad',
        'Your professor is alive. They need what is in his head. If you want him to stay alive, come with me to the spring. Before the moon is full.',
      ),
      n('He holds out the other half of a leather notebook.', {
        condition: is('journal', 1),
      }),
    ],
    { chapterEnd: 'bo3_title' },
  ),
];
