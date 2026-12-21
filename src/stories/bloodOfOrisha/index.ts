// src/stories/bloodOfOrisha/index.ts
//
// "Blood of the Orísà" — a Lagos supernatural thriller in six chapters.
//
// Amaka Okeke, a sound engineer, inherits a bronze crescent pendant from the
// grandmother who raised her. It hums at a frequency only she can hear. Her
// grandmother was its keeper: one of three bronze moon-keys cast centuries ago
// to hold down Ẹni-Ebi, "the Hungry One", a spirit that feeds on ambition and
// pays in power. A senator whose family has fed it for generations wants all
// three keys before the lunar eclipse. And Detective Tunde Bakare, who grew up
// three doors from Amaka, believes her grandmother was murdered.
//
// Viewpoints: the reader plays Amaka, and at times Tunde. The app announces
// every switch ("Now playing as …").
//
// The mythology is invented for this story. Ẹni-Ebi is not an òrìṣà, and the
// keepers' rites are fiction, written with respect for the traditions that
// inspired them.

import { defineStory, is, atLeast } from '../dsl';
import { chapter1 } from './ch1';
import { chapter2 } from './ch2';
import { chapter3 } from './ch3';
import { chapter4 } from './ch4';
import { chapter5 } from './ch5';
import { chapter6 } from './ch6';

