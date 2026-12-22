// Owambe Season — Chapter 6: The Wedding of the Year
import { Scene } from '../../engine/types';
import {
  choice,
  gemChoice,
  is,
  atLeast,
  n,
  outfit,
  say,
  scene,
  titleCard,
  wardrobe,
} from '../dsl';

export const chapter6: Scene[] = [
  titleCard(
    'ow6_title',
    'wedding_storm',
    'CHAPTER 6',
    'THE WEDDING OF THE YEAR',
    'ow6_dress',
    // Before the wedding chapter begins: the bride, head to toe, in her gown.
    {
      reveal: {
        character: 'tolani',
        outfit: 'bride',
        caption: 'Tolani, the bride',
      },
    },
  ),

  wardrobe(
    'ow6_dress',
    'ada_flat_mirror',
    [
      n(
        'Saturday, 6 a.m. Your flat in Yaba. Three outfits hanging on the wardrobe door, and one mirror that has never lied to you.',
      ),
      say(
        'chioma',
        'happy',
        'Ada. Today, the planner is also a guest. Wear something that says "I built this wedding with my bare hands."',
      ),
      n(
        "The planner's rule: never outshine the bride. Today, you're not sure the rule applies.",
      ),
    ],
    {
      character: 'ada',
      prompt: 'What will Ada wear to the wedding of the year?',
      options: [
        outfit('planner_black'),
        outfit('aso_ebi_gold', 20, {
          effects: { reputation: 1 },
          set: { look: 2 },
        }),
        outfit('emerald_gown', 30, {
          effects: { romanceKelechi: 1, romanceDamola: 1 },
          set: { look: 3 },
        }),
      ],
    },
    'ow6_storm',
  ),

  scene(
    'ow6_storm',
    'wedding_storm',
    [
      n(
        'Saturday, 11 a.m. The Lagoon Pavilion. The sky over Victoria Island is the colour of a bruise.',
      ),
      n(
        'One thousand two hundred chairs on the lawn by the water. White roses on every one. One thousand two hundred coral fans. A string quartet tuning up under a tree that is starting to bend.',
      ),
      say(
        'chioma',
        'shocked',
        "The wind just took a whole flower arch. It's in the lagoon. It's floating to Ikorodu.",
      ),
      say(
        'tolani',
        'sad',
        "Ada. Please don't put me in a glass box. I've dreamed of getting married by the water since I was six. Under the sky.",
      ),
      say(
        'mummy',
        'normal',
        'Miss Nwosu. Whatever you decide, I trust you. Decide quickly.',
      ),
      n(
        'Mrs. Adebayo-Coker said "I trust you." Out loud. In front of people. You will think about that later.',
      ),
      n(
        "Inside the pavilion is safe and dry, and it is everything Tolani didn't want. Tents would keep her by the water, under canvas. Or you could give her the sky, rain and all, if you can pull it off.",
      ),
    ],
    [
      choice(
        'indoors',
        'Move everything inside the glass pavilion. Dry and safe, but not the sky she dreamed of.',
        'ow6_ceremony',
        {
          effects: { composure: 1 },
          set: { plan: 1 },
          then: [
            n('You don\'t wait. "Everything inside. Now."', {
              background: 'wedding_setup_inside',
            }),
            n(
              'One thousand two hundred chairs go through the pavilion doors in a human chain: waiters, drivers, three groomsmen in agbada and one very surprised pastor.',
              { background: 'wedding_setup_inside' },
            ),
            say(
              'chioma',
              'shocked',
              "Not that way! The cake goes LEFT! Who is carrying the cake? Ah, ah, Femi, put it down, you're the groom!",
              { background: 'wedding_setup_inside' },
            ),
            n(
              'Florists rebuild the arch under the glass roof while the rain starts to drum on it. By 1:40 p.m., it looks as if it was always meant to be here.',
              { background: 'wedding_setup_inside' },
            ),
            say(
              'tolani',
              'normal',
              "It's fine. It's beautiful. It's... fine.",
              { background: 'wedding_setup_inside' },
            ),
          ],
        },
      ),
      choice(
        'tents',
        'Call every tent company that owes you a favour. Keep her by the water, under canvas.',
        'ow6_ceremony',
        {
          effects: { reputation: 1 },
          set: { plan: 2 },
          then: [
            n(
              'You call every tent company in Lagos that has ever owed you anything. Four of them answer.',
            ),
            n(
              "By noon, forty white marquees are going up on the lawn in the wind. One escapes and cartwheels towards the lagoon. Damola's kitchen team runs after it and drags it back by the ropes.",
            ),
            say(
              'chioma',
              'normal',
              'The canopy man says, and I quote, "na God go help una." I said God is busy. Bring the tents.',
            ),
            say(
              'tolani',
              'normal',
              "I can still see the water. That's enough. That's almost enough.",
            ),
          ],
        },
      ),
      gemChoice(
        'rain_wedding',
        'Give Tolani her sky. Clear umbrellas for every guest, a wedding in the rain by the water.',
        'ow6_ceremony',
        20,
        {
          effects: { reputation: 3 },
          set: { plan: 3 },
          then: [
            say(
              'chioma',
              'shocked',
              'One thousand two hundred umbrellas? Clear ones? In two hours? Ada, where?',
            ),
            n(
              'Every market in Lagos, it turns out. By 1:15 p.m., three danfo buses pull up at the gate, stuffed to the roof with clear umbrellas.',
            ),
            say('mummy', 'normal', 'This had better work, Miss Nwosu.'),
            n(
              'You hand the first umbrella to Tolani. She opens it, looks up at the rain running down it like glass, and starts to cry. The good kind.',
            ),
          ],
        },
      ),
    ],
  ),

  scene(
    'ow6_ceremony',
    'wedding_ceremony',
    [
      n(
        "2 p.m. The rain arrives exactly on time, like a guest who RSVP'd. Under forty borrowed white marquees on the lawn, one thousand two hundred guests cheer at the sound of it drumming on the canvas.",
        {
          variants: [
            {
              condition: is('plan', 1),
              text: '2 p.m. The rain hammers the glass roof of the pavilion like applause. Inside, one thousand two hundred people in coral are packed together, warm and dry and slightly too close to their in-laws.',
            },
            {
              condition: is('plan', 3),
              text: "2 p.m. One thousand two hundred clear umbrellas on the lawn, rain streaming down them like glass, the lagoon silver behind. Every photographer in Lagos is crying. Mrs. Adebayo-Coker is crying. Tolani is laughing so hard her mascara runs, and she doesn't care.",
            },
          ],
        },
      ),
      n(
        "Mrs. Adebayo-Coker sees you in the family's gold aso-ebi lace, gele tied exactly the way she ties hers. For one second, she looks at you like a daughter.",
        { condition: is('look', 2) },
      ),
      n(
        'You arrive in emerald silk, and heads turn. The rain stops for you, briefly, out of respect. Across the aisle, Kelechi takes one look at you and forgets the word "rings" halfway through briefing the groomsmen. By the kitchen tent, Damola sees you, and his spoon hits the floor.',
        { condition: is('look', 3) },
      ),
      n(
        "Tolani walks down the aisle on her mother's arm, because her father is gone and Mummy would let nobody else do it, in a dress with forty metres of train. She chose her own song. Not the one Mummy chose. Femi starts crying before she reaches the second row.",
        {
          variants: [
            {
              condition: is('tolaniWish', 1),
              text: 'Tolani walks down the aisle to the song she told you about on the yacht: the playlist Femi made her when she had malaria. Her one thing. Femi recognises it after three notes and has to sit down.',
            },
          ],
        },
      ),
      n(
        'Halfway down the aisle, Tolani glances through the glass at the grey lagoon outside. Just for a second. Then she looks at Femi, and smiles anyway.',
        { condition: is('plan', 1) },
      ),
      n(
        'Through the open side of the marquee, Tolani can see the water. She keeps looking at it all the way down the aisle.',
        { condition: is('plan', 2) },
      ),
      n(
        'The pastor opens his book for the vows. Tolani takes a breath. And with a loud crack somewhere behind the stage, every speaker dies at once.',
        { effect: 'shake' },
      ),
      n(
        "The rain has got into the power box. The microphones are dead. One thousand two hundred guests can see Tolani's lips move and cannot hear a single word of her vows.",
      ),
      n(
        'Tolani looks out at the crowd, then at you. Her face says: not now. Not this.',
        {
          effect: 'pulse',
        },
      ),
    ],
    [
      choice(
        'echo',
        'Start an "echo" from the front row: every row repeats the vows to the row behind.',
        'ow6_vows',
        {
          then: [
            n(
              'You stand up, turn round to the second row and say, loudly and clearly, what Tolani just said: "I, Tolani..."',
            ),
            n(
              'The second row understands immediately and turns to the third. "I, Tolani..." Then the third to the fourth. In ten seconds, her vows are rolling to the back of the crowd like a wave.',
            ),
            n(
              'By "in sickness and in health", one thousand two hundred people are saying it together. Tolani is laughing and crying at the same time. The pastor gives up on his book and just conducts.',
            ),
          ],
          effects: { reputation: 2, composure: 1 },
        },
      ),
      choice(
        'quartet',
        "Run to the string quartet. Violins don't need electricity.",
        'ow6_vows',
        {
          then: [
            n(
              'You reach the quartet at the side of the aisle. The cellist sees your face and understands before you say a word.',
            ),
            n(
              "She draws one long, low note, and then the violins join her, soft as breathing. The whole crowd goes quiet to listen. In the hush, you can hear the vows from the back row: Tolani's voice, small and clear and certain.",
            ),
            n('Nobody needed the speakers. They only needed to be quiet.'),
          ],
          effects: { composure: 1 },
        },
      ),
    ],
    {
      change: { tolani: 'bride' },
      // Where the wedding happens depends on the storm plan.
      backgroundVariants: [
        { condition: is('plan', 2), background: 'wedding_ceremony_tents' },
        { condition: is('plan', 3), background: 'wedding_ceremony_umbrellas' },
      ],
    },
  ),

  scene(
    'ow6_vows',
    'wedding_ceremony',
    [
      n(
        'Then it is done. The pastor pronounces them husband and wife, Femi kisses his bride, and one thousand two hundred guests cheer loud enough to drown out the rain.',
      ),
      n(
        'On her way back up the aisle, forty metres of train and all, Tolani stops at your row and grabs both your hands.',
      ),
      say(
        'tolani',
        'happy',
        "Ada! I'm married! Look at me, I'm actually married!",
      ),
      say(
        'tolani',
        'happy',
        'Thank you. For asking what I wanted when nobody else did. Now let me go, before I cry all over this lace and Mummy sees.',
      ),
    ],
    'ow6_reception',
    {
      // Same place as the ceremony, so the same backgrounds.
      backgroundVariants: [
        { condition: is('plan', 2), background: 'wedding_ceremony_tents' },
        { condition: is('plan', 3), background: 'wedding_ceremony_umbrellas' },
      ],
    },
  ),

  scene(
    'ow6_reception',
    'reception_night',
    [
      n(
        'By seven, the storm has blown out over the lagoon. The reception marquee on the lawn rode it out with its sides rolled down. Now the crew rolls them up, the wet grass shines under a thousand fairy lights, and one thousand two hundred guests pour out of the rain-soaked ceremony and into the dry.',
      ),
      n(
        'The band strikes up, and the MC roars for the couple. Tolani and Femi make their entrance in their second outfits: matching emerald and gold, her gown fitted like a mermaid, his agbada sweeping the floor.',
      ),
      say(
        'tolani',
        'happy',
        'Ada! Dress number two! Mummy wanted ivory again. I said, "Mummy, the rain has already given us drama. Let me give them colour."',
      ),
      n('The reception lights up like a city.'),
      n(
        "At ten o'clock, every light on the lawn goes out at once. One thousand two hundred guests gasp. Somebody's auntie screams.",
        { condition: is('bigPitch', 1), effect: 'flash' },
      ),
      n(
        'A thousand drones rise off the lagoon and draw TOLANI & FEMI across the sky in gold. Below them, forty canoes glide past with lanterns on their bows, and the highlife band plays them in. The idea you saved for years, finally out of your notebook.',
        { condition: is('bigPitch', 1), background: 'reception_drone_sky' },
      ),
      say('tolani', 'shocked', 'Mummy. MUMMY. Are you crying?', {
        condition: is('bigPitch', 1),
        background: 'reception_drone_sky',
      }),
      say(
        'mummy',
        'sad',
        'It is the smoke from the jollof. Be quiet and watch.',
        { condition: is('bigPitch', 1), background: 'reception_drone_sky' },
      ),
      n(
        'Jollof Wars is the talk of the night. The smoky party jollof wins by four hundred votes. Damola pretends not to care, then lifts the trophy over his head.',
        { condition: atLeast('romanceDamola', 3) },
      ),
      n(
        "Uncle Sunny and His Golden Stars play until the governor's mother is dancing on a chair.",
        { condition: is('helpFrom', 4) },
      ),
      n(
        'Mrs. Adebayo-Coker takes the microphone for her speech. She thanks God. She thanks her husband. She thanks her daughter.',
      ),
      say(
        'tolani',
        'happy',
        'Ada! Forty metres of train and not one drop of rain on it. You let me have my song. I owe you my whole life.',
        {
          variants: [
            {
              condition: is('plan', 3),
              text: 'Ada! I got married under the sky. In the RAIN. By the water. Like the bride in Badagry. I owe you my whole life.',
            },
          ],
        },
      ),
      say(
        'mummy',
        'happy',
        'And I would like to thank Ada Nwosu of Ada & Co. Events. The best decision I made this year was to listen to a girl from Yaba.',
      ),
      n(
        'One thousand two hundred people turn to look at you. Chioma is screaming somewhere near the cake.',
      ),
    ],
    'ow6_final',
    { change: { tolani: 'reception' } },
  ),

  scene(
    'ow6_final',
    'ceremony_night_carpark',
    [
      n(
        'Midnight. The last guests stumble to their cars with plates of small chops wrapped in foil.',
      ),
      n(
        'You walk out to the car park with your shoes in your hand, again. Some things never change.',
      ),
      n(
        'Kelechi is waiting by the gate, tie undone, the old velvet box in his hand.',
        { condition: atLeast('romanceKelechi', 6) },
      ),
      n(
        'Damola is sitting on the bumper of the catering van, two plates on his knees, the Jollof Wars trophy beside him.',
        { condition: atLeast('romanceDamola', 6) },
      ),
      n(
        'And somewhere behind you, Chioma is shouting "ADA! THE ICE SCULPTURE IS LEAVING WITHOUT PAYING!"',
      ),
    ],
    [
      choice('kelechi', 'Walk to Kelechi.', 'ow6_end_kelechi', {
        condition: atLeast('romanceKelechi', 6),
      }),
      choice('damola', 'Walk to Damola.', 'ow6_end_damola', {
        condition: atLeast('romanceDamola', 6),
      }),
      choice(
        'chioma',
        'Go and catch the ice sculpture. Then celebrate with your best friend.',
        'ow6_end_boss',
      ),
    ],
  ),

  scene(
    'ow6_end_kelechi',
    'ceremony_night_carpark',
    [
      say(
        'kelechi',
        'normal',
        "I'm not asking you anything tonight. I promised myself I wouldn't.",
      ),
      say(
        'kelechi',
        'happy',
        "But I'm staying in Lagos. I told the London firm this morning. So if one day you want to ask me something, I'll be around.",
      ),
      n(
        'He puts the velvet box back in his pocket. You take his hand anyway. Four years late, right on time.',
      ),
    ],
    { ending: 'second-chance' },
  ),

  scene(
    'ow6_end_damola',
    'ceremony_night_carpark',
    [
      say(
        'damola',
        'happy',
        'I won. I want it on record. Officially the best jollof in Lagos.',
      ),
      say(
        'damola',
        'normal',
        'Plan my opening night. Then sit at table one with me. Then let me cook for you every Sunday for the rest of your life. In that order.',
      ),
      n("You sit on the bumper beside him. The jollof is cold. It's perfect."),
    ],
    { ending: 'new-flame' },
  ),

  scene(
    'ow6_end_boss',
    'ceremony_night_carpark',
    [
      n(
        'You and Chioma catch the ice sculpture van at the gate, negotiate the bill down by thirty per cent, and then sit on the kerb laughing until you cry.',
      ),
      say('chioma', 'happy', 'Ada. We did the wedding of the year.'),
      say('ada', 'happy', 'We did the wedding of the year.'),
      n(
        "Your phone is already buzzing. Three new enquiries. One of them is from a senator's daughter. One from a footballer in Manchester. Owambe season has only just started.",
      ),
    ],
    { ending: 'boss-moves' },
  ),
];
