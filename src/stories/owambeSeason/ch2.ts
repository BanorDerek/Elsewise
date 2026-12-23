// Owambe Season — Chapter 2: Aso-Ebi Wars
import { Scene } from '../../engine/types';
import {
  branch,
  choice,
  gemChoice,
  is,
  atLeast,
  all,
  not,
  n,
  say,
  scene,
  titleCard,
} from '../dsl';

export const chapter2: Scene[] = [
  titleCard(
    'ow2_title',
    'fabric_market',
    'CHAPTER 2',
    'ASO-EBI WARS',
    'ow2_morning',
  ),

  scene(
    'ow2_morning',
    'yaba_office_morning',
    [
      n(
        'Monday. Nineteen days to the wedding. You slept four hours with the photo of your own office door on your phone screen.',
        {
          variants: [
            {
              condition: is('route', 1),
              text: 'Monday. Nineteen days to the wedding. Kelechi walked you to your car and texted "home safe?" at 1 a.m. You slept four hours with that text, and the photo of your office door, on the same screen.',
            },
            {
              condition: is('route', 2),
              text: 'Monday. Nineteen days to the wedding. Damola sent you home with a cooler of jollof "for evidence purposes." You slept four hours. You ate the jollof for breakfast.',
            },
          ],
        },
      ),
      say(
        'chioma',
        'shocked',
        'Ada, somebody snapped our door. OUR door. With our sign. This is a threat with a postcode!',
      ),
      say(
        'ada',
        'normal',
        "Somebody wants this wedding to fail and they think we're the weak link. They're wrong.",
      ),
      say('chioma', 'normal', 'So what do we do? Police? Pastor? Both?'),
    ],
    [
      choice(
        'camera',
        'Install a camera on the stairs and keep working. Quietly.',
        'ow2_market',
        {
          then: [
            n(
              'By noon, a camera the size of a matchbox is watching the stairs. Chioma names it Inspector Bayo and says good morning to it every day.',
            ),
          ],
          effects: { composure: 1 },
          set: { stairCamera: 1 },
        },
      ),
      choice(
        'tell_mummy',
        'Tell Mrs. Adebayo-Coker. She should know her wedding has an enemy.',
        'ow2_market',
        {
          then: [
            n(
              'You call Ikoyi. Mrs. Adebayo-Coker listens to the whole thing without interrupting once.',
            ),
            say(
              'mummy',
              'normal',
              'I will send Sule, my security man, to sit on your stairs at night. Then do your job, Miss Nwosu, and catch them. And keep my daughter out of it.',
              { phone: true },
            ),
          ],
          effects: { reputation: 1 },
          set: { mummyGuard: 1 },
        },
      ),
      choice(
        'tell_tolani',
        'Tell Tolani. Quietly. She already suspects something.',
        'ow2_market',
        {
          then: [
            n('You send Tolani the photo. Her reply arrives in seconds.'),
            n(
              "\"I KNEW something was wrong. I'm scared, Ada. Please don't tell Mummy yet. And please, don't leave that office empty at night.\"",
            ),
            say(
              'chioma',
              'normal',
              'You heard the bride. Nobody is leaving this office empty. I am sleeping here until this is over. With a broom. And the Holy Spirit.',
            ),
          ],
          effects: { reputation: 1, composure: 1 },
          condition: not(is('toldTolani', 1)),
        },
      ),
      choice(
        'update_tolani',
        'Send Tolani the photo. She is already in this with you.',
        'ow2_market',
        {
          then: [
            n('You send Tolani the photo. Her reply arrives in seconds.'),
            n(
              '"Again?? Ada, they came to your OFFICE? This is getting scary. Please, still don\'t tell Mummy. And don\'t leave that office empty at night."',
            ),
            say(
              'chioma',
              'normal',
              'You heard the bride. Nobody is leaving this office empty. I am sleeping here until this is over. With a broom. And the Holy Spirit.',
            ),
          ],
          effects: { reputation: 1, composure: 1 },
          condition: is('toldTolani', 1),
        },
      ),
    ],
  ),

  scene(
    'ow2_market',
    'fabric_market',
    [
      n(
        'Balogun Market. Lace stalls from floor to roof, traders calling "fine sister, come and see," and a woman weaving through the crowd with a tray of Agege bread balanced on her head.',
      ),
      n(
        'Alhaja Kudi has supplied aso-ebi to half of Lagos society. Today she unrolls a bolt of 1,200 yards of lace with enormous pride.',
      ),
      n("It's salmon. Not coral. Salmon.", { effect: 'shake' }),
      say(
        'chioma',
        'shocked',
        'Alhaja, this one is salmon! Mrs. Adebayo-Coker will faint! Then she will wake up and kill us!',
      ),
      n(
        'Alhaja shows you the order email. Changed last Thursday. "Coral" crossed out, "salmon" typed in. From an address one letter off the family\'s. Again.',
        {
          closeup: {
            item: 'salmon_order_email',
            caption:
              'The order email: "Coral" crossed out, "salmon" typed in. From an address one letter off.',
          },
        },
      ),
      n(
        'One thousand two hundred guests are collecting their fabric on Saturday.',
      ),
    ],
    [
      choice(
        'haggle',
        'Haggle for a rush order. Promise Alhaja the next three weddings.',
        'ow2_bisola',
        {
          then: [
            n(
              'It takes forty minutes, two bottles of Coke and a promise you will probably regret, but Alhaja finally agrees: coral lace, rush order, ready by Friday.',
            ),
          ],
          effects: { reputation: 1, composure: -1 },
        },
      ),
      choice(
        'dye',
        'Take the salmon lace to the dyers in Itoku, Abeokuta. Over-dye it coral by Friday.',
        'ow2_bisola',
        {
          then: [
            n(
              'Three hours on the Lagos–Abeokuta expressway with one thousand two hundred yards of lace in the boot and Chioma praying in three languages.',
              { background: 'itoku_dye_pits' },
            ),
            n(
              'Mama Iyabo dips the first yard, holds it up to the light, and the salmon is gone. Coral. Perfect coral.',
              { background: 'itoku_dye_pits' },
            ),
            say(
              'chioma',
              'happy',
              'Ada. Ada! She has done it! God bless Abeokuta!',
              { background: 'itoku_dye_pits' },
            ),
            n('She charges you double for the stress. Worth it.', {
              background: 'itoku_dye_pits',
            }),
          ],
          effects: { composure: 2 },
        },
      ),
      gemChoice(
        'damola_aunty',
        "Call Damola's aunt in Cotonou. He said she sells lace to presidents.",
        'ow2_bisola',
        12,
        {
          then: [
            n(
              'One phone call to Cotonou, in French, Yoruba and pure charm. By evening, one thousand two hundred yards of perfect coral lace are on a bus to Lagos.',
            ),
            n(
              'Damola texts: "My aunty says you are polite. She has never said that about anyone."',
            ),
          ],
          effects: { reputation: 2, romanceDamola: 2 },
        },
      ),
    ],
  ),

  scene(
    'ow2_bisola',
    'ikoyi_mansion_parlour',
    [
      n(
        'The first fitting. Tolani in a cloud of tulle. Mummy on the sofa, reviewing swatches like a general reviewing troops.',
      ),
      n(
        'And a new face. A tall woman in a gold kaftan, sunglasses indoors, already disappointed in everything.',
      ),
      say(
        'bisola',
        'normal',
        "So this is the Yaba planner. Remi, darling, she's younger than your driver.",
      ),
      say('tolani', 'angry', 'Aunty Bisola, be nice.'),
      say(
        'bisola',
        'happy',
        "I'm always nice. I hear you had trouble with Alhaja Kudi's lace. Such a shame. She used to be so reliable.",
      ),
      n(
        'Nobody outside your office and Balogun Market knows about the lace. It happened three hours ago.',
        { effect: 'pulse' },
      ),
    ],
    [
      choice(
        'needle',
        '"Who told you about the lace, Aunty?" Sweetly.',
        'ow2_route',
        {
          then: [
            say('ada', 'normal', 'Who told you about the lace, Aunty?'),
            say(
              'bisola',
              'happy',
              'Oh, people talk, darling. Lagos is a village.',
            ),
            n('She smiles at you. She does not answer the question.'),
          ],
          effects: { composure: 1 },
          set: { bisolaSuspect: 1 },
        },
      ),
      choice(
        'flatter',
        "Compliment her kaftan. Make her think you're harmless.",
        'ow2_route',
        {
          then: [
            say('ada', 'happy', 'Aunty, that kaftan is stunning. Who made it?'),
            say(
              'bisola',
              'happy',
              'Finally. Somebody in this house with eyes.',
            ),
            n(
              'She spends ten minutes telling you about her tailor. She tells you nothing else.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
      choice(
        'record',
        'Excuse yourself to "check the steamer" and switch on your phone recorder.',
        'ow2_route',
        {
          then: [
            n(
              'In the laundry room, you press record and slide the phone into your blazer pocket. When you come back, Aunty Bisola is still talking. Now every word is yours.',
            ),
          ],
          set: { bisolaSuspect: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow2_route',
    'yaba_office_night',
    [
      n('That evening, back at the office, your phone buzzes.'),
      n('Kelechi: "Dinner tonight? Same rooftop. I promise to behave."', {
        condition: is('route', 1),
      }),
      n(
        'You tell yourself it is only to talk about the lace. You still change your earrings before you leave.',
        { condition: is('route', 1) },
      ),
      n('Damola: "Grill is hot. Come and eat something that isn\'t stress."', {
        condition: is('route', 2),
      }),
      n(
        'Twenty minutes later, you are parked outside his suya spot, and you can smell the yaji from the car.',
        { condition: is('route', 2) },
      ),
      n(
        "It's Kelechi, asking about dinner. Damola asked about suya this morning, and you still haven't answered him either. You put the phone face down. Tonight is for work.",
        { condition: all(not(is('route', 1)), not(is('route', 2))) },
      ),
    ],
    {
      branches: [
        branch(is('route', 1), 'ow2_kelechi'),
        branch(is('route', 2), 'ow2_damola'),
      ],
      otherwise: 'ow2_girls',
    },
  ),

  scene(
    'ow2_kelechi',
    'hotel_rooftop_night',
    [
      n(
        'Kelechi takes you to dinner at the rooftop. Same table. He remembered.',
      ),
      say(
        'kelechi',
        'happy',
        'I asked the waiter for "the table where I was an idiot four years ago." He knew exactly which one.',
      ),
      say(
        'kelechi',
        'normal',
        "Tell me about the lace. Tell me everything. I'm not just the best man. I'm a contracts lawyer. If somebody is forging emails, that's fraud.",
      ),
      n(
        'You check the time on your phone. Damola\'s message from this morning is still on the screen, unanswered: "Tasting tomorrow at 10. Bring your tongue and your attitude."',
      ),
      n("Kelechi sees it. He doesn't say anything. He doesn't have to."),
    ],
    [
      choice(
        'k_lawyer',
        'Let him help. Send him the fake emails.',
        'ow2_landlord',
        {
          then: [
            say(
              'kelechi',
              'happy',
              "Forgery. Finally, something I'm good at. Fighting it, I mean.",
            ),
            n(
              'He reads every email at the table, frowning, making notes on a napkin. For the first time in four years, it feels like he is on your side.',
            ),
          ],
          effects: { romanceKelechi: 2, reputation: 1 },
        },
      ),
      choice(
        'k_slow',
        '"Kelechi, we\'re just having dinner. Slowly. Please."',
        'ow2_landlord',
        {
          then: [
            say('kelechi', 'happy', 'Slowly. I can do slowly.'),
            n(
              'He orders dessert, asks about Chioma, and does not mention the other text once.',
            ),
          ],
          effects: { romanceKelechi: 1, composure: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow2_damola',
    'suya_shop_night',
    [
      n('Damola is waiting at the grill with two plates and a bottle of zobo.'),
      say(
        'damola',
        'happy',
        'I made a new pepper sauce. I named it after you. It\'s called "Difficult."',
      ),
      say(
        'damola',
        'normal',
        "Seriously, though. Somebody changed my gas order last week. Same trick. Wrong address, one letter off. Whoever this is, they're after me too.",
      ),
      n(
        'You check the time on your phone. Kelechi\'s message from yesterday is still on the screen, unanswered: "Dinner Thursday? I\'ll behave."',
      ),
      n('Damola glances at it, then very carefully turns the suya.'),
    ],
    [
      choice(
        'd_team',
        '"Then we catch them together. You and me."',
        'ow2_landlord',
        {
          then: [
            say('damola', 'normal', 'You and me.'),
            n(
              'He holds out a spoonful of the new sauce like a handshake. You take it. It is very, very difficult.',
            ),
          ],
          effects: { romanceDamola: 2, composure: 1 },
        },
      ),
      choice(
        'd_honest',
        '"Kelechi and I have history. I won\'t lie to you about that."',
        'ow2_landlord',
        {
          then: [
            say(
              'damola',
              'normal',
              'I know. Everybody at the pavilion knows. Chioma told my sous-chef.',
            ),
            say('damola', 'happy', 'But thank you for telling me yourself.'),
          ],
          effects: { romanceDamola: 1, reputation: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow2_girls',
    'yaba_office_night',
    [
      n(
        'You and Chioma on the office floor with shawarma and a spreadsheet of every vendor, every email, every date.',
      ),
      say(
        'chioma',
        'normal',
        "Kelechi texted. Damola texted. You ignored both. I'm proud of you and also I think you're mad.",
      ),
      say(
        'chioma',
        'happy',
        'Look. Every fake email was sent between 11 p.m. and 1 a.m. Whoever this is, they have a day job.',
      ),
      n('A pattern. Small, but real.'),
    ],
    [
      choice(
        'g_pattern',
        "Map every fake email against the family's calendar.",
        'ow2_landlord',
        {
          then: [
            n(
              'By 3 a.m., the pattern has a shape. Every fake email went out on a night the family had a party at the house. Whoever sent them was inside.',
            ),
          ],
          effects: { composure: 2 },
        },
      ),
      choice(
        'g_reply',
        "Reply to both of them. You're allowed a life.",
        'ow2_landlord',
        {
          then: [
            n(
              'You reply to Kelechi: "Thursday works." You reply to Damola with a chilli emoji. Chioma reads both over your shoulder and says nothing, very loudly.',
            ),
          ],
          effects: { romanceKelechi: 1, romanceDamola: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow2_landlord',
    'yaba_office_morning',
    [
      n(
        'Friday. Your landlord, Chief Adewale, arrives with two boys and a padlock.',
      ),
      n(
        '"Madam Planner, I have changed my mind about the twenty-one days. Rent today, or go."',
      ),
      n('Chioma stands in the doorway like a bouncer. She is five foot one.'),
    ],
    [
      choice(
        'pay_deposit',
        "Pay him from the wedding deposit. You'll make it back.",
        'ow2_end',
        {
          then: [
            n(
              'You transfer the money with your eyes closed. Chief Adewale counts it twice on his phone and takes his padlock home.',
            ),
            say('chioma', 'sad', 'Ada. That was the money for the canopies.'),
          ],
          effects: { composure: -1 },
          condition: atLeast('reputation', 3),
        },
      ),
      choice(
        'chioma_savings',
        'Chioma pulls out her phone. "I have savings. Don\'t argue."',
        'ow2_end',
        {
          then: [
            say(
              'chioma',
              'normal',
              "Don't argue. You can pay me back when you're famous.",
            ),
            n(
              'Chief Adewale leaves with his money and his padlock. You hug Chioma until she complains that you are creasing her blouse.',
            ),
          ],
          effects: { composure: 1 },
        },
      ),
      choice(
        'charm',
        'Promise him front-row seats at the wedding of the year.',
        'ow2_end',
        {
          then: [
            say(
              'ada',
              'happy',
              "Chief, how would you like a front-row seat at the wedding of the year? Ikoyi. One thousand two hundred guests. The Governor's mother.",
            ),
            n(
              'Chief Adewale has never been invited to anything in Ikoyi. He gives you two more weeks and asks if he can bring his wife.',
            ),
          ],
          effects: { reputation: 1 },
        },
      ),
    ],
  ),

  scene(
    'ow2_end',
    'yaba_office_night',
    [
      // Ada's own camera on the stairs: she sees it all on video.
      n(
        'Saturday, 1:14 a.m. Chioma wakes you with a phone call and a scream.',
        {
          condition: is('stairCamera', 1),
        },
      ),
      say('chioma', 'shocked', 'The camera, Ada! The camera caught someone!', {
        phone: true,
        condition: is('stairCamera', 1),
      }),
      n(
        'Grainy night footage. A woman climbing your stairs at 12:51 a.m. Huge gele hiding her face. Red-soled heels, and the left one has lost its heel tip: every step on the concrete gives a little metal click. She tries your door handle, takes a photo, leaves.',
        {
          closeup: {
            item: 'red_heel',
            caption: 'Red soles. The left heel has lost its tip.',
          },
          condition: is('stairCamera', 1),
        },
      ),
      n(
        'You zoom in on her wrist. A coral-bead bracelet with a gold clasp shaped like a crown.',
        {
          closeup: {
            item: 'coral_bracelet',
            caption: 'Coral beads. A gold clasp shaped like a crown.',
          },
          condition: is('stairCamera', 1),
        },
      ),
      // Mummy's guard on the stairs: he nearly catches her.
      n(
        'Saturday, 1:14 a.m. Your phone rings. Mrs. Adebayo-Coker. She does not say hello.',
        {
          condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)),
        },
      ),
      say(
        'mummy',
        'angry',
        'A woman came up your stairs tonight. Sule nearly had her. Go and see him.',
        {
          phone: true,
          condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)),
        },
      ),
      n(
        'By the time you reach the office, Sule is sitting on the bottom step, breathing hard. "Big gele, madam. I could not see her face. Red shoes, and the left one going click, click, click on the stairs. I caught her hand. She pulled, and this one broke."',
        { condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)) },
      ),
      n(
        'He opens his palm. Three coral beads and a gold clasp shaped like a crown.',
        {
          closeup: {
            item: 'broken_bracelet',
            caption:
              "Three coral beads and a gold crown clasp, in Sule's palm.",
          },
          condition: all(not(is('stairCamera', 1)), is('mummyGuard', 1)),
        },
      ),
      // Nobody set a watch: Chioma is sleeping at the office with her broom.
      n(
        'Saturday, 1:14 a.m. Your phone buzzes. Chioma, sleeping at the office with her broom. She is whispering.',
        { condition: all(not(is('stairCamera', 1)), not(is('mummyGuard', 1))) },
      ),
      say('chioma', 'shocked', 'Ada. Somebody is on our stairs. Right now.', {
        phone: true,
        condition: all(not(is('stairCamera', 1)), not(is('mummyGuard', 1))),
      }),
      n(
        'Through the keyhole, Chioma tells you everything, live: a huge gele hiding the face. Red-soled heels, and the left one clicks on the concrete at every step, like it has lost its heel tip.',
        { condition: all(not(is('stairCamera', 1)), not(is('mummyGuard', 1))) },
      ),
      n(
        "A hand tries the door handle. On the wrist, inches from Chioma's eye: a coral-bead bracelet with a gold clasp shaped like a crown. Then a phone flash under the door, and the footsteps go back down. Click. Click. Click.",
        {
          closeup: {
            item: 'coral_bracelet',
            caption: 'Coral beads. A gold clasp shaped like a crown.',
          },
          condition: all(not(is('stairCamera', 1)), not(is('mummyGuard', 1))),
        },
      ),
      n(
        "You've seen that crown before. The Adebayo-Coker family crest. Every woman in the family wore one at the introduction ceremony.",
        { effect: 'pulse' },
      ),
    ],
    { chapterEnd: 'ow3_title' },
  ),
];
