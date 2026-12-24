// Owambe Season, Part 2 — Chapter 6: Igba Nkwu
import { Scene } from '../../engine/types';
import {
  all,
  atLeast,
  branch,
  choice,
  gemChoice,
  is,
  n,
  not,
  outfit,
  powerChoice,
  say,
  scene,
  titleCard,
  wardrobe,
} from '../dsl';

const office = (v: number) => is('office', v);

export const chapter6: Scene[] = [
  titleCard(
    'dd6_title',
    'daniels_compound_dawn',
    'CHAPTER 6',
    'IGBA NKWU',
    'dd6_dawn',
    { pov: 'ada' },
  ),

  // ── Sunrise: the truth ───────────────────────────────────────────────────
  scene(
    'dd6_dawn',
    'daniels_compound_dawn',
    [
      n(
        'Sunday, 6 a.m. December 21st. Mist on the red earth. Somewhere, a cock that has clearly been awake for hours.',
      ),
      n(
        'Under the mango tree, Mrs. Adebayo-Coker sits on a plastic chair in her nightdress and a shawl. Tolani sits on the chair facing her. Femi stands a little way off.',
        {
          variants: [
            {
              condition: is('femi', 2),
              text: 'Under the mango tree, Mrs. Adebayo-Coker sits on a plastic chair in her nightdress and a shawl. Tolani sits on the chair facing her, alone. Femi watches from the guest-house steps.',
            },
          ],
        },
      ),
      n('When you try to walk away, Mrs. Adebayo-Coker lifts one hand.'),
      say(
        'mummy',
        'normal',
        'Stay, Ada. You are the only person in two years who has never lied to me.',
      ),
      say(
        'mummy',
        'sad',
        'Tolani. Before I married your father, I loved a man called Tokunbo. He died on the Lagos–Ibadan expressway in 1998. Three weeks later, I found out I was carrying you.',
      ),
      n(
        'Tolani does not move. A mango falls somewhere behind you. Nobody looks.',
      ),
      say(
        'mummy',
        'sad',
        'Babatunde Adebayo-Coker married me knowing. He held you first, before me. He chose you, my darling. Every single day, until the day he died, he chose you.',
      ),
      say(
        'mummy',
        'normal',
        'Grace typed the letters. Grace knew everything. That is what Simisola has in her drawer.',
      ),
      n('A long silence.'),
      say('tolani', 'sad', 'Daddy knew? From the first day?'),
      say('mummy', 'sad', 'From the first day.'),
      say(
        'mummy',
        'normal',
        'And Dapo and the uncles think that letter makes you less of an Adebayo. Let them think it. Your father thought of them first.',
      ),
      n(
        'She takes a folded envelope from the pocket of her shawl. The paper is old and soft. The handwriting on it is large and slanting, the handwriting on every birthday card Tolani ever got from her father.',
      ),
      n(
        '"Lagos, 14th March 1999. To my family, and to any court in Nigeria. Tolani Adebayo-Coker is my daughter in every way that matters, and in my will. Any man in this family who says otherwise can take it up with me in heaven. Babatunde Adebayo-Coker."',
      ),
      say(
        'mummy',
        'sad',
        'He wrote it the week you were born. He knew his brothers. He made his lawyer keep a copy, and he made me keep this one close to me, always.',
      ),
      n('Tolani reads it three times. Her lips move on the last line.'),
      say(
        'tolani',
        'normal',
        'Then he is my father. That is the end of the story.',
      ),
      n(
        "She gets up and puts her arms round her mother, and Remi Adebayo-Coker, Ikoyi royalty, cries into her daughter's T-shirt under a mango tree in Enugu.",
      ),
      say(
        'mummy',
        'normal',
        'Let Lagos Gist publish. There is nothing left in that drawer that can hurt us.',
      ),
    ],
    [
      choice('go', 'Walk away quietly. This moment is theirs.', 'dd6_dress', {
        then: [
          n(
            'You walk back to the courtyard. Behind you, you hear Tolani laugh, a wet, surprised laugh, and her mother laugh with her.',
          ),
        ],
        effects: { composure: 1 },
      }),
      choice(
        'femi',
        'Go and fetch Femi. Tolani should not stand there without her husband.',
        'dd6_dress',
        {
          then: [
            n(
              'You walk over to Femi and nod towards the mango tree. He looks at you as if you have handed him a key.',
            ),
            n(
              'He goes. Tolani reaches out one hand without looking, and he takes it.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
    ],
  ),

  // ── What Ada wears ───────────────────────────────────────────────────────
  wardrobe(
    'dd6_dress',
    'daniels_compound_dawn',
    [
      n(
        '8 a.m. Eight hundred guests by noon. Sixty cameras already being lifted onto cranes by Ivory Events staff in white T-shirts.',
      ),
      n(
        'Tobi is at the gate with the guest list and a megaphone she has not needed yet. Sunday is on a ladder, fixing a canopy that was fine.',
        {
          condition: is('tobiStays', 1),
        },
      ),
      n(
        'Funke is at the gate with the guest list. Sunday is on a ladder, fixing a canopy that was fine.',
        { condition: is('tobiStays', 0) },
      ),
      say(
        'chioma',
        'normal',
        'Ada. Today, everybody in Nigeria is watching. What are you wearing?',
      ),
    ],
    {
      character: 'ada',
      prompt: 'What will Ada wear to the Igba Nkwu?',
      options: [
        outfit('george_blouse', 0, {
          effects: { reputation: 1 },
          set: { look: 1 },
        }),
        outfit('ankara_gown', 0, {
          effects: { composure: 1 },
          set: { look: 2 },
        }),
        outfit('coral_queen', 25, {
          effects: { reputation: 2 },
          set: { look: 3 },
        }),
      ],
    },
    'dd6_ceremony',
  ),

  // ── The ceremony ─────────────────────────────────────────────────────────
  scene(
    'dd6_ceremony',
    'igba_nkwu_day',
    [
      n(
        'Noon. Eight hundred guests in wine and gold. The atilogwu dancers flying. Palm wine in calabashes. Four drummers who seem to have met the music personally.',
      ),
      n(
        'Mrs. Daniels in the front row, and beside her, an empty chair with a photograph and a name in gold: EMEKA DANIELS.',
        { condition: is('emptyChair', 1) },
      ),
      n(
        'And over everything, sixty cameras on cranes and drones, and a giant screen beside the stage with the Ivory Events logo in the corner.',
      ),
      n(
        'Mrs. Daniels sees the cameras and the screen for the first time. She looks at you. You promised Ifeoma one moment nobody films.',
      ),
      n(
        'The moment of the wine. When Ifeoma finds her husband in the crowd and kneels.',
      ),
    ],
    [
      choice(
        'tunde',
        'Ask Tunde. JJ\'s security can "accidentally" stand in front of every camera at once.',
        'dd6_search',
        {
          then: [
            n(
              'Tunde nods once, arm in a sling. Fourteen men in black suits drift into the crowd like weather.',
            ),
            say(
              'chioma',
              'happy',
              'Ada, look at him. Commanding men with one arm. My heart.',
            ),
          ],
          set: { unfilmed: 1 },
          effects: { romanceTunde: 1 },
        },
      ),
      choice(
        'jj',
        'Go to JJ. It is his wedding. Ask him to overrule his own manager.',
        'dd6_search',
        {
          then: [
            say(
              'ada',
              'normal',
              "JJ. When Ifeoma brings you the wine, the stream goes dark. Thirty seconds. That is her father's moment, not your sponsors'.",
            ),
            n(
              'JJ looks at his manager. His manager starts to talk. JJ holds up one hand, exactly like Mrs. Daniels does.',
            ),
            say(
              'jj',
              'normal',
              'Thirty seconds. Dark. Or I go dark, permanently, and you can stream that.',
            ),
          ],
          set: { unfilmed: 2 },
          effects: { reputation: 1 },
        },
      ),
      gemChoice(
        'umbrellas',
        'Bring out the secret weapon: a hundred white umbrellas, opened all at once.',
        'dd6_search',
        15,
        {
          then: [
            n(
              'You did it once in Lagos. In the rain, with one thousand two hundred guests. Today it is a hundred umbrellas and no rain at all.',
            ),
            n(
              'When the moment comes, a hundred aunties in wine and gold will open them together, and every drone will see only white.',
            ),
            say('mrsdaniels', 'happy', 'Nwosu. You are a very strange girl.'),
            say('ada', 'happy', 'People keep telling me that, Ma.'),
          ],
          set: { unfilmed: 3 },
          effects: { reputation: 2 },
        },
      ),
    ],
    { change: { ifeoma: 'igba_nkwu' } },
  ),

  scene(
    'dd6_search',
    'igba_nkwu_day',
    [
      n(
        "The drums change. Eight hundred people go quiet at once. The crowd parts, and every head turns to the door of her father's house.",
      ),
    ],
    'dd6_bride',
  ),

  // The bride's full look shows here, as she walks out, not before.
  scene(
    'dd6_bride',
    'igba_nkwu_day',
    [
      n(
        'Ifeoma comes out in wine velvet and coral, carrying a small cup of palm wine in both hands.',
      ),
      n(
        "On the veranda, Uncle Obinna sits in the middle of the Daniels umunna. Across the courtyard, in a red cap, Chief Kalu sits with his son's people, and Mama Uloma has not stopped smiling since Friday.",
      ),
      n(
        'By tradition, she must search the crowd and find her husband. By tradition, she is allowed to make him wait.',
      ),
      n(
        "She offers the cup to Kelechi's grandmother. The crowd roars. She takes it back.",
        { condition: is('heart', 1) },
      ),
      n(
        'She offers the cup to Damola, who is covered in pepper. The crowd roars. Mrs. Daniels shouts, "Not that one, he has a job to do!"',
        { condition: is('heart', 2) },
      ),
      n(
        'Then she walks straight to the tallest man in the crowd, the one with his arm in a sling, and holds the cup out to Tunde.',
      ),
      say(
        'chioma',
        'shocked',
        "IFEOMA DANIELS, DON'T YOU DARE! THAT ONE IS TAKEN!",
      ),
      n(
        'And Tunde Bakare, who has never once been seen to laugh, throws his head back and laughs. A huge, helpless, booming laugh, in front of eight hundred people and sixty cameras.',
        {
          variants: [
            {
              condition: not(atLeast('romanceTunde', 5)),
              text: 'And Tunde Bakare, who has never once been seen to laugh, smiles. A real smile, wide, in front of eight hundred people and sixty cameras. Chioma looks as if she has won the lottery.',
            },
          ],
        },
      ),
      say(
        'jj',
        'shocked',
        'FIVE YEARS! Five years he has worked for me! I have never heard that sound!',
        { condition: atLeast('romanceTunde', 5) },
      ),
      n(
        'Ifeoma turns towards JJ at last. The drums rise. The giant screen flickers.',
        { effect: 'glitch' },
      ),
    ],
    'dd6_simi',
    {
      reveal: {
        character: 'ifeoma',
        outfit: 'igba_nkwu',
        caption: 'Ifeoma Daniels, the bride',
      },
    },
  ),

  // ── Simi ─────────────────────────────────────────────────────────────────
  scene(
    'dd6_simi',
    'igba_nkwu_day',
    [
      n('The Ivory logo on the screen becomes another one: LAGOS GIST. LIVE.', {
        effect: 'glitch',
      }),
      n(
        "The drums stumble and stop. On the stage, in white, with the MC's microphone in her hand: Simi.",
      ),
      say(
        'simi',
        'happy',
        'Sorry, sorry, one minute! Before our beautiful bride gives her cup, the people at home deserve to know something. About the woman who planned this wedding. And about the woman who paid for her company.',
      ),
      n(
        "On the screen behind her, a scanned letter begins to load, line by line. Twenty-seven years old. In Grace's typing.",
      ),
      n(
        'Eight hundred people go silent. Mrs. Adebayo-Coker, in the second row, does not move.',
      ),
    ],
    [
      powerChoice(
        'mic',
        'Walk up onto that stage and take the microphone out of her hand.',
        'dd6_grace',
        'composure',
        3,
        {
          then: [
            n(
              'You walk up the steps. You hold out your hand. Simi laughs and does not give you the microphone. You keep your hand there. Eight hundred people watch your hand.',
            ),
            n('She gives it to you.'),
            say(
              'ada',
              'normal',
              'Good afternoon, everybody. I am Ada Nwosu. I planned this wedding. Please, all of you, keep your eyes on the bride. She has a cup to deliver.',
              {
                variants: [
                  {
                    condition: is('lostPitch', 1),
                    text: 'Good afternoon, everybody. I am Ada Nwosu. I planned this Igba Nkwu. Please, all of you, keep your eyes on the bride. She has a cup to deliver.',
                  },
                ],
              },
            ),
            n(
              'The crowd cheers. Somebody starts the drums again. The screen is still loading. Nobody is looking at it.',
            ),
          ],
          set: { showdown: 1 },
          effects: { reputation: 2 },
        },
      ),
      choice(
        'mummy',
        'Look at Mrs. Adebayo-Coker. This is her story. Let her decide.',
        'dd6_grace',
        {
          then: [
            n(
              'You look at her. She looks back at you. Then she stands up, in her gold lace and her gele, and every head turns.',
            ),
            say(
              'mummy',
              'normal',
              'Go on, Simisola. Read it out. My daughter knows. I told her this morning, under that mango tree. There is nothing in your drawer that I am afraid of any more.',
            ),
            n(
              'Simi opens her mouth. For the first time since you met her, nothing comes out.',
            ),
          ],
          set: { showdown: 2 },
          effects: { composure: 1 },
        },
      ),
      choice('plug', 'Signal Chioma. Find the cable. Pull it.', 'dd6_grace', {
        then: [
          n(
            'Chioma is already moving. Tunde is already beside her. You see them disappear behind the screen.',
          ),
          n(
            'Four seconds later, the screen goes black, the microphone goes dead and Simi is talking to nobody.',
          ),
          say(
            'chioma',
            'happy',
            '(from behind the screen) Sorry! So sorry! Generator problem! You know Nigeria!',
          ),
        ],
        set: { showdown: 3 },
        effects: { romanceTunde: 1 },
      }),
    ],
    { timer: 10 },
  ),

  scene(
    'dd6_grace',
    'igba_nkwu_day',
    [
      n(
        'And then, at the compound gate, a small woman in a plain grey dress and a headscarf. Older than you remember. Thinner. No clipboard.',
      ),
      n('Grace.', { effect: 'pulse' }),
      n(
        'She has been standing at the gate since the drums started. She was here in time. She walks through the crowd and eight hundred people let her pass without knowing why.',
        {
          variants: [
            {
              condition: not(atLeast('trustGrace', 3)),
              text: 'She is breathing hard, as if she has run the last mile from the main road. She is late. But she is here. She walks through the crowd, and eight hundred people let her pass without knowing why.',
            },
          ],
        },
      ),
      say('grace', 'normal', 'Simisola. Enough.'),
      say('simi', 'shocked', 'Mummy?'),
      n(
        'Grace climbs the steps to the stage. She does not look at the cameras. She takes a thick brown envelope out of her handbag.',
      ),
      say(
        'grace',
        'normal',
        "The papers. The originals, every one I ever copied. I took them from your flat at five o'clock this morning; you still keep your spare key under the plant, my darling. I am the one who taught you that. And the files on your laptop are gone. Your password is still your birthday.",
      ),
      say(
        'grace',
        'normal',
        'I have been reading your diary on that laptop every night since October, Simisola. Every meeting, every plan. That is how Ada always knew where you would be.',
      ),
      say(
        'grace',
        'normal',
        'That letter on the screen is the last copy left in the world. Switch it off.',
      ),
      say('simi', 'angry', 'You were supposed to be on my side!'),
      say(
        'grace',
        'sad',
        'I am on your side. That is why I am stopping you. If this goes on, they will not take your company, Simisola. They will take you. I will not watch them take you too.',
      ),
      n(
        "She walks down the steps and puts the envelope in Mrs. Adebayo-Coker's hands. Then she turns and looks at you.",
      ),
      say('grace', 'normal', 'Ada. Thank you for listening.'),
      n('She pauses.'),
      say('grace', 'normal', 'Regards.'),
      n(
        'Simi stands alone on the stage in her white dress. Then she walks off it, through the crowd, past the dancers, out of the gate. Every camera follows her. She does not look back.',
      ),
      say('mummy', 'normal', 'Simisola.'),
      n('Simi stops at the gate.'),
      say(
        'mummy',
        'normal',
        'You are still my goddaughter. When you are ready to be that again, my gate is open. Not before.',
      ),
      n('Simi does not answer. But she stood still long enough to hear it.'),
    ],
    'dd6_wine',
  ),

  // ── The wine ─────────────────────────────────────────────────────────────
  scene(
    'dd6_wine',
    'igba_nkwu_day',
    [
      n('The drums come back. Softer, then louder, then everything.'),
      n(
        'Ifeoma walks to JJ. She kneels. She takes a sip of the palm wine and offers him the cup.',
      ),
      n(
        'Fourteen men in black suits step into fourteen camera lines at the same moment. Not one lens sees her face.',
        { condition: is('unfilmed', 1) },
      ),
      n(
        'Above the crowd, the drones film the sky. The stream goes dark for thirty seconds. JJ counted.',
        { condition: is('unfilmed', 2) },
      ),
      n(
        'A hundred white umbrellas open at once, and the courtyard becomes a field of white flowers. Underneath them, no camera in the world can see.',
        { condition: is('unfilmed', 3) },
      ),
      n(
        'JJ kneels too, which is not tradition, and drinks, and the whole compound screams.',
      ),
      n(
        'Mrs. Daniels touches the empty chair beside her, once, with two fingers.',
        { condition: is('emptyChair', 1) },
      ),
      say(
        'ifeoma',
        'happy',
        'Ada. Thank you. He would have liked you. He liked people who did what they said.',
      ),
      say('mrsdaniels', 'happy', 'My daughter. Both of you. My daughters.', {
        condition: is('mrsDaniels', 1),
      }),
    ],
    'dd6_stake',
  ),

  // ── The 51% ──────────────────────────────────────────────────────────────
  scene(
    'dd6_stake',
    'daniels_compound_night',
    [
      n(
        'Evening. The highlife band is on its fourth hour. Mrs. Adebayo-Coker finds you by the generator, which is, finally, not your problem.',
      ),
      say(
        'mummy',
        'normal',
        'Fifty-one percent. I never wanted it. I asked for forty-nine. I should have read it myself.',
        { condition: office(1) },
      ),
      say(
        'mummy',
        'happy',
        "Simisola's lawyer called me an hour ago. She is selling your building; she needs money for lawyers now. I have bought it. Your lease is now ten years, at the old rent, and you will not argue with me.",
        { condition: office(2) },
      ),
      say('ada', 'shocked', 'Ma...', { condition: office(2) }),
      say('mummy', 'normal', 'I said you will not argue.', {
        condition: office(2),
      }),
      say('mummy', 'normal', 'So. The company. What do you want, Ada?', {
        condition: office(1),
      }),
    ],
    {
      branches: [branch(office(1), 'dd6_stake_choice')],
      otherwise: 'dd6_chioma',
    },
  ),

  scene(
    'dd6_stake_choice',
    'daniels_compound_night',
    [
      n(
        'Fifty-one percent of everything you have built. In her hand. Offered back.',
      ),
    ],
    [
      choice(
        'all',
        '"All of it back, Ma. I will pay you back, every naira, with interest."',
        'dd6_chioma',
        {
          then: [
            say(
              'ada',
              'normal',
              'All of it, Ma. And I will pay you back every naira of the fifty million. With interest.',
            ),
            say(
              'mummy',
              'happy',
              'You will pay me back in invitations. Every wedding you plan, I sit at the front. That is my interest.',
            ),
          ],
          set: { stake: 1 },
          effects: { reputation: 1 },
        },
      ),
      choice(
        'partner',
        '"Keep forty-nine, Ma. Not as my owner. As my partner."',
        'dd6_chioma',
        {
          then: [
            say(
              'ada',
              'normal',
              'Keep forty-nine percent, Ma. The forty-nine you asked for. Not as my owner. As my partner.',
            ),
            n(
              'Mrs. Adebayo-Coker looks at you for a long time. Then she holds out her hand, and you shake it like two businesswomen. Which you are.',
            ),
            say(
              'mummy',
              'happy',
              "Partner. I have never been anybody's partner. My husband said I was impossible.",
            ),
            say('ada', 'happy', 'You are, Ma. That is why it will work.'),
          ],
          set: { stake: 2 },
          effects: { composure: 1 },
        },
      ),
    ],
  ),

  // ── Chioma ───────────────────────────────────────────────────────────────
  scene(
    'dd6_chioma',
    'daniels_compound_night',
    [
      n(
        'Midnight. The band is playing "Sweet Mother" for the third time. Nobody minds.',
      ),
      n('Tunde finds you by the fires, his arm still in the sling.'),
      say('tunde', 'normal', 'Chioma. With an O.'),
      say('chioma', 'happy', 'Oga Tunde. With a T.'),
      say(
        'tunde',
        'normal',
        "My mother is making amala on New Year's Day. In Ogbomosho. My five sisters will be there. They will ask you many questions. They will not let you finish any of your answers.",
      ),
      say('chioma', 'happy', 'Are you asking me to Ogbomosho?'),
      say(
        'tunde',
        'normal',
        'I practised in the van. It was better in the van.',
      ),
      n(
        'You kiss him under the mango tree, in front of the band, the fires, and JJ, who films it on his phone and promises to delete it, and does not.',
        {
          condition: is('chiomaKiss', 0),
        },
      ),
      n(
        'You kiss him again, because the first one was in a clinic and this one deserves a band.',
        { condition: is('chiomaKiss', 1) },
      ),
    ],
    'dd6_grace_goodbye',
    { pov: 'chioma' },
  ),

  scene(
    'dd6_grace_goodbye',
    'daniels_compound_night',
    [
      n(
        'At the gate, in the dark, a small woman in grey is waiting for a taxi.',
      ),
      say('ada', 'normal', 'Grace.'),
      say(
        'grace',
        'normal',
        "Ada. I am going to Ibadan. My sister's house. Remi has not called the police. I think that is the only thank-you I will ever get from her. It is enough.",
      ),
      say(
        'ada',
        'normal',
        'Why me? You could have texted Mrs. Adebayo-Coker. Tolani. Anybody.',
      ),
      say(
        'grace',
        'normal',
        'Because you are the only person who ever caught me. Twenty-eight years, and a girl from Yaba with a borrowed laptop caught me. I thought, if anybody can catch my daughter before she falls, it is that one.',
      ),
      n('The taxi arrives. She gets in. Then she winds down the window.'),
      say(
        'grace',
        'happy',
        'You will tell her I am proud of her. Not today. One day.',
      ),
      n(
        'The taxi pulls away into the Enugu night. Your phone buzzes one last time.',
        { effect: 'pulse' },
      ),
      n('"Regards."'),
    ],
    {
      branches: [
        branch(
          all(is('heart', 1), atLeast('romanceKelechi', 4)),
          'dd6_kelechi',
        ),
        branch(all(is('heart', 2), atLeast('romanceDamola', 4)), 'dd6_damola'),
      ],
      otherwise: 'dd6_boss',
    },
    { pov: 'ada' },
  ),

  // ── Endings ──────────────────────────────────────────────────────────────
  scene(
    'dd6_kelechi',
    'daniels_compound_night',
    [
      n(
        'Behind the mango tree, out of sight of the band, Kelechi is waiting for you.',
      ),
      n(
        'Not completely out of sight. His mother, two aunties, an uncle and his grandmother are standing behind the next tree, pretending to look at the sky.',
      ),
      say('kelechi', 'happy', 'Ignore them. They are astronomers now.'),
      n(
        'He takes his hand out of his jacket pocket. The small square box. Four years old, and finally open.',
      ),
      say(
        'kelechi',
        'normal',
        'Ada Nwosu. I left you with a text message. I would like to stay with you for the rest of my life, in person. Will you marry me?',
      ),
    ],
    [
      choice(
        'yes',
        '"Yes. Obviously yes. Your grandmother has already tapped my head."',
        'dd6_end_kelechi',
        {
          then: [
            say(
              'ada',
              'happy',
              'Yes. Kelechi. Obviously yes. Your grandmother already tapped my head.',
            ),
            n(
              'Behind the next tree, the astronomers lose their minds. The grandmother bangs her walking stick on the ground until the band stops playing to see what is wrong.',
            ),
          ],
          set: { proposal: 1 },
        },
      ),
      choice(
        'lagos',
        '"Ask me again in Lagos. Without an audience. Then you will hear the answer."',
        'dd6_end_kelechi',
        {
          then: [
            say(
              'ada',
              'happy',
              'Ask me again in Lagos, Kelechi. Without astronomers. You already know the answer.',
            ),
            n(
              'He laughs and closes the box. Behind the next tree, his mother says something in Igbo that you will not repeat.',
            ),
            n(
              "On New Year's Day, on the balcony of his flat, with burnt plantain on the table, he asks again. You say yes before he finishes.",
            ),
          ],
          set: { proposal: 1 },
        },
      ),
    ],
  ),

  scene(
    'dd6_end_kelechi',
    'daniels_compound_night',
    [n('Four years late. Exactly on time.')],
    { ending: 'the-proposal' },
  ),

  scene(
    'dd6_damola',
    'daniels_compound_night',
    [
      n(
        'Behind the cooking fires, Damola has put two plastic chairs and a plastic table under the second mango tree. A paper sign on the table, in marker: TABLE ONE.',
      ),
      n(
        'Eight hundred plates. All gone. Mrs. Daniels has asked for his recipes. He has refused. She has asked again. He has given her one.',
      ),
      say(
        'damola',
        'happy',
        'Sit. I saved you the last of the ofe owerri. Mrs. Daniels does not know. If she asks, there was none left.',
      ),
      say('ada', 'happy', 'Damola. You drove eight hours with a goat.'),
      say(
        'damola',
        'normal',
        'I would drive eighteen. Ada. I said no to Simi because you asked me to read the pages. And I read them because I wanted you to be proud of me.',
      ),
      say(
        'damola',
        'happy',
        'Smoke & Pepper is opening in Abuja next year. With my own money. Slowly. Properly. I learnt that from somebody.',
      ),
    ],
    [
      choice(
        'table',
        'Sit down at table one. Eat. Argue about the pepper. Stay.',
        'dd6_end_damola',
        {
          then: [
            n(
              'You sit. You eat. It is too peppery. You tell him so. He tells you that you are wrong. The band plays. Neither of you moves until the fires go out.',
            ),
          ],
        },
      ),
    ],
  ),

  scene(
    'dd6_end_damola',
    'daniels_compound_night',
    [n('Detty December had only just begun.')],
    { ending: 'table-one' },
  ),

  scene(
    'dd6_boss',
    'daniels_compound_night',
    [
      n(
        "2 a.m. You sit on the steps of Mr. Daniels' house with your shoes off and your feet in the red dust.",
      ),
      n(
        "Chioma comes and sits beside you, smelling of woodsmoke and Tunde's aftershave. She hands you a bottle of Fanta. Warm. Perfect.",
      ),
      say(
        'chioma',
        'happy',
        'Ada. We did the most watched wedding in Nigerian history. We caught a nephew. We made a soldier laugh.',
      ),
      say('ada', 'happy', 'And Grace. And Simi.'),
      say('chioma', 'happy', 'And next year?'),
      n(
        'You look at your phone. Forty-one new enquiries since midnight. Abuja. Accra. London. A princess in Benin.',
      ),
      say(
        'ada',
        'happy',
        'Next year, Chioma, we are going to need a bigger office.',
      ),
    ],
    { ending: 'queen-of-december' },
  ),
];
