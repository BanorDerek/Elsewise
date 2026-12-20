// Owambe Season — Chapter 4: Lagos Gist
import { Scene } from '../../engine/types';
import { choice, gemChoice, is, atLeast, n, say, scene, titleCard } from '../dsl';

export const chapter4: Scene[] = [
  titleCard('ow4_title', 'yaba_office_night', 'CHAPTER 4', 'LAGOS GIST', 'ow4_mummy', { pov: 'ada' }),

  scene('ow4_mummy', 'ikoyi_mansion_parlour', [
    n('10 a.m. The parlour. Mrs. Adebayo-Coker does not offer you a seat this time either.'),
    say('mummy', 'angry', 'My daughter\'s wedding is a joke on the internet. My friends are sending me voice notes. My pastor sent me a voice note.'),
    say('mummy', 'angry', 'I took a risk on a girl from Yaba because she told me the truth about peacocks. So tell me the truth now.'),
    n('Grace stands behind the sofa, clipboard to her chest, face full of sympathy.'),
  ], [
    choice('truth', 'Tell her the truth. All of it. The ex, the caterer, the yacht, the camera footage.', 'ow4_tolani', { effects: { reputation: 1, composure: 1 } }),
    choice('blame_blog', '"Lagos Gist makes things up, ma. Everyone knows that."', 'ow4_tolani', { effects: { reputation: -1 } }),
    choice('forty_eight', '"Give me forty-eight hours, ma. I\'ll bring you the person behind every sabotage, including this."', 'ow4_tolani', {
      effects: { reputation: 2 }, statRequirement: { stat: 'composure', minValue: 4 },
    }),
  ]),

  scene('ow4_tolani', 'ikoyi_mansion_parlour', [
    n('Mummy gives you two days. Then, very quietly: "Don\'t disappoint me twice."'),
    n('Tolani catches you in the drive, sunglasses on, coffee in both hands.'),
    say('tolani', 'normal', 'For the record, I don\'t care who you kiss. I care that you\'re the only person who\'s asked me what I want.', { condition: is('tolaniWish', 1) }),
    say('tolani', 'normal', 'Aunty Bisola\'s birthday is tomorrow night at Eko Hotel. Every woman in my family will be there. If someone in my family is doing this, they\'ll be wearing that bracelet.'),
    say('tolani', 'happy', 'Mummy hired a catering company for it. Guess which catering company is short of waitresses?'),
    say('chioma', 'happy', 'Me. The answer is me. I have always wanted to be a spy.'),
  ], 'ow4_party'),

  scene('ow4_party', 'party_hall', [
    n('Eko Hotel ballroom. Three hundred guests in gold. A cake shaped like Aunty Bisola\'s face. Fireworks indoors, which feels illegal.'),
    n('You are in a black waitress uniform with a tray of champagne and an earpiece Ada bought from Computer Village for nine thousand naira.'),
    n('Bracelets. Coral and gold, on eleven different wrists. Aunty Bisola. Mummy. Four cousins. Tolani. Femi\'s sister. And...'),
    n('Grace. Standing by the cake. Grace, who wasn\'t wearing one on Friday.', { effect: 'pulse' }),
    n('She\'s typing on a phone you\'ve never seen. Second phone. Pink case.'),
  ], [
    choice('photo_phone', 'Walk past with the tray and snap her screen with your phone under the napkins.', 'ow4_caught', { effects: { composure: 1 }, set: { evidence: 1 } }),
    choice('follow_grace', 'Follow her. Wherever she goes with that phone, that\'s the secret.', 'ow4_caught', { set: { evidence: 1 } }),
    gemChoice('spill', 'Spill a whole glass of champagne on her. Accidentally. Grab the phone in the chaos.', 'ow4_caught', 15, { set: { evidence: 2 }, effects: { reputation: 1 } }),
  ], { pov: 'chioma', change: { chioma: 'waitress' } }),

  scene('ow4_caught', 'party_hall', [
    n('Grace\'s eyes meet yours across the room. She knows you. Of course she knows you; you\'ve been in Ada\'s office every single day.', {
      variants: [{ condition: is('evidence', 2), text: 'In the chaos, the pink phone slides into your apron pocket. Thirty seconds later, Grace is patting her bag, then looking slowly around the room. Her eyes meet yours.' }],
    }),
    n('She walks toward you. Calm. Smiling. Clipboard smile.'),
    say('grace', 'happy', 'Chioma, isn\'t it? Ada\'s girl? Funny place to find you.'),
  ], [
    choice('pidgin', 'Go full Pidgin. "Aunty, na me be Chioma? Ah, you dey mistake me o. I be Blessing from Ajegunle."', 'ow4_reveal', { effects: { composure: 1 } }),
    choice('run', 'Put the tray down. Walk. Fast. Do not run. Run.', 'ow4_reveal', {}),
  ], { pov: 'chioma' }),

  scene('ow4_reveal', 'yaba_office_night', [
    n('Midnight. Chioma bursts into your office, uniform still on, wig sideways, triumphant.'),
    say('chioma', 'happy', 'Ada. It\'s Grace. It was always Grace.', { condition: atLeast('evidence', 1) }),
    n('The photos tell the story. The pink phone is logged into Lagos Gist as an editor. And into a second email account, the one-letter-off address that cancelled the band, the canopies, the lace.', { condition: is('evidence', 1) }),
    n('Better than photos: the phone itself. Grace never locks it. Lagos Gist, the fake email account, and a spreadsheet called "W.O.Y. invoices." Every emergency replacement vendor billed at triple the price. Every one of them owned by Grace\'s cousins.', { condition: is('evidence', 2) }),
    say('ada', 'shocked', 'She\'s been sabotaging the vendors so the emergency replacements, her people, get paid. And when it all went wrong, the Yaba planner takes the blame.'),
    say('chioma', 'angry', 'Eighty million naira, Ada. She has stolen eighty million naira from this one wedding.', { condition: is('evidence', 2) }),
    n('Forty hours until Mummy\'s deadline.'),
  ], [
    choice('confront', 'Go to Grace directly tomorrow. Give her a chance to confess.', 'ow4_end', { set: { graceMethod: 1 }, effects: { composure: -1 } }),
    choice('tell_mummy', 'Take the evidence straight to Mrs. Adebayo-Coker.', 'ow4_end', { set: { graceMethod: 2 }, effects: { reputation: 1 } }),
    gemChoice('trap', 'Set a trap: send Grace a fake "emergency" invoice and let her steal it on camera.', 'ow4_end', 15, { set: { graceMethod: 3 }, effects: { composure: 2, reputation: 1 } }),
  ], { pov: 'ada' }),

  scene('ow4_end', 'yaba_office_morning', [
    n('Monday, 7 a.m. You arrive at the office with two coffees and a plan.'),
    n('There\'s a new padlock on the door. A big one. And a notice from Chief Adewale: "PREMISES CLOSED FOR RENOVATION. ANY ENQUIRIES SEE MY LAWYER."'),
    n('Your laptop is inside. Every contract. Every seating chart. Every vendor\'s phone number.'),
    say('chioma', 'shocked', 'Renovation? This building has not been renovated since Shagari!'),
    n('Your phone pings. Unknown number. "Six days, Ada. Be smart. Walk away from this wedding. — a friend."', { effect: 'glitch' }),
  ], { chapterEnd: 'ow5_title' }, { change: { chioma: 'default' } }),
];