export const bloodOfOrisha = defineStory(
  {
    id: 'blood-of-orisha',
    title: 'Blood of the Orísà',
    tagline: 'Some inheritances are hungry.',
    synopsis:
      'Three days after her grandmother dies, Amaka inherits a bronze pendant that hums at a pitch only she can hear. ' +
      'By the funeral, a stranger knows her name, a senator has sent the biggest wreath in Lagos, and the detective she grew up with ' +
      'says her grandmother was murdered. Something old is waking up, and it is hungry.',
    genre: ['Supernatural', 'Thriller', 'Mystery'],
    coverImage: 'bookcover',
    estimatedPlayTime: 35,
    matureContent: false,
    protagonist: 'amaka',
    chapters: [
      {
        number: 1,
        title: 'The Inheritance',
        startSceneId: 'bo1_title',
        teaser:
          "A professor at UNILAG knew your grandmother's secret. Someone else wants it more.",
      },
      {
        number: 2,
        title: 'The Professor',
        startSceneId: 'bo2_title',
        teaser: 'The stranger has a name, and a road out of Lagos.',
      },
      {
        number: 3,
        title: "The Keeper's Road",
        startSceneId: 'bo3_title',
        teaser: 'Dinner with the Senator. Dress for war.',
      },
      {
        number: 4,
        title: "The Senator's Table",
        startSceneId: 'bo4_title',
        teaser: 'Folake is gone. The eclipse is in three days.',
      },
      {
        number: 5,
        title: 'The Dark Moon',
        startSceneId: 'bo5_title',
        teaser: 'Moonrise over the lagoon. Everything ends where it began.',
      },
      { number: 6, title: 'Moonrise', startSceneId: 'bo6_title' },
    ],
    transition: {
      type: 'blood',
      duration: 2500,
      colors: { primary: '#8B0000', secondary: '#CC0000', accent: '#FF4444' },
      title: 'Blood of the Orísà',
    },

    stats: [
      {
        id: 'bond',
        label: 'Ancestral Bond',
        color: '#C9A66B',
        icon: 'bond',
        hud: true,
        description:
          'How deeply Amaka hears the pendant and the women who carried it before her.',
      },
      {
        id: 'tunde',
        label: 'Tunde',
        color: '#4A90D9',
        icon: 'heart',
        hud: true,
        description: 'Trust, and maybe more, between Amaka and Tunde.',
      },
      {
        id: 'kunle',
        label: 'Kunle',
        color: '#E8C84A',
        icon: 'star',
        hud: true,
        description:
          "How solid Amaka's friendship with Kunle is when it's tested.",
      },
      {
        id: 'evidence',
        label: 'Evidence',
        color: '#80DEEA',
        icon: 'key',
        hud: true,
        description:
          'What Tunde can prove about the Senator in a court of law.',
      },
      {
        id: 'heat',
        label: 'Heat',
        color: '#E05555',
        icon: 'eye',
        hidden: true,
        description: "How closely the Senator's people are watching.",
      },
      {
        id: 'wearing',
        label: 'Wears the pendant',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'look',
        label: 'What Amaka wore to dinner',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: "1 black dress, 2 Grandma's iro and buba, 3 red gown",
      },
      {
        id: 'dada',
        label: 'How Amaka stopped Dàda',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 crescent blast, 2 shield, 3 rushed him',
      },
      {
        id: 'folakeTrust',
        label: 'Folake trusts Amaka',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          'Rises when Amaka is gentle with Folake, falls when she pushes.',
      },
      {
        id: 'journal',
        label: 'Pages of the journal found',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          "1 Tunde's half, 2 both halves (the Hungry One's true name)",
      },
      {
        id: 'sawMemory',
        label: 'Saw where the dark key is hidden',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'adioWith',
        label: 'Baba Àdìó came back to Lagos',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'listened',
        label: "Let the pendant listen at the Senator's house",
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'profSaved',
        label: 'Professor Eze rescued',
        color: '#888',
        icon: 'mask',
        hidden: true,
      },
      {
        id: 'romance',
        label: 'Amaka and Tunde',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description: '1 kissed, 2 held hands, 3 stayed friends',
      },
      {
        id: 'plan',
        label: 'The eclipse plan',
        color: '#888',
        icon: 'mask',
        hidden: true,
        description:
          "1 real keys, 2 Àdìó's fakes, 3 real keys and Tunde streams it live",
      },
    ],

    characters: {
      amaka: {
        id: 'amaka',
        name: 'Amaka',
        playable: true,
        outfits: {
          black_dress: {
            id: 'black_dress',
            name: 'Little black dress',
            description:
              'Simple, elegant, impossible to read. Exactly what he expects.',
          },
          iro_buba: {
            id: 'iro_buba',
            name: "Grandma's iro and buba",
            description:
              'Hand-woven emerald aṣọ-òkè from 1983, and her gele. He will know whose it was.',
          },
          red_gown: {
            id: 'red_gown',
            name: 'Blood-red gown',
            description:
              'Every eye in the room on you, which means no eyes on Tunde upstairs.',
          },
        },
        role: 'Amaka Okeke, 28. Sound engineer in Lagos. Raised by her grandmother.',
        intro:
          'You are Amaka Okeke, 28, a sound engineer who can hear a wrong note across a stadium. Your grandmother raised you. Three days ago she died, and left you something that hums.',
      },
      tunde: {
        id: 'tunde',
        name: 'Tunde',
        playable: true,
        role: 'Detective Tunde Bakare, 30. Lagos State Police. Grew up three doors from Amaka.',
        intro:
          "You are Detective Tunde Bakare of the Lagos State Police. You grew up three doors from Amaka. You don't believe in magic. You believe in evidence, and the evidence says her grandmother was murdered.",
      },
      folake: {
        id: 'folake',
        name: 'Aunty Folake',
        role: "Amaka's aunt. The daughter who was meant to be keeper, and ran.",
      },
      kunle: {
        id: 'kunle',
        name: 'Kunle',
        role: "Kunle Ogunleye, 29. Photographer, Amaka's best friend since secondary school, owner of a Corolla held together by prayer.",
      },
      professor: {
        id: 'professor',
        name: 'Professor Eze',
        role: "Chidozie Eze, 64. Historian of West African bronze casting at UNILAG. Grandma Àdùnní's oldest friend.",
      },
      stranger: {
        id: 'stranger',
        name: '???',
        role: "A man in an indigo agbada who appears at the funeral and knows Amaka's name.",
      },
      adio: {
        id: 'adio',
        name: 'Baba Àdìó',
        artId: 'stranger',
        role: "The stranger, named at last: a guardian who served Amaka's grandmother for forty years.",
      },
      senator: {
        id: 'senator',
        name: 'Senator Akinlàdé',
        role: 'Olúṣẹ̀gun Akinlàdé, 58. Senator, philanthropist, presidential hopeful. His family has fed the Hungry One for four generations.',
      },
      iya: {
        id: 'iya',
        name: 'Ìyá Oṣùpá',
        role: 'Mother of the Moon. The first keeper, seen only in visions.',
      },
      hungry: {
        id: 'hungry',
        name: 'Ẹni-Ebi',
        role: 'The Hungry One. Speaks in the voice of whatever you want most.',
      },
    },

    endings: {
      'the-keeper': {
        id: 'the-keeper',
        title: 'The Keeper',
        description:
          'You sealed the Hungry One with a memory it could not eat: your grandmother singing in a kitchen in Surulere. The crescent is quiet now, the way a heart is quiet. You are the keeper.',
        variants: [
          {
            condition: atLeast('evidence', 5),
            text: "You sealed the Hungry One, and Tunde's evidence did the rest. Senator Akinlàdé was arrested on the front page of every paper in Lagos. You are the keeper now, and for once the world believes you.",
          },
        ],
      },
      together: {
        id: 'together',
        title: 'Two Keepers',
        description:
          'You sealed it together. Tunde, who never believed in any of this, held the dark moon steady while the lagoon shook, and the whole country watched the Senator confess on a live stream. Some bonds are older than bronze. Some are brand new.',
      },
      'the-sacrifice': {
        id: 'the-sacrifice',
        title: 'The Daughter Who Came Back',
        description:
          "Folake took the keeper's place at the last moment, the place she ran from thirty years ago. The Hungry One sleeps. Your aunt is alive, and she smiles at you every Sunday, and she does not remember your name.",
      },
      'the-broken-moon': {
        id: 'the-broken-moon',
        title: 'The Broken Moon',
        description:
          'You broke the crescent on the shrine stone. The binding shattered into a thousand pieces, and so did the Hungry One. It is not sealed. It is scattered. Somewhere in Lagos tonight, a thousand small hungers are waking up.',
      },
    },

    unlocks: [
      {
        id: 'the_crescent',
        name: 'The Crescent',
        icon: '🌙',
        description:
          'One of three moon-keys, cast in bronze by a guild of women whose names are lost.',
        condition: atLeast('bond', 0),
      },
      {
        id: 'baba_adio',
        name: 'Baba Àdìó',
        icon: '🧿',
        description:
          "Forty years at your grandmother's side. He never once let her see him tired.",
        condition: atLeast('bond', 3),
      },
      {
        id: 'the_journal',
        name: "Grandma's Journal",
        icon: '📔',
        description:
          'Torn in two and sold for petrol money. Both halves together name the Hungry One.',
        condition: is('journal', 2),
      },
      {
        id: 'kunle_ride_or_die',
        name: 'Kunle (Ride or Die)',
        icon: '📷',
        description:
          'Offered five million naira to sell you out. Bought you suya instead.',
        condition: atLeast('kunle', 4),
      },
      {
        id: 'tunde_heart',
        name: 'Tunde (More Than a Friend)',
        icon: '💙',
        description:
          'Three doors down, twenty years, one bench in Freedom Park.',
        condition: is('romance', 1),
      },
      {
        id: 'the_case',
        name: 'The People v. Akinlàdé',
        icon: '⚖️',
        description: 'Enough evidence to put a senator in front of a judge.',
        condition: atLeast('evidence', 5),
      },
      {
        id: 'folake_truth',
        name: "Folake's Secret",
        icon: '🗝️',
        description:
          'She was meant to be keeper. She ran. She hid the dark moon so no one could ever use it.',
        condition: atLeast('folakeTrust', 2),
      },
    ],
  },
  {
    1: chapter1,
    2: chapter2,
    3: chapter3,
    4: chapter4,
    5: chapter5,
    6: chapter6,
  },
);
