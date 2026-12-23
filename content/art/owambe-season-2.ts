// content/art/owambe-season-2.ts
//
// Owambe Season, Part 2 reuses every picture from Part 1 (see src/assets/shared.ts):
// returning characters keep their faces and outfits, and places like the
// Ikoyi parlour keep their backgrounds. Only what is new is listed for you
// to make; the Part 1 entries are included so the prompts stay identical.
import { ArtManifest } from './types';
import { art as part1 } from './owambe-season';

const ADA = part1.characters.ada.look.split(', wearing')[0];
const ADA_JEWELLERY =
  'crescent-shaped gold hoop earrings, a gold watch on her left wrist and a thin gold chain bracelet on her right wrist';
const ADA_BASE = `${ADA.replace(
  ', small gold hoop earrings',
  '',
)}, ${ADA_JEWELLERY}`;
const CHIOMA =
  'Chioma, a 27-year-old Nigerian woman with deep brown skin, round face, short curly natural hair dyed copper at the tips, big personality, small gold hoop earrings';

export const art: ArtManifest = {
  storyId: 'owambe-season-2',
  backgroundStyle: part1.backgroundStyle + ', festive December energy',
  characterStyle: part1.characterStyle,
  negative: part1.negative,
  backgrounds: {
    ...part1.backgrounds,
    cover:
      'Key art for a Lagos December romance sequel: two best friends side by side in the foreground at a night-time celebrity wedding, ' +
      'on the left a confident young Nigerian woman event planner with dark brown skin and box braids in a high sleek ponytail, wearing a bright white double-breasted cropped blazer with gold buttons and white flared trousers, holding a clipboard, ' +
      'on the right her shorter, curvy best friend with deep brown skin, a round face and short curly natural hair dyed copper at the tips, in a gold sequin crop top and skirt, laughing with one hand on her hip, ' +
      'behind them a giant glowing stage and fireworks over the Lagos lagoon, a very tall broad-shouldered man in a black suit with an earpiece standing guard a few steps behind the friend and glancing at her, ' +
      'and far in the background a woman all in white watching from the shadows, clear space in the top third for a title',
    vi_office_morning:
      'A bright new event-planning office on the eleventh floor of a glass tower in Victoria Island, Lagos, in the morning: floor-to-ceiling windows over the lagoon, white desks with mood boards and fabric swatches, a small reception desk, a shiny coffee machine, gold lettering on the glass door, Christmas fairy lights taped to the window',
    vi_office_night:
      'The same glass event-planning office in Victoria Island late at night: only a desk lamp and a laptop screen glowing, papers spread on the floor, the dark lagoon and the lights of Lagos through the windows',
    yaba_bank_office:
      'A modest but proud two-room event-planning office on the second floor of a busy shopping plaza in Yaba, Lagos, in the morning: a real wooden door with a nameplate, second-hand desks, mood boards and fabric swatches on the walls, a whiteboard full of wedding dates, December paper decorations, busy Yaba street below the window',
    yaba_bank_office_night:
      'The same small event-planning office in a Yaba plaza late at night: a desk lamp, a laptop glowing, empty takeaway packs, papers on the floor, street lights and a passing danfo bus outside the window',
    kelechi_flat:
      "A stylish modern apartment in Ikoyi, Lagos, at lunchtime: open-plan kitchen with a frying pan of slightly burnt plantain on the hob, a small dining table for two, a balcony door open onto palm trees and the lagoon, a man's navy jacket hanging on a chair",
    smoke_pepper_lekki:
      'The busy open kitchen of a stylish new Nigerian restaurant in Lekki called Smoke & Pepper during the lunch rush: steel counters, big pots of stew steaming, flames under a grill, chefs in black jackets, hanging copper pans, warm orange light',
    banana_island_gate:
      'The towering black iron gate of a celebrity mansion on Banana Island, Lagos, in the afternoon: high cream walls topped with lights, a security post, palm trees, a gleaming black SUV parked outside, hot sunlight',
    ada_bedroom_dawn:
      "Ada's small, tidy bedroom in her Yaba, Lagos flat before sunrise: a double bed with rumpled patterned sheets, a phone face up on the bedside table glowing bright with notifications, a ring light and a dressing table in the corner, a planner's whiteboard calendar on the wall covered in December dates, grey-blue pre-dawn light through thin curtains",
    jj_living_room:
      "The enormous living room of an Afrobeats superstar's mansion in Lagos: white marble floor, a white grand piano nobody plays, platinum record plaques on the walls, huge cream sofas, floor-to-ceiling windows onto a pool, a Christmas tree decorated in gold",
    lagos_beach_night:
      'A private beach event venue in Lagos at night during a site walkthrough: an empty wooden jetty stretching into dark water, rows of stacked white chairs, unlit lanterns on poles, a few work lights, the distant lights of the city across the water',
    security_van_night:
      "The inside of a celebrity security team's black van parked on a Lagos street at night: six small monitors showing grainy CCTV footage, a fold-out desk with a laptop and an empty suya wrapper, dim blue light from the screens",
    lekki_lounge_night:
      'The car park outside an upmarket Lekki lounge at 1 a.m.: blue and purple neon light through tall glass windows, low velvet sofas visible inside, expensive cars parked outside, a white Range Rover in the corner',
    ikoyi_garden_morning:
      'The manicured garden of an Ikoyi mansion at sunrise: a white wrought-iron table with a silver tea set and two cups, bougainvillea on the walls, a mango tree, morning mist on the lawn, quiet and expensive',
    ivory_office:
      'A luxury event-planning office in Lekki where everything is white: white walls, white leather sofas, white orchids, a crystal jug of red zobo on a white table, a large logo on the wall reading nothing legible, cold elegant light',
    enugu_road:
      'A long convoy of black SUVs and vans on the Lagos to Enugu highway in Nigeria during the day: green hills, roadside sellers with trays of fruit, a goat at the edge of the road, potholes, hazy harmattan sky',
    daniels_compound_day:
      'A family compound in a village outside Enugu, Nigeria, during preparations for a traditional wedding: red-earth courtyard, a bungalow with aluminium sliding glass windows, two big mango trees, stacks of plastic chairs and canopy poles waiting to be set up, women carrying pots, bright afternoon sun',
    daniels_compound_night:
      'The same family compound outside Enugu at night during wedding preparations: twelve cooking fires glowing behind the house, smoke rising, fairy lights strung between the mango trees, rows of chairs in the courtyard, warm firelight and deep blue night sky',
    daniels_compound_dawn:
      'The same village family compound outside Enugu at sunrise: mist over the red earth, two plastic chairs under a big mango tree, rows of empty chairs and canopies ready for a wedding, soft pink and gold light',
    enugu_rooftop_night:
      'A rooftop restaurant in Independence Layout, Enugu, at night: a small table for two with a candle and two bowls of steaming pepper soup, fairy lights overhead, the lights of Enugu city spread out below, romantic and quiet',
    enugu_clinic_night:
      'A small private clinic treatment room in Enugu at midnight: a narrow bed, a steel tray with bandages and suture tools, a bright examination lamp, pale green walls, a window onto a dark street',
    igba_nkwu_day:
      'A grand Igbo traditional wedding (Igba Nkwu) in a village compound outside Enugu at midday: hundreds of guests in wine-red and gold george wrappers and coral beads, atilogwu dancers mid-leap, drummers, calabashes of palm wine, canopies in wine and gold, camera cranes and drones over the crowd, and a giant screen beside the stage, bright joyful sunlight',
  },
  characters: {
    ...part1.characters,
    ada: {
      ...part1.characters.ada,
      outfits: {
        ...part1.characters.ada.outfits,
        white_suit: `${ADA_BASE.replace(
          'shoulder-length box braids with a few gold cuffs',
          'box braids pulled up into a high sleek ponytail with gold cuffs',
        )}, wearing a bright optic-white double-breasted blazer, cropped at the waist with strong structured shoulders and two rows of large round gold buttons, worn buttoned with nothing underneath and a deep V neckline, matching white flared trousers that pool over the shoes, a thin gold chain belt, and metallic gold pointed-toe heels`,
        ankara_jumpsuit: `${ADA_BASE}, wearing a wide-leg ankara jumpsuit with a wrap V-neckline, short cap sleeves and a thin gold belt, the fabric a deep red ankara wax print covered in large interlocking gold rings outlined in black, with small white dots scattered between the rings, a completely different pattern from a coral top, with gold heeled sandals`,
        george_blouse: `${ADA_BASE}, wearing a heavy wine-red Indian george wrapper with gold embroidered paisley motifs and small sequins, tied double at the waist the Igbo way and falling to the ankles, a white cord-lace blouse with short puffed sleeves and a round neckline, a short single-strand red coral bead necklace, and a small wine-red george clutch purse, with gold flat sandals`,
        ankara_gown: `${ADA_BASE}, wearing a full-skirted floor-length ankara ball gown in an emerald and gold print with an off-the-shoulder neckline, gold heels just showing at the hem`,
        coral_queen: `${ADA_BASE.replace(
          'shoulder-length box braids with a few gold cuffs',
          'her braids fully hidden under a tall, sculpted wine-red ichafu headtie',
        ).replace(
          'crescent-shaped gold hoop earrings, ',
          '',
        )}, wearing a fitted ivory French lace blouse with a scalloped neckline and elbow-length sleeves, and a matching ankle-length ivory lace wrapper tied at the waist with a wine-red sash, several thick layered strands of real red coral beads around her neck, red coral drop earrings, coral bead bracelets stacked on both wrists, with gold heeled sandals`,
      },
    },
    chioma: {
      ...part1.characters.chioma,
      outfits: {
        ...part1.characters.chioma.outfits,
        coral_wrap: `${CHIOMA}, wearing a coral wrap dress with short flutter sleeves that falls just below the knee, gold hoop earrings and nude block heels`,
        gold_two_piece: `${CHIOMA}, wearing a gold sequin crop top and a matching gold sequin midi skirt, big gold hoop earrings and gold strappy heels`,
      },
    },
    tolani: {
      ...part1.characters.tolani,
      outfits: {
        ...part1.characters.tolani.outfits,
        heartbroken:
          'Tolani Adebayo-Coker, a 27-year-old Nigerian woman with light brown skin, her long sleek straight hair pulled back into a careless low bun, no makeup at all, eyes red and swollen from crying, oversized black designer sunglasses pushed up on top of her head, wearing an oversized plain black hoodie with the sleeves pulled over her hands, a thin gold wedding band and a large diamond engagement ring',
      },
    },
    jj: {
      look: 'Jaiye "JJ" Kalu, a 30-year-old Nigerian Afrobeats superstar with dark brown skin, short dreadlocks dyed blonde at the tips, diamond stud earrings, a thin moustache, a playful grin, wearing an oversized cream designer tracksuit and a heavy gold chain',
    },
    ifeoma: {
      look: 'Ifeoma Daniels, a 28-year-old Nigerian Igbo actress with dark brown skin, close-cropped natural hair, high cheekbones and calm intelligent eyes, wearing an elegant cream linen dress and small gold studs, graceful and composed',
      outfits: {
        igba_nkwu:
          'Ifeoma Daniels, a 28-year-old Nigerian Igbo actress with dark brown skin, close-cropped natural hair and high cheekbones, in Igbo traditional bridal attire: a wine-red velvet george wrapper and matching blouse, many rows of red coral beads around her neck and wrists, a red coral bead crown on her head, holding a small carved cup of palm wine',
      },
    },
    simi: {
      look: 'Simi Lawson, a 33-year-old Nigerian Yoruba woman with brown skin, long sleek straight black hair with a centre parting, sharp cheekbones, deep-set heavy-lidded eyes, perfect make-up, pearl earrings, wearing an all-white silk blouse and wide white trousers, a cool polished smile',
    },
    tunde: {
      look: 'Tunde Bakare, a 34-year-old very tall, broad-shouldered Nigerian Yoruba man with dark skin, a shaved head and a short neat beard, a pale scar across the back of his right hand, wearing a black suit, a white shirt and a security earpiece, serious face',
    },
    dapo: {
      look: 'Dapo Adebayo, a 35-year-old slim Nigerian Yoruba man with light brown skin, neat short hair, thin-framed glasses, wearing a slightly too-shiny navy suit and holding a brown leather folder, an eager polite smile',
    },
    mrsdaniels: {
      look: 'Mrs. Ngozi Daniels, a 60-year-old Nigerian Igbo woman and retired headmistress with dark brown skin, a wine-coloured ichafu headtie, reading glasses, a george wrapper and a matching blouse, a single strand of coral beads, upright posture and a stern face',
    },
    femi: {
      look: 'Femi Adeyemi, a 30-year-old Nigerian Yoruba man with medium brown skin, a neat low haircut, round wire glasses, a kind tired face, wearing a plain white shirt with the sleeves rolled up',
    },
    kunle: {
      look: 'Kunle Ojo, a 40-year-old stocky Nigerian Yoruba man with dark brown skin, a trimmed goatee, wearing a black bucket hat, a black designer T-shirt, a gold chain and a smartwatch, holding two phones, a shrewd calculating face',
    },
    tobi: {
      look: 'Tobi Ajayi, a 24-year-old slim Nigerian Yoruba woman with medium brown skin, short natural hair in a neat puff, small gold hoops, wearing a mustard shirt and black trousers with a lanyard and a clipboard, a sharp anxious face',
    },
    sunday: {
      look: 'Sunday, a 19-year-old lean Nigerian young man with dark skin, a low fade haircut, wearing a faded red football jersey, black joggers and slippers, a tape measure clipped to his waist, a cheeky confident grin',
    },
    chiefkalu: {
      look: 'Chief Okechukwu Kalu, a 66-year-old tall Nigerian Igbo man with dark brown skin, grey hair and a grey beard, wearing a red Igbo chief cap and a black-and-gold isiagu shirt with a walking stick, a proud stern face',
    },
    uloma: {
      look: 'Mrs. Uloma Kalu, a 60-year-old warm, round-faced Nigerian Igbo woman with medium brown skin, a navy-blue george wrapper with a matching blouse and a navy headtie, gold earrings, kind tired eyes',
    },
    obinna: {
      look: 'Obinna Daniels, a 70-year-old Nigerian Igbo elder with dark brown skin, white hair, a thin white moustache, wearing a red chieftaincy cap with an eagle feather, a white isiagu shirt and a george wrapper, holding a carved walking stick and an elephant-tusk horn, a dignified unsmiling face',
    },
  },
  items: {
    orchid_card:
      'A single white orchid in a glossy white pot sitting on a plain doormat outside a closed office door at night, a small white card tucked into the pot with a short line of elegant silver handwriting, a thin strip of light under the door',
    tape_measure_photo:
      'A slightly grainy phone photo taken from a distance at dusk: two Nigerian men in plain polo shirts holding a long yellow tape measure across a sandy beachfront event space by a lagoon, and at the very edge of the frame, partly cut off, the front of a white Range Rover',
    bolu_drawer:
      'Black-and-white CCTV still from a ceiling camera inside a small office at night: a young woman in a dark hoodie with the hood up, crouching at a desk and pulling open its top drawer, her face half hidden, a timestamp-style bar at the top of the frame with no readable text',
    dapo_transfer:
      'A cracked phone screen held in a hand at night, showing a Nigerian mobile banking app transaction receipt with a large naira amount and a green success tick, the details small and unreadable, the glow of the screen lighting the fingers',
    babatunde_letter:
      "An old, soft, folded letter on cream paper being held open in a woman's hands, large slanting handwriting in faded blue ink filling the page, too small to read, the folds worn from years in a pocket, warm lantern light",
  },
};
