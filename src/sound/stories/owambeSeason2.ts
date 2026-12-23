// src/sound/stories/owambeSeason2.ts — music for Owambe Season, Part 2.
//
// Uses the same six tracks as Part 1: the files are shared (see
// src/assets/shared.ts), so there is nothing new to make. A Part 2 version of
// any track saved under assets/stories/owambe-season-2/music/ replaces it.

import { StorySound } from '../types';
import { owambeSeasonSound } from './owambeSeason';

export const owambeSeason2Sound: StorySound = {
  music: owambeSeasonSound.music,
  musicByBackground: {
    cover: 'main_theme',
    vi_office_morning: 'main_theme',
    yaba_bank_office: 'main_theme',
    vi_office_night: 'tension',
    yaba_bank_office_night: 'tension',
    ada_bedroom_dawn: 'tension',
    kelechi_flat: 'romance',
    smoke_pepper_lekki: 'romance',
    banana_island_gate: 'main_theme',
    jj_living_room: 'main_theme',
    lagos_beach_night: 'romance',
    security_van_night: 'tension',
    lekki_lounge_night: 'tension',
    ikoyi_garden_morning: 'tender',
    ikoyi_mansion_parlour: 'tension',
    ivory_office: 'tension',
    enugu_road: 'main_theme',
    daniels_compound_day: 'main_theme',
    daniels_compound_night: 'party',
    daniels_compound_dawn: 'tender',
    enugu_rooftop_night: 'romance',
    enugu_clinic_night: 'tender',
    igba_nkwu_day: 'party',
  },
  musicByScene: {
    dd1_pitch: 'tension',
    dd1_win: 'triumph',
    dd2_mother: 'tension',
    dd3_leak: 'tension',
    dd3_femi: 'tender',
    dd4_cac: 'tension',
    dd5_prado: 'tension',
    dd5_femi: 'tender',
    dd6_simi: 'tension',
    dd6_grace: 'tender',
    dd6_wine: 'triumph',
    dd6_kelechi: 'romance',
    dd6_damola: 'romance',
    dd6_boss: 'triumph',
  },
  defaultMusic: 'main_theme',
};
