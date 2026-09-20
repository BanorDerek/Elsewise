// src/assets/backgrounds.ts

export const backgrounds: Record<string, any> = {

  bookcover: require('../../assets/backgrounds/bookcover.png'),
  // CHAPTER 1
  ikoyi_bedroom_night: require('../../assets/backgrounds/ikoyi_bedroom_night.png'),
  room_dark_glow: require('../../assets/backgrounds/room_dark_glow.png'),
  pendant_in_hand: require('../../assets/backgrounds/pendant_in_hand.png'),
  pendant_closeup: require('../../assets/backgrounds/pendant_closeup.png'),
  phone_in_hand: require('../../assets/backgrounds/phone_in_hand.png'),
  room_flicker: require('../../assets/backgrounds/room_flicker.png'),
  professor_study: require('../../assets/backgrounds/professor_study.png'),
  professor_pendant_closeup: require('../../assets/backgrounds/professor_pendant_closeup.png'),
  university_hallway: require('../../assets/backgrounds/university_hallway.png'),
  car_driving_night: require('../../assets/backgrounds/car_driving_night.png'),
  car_escape_night: require('../../assets/backgrounds/car_escape_night.png'),  // 👈 NEW
  church_interior: require('../../assets/backgrounds/church_interior.png'),
  ikoyi_cemetery: require('../../assets/backgrounds/ikoyi_cemetery.png'),
  reception_hall: require('../../assets/backgrounds/reception_hall.png'),
  reception_greeting: require('../../assets/backgrounds/reception_greeting.png'),
  amaka_kunle_out: require('../../assets/backgrounds/amaka_kunle_out.png'),
  amaka_kunle_driving: require('../../assets/backgrounds/amaka_kunle_driving.png'),
  amaka_kunle_drive_out: require('../../assets/backgrounds/amaka_kunle_drive_out.png'),
  amaka_kunle_rareview: require('../../assets/backgrounds/amaka_kunle_rareview.png'),
  amaka_kunle_drive: require('../../assets/backgrounds/amaka_kunle_drive.png'),
  suya_spot_arrival: require('../../assets/backgrounds/suya_spot_arrival.png'),
  suya_spot_night: require('../../assets/backgrounds/suya_spot_night.png'),
  freedom_park_day: require('../../assets/backgrounds/freedom_park_day.png'),

  // CHAPTER 2
  freedom_park_bench: require('../../assets/backgrounds/freedom_park_bench.png'),

  // CHAPTER 3+
  law_office: require('../../assets/backgrounds/law_office.png'),

  // FINALE
  sacred_spring: require('../../assets/backgrounds/sacred_spring.png'),
  convoy_night: require('../../assets/backgrounds/convoy_night.png'),
};

// fallback (safe default)
export const FALLBACK_BACKGROUND =
  require('../../assets/backgrounds/ikoyi_bedroom_night.png');

export function getBackground(key: string): any {
  return backgrounds[key] ?? FALLBACK_BACKGROUND;
}