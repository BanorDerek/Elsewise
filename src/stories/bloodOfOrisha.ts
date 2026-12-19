// src/stories/bloodOfOrisha.ts
//
// "Blood of the Orísà" — Season 1, Chapter 1: "The Inheritance"
//
// CHOICE DESIGN PHILOSOPHY:
// - Stats are earned through MEANINGFUL choices that define Amaka's character
// - Premium (gem) choices are reserved for moments where Amaka goes above and beyond
// - Gem costs range from 10-30 gems based on impact
// - Stats track relationships, knowledge, and the supernatural bond
// - No filler choices — each one reveals character or advances the mystery

import { Story } from '../engine/types';

const path = (n: number) => ({ stat: 'pathChoice', equals: n });

export const bloodOfOrisha: Story = {
  id: 'blood-of-orisha',
  title: 'Blood of the Orísà',
  tagline: 'Season 1: The Awakening',
  synopsis:
    'Three days after her grandmother dies, Amaka inherits a bronze pendant that is warm to the touch and heavier than it should be. ' +
    'By the funeral, a stranger knows her name, a detective she grew up with is asking questions, and something old has woken up in Lagos.',
  genre: ['Supernatural', 'Thriller'],
  coverImage: 'bookcover',
  chapter: { number: 1, title: 'The Inheritance' },
  estimatedPlayTime: 30,
  matureContent: false,
  startSceneId: 'ch1_title',

  transition: {
    type: 'blood',
    duration: 2500,
    colors: { primary: '#8B0000', secondary: '#CC0000', accent: '#FF4444' },
    title: 'Blood of the Orísà',
    subtitle: 'Season 1: The Awakening',
  },

  stats: [
    { id: 'ancestralBond', label: 'Ancestral Bond', color: '#C9A66B', icon: 'bond', hud: true,
      description: 'How strongly Amaka is tied to her grandmother and the pendant.' },
    { id: 'trustTunde', label: 'Trust: Tunde', color: '#4A90D9', icon: 'heart', hud: true,
      description: 'How much Detective Tunde trusts Amaka, and she him.' },
    { id: 'professorTrust', label: 'Trust: Professor', color: '#E8C84A', icon: 'star', hud: true,
      description: 'How much Professor Eze is willing to tell her.' },
    { id: 'awakeningLevel', label: 'Awakening', color: '#D4A5F5', icon: 'spark', hud: true,
      description: 'How far the pendant has woken something in her.' },
    { id: 'pendantKnowledge', label: 'Pendant Lore', color: '#B07CFF', icon: 'key',
      description: 'What she has learned about the pendant.' },
    { id: 'senatorSuspicion', label: "Senator's Suspicion", color: '#E05555', icon: 'eye',
      description: 'How much attention she has drawn from the Senator\'s people.' },
    { id: 'trustObi', label: 'Trust: Obi', color: '#5FB49C', icon: 'heart', hidden: true },
    { id: 'pathChoice', label: 'Path', color: '#888888', icon: 'mask', hidden: true },
    { id: 'answeredCall', label: 'Answered the call', color: '#888888', icon: 'mask', hidden: true },
    { id: 'hasStrangerCard', label: "Stranger's card", color: '#888888', icon: 'mask', hidden: true },
    { id: 'toldTundeAboutCard', label: 'Told Tunde', color: '#888888', icon: 'mask', hidden: true },
  ],

  characters: {
    amaka: { id: 'amaka', name: 'Amaka', role: 'Heir to her grandmother\'s pendant. Late twenties, Lagos born and raised.' },
    folake: { id: 'folake', name: 'Aunty Folake', role: 'Her mother\'s sister. Warm, watchful, knows more than she says.' },
    professor: { id: 'professor', name: 'Professor Eze', role: 'Historian of West African bronzes at UNILAG. Frightened, honest.' },
    tunde: { id: 'tunde', name: 'Detective Tunde', role: 'Childhood friend turned police detective, looking into the death.' },
    stranger: { id: 'stranger', name: '???', role: 'A man in a dark agbada who appears and vanishes at the funeral.' },
    cousin: { id: 'cousin', name: 'Cousin', role: 'A cousin at the funeral reception.' },
  },

  endings: {
    'chapter-1-end': {
      id: 'chapter-1-end',
      title: 'The Inheritance',
      description: 'Your journey has just begun.',
      variants: [
        { condition: path(1), text: 'You put on the pendant and embraced the unknown. The supernatural has touched you, and you are now marked.' },
        { condition: path(2), text: 'You locked the pendant away, trying to bury the mystery. But some things refuse to stay hidden.' },
        { condition: path(3), text: 'You stayed connected to Folake, choosing family over fear. Your aunt is now marked too.' },
        { condition: path(4), text: 'You sought knowledge from Professor Eze. But the pursuit of truth has put others in danger.' },
      ],
    },
  },

  unlocks: [
    { id: 'amaka_awakened', name: 'Amaka (Awakened)', icon: '⚡',
      description: 'You have taken your first step into a world of secrets, magic, and danger.',
      condition: { stat: 'ancestralBond', min: 1 } },
    { id: 'pendant_voice', name: "The Pendant's Voice", icon: '🗣️',
      description: 'A whisper from the ancient bronze. It speaks in Yoruba, guiding and warning.',
      condition: path(1) },
    { id: 'pendant_presence', name: "The Pendant's Presence", icon: '👁️',
      description: 'Even locked away, you feel it watching. The pendant refuses to be ignored.',
      condition: path(2) },
    { id: 'folake_informed', name: 'Aunty Folake (Informed)', icon: '📞',
      description: 'Folake now knows the truth. She is your ally, but she is also in danger.',
      condition: path(3) },
    { id: 'the_network', name: 'The Network', icon: '🌐',
      description: 'A hidden organization connected to your grandmother. They are watching you.',
      condition: { any: [{ stat: 'hasStrangerCard', equals: 1 }, path(3)] } },
    { id: 'professor_ally', name: 'Professor Eze (Reluctant Ally)', icon: '📚',
      description: 'A man who knows more than he says. He is afraid, but he wants to help.',
      condition: path(4) },
    { id: 'senator_people', name: "The Senator's People", icon: '🔍',
      description: 'They are watching you now. The pursuit of knowledge has made you visible.',
      condition: path(4) },
    { id: 'the_stranger', name: 'The Stranger (Contact)', icon: '🃏',
      description: "A guardian from your grandmother's past. He gave you a card with a dead man's number.",
      condition: { stat: 'hasStrangerCard', equals: 1 } },
    { id: 'tunde_committed', name: 'Detective Tunde (Fully Committed)', icon: '🕵️',
      description: 'Tunde now knows about the card and the dead man. He is fully invested in protecting you.',
      condition: { stat: 'toldTundeAboutCard', equals: 1 } },
    { id: 'the_dead_man', name: 'The Dead Man', icon: '💀',
      description: 'A man who has been dead for ten years — but his number is on the card. Who is he?',
      condition: { stat: 'toldTundeAboutCard', equals: 1 } },
    { id: 'the_collector', name: 'The Collector', icon: '🏛️',
      description: 'A mysterious figure who has begun asking the Professor about the pendant.',
      condition: { stat: 'professorTrust', min: 3 } },
    { id: 'folake_contact', name: 'Aunty Folake', icon: '👩',
      description: "Your mother's sister. She knows something about the pendant and is trying to protect you.",
      condition: { stat: 'answeredCall', equals: 1 } },
    { id: 'tunde_ally', name: 'Detective Tunde', icon: '👮',
      description: "A childhood friend turned detective. He's investigating your grandmother's death and has become your ally.",
      condition: { stat: 'trustTunde', min: 1 } },
  ],

  scenes: {
    // ============ CHAPTER CARD ============
    ch1_title: {
      id: 'ch1_title',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'CHAPTER 1' },
        { id: 'b2', type: 'narration', text: 'THE INHERITANCE' },
      ],
      nextSceneId: 'ch1_intro',
    },

    // ============ SCENE 1 — INTRO ============
    ch1_intro: {
      id: 'ch1_intro',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'Lagos. Three days of rain, and it hasn\'t once let up.' },
        { id: 'b2', type: 'narration', text: 'You haven\'t told anyone this, but you\'ve counted the days because counting is easier than thinking about what they mean.' },
        { id: 'b3', type: 'narration', text: 'Three days since the hospital called. Three days since your world got quieter.' },
        {
          id: 'b4',
          type: 'narration',
          background: 'pendant_in_hand',
          text: 'You haven\'t put the pendant down since the lawyer handed it to you. You\'re not sure why.',
        },
        {
          id: 'b5',
          type: 'narration',
          background: 'pendant_in_hand',
          text: 'Bronze. Old. Heavier than something this small has any right to be.',
        },
        {
          id: 'b6',
          type: 'narration',
          background: 'pendant_in_hand',
          text: 'And warm — which makes no sense, because the room is cold enough that you can see your breath.',
        },
        { id: 'b7', type: 'narration', text: 'Your phone rings. You almost don\'t answer it.' },
        { 
          id: 'b8', 
          type: 'narration', 
          text: 'Aunty Folake — your mother\'s sister. The only one from that side who still checks on you, every single day since the funeral arrangements began. You quickly get up from your bed, phone pressed to your ear, the pendant still clutched in your hand.' 
        },
      ],
      choices: [
        { 
          id: 'answer_folake', 
          text: 'Answer it — Aunty Folake never calls this late without reason.', 
          nextSceneId: 'ch1_answer_folake',
          effects: { answeredCall: 1 }  // No stat change - just a choice
        },
        { 
          id: 'ignore_call', 
          text: 'Let it ring. You need a moment to think.', 
          nextSceneId: 'ch1_ignore_call',
          effects: { answeredCall: 0 }  // No stat change - just a choice
        },
      ],
    },

    // ============ SCENE 2 — ANSWER FOLAKE ============
    ch1_answer_folake: {
      id: 'ch1_answer_folake',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You swipe to answer. Aunty Folake\'s voice comes through, warm but worried.' },
        { id: 'b2', type: 'dialogue', speakerId: 'folake', expression: 'normal', text: 'Amaka. Are you eating? You sound far away.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'I\'m fine, Aunty. Just tired.' },
        { id: 'b4', type: 'narration', text: 'A pause on the line. Too long a pause for someone who called just to check on you.' },
        { id: 'b5', type: 'dialogue', speakerId: 'folake', expression: 'confused', text: 'The lawyer called me. He said your grandmother left you something. She never told me what it was — in fifty years, she never once told me.' },
        { id: 'b6', type: 'dialogue', speakerId: 'folake', expression: 'confused', text: 'What did she give you, Amaka?' },
        { id: 'b7', type: 'narration', text: 'You look down at the pendant sitting in your palm. Something tells you to lie.' },
      ],
      choices: [
        {
          id: 'tell_truth',
          text: 'Tell her the truth. She deserves to know.',
          nextSceneId: 'ch1_tell_truth_folake',
          effects: { ancestralBond: 2, pendantKnowledge: 1 }  // Significant: honesty builds the bond
        },
        {
          id: 'tell_half_truth',
          text: 'Tell her it\'s just an old necklace. Nothing special.',
          nextSceneId: 'ch1_tell_half_folake',
          effects: { }  // No stats - neutral choice
        },
        {
          id: 'lie_outright',
          text: 'Lie. Say there was nothing. You don\'t know what she\'s talking about.',
          nextSceneId: 'ch1_lie_folake',
          effects: { ancestralBond: -1 }  // Significant: dishonesty weakens the bond
        },
      ],
    },

    // ============ TELL TRUTH TO FOLAKE ============
    ch1_tell_truth_folake: {
      id: 'ch1_tell_truth_folake',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'A necklace. Old. Some kind of pendant.' },
        { id: 'b2', type: 'dialogue', speakerId: 'folake', expression: 'confused', text: 'Describe it. Exactly. Right now.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: "Bronze. Shaped like a crescent moon, wearing... I don't know, a crown? There's writing on it I can't read." },
        { id: 'b4', type: 'narration', text: 'The silence that follows is different from the last one. This one has weight.' },
        { id: 'b5', type: 'dialogue', speakerId: 'folake', expression: 'shocked', text: 'Olorun mi o.' },
        { id: 'b6', type: 'dialogue', speakerId: 'folake', expression: 'shocked', text: 'Put it down. Do not put it on, do not wear it, just — Amaka, listen to me —' },
        { id: 'b7', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Aunty, why? It\'s a necklace. Why are you —' },
        { id: 'b8', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: "Because your grandmother made a promise with that pendant, and promises like that don't die just because the person who made them did. Amaka, that thing was supposed to be buried with her, and if it isn't — if someone kept it out on purpose —" },
        { id: 'b9', type: 'narration', background: 'room_flicker', text: 'The light in your room flickers.' },
        { id: 'b10', type: 'dialogue', speakerId: 'folake', expression: 'confused', text: 'Amaka? What was that sound?' },
        { id: 'b11', type: 'narration', text: 'You didn\'t hear a sound. You felt one — a pressure change, like a door opening somewhere in a house with no other doors.' },
        { id: 'b12', type: 'dialogue', speakerId: 'folake', expression: 'shocked', text: 'Listen to me. Your grandmother wasn\'t just — she was a keeper of —' },
        { id: 'b13', type: 'narration', background: 'room_flicker', text: 'The line cuts. Not a dropped call — mid-word, mid-syllable, gone.' },
        { id: 'b14', type: 'narration', background: 'phone_in_hand', text: 'You check the screen. Call duration: four minutes, twelve seconds. It says the call ended normally.' },
        { id: 'b15', type: 'narration', background: 'room_flicker', text: 'It did not feel normal.' },
        { id: 'b16', type: 'narration', background: 'room_flicker', text: 'Then, underneath the sound of rain, so quiet you almost decide you imagined it — a voice.' },
        { id: 'b17', type: 'narration', background: 'room_flicker', text: '\u201c\u00c8y\u00ed ni \u00e0k\u00f3k\u00f3 r\u1eb9\u0301.\u201d' },
        { id: 'b18', type: 'narration', text: 'This is your time.' },
        { id: 'b19', type: 'narration', text: 'You are alone in the room. You are certain of that. You are also certain you were not imagining it.' },
        { id: 'b20', type: 'narration', text: 'Your phone lights up. Aunty Folake, calling back.' },
      ],
      choices: [
        { 
          id: 'wear_it', 
          text: 'Put the pendant on. You need to understand this.', 
          nextSceneId: 'ch1_wear_outcome', 
          effects: { ancestralBond: 3, awakeningLevel: 2, pathChoice: 1 }  // Major: embracing the unknown
        },
        { 
          id: 'lock_it', 
          text: 'Lock it away. Whatever this is, you need sleep.', 
          nextSceneId: 'ch1_lock_outcome', 
          effects: { ancestralBond: -1, pathChoice: 2 }  // Significant: denial
        },
        { 
          id: 'stay_on_call', 
          text: 'Answer. She\'s scared — you need to hear what she was going to say.', 
          nextSceneId: 'ch1_call_outcome', 
          effects: { pendantKnowledge: 1, pathChoice: 3 }  // Knowledge from family connection
        },
        {
          id: 'call_professor',
          text: 'Let it ring. Call Professor Eze instead — he catalogued your grandmother\'s estate.',
          nextSceneId: 'ch1_professor_visit',
          effects: { senatorSuspicion: 1, pathChoice: 4 },  // Knowledge path has a cost
          premium: true,
          gemCost: 10,
        },
      ],
    },

    // ============ TELL HALF TRUTH TO FOLAKE ============
    ch1_tell_half_folake: {
      id: 'ch1_tell_half_folake',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'It\'s just an old necklace, Aunty. From the estate. Nothing special.' },
        { id: 'b2', type: 'narration', text: 'The pause on the line is careful. Measured. Like she\'s deciding whether to believe you.' },
        { id: 'b3', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'Amaka. I\'ve known you since you were born. You\'ve never been able to lie to me.' },
        { id: 'b4', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Aunty —' },
        { id: 'b5', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'Your grandmother wasn\'t just any woman. She carried something. Something she never told me about. I think... I think she was waiting for you to be ready.' },
        { id: 'b6', type: 'narration', text: 'The line goes quiet. Then, a sound like wind through a tunnel. Then silence.' },
        { id: 'b7', type: 'narration', background: 'phone_in_hand', text: 'You look at the phone. Call ended. But you didn\'t hang up.' },
      ],
      choices: [
        { 
          id: 'wear_it_half', 
          text: 'Put the pendant on. Whatever it is, it\'s yours now.', 
          nextSceneId: 'ch1_wear_outcome', 
          effects: { awakeningLevel: 1, pathChoice: 1 }  // Moderate awakening
        },
        { 
          id: 'lock_it_half', 
          text: 'Lock it away. You\'ll deal with it tomorrow.', 
          nextSceneId: 'ch1_lock_outcome', 
          effects: { ancestralBond: -1, pathChoice: 2 }  // Denial
        },
        {
          id: 'call_professor_half',
          text: 'Call Professor Eze. He knows about old things — maybe he can explain.',
          nextSceneId: 'ch1_professor_visit',
          effects: { professorTrust: 1, pathChoice: 4 },
          premium: true,
          gemCost: 15,
        },
      ],
    },

    // ============ LIE TO FOLAKE ============
    ch1_lie_folake: {
      id: 'ch1_lie_folake',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'There was nothing, Aunty. The lawyer must have made a mistake.' },
        { id: 'b2', type: 'narration', text: 'The silence on the line is heavy. Accusing. She knows you\'re lying.' },
        { id: 'b3', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'Amaka. Your grandmother loved you. She would have wanted you to know the truth.' },
        { id: 'b4', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'The truth about what, Aunty?' },
        { id: 'b5', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'The pendant. You found it, didn\'t you?' },
        { id: 'b6', type: 'narration', text: 'Before you can answer, the line goes dead. You call back — no answer. Just the hollow ring of a phone that\'s been put down.' },
      ],
      choices: [
        { 
          id: 'wear_it_lie', 
          text: 'Put the pendant on. You need to know why everyone\'s so afraid of it.', 
          nextSceneId: 'ch1_wear_outcome', 
          effects: { awakeningLevel: 2, pathChoice: 1 }  // Awakening through defiance
        },
        { 
          id: 'lock_it_lie', 
          text: 'Lock it away. This is getting too strange.', 
          nextSceneId: 'ch1_lock_outcome', 
          effects: { ancestralBond: -2, pathChoice: 2 }  // Strong denial
        },
        {
          id: 'call_professor_lie',
          text: 'Call Professor Eze. You need someone who deals in facts.',
          nextSceneId: 'ch1_professor_visit',
          effects: { professorTrust: 2, pathChoice: 4 },
          premium: true,
          gemCost: 15,
        },
      ],
    },

    // ============ SCENE 3 — IGNORE CALL ============
    ch1_ignore_call: {
      id: 'ch1_ignore_call',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You let it ring. The screen goes dark. The room feels different now — heavier, like something is waiting.' },
        { id: 'b2', type: 'narration', text: 'You look at the pendant in your hand. It\'s warm. Warmer than it was a moment ago.' },
        { id: 'b3', type: 'narration', text: 'You know you should call her back. But some part of you needs to understand this first.' },
        { id: 'b4', type: 'narration', text: 'The pendant glints in the dim light. Whatever it is, it\'s yours now. And it\'s asking you a question.' },
      ],
      choices: [
        { 
          id: 'wear_it_ignore', 
          text: 'Put it on. You need to know what it is.', 
          nextSceneId: 'ch1_wear_outcome', 
          effects: { ancestralBond: 3, awakeningLevel: 2, pathChoice: 1 }  // Strong bond from isolation
        },
        { 
          id: 'hide_it', 
          text: 'Hide it. You don\'t need this right now.', 
          nextSceneId: 'ch1_lock_outcome', 
          effects: { pathChoice: 2 }  // No stat change - pure denial
        },
        { 
          id: 'call_folake_back', 
          text: 'Call her back. She knows something.', 
          nextSceneId: 'ch1_call_outcome', 
          effects: { answeredCall: 1, pathChoice: 3 }  // Reconnection
        },
      ],
    },

    // ============ OUTCOME — WEAR ============
    ch1_wear_outcome: {
      id: 'ch1_wear_outcome',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You put the pendant on.' },
        { id: 'b2', type: 'narration', background: 'room_dark_glow', text: 'Heat. Not painful — closer to the feeling of stepping into sunlight after a long time indoors.' },
        { id: 'b3', type: 'narration', background: 'room_dark_glow', text: 'The room doesn\'t change, exactly. But the edges of things go soft, like you\'re looking at your own apartment through old glass.' },
        { id: 'b4', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', background: 'room_dark_glow', text: 'Okay. Okay, that\'s — that\'s not nothing.' },
        { id: 'b5', type: 'narration', background: 'room_dark_glow', text: 'Your phone is still buzzing on the bed. You don\'t pick it up. You\'re not sure your hands would be steady enough.' },
        { id: 'b6', type: 'narration', background: 'room_dark_glow', text: 'It stops ringing. Then, seconds later, a single text arrives, from Folake\'s number, three words long:' },
        { id: 'b7', type: 'narration', background: 'room_dark_glow', text: '"Did you wear it."' },
        { id: 'b8', type: 'narration', background: 'room_dark_glow', text: 'Not a question. She already knows.' },
        { id: 'b9', type: 'narration', text: 'You don\'t answer. You lie awake a long time, the pendant warm against your collarbone, listening to a house that feels, for the first time in your life, not quite empty.' },
      ],
      nextSceneId: 'ch1_church',
    },

    // ============ OUTCOME — LOCK ============
    ch1_lock_outcome: {
      id: 'ch1_lock_outcome',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You lock the pendant in the drawer of your reading table. The warmth leaves your hand the instant the metal does.' },
        { id: 'b2', type: 'narration', text: 'As you turn away, something inside the drawer shifts — a small, deliberate sound, like it repositioned itself to keep facing you.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'That\'s just the wood settling.' },
        { id: 'b4', type: 'narration', text: 'You don\'t believe yourself even as you say it out loud.' },
        { id: 'b5', type: 'narration', text: 'You lie in bed with the lamp on, one ear on the drawer, until the sky outside goes from black to grey without you ever quite sleeping.' },
      ],
      nextSceneId: 'ch1_church',
    },

    // ============ OUTCOME — STAY ON CALL ============
    ch1_call_outcome: {
      id: 'ch1_call_outcome',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You answer immediately.' },
        { id: 'b2', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'Aunty. I heard a voice. It said something in Yoruba — it wasn\'t you, it wasn\'t the radio, there\'s no one else here.' },
        { id: 'b3', type: 'narration', text: 'You expect her to tell you you\'re imagining things. She doesn\'t.' },
        { id: 'b4', type: 'dialogue', speakerId: 'folake', expression: 'shocked', text: 'What did it say. Word for word, Amaka.' },
        { id: 'b5', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: '"\u00c8y\u00ed ni \u00e0k\u00f3k\u00f3 r\u1eb9\u0301." This is your time. What does that mean, Aunty?' },
        { id: 'b6', type: 'narration', text: 'You hear her breathe out, slow, like someone bracing for something they\'ve been dreading for years.' },
        { id: 'b7', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'It means she waited too long to prepare you. And now I have to do in one phone call what she should have had twenty years to do properly.' },
        { id: 'b8', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Prepare me for what?' },
        { id: 'b9', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'Do not take that pendant outside this apartment. Do not show it to anyone. If anyone asks, you never received anything from her.' },
        { id: 'b10', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Aunty, you\'re scaring me.' },
        { id: 'b11', type: 'dialogue', speakerId: 'folake', expression: 'sad', text: 'Good. Scared keeps you careful. And Amaka — your grandmother was part of something older than either of us. So, as of tonight, are you.' },
        { id: 'b12', type: 'narration', text: 'The call ends on her terms, not yours — a soft click, mid-thought, the way people hang up when they\'ve said exactly as much as they\'ve decided to say and not one word more.' },
        { id: 'b13', type: 'narration', text: 'The rain outside hasn\'t changed. Everything inside your apartment has.' },
      ],
      nextSceneId: 'ch1_church',
    },

    // ============ PROFESSOR VISIT — PREMIUM PATH ============
    ch1_professor_visit: {
      id: 'ch1_professor_visit',
      background: 'professor_study',
      beats: [
        { id: 'b0', type: 'narration', text: '\u2014 THAT SAME NIGHT \u00b7 PROFESSOR EZE\u2019S STUDY \u2014' },
        { id: 'b1', type: 'narration', text: 'He answers on the first ring, which you find strange for close to midnight, until you remember he catalogued a dead woman\'s entire estate and never once mentioned finding anything unusual.' },
        { id: 'b2', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'Professor — I need to show you something. Something from my grandmother\'s estate. Are you still in your office?' },
        { id: 'b3', type: 'dialogue', speakerId: 'professor', expression: 'confused', text: 'I\'m in my study. It\'s late, Amaka —' },
        { id: 'b4', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'I know. I wouldn\'t ask if it weren\'t important.' },
        { id: 'b5', type: 'narration', text: 'A pause. Then, quieter: "Come." He hangs up before you can thank him.' },
        { id: 'b6', type: 'narration', text: 'Twenty minutes later, you\'re standing in his study, rain dripping off your coat.' },
        {
          id: 'b7',
          type: 'narration',
          background: 'professor_pendant_closeup',
          text: 'He takes the pendant from your hands the way a bomb disposal technician might take a wire cutter — carefully, and like he already regrets agreeing to this.',
        },
        {
          id: 'b8',
          type: 'narration',
          background: 'professor_pendant_closeup',
          text: 'He turns it over. Once. Twice. Doesn\'t say anything for long enough that you start to talk just to fill the silence, and he holds up one hand — wait — without looking up.',
        },
        { id: 'b9', type: 'dialogue', speakerId: 'professor', expression: 'shocked', text: 'Where. Exactly. Did you get this.' },
        { id: 'b10', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'My grandmother\'s estate. You catalogued it yourself — you never mentioned it.' },
        { id: 'b11', type: 'dialogue', speakerId: 'professor', expression: 'shocked', text: 'Because I never saw it. I would remember seeing this.' },
        { id: 'b12', type: 'narration', text: 'He sets it down on his desk, further from himself than seems necessary, and rubs his eyes like a man trying to unsee something.' },
        { id: 'b13', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Professor. What is it?' },
        {
          id: 'b14',
          type: 'dialogue',
          speakerId: 'professor',
          expression: 'sad',
          text: 'There\'s a name for pieces like this. I\'m not going to say it out loud in this house.',
        },
        { id: 'b15', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'Why not?' },
        {
          id: 'b16',
          type: 'dialogue',
          speakerId: 'professor',
          expression: 'sad',
          text: "Because names have a way of traveling further than voices do, and I don't know yet who's listening. What I will tell you: your grandmother wasn't just a woman who died of old age, Amaka. And there are people — patient people — who've been waiting a long time for a night exactly like this one.",
        },
        { id: 'b17', type: 'narration', text: 'His phone buzzes, face-down on the desk. He glances at it and doesn\'t pick it up. His jaw tightens.' },
        { id: 'b18', type: 'dialogue', speakerId: 'professor', expression: 'shocked', text: 'You should go home. Now, not in an hour.' },
        { id: 'b19', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'You\'re not going to explain any of this?' },
        { id: 'b20', type: 'dialogue', speakerId: 'professor', expression: 'sad', text: 'Not tonight. Not on a phone that just buzzed twice while we were talking about it.' },
      ],
      choices: [
        {
          id: 'take_pendant',
          text: 'Take the pendant back with you. It\'s yours — you need to understand it yourself.',
          nextSceneId: 'ch1_take_pendant',
          effects: { ancestralBond: 2, professorTrust: 1, pendantKnowledge: 1 },
        },
        {
          id: 'leave_pendant',
          text: 'Leave it with him. He knows more than he\'s saying — let him study it.',
          nextSceneId: 'ch1_leave_pendant',
          effects: { professorTrust: 3, pendantKnowledge: 2 },
          premium: true,
          gemCost: 25,
        },
      ],
    },

    // ============ TAKE PENDANT FROM PROFESSOR ============
    ch1_take_pendant: {
      id: 'ch1_take_pendant',
      background: 'professor_study',
      beats: [
        { id: 'b1', type: 'narration', text: 'You take it back. It feels heavier now than it did an hour ago — heavier with everything he wouldn\'t say.' },
        { id: 'b2', type: 'dialogue', speakerId: 'professor', expression: 'sad', text: 'Keep it out of sight. And Amaka — if anyone you don\'t fully trust asks about your grandmother\'s estate in the next few days, that\'s not a coincidence.' },
        { id: 'b3', type: 'narration', text: 'He walks you to the door himself and doesn\'t turn the porch light on, even though it\'s pouring.' },
        { id: 'b4', type: 'narration', background: 'car_driving_night', text: 'The drive home is the kind where you check your mirror more than the road. Nobody\'s there. That doesn\'t make the feeling go away.' },
        { id: 'b5', type: 'narration', background: 'ikoyi_bedroom_night', text: 'Back home, you lock the door, then check it again. Sleep, when it finally comes, is thin and full of half-formed shapes.' },
      ],
      nextSceneId: 'ch1_church',
    },

    // ============ LEAVE PENDANT WITH PROFESSOR ============
    ch1_leave_pendant: {
      id: 'ch1_leave_pendant',
      background: 'professor_study',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Keep it. Just for a week. You clearly know what I don\'t.' },
        { id: 'b2', type: 'dialogue', speakerId: 'professor', expression: 'shocked', text: 'You understand what you\'re handing me.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'Not even a little. That\'s the problem.' },
        { id: 'b4', type: 'narration', text: 'He wraps it in a plain handkerchief — not for protection, you realize. So it can\'t be seen through a window.' },
        { id: 'b5', type: 'dialogue', speakerId: 'professor', expression: 'sad', text: 'One week. I\'ll call the moment I know something worth saying out loud.' },
        { id: 'b6', type: 'narration', text: 'He locks it in a desk drawer that, you notice, already has a very good lock on it — the kind you install because you were already expecting to need it.' },
        { id: 'b7', type: 'narration', background: 'car_driving_night', text: 'The drive home feels lighter and worse at the same time — lighter because it\'s not in your pocket anymore, worse because you keep reaching for something that isn\'t there.' },
        { id: 'b8', type: 'narration', background: 'ikoyi_bedroom_night', text: 'You don\'t sleep much either way.' },
      ],
      nextSceneId: 'ch1_church',
    },

    // ============ FUNERAL — ALL PATHS CONVERGE ============
    ch1_church: {
      id: 'ch1_church',
      background: 'church_interior',
      beats: [
        { id: 'b0', type: 'narration', text: '\u2014 THE NEXT MORNING \u00b7 ST. SAVIOUR\u2019S CHURCH \u2014' },
        { id: 'b1', type: 'narration', text: 'The priest speaks of a life well lived. You hear maybe a third of it.' },
        { id: 'b2', type: 'narration', text: 'You feel watched — not glanced at, watched — and yet every face in the pews is turned dutifully toward the casket, not you.' },
        { id: 'b3', type: 'narration', text: 'You scan the room once, twice. Nothing. And then, for exactly one second, you\'re certain you weren\'t wrong the first time.' },
      ],
      nextSceneId: 'ch1_cemetery',
    },

    // ============ CEMETERY ============
    ch1_cemetery: {
      id: 'ch1_cemetery',
      background: 'ikoyi_cemetery',
      beats: [
        { id: 'b0', type: 'narration', text: '\u2014 MOMENTS LATER \u00b7 IKOYI CEMETERY \u2014' },
        { id: 'b1', type: 'narration', text: 'Rain, again, as the casket lowers. Somehow it seems appropriate that the sky hasn\'t stopped since this all began.' },
        { id: 'b2', type: 'narration', text: 'A man in a well-cut agbada stands apart from the other mourners — not watching the casket. Watching you.' },
        { id: 'b3', type: 'narration', text: 'Your eyes meet for exactly one second. He gives the smallest possible nod — the kind you\'d give a colleague across a courtroom, not a stranger at a funeral — and is gone into the crowd before you can even decide whether to react.' },
      ],
      choices: [
        { 
          id: 'approach_man', 
          text: 'Follow him. You need to know who he is.', 
          nextSceneId: 'ch1_approach_man',
          effects: { hasStrangerCard: 1 }  // Item unlock - no stat
        },
        { 
          id: 'ignore_man', 
          text: 'Let him go. You don\'t need another mystery.', 
          nextSceneId: 'ch1_ignore_man',
          effects: { hasStrangerCard: 0 }  // Item unlock - no stat
        },
      ],
    },

    // ============ APPROACH MAN AT CEMETERY ============
    ch1_approach_man: {
      id: 'ch1_approach_man',
      background: 'ikoyi_cemetery',
      beats: [
        { id: 'b1', type: 'narration', text: 'You weave through the mourners, heart pounding. The man doesn\'t move. He watches you approach, calm and patient.' },
        { id: 'b2', type: 'dialogue', speakerId: 'stranger', expression: 'normal', text: 'Your grandmother spoke of you. She said you\'d come looking for answers.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'Who are you? How did you know her?' },
        { id: 'b4', type: 'dialogue', speakerId: 'stranger', expression: 'normal', text: 'I knew her through the work. The work that never truly ends.' },
        { id: 'b5', type: 'narration', text: 'He reaches into his pocket and pulls out a small, worn card. He presses it into your palm before you can object.' },
        { id: 'b6', type: 'dialogue', speakerId: 'stranger', expression: 'normal', text: 'When you\'re ready to know what she was protecting, call that number. Not before.' },
        { id: 'b7', type: 'narration', text: 'He turns and walks away, disappearing into the crowd like he was never there. You look down at the card. A name. A number. Nothing else.' },
      ],
      nextSceneId: 'ch1_reception',
    },

    // ============ IGNORE MAN AT CEMETERY ============
    ch1_ignore_man: {
      id: 'ch1_ignore_man',
      background: 'ikoyi_cemetery',
      beats: [
        { id: 'b1', type: 'narration', text: 'You look away. You can\'t afford another mystery, another stranger with cryptic warnings.' },
        { id: 'b2', type: 'narration', text: 'When you look back, he\'s gone. Vanished into the crowd like smoke. But you feel his eyes on you for the rest of the service.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'You should have asked. You should have known.' },
        { id: 'b4', type: 'narration', text: 'The thought lingers, cold and uncomfortable, as the casket lowers into the ground.' },
      ],
      nextSceneId: 'ch1_reception',
    },

    // ============ RECEPTION — CONDITIONAL STRANGER LINE WITH EFFECTS ============
    ch1_reception: {
      id: 'ch1_reception',
      background: 'reception_hall',
      beats: [
        { id: 'b0', type: 'narration', text: '\u2014 AFTERWARD \u00b7 THE RECEPTION HALL \u2014' },
        { id: 'b1', type: 'narration', text: 'Old family friends. Distant cousins whose names you fake-remember. The kind of gathering that would feel warm on any other day.' },
        { 
          id: 'b2', 
          type: 'narration', 
          text: 'Someone brushes past you, close enough that it can\'t be an accident, and is gone before you fully register their face.',
          effect: 'pulse'
        },
        { 
          id: 'b2b', 
          type: 'narration', 
          text: 'A voice cuts through the noise of the crowd — low, close, meant only for you. The hair on your arms stands up.',
          effect: 'fade'
        },
        { 
          id: 'b3', 
          type: 'dialogue', 
          speakerId: 'stranger', 
          expression: 'haunting',
          text: "You shouldn't have made that call last night.",
          variants: [
            { condition: { stat: 'answeredCall', equals: 0 }, text: "You shouldn't have let it ring last night. You should have answered." },
            { condition: path(1), text: "You shouldn't have put it on last night." },
            { condition: path(2), text: "You shouldn't have locked it away. Now you can't protect it." },
            { condition: path(3), text: "You shouldn't have told her what you heard." },
            { condition: path(4), text: "You shouldn't have gone to see him last night." },
          ],
          effect: 'glitch'
        },
        { 
          id: 'b3b', 
          type: 'narration', 
          text: 'The voice is gone as quickly as it came. You turn, but whoever it was has already melted back into the crowd.',
          effect: 'flash'
        },
        { id: 'b4', type: 'narration', text: 'You spin around. There are at least forty people in this hall and not one of them is looking at you.' },
        { id: 'b5', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'Wait —' },
        { id: 'b6', type: 'narration', text: 'Whoever it was, they\'re already gone — and you don\'t know how they could possibly know about what happened in your own bedroom, with no one else in the room.' },
        { id: 'b7', type: 'narration', text: 'You\'re still standing there, heart going too fast, when someone else pushes through the crowd toward you — someone you actually recognize.' },
        { id: 'b8', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'Amaka. You look like you\'ve seen a ghost.' },
        { id: 'b9', type: 'narration', text: 'Detective Tunde Balogun. You\'ve known him since you were fifteen. He is not, as far as you\'re aware, invited to this funeral.' },
        { id: 'b10', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'We need to talk. Not here.' },
      ],
      choices: [
        { 
          id: 'meet_tunde', 
          text: 'Go with him right now. He came all this way — it must be important.', 
          nextSceneId: 'ch1_leave_together', 
          effects: { trustTunde: 1 }  // Trust built by going with him
        },
        { 
          id: 'delay_tunde', 
          text: 'Ask him to wait. You need a minute to breathe first.', 
          nextSceneId: 'ch1_cousins', 
          effects: { }  // No stat - just character moment
        },
      ],
    },

    // ============ COUSINS — NEW SCENE ============
    ch1_cousins: {
      id: 'ch1_cousins',
      background: 'reception_hall',
      beats: [
        { id: 'b1', type: 'narration', text: 'You find your cousins near the back of the hall. They\'re laughing at something on one of their phones.' },
        { id: 'b2', type: 'dialogue', speakerId: 'cousin', expression: 'normal', text: 'Amaka! There you are. We were just talking about you.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'Hey. Sorry I disappeared earlier. It\'s been... a lot.' },
        { id: 'b4', type: 'dialogue', speakerId: 'cousin', expression: 'sad', text: 'We know. Your grandmother was special. She always had this way of making you feel like you were the most important person in the room.' },
        { id: 'b5', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'She did. I keep thinking about things she said. Things I didn\'t understand then.' },
        { id: 'b6', type: 'dialogue', speakerId: 'cousin', expression: 'normal', text: 'You\'ll figure it out. You always do. Just don\'t forget — you\'re not alone in this.' },
        { id: 'b7', type: 'narration', text: 'Your cousin gives you a warm smile and squeezes your hand. For a moment, the weight of the past few days feels lighter.' },
        { id: 'b8', type: 'dialogue', speakerId: 'cousin', expression: 'normal', text: 'That detective has been watching you all evening. What\'s going on?' },
        { id: 'b9', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'It\'s complicated. He\'s looking into something about my grandmother\'s death.' },
        { id: 'b10', type: 'dialogue', speakerId: 'cousin', expression: 'shocked', text: 'Her death? I thought it was natural causes.' },
        { id: 'b11', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'I thought so too. But... I\'m not so sure anymore.' },
        { id: 'b12', type: 'narration', text: 'Your cousin looks at you with concern. The noise of the reception seems to fade around you.' },
        { id: 'b13', type: 'dialogue', speakerId: 'cousin', expression: 'normal', text: 'You should go talk to him. Find out what he knows. We\'ll catch up soon.' },
        { id: 'b14', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'Yeah. I should. Thanks.' },
        { id: 'b15', type: 'narration', text: 'You excuse yourself and walk back toward Tunde, the chatter of the reception fading behind you.' },
      ],
      choices: [
        { 
          id: 'return_to_tunde', 
          text: 'Return to Tunde. He\'s waiting.', 
          nextSceneId: 'ch1_leave_together',
          effects: { }  // No stat - pure narrative
        },
      ],
    },

    // ============ LEAVING THE RECEPTION — FILLING THE GAP ============
    ch1_leave_together: {
      id: 'ch1_leave_together',
      background: 'reception_hall',
      beats: [ //this is the scene where Tunde takes Amaka away from the reception to talk about her grandmother's death and the pendant
        { id: 'b1', type: 'narration',background: 'amaka_kunle_out',  text: 'You leave with him, out the side entrance, to his car.' },
        { id: 'b2', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'tunde', expression: 'normal', text: 'Suya spot on Awolowo. Same as always. Somewhere with people, and noise, and no reason for anyone to look twice at us.' },
        { id: 'b3', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'amaka', expression: 'confused', text: 'Tunde, why are you really here? You didn\'t come to a funeral just to take me for suya.' },
        { id: 'b4', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'tunde', expression: 'sad', text: 'No. I didn\'t. I\'ve been looking into your grandmother\'s death. Officially, it\'s closed. But I found something that doesn\'t sit right.' },
        { id: 'b5', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'amaka', expression: 'shocked', text: 'What do you mean? She was old. It was her time.' },
        { id: 'b6', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'tunde', expression: 'confused', text: 'Her last words weren\'t in English. The nurse wrote them down. "W\u1ecd\u030dn ti r\u00ed i." I had it translated. It means "They have found it."' },
        { id: 'b7', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'amaka', expression: 'confused', text: 'Found what?' },
        { id: 'b8', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'tunde', expression: 'normal', text: 'That\'s what I came to ask you. Your grandmother left you something, didn\'t she? A pendant. I\'ve been tracking down anyone who knew her, and everyone I spoke to mentioned it.' },
        { id: 'b9', type: 'dialogue', background: 'amaka_kunle_out', speakerId: 'amaka', expression: 'shocked', text: 'How do you know about the pendant?' },
        { id: 'b10', type: 'dialogue', background: 'amaka_kunle_drive_out', speakerId: 'tunde', expression: 'normal', text: 'Your grandmother sent me a letter before she died. It was all in Yoruba — old Yoruba, the kind my grandmother used to speak. She wrote that she wanted me to find you. That you were in danger. That "they" were coming.' },
        { id: 'b11', type: 'dialogue', background: 'amaka_kunle_drive_out', speakerId: 'amaka', expression: 'shocked', text: 'She sent you a letter? Why you?' },
        { id: 'b12', type: 'dialogue', background: 'amaka_kunle_drive_out', speakerId: 'tunde', expression: 'sad', text: 'Because my grandfather knew your grandmother. They were part of something. I don\'t know what, but it runs deeper than I thought.' },
        { id: 'b13', type: 'narration', background: 'amaka_kunle_driving', text: 'He pauses, looks at you, jaw tight.' },
        { id: 'b14', type: 'dialogue', background: 'amaka_kunle_driving', speakerId: 'tunde', expression: 'normal', text: 'I didn\'t think much of it at first. But then I pulled the coroner\'s report. And I started asking questions. And people started to notice.' },
        { id: 'b15', type: 'dialogue', background: 'amaka_kunle_driving', speakerId: 'amaka', expression: 'confused', text: 'Notice what?' },
        { id: 'b16', type: 'dialogue', background: 'amaka_kunle_driving', speakerId: 'tunde', expression: 'normal', text: 'That I was asking. That I was close to you. That I might know something.' },
        { id: 'b17', type: 'narration', background: 'amaka_kunle_driving', text: 'He glances in the rearview mirror. His expression changes.' },
        { id: 'b18', type: 'dialogue', background: 'car_escape_night', speakerId: 'tunde', expression: 'shocked', text: 'Brace yourself. We\'re not alone.' },
        { 
          id: 'b19', 
          type: 'narration', 
          background: 'car_escape_night', 
          text: 'You turn to look. Headlights, holding your exact distance, through two turns that should have shaken anyone following by accident.',
          effect: 'pulse'
        },
        { 
          id: 'b20', 
          type: 'dialogue', 
          speakerId: 'tunde', 
          expression: 'shocked', 
          background: 'car_escape_night', 
          text: 'Seatbelt. Now.',
          effect: 'shake'
        },
        { 
          id: 'b21', 
          type: 'narration', 
          background: 'car_escape_night', 
          text: 'He doesn\'t ask if you\'re imagining it. He already knows you\'re not.',
          effect: 'shake'
        },
        { 
          id: 'b22', 
          type: 'narration', 
          background: 'car_escape_night', 
          text: 'The turn he takes is too sharp for the wet road, tires losing and finding grip in the same half-second. The headlights behind you don\'t fall back.',
          effect: 'shake'
        },
        { 
          id: 'b23', 
          type: 'narration', 
          background: 'car_escape_night', 
          text: 'Three more turns through backstreets you don\'t recognize, and then — nothing. Empty road behind you. No headlights.',
          effect: 'shake'
        },
        { 
          id: 'b24', 
          type: 'dialogue', 
          speakerId: 'tunde', 
          expression: 'normal', 
          background: 'amaka_kunle_rareview', 
          text: 'Gone. For now.',
          effect: 'fade'
        },
        { 
          id: 'b25', 
          type: 'dialogue', 
          speakerId: 'amaka', 
          expression: 'shocked', 
          background: 'amaka_kunle_rareview', 
          text: 'Tunde. Who was that. And how did they know we were leaving?' 
        },
        { 
          id: 'b26', 
          type: 'dialogue', 
          speakerId: 'tunde', 
          expression: 'normal', 
          background: 'amaka_kunle_drive', 
          text: 'That\'s the part that worries me. Nobody follows a car by accident through that many turns. Someone told them exactly when to be outside that hall.' 
        },
        { 
          id: 'b27', 
          type: 'narration',
          background: 'suya_spot_arrival',
          text: 'Neither of you says anything else until the suya spot\'s sign comes into view, red and flickering, through the rain.',
          effect: 'pulse'
        },
      ],
      choices: [
        { 
          id: 'trust_tunde_early', 
          text: 'Trust him. Tell him everything before the suya even arrives.', 
          nextSceneId: 'ch1_suya_told',
          effects: { trustTunde: 3 }  // Significant trust earned
        },
        { 
          id: 'wait_tunde', 
          text: 'Wait. Let him speak first — see what he knows before you reveal anything.', 
          nextSceneId: 'ch1_suya_wait',
          effects: { trustTunde: 1 }  // Some trust, but cautious
        },
      ],
    },

    // ============ SUYA SPOT — WAIT ============
    ch1_suya_wait: {
      id: 'ch1_suya_wait',
      background: 'suya_spot_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'He finds a table at the back, facing the door — a habit you\'ve noticed before but never asked about.' },
        { id: 'b2', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'I pulled the coroner\'s report on your grandmother. Officially: cardiac arrest. Consistent with her age. Nothing anyone would flag.' },
        { id: 'b3', type: 'dialogue', speakerId: 'tunde', expression: 'confused', text: 'Unofficially — there\'s a line in the nurse\'s notes I can\'t stop thinking about. Her exact last words, before she lost consciousness: "W\u1ecd\u030dn ti r\u00ed i." They\'ve found it.' },
        { id: 'b4', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'Found what, Tunde?' },
        { id: 'b5', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'I was hoping you\'d tell me. Because whatever it is, I don\'t think that car tonight was a coincidence, and I don\'t think you think so either.' },
        { id: 'b6', type: 'narration', text: 'You look at him for a long moment. He waits, the way he always used to — patient in a way that used to be comforting and tonight feels like pressure.' },
      ],
      choices: [
        {
          id: 'tell_everything_wait',
          text: 'Tell him everything — the pendant, the voice, all of it.',
          nextSceneId: 'ch1_suya_told',
          effects: { trustTunde: 3 },  // Full trust
        },
        {
          id: 'tell_nothing_wait',
          text: '"It\'s nothing, Tunde. She was old."',
          nextSceneId: 'ch1_suya_lied',
          effects: { trustTunde: -2 },  // Losing trust
        },
        {
          id: 'tell_partial_wait',
          text: 'Tell him about the pendant, but keep the voice to yourself.',
          nextSceneId: 'ch1_suya_partial',
          effects: { trustTunde: 1 },  // Partial trust
        },
      ],
    },

    // ============ SUYA SPOT — PARTIAL TRUTH ============
    ch1_suya_partial: {
      id: 'ch1_suya_partial',
      background: 'suya_spot_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'She left me a pendant. Old. Bronze. I think it\'s important.' },
        { id: 'b2', type: 'dialogue', speakerId: 'tunde', expression: 'confused', text: 'A pendant? That\'s it?' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'I don\'t know. I haven\'t figured it out yet.' },
        { id: 'b4', type: 'narration', text: 'He studies you for a long moment. He knows you\'re holding back — you can see it in his eyes. But he doesn\'t push.' },
        { id: 'b5', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'Fine. Keep your secrets for now. But I\'m going to keep digging on the coroner\'s report either way. Call me when you change your mind about telling me the truth.' },
      ],
      nextSceneId: 'ch1_after_tunde',
    },

    // ============ SUYA SPOT — TOLD EVERYTHING ============
    ch1_suya_told: {
      id: 'ch1_suya_told',
      background: 'suya_spot_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You tell him. The pendant. The voice under the rain. The man at the cemetery who wasn\'t there according to everyone but you. The stranger at the reception who somehow knew about what happened in your bedroom with no witnesses.' },
        { id: 'b2', type: 'narration', text: 'He doesn\'t interrupt once. When you finish, he sits back, and for the first time tonight, he looks less like a detective and more like someone remembering something from a long time ago.' },
        { id: 'b3', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'My grandfather used to talk about your family. Old Lagos families, old debts nobody talks about anymore. I always thought it was just an old man\'s stories.' },
        { id: 'b4', type: 'dialogue', speakerId: 'tunde', expression: 'confused', text: 'I don\'t think it was, Amaka.' },
        { id: 'b5', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'What do you mean? What kind of debts?' },
        { id: 'b6', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'I don\'t know yet. But I\'m going to find out — quietly, off the books. If someone inside that reception hall was feeding information to whoever was in that car, I need to know who before I say another word to anyone but you.' },
        { id: 'b7', type: 'narration', text: 'His phone buzzes. He glances at it, and whatever he sees makes his expression change fast.' },
        { id: 'b8', type: 'dialogue', speakerId: 'tunde', expression: 'shocked', text: 'Go home. Straight home, no stops. I\'ll call you tomorrow.' },
        { id: 'b9', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'Tunde, what did you just see?' },
        { id: 'b10', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'Nothing I\'m going to explain in a place like this. Go home, Amaka. Please.' },
      ],
      choices: [
        {
          id: 'tell_about_card',
          text: 'Tell him about the card. You trust him completely.',
          nextSceneId: 'ch1_suya_told_with_card',
          effects: { trustTunde: 2, toldTundeAboutCard: 1 },
          premium: true,
          gemCost: 30,
        },
        {
          id: 'keep_card_secret',
          text: 'Keep the card secret. You need to hold something back.',
          nextSceneId: 'ch1_suya_told_no_card',
          effects: { trustTunde: 0, toldTundeAboutCard: 0 },
        },
      ],
    },

    // ============ SUYA TOLD — WITH CARD ============
    ch1_suya_told_with_card: {
      id: 'ch1_suya_told_with_card',
      background: 'suya_spot_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'There\'s something else. A man at the cemetery gave me a card. A name. A number.' },
        { id: 'b2', type: 'dialogue', speakerId: 'tunde', expression: 'shocked', text: 'A card? Let me see it.' },
        { id: 'b3', type: 'narration', text: 'You hand it over. He studies it, and his face goes pale.' },
        { id: 'b4', type: 'dialogue', speakerId: 'tunde', expression: 'sad', text: 'Amaka... this is the number of a man who\'s been dead for ten years.' },
        { id: 'b5', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'What?' },
        { id: 'b6', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'I don\'t know who gave you this, but this is not a coincidence. This is a message.' },
        { id: 'b7', type: 'narration', text: 'He pockets the card and stands up.' },
        { id: 'b8', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'Let\'s get you home. I\'m not letting you out of my sight until I understand what\'s happening.' },
      ],
      nextSceneId: 'ch1_after_tunde',
    },

    // ============ SUYA TOLD — WITHOUT CARD ============
    ch1_suya_told_no_card: {
      id: 'ch1_suya_told_no_card',
      background: 'suya_spot_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'normal', text: 'That\'s everything, Tunde. I swear.' },
        { id: 'b2', type: 'narration', text: 'He looks at you for a long moment. He knows you\'re holding something back — but he lets it go.' },
        { id: 'b3', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'I don\'t believe you, but I\'ll trust you. For now. Keep your phone on.' },
        { id: 'b4', type: 'narration', text: 'He stands up, pulling out his wallet to pay.' },
        { id: 'b5', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'Let\'s get you home. I don\'t want you walking into this alone.' },
      ],
      nextSceneId: 'ch1_after_tunde',
    },

    // ============ SUYA SPOT — LIED ============
    ch1_suya_lied: {
      id: 'ch1_suya_lied',
      background: 'suya_spot_night',
      beats: [
        { id: 'b1', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'It\'s nothing, Tunde. She was old. People die.' },
        { id: 'b2', type: 'narration', text: 'He looks at you for a beat too long — not accusing, just disappointed in a way that\'s somehow worse.' },
        { id: 'b3', type: 'dialogue', speakerId: 'tunde', expression: 'sad', text: 'I\'ve known you since we were fifteen. I know exactly what your face does when you\'re lying to me, and it\'s doing it right now.' },
        { id: 'b4', type: 'narration', text: 'You don\'t answer. He doesn\'t push — which somehow makes it worse than if he had.' },
        { id: 'b5', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'Fine. Keep your secrets. But someone followed us here tonight, and that wasn\'t nothing, whatever you want to call the rest of it.' },
        { id: 'b6', type: 'dialogue', speakerId: 'tunde', expression: 'normal', text: 'I\'ll keep digging on the coroner\'s report either way. Call me the second you change your mind about telling me the truth.' },
        { id: 'b7', type: 'narration', text: 'He walks you to your car in silence, eyes moving over every parked vehicle on the street like he\'s cataloguing threats. Maybe he is.' },
      ],
      nextSceneId: 'ch1_after_tunde',
    },

    // ============ AFTER TUNDE — ALL ROADS LEAD HERE ============
    ch1_after_tunde: {
      id: 'ch1_after_tunde',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'Home. Door locked, then checked, then checked again.' },
        { id: 'b2', type: 'narration', text: 'The funeral. The man at the cemetery. The stranger at the reception. The car. It all replays whether you want it to or not.' },
        { id: 'b3', type: 'narration', text: 'You think about the professor\'s phone, buzzing twice while you sat in his study. You think about whether that\'s connected to any of this, and you don\'t like where that thought goes.' },
        { id: 'b4', type: 'narration', text: 'Your own phone buzzes. Unknown number.' },
      ],
      choices: [
        {
          id: 'answer_unknown',
          text: 'Answer it. You need answers, even if they come from a stranger.',
          nextSceneId: 'ch1_unknown_call',
          effects: { senatorSuspicion: 1 },  // Engaging increases visibility
        },
        {
          id: 'ignore_unknown',
          text: 'Ignore it. You\'ve had enough of strangers for one night.',
          nextSceneId: 'ch1_cliffhanger',
          effects: { }  // No stat - pure choice
        },
      ],
    },

    // ============ UNKNOWN CALL ============
    ch1_unknown_call: {
      id: 'ch1_unknown_call',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You answer. The line is silent for a moment — then a voice, low and familiar.' },
        { id: 'b2', type: 'dialogue', speakerId: 'stranger', expression: 'normal', text: 'You did well tonight. Better than I expected.' },
        { id: 'b3', type: 'dialogue', speakerId: 'amaka', expression: 'shocked', text: 'Who is this? Is this about the card?' },
        { id: 'b4', type: 'dialogue', speakerId: 'stranger', expression: 'normal', text: 'The card is an invitation. A test. You passed. Now the real work begins.' },
        { id: 'b5', type: 'dialogue', speakerId: 'amaka', expression: 'confused', text: 'What work? What do you want from me?' },
        { id: 'b6', type: 'dialogue', speakerId: 'stranger', expression: 'normal', text: 'Your grandmother\'s work. The one she couldn\'t finish. That pendant is more than a necklace, Amaka. It\'s a key. And someone\'s coming for it.' },
        { id: 'b7', type: 'narration', text: 'The line goes dead. You look at the screen. The call never happened — no record, no number, nothing.' },
        { id: 'b8', type: 'narration', text: 'The pendant on your nightstand catches the light. Dark. Ancient. Waiting.' },
      ],
      nextSceneId: 'ch1_cliffhanger',
    },

    // ============ CLIFFHANGER — EVERY PATH ENDS HERE ============
    ch1_cliffhanger: {
      id: 'ch1_cliffhanger',
      background: 'ikoyi_bedroom_night',
      beats: [
        { id: 'b1', type: 'narration', text: 'You look at the screen. No name. No saved contact. Just a number you\'ve never seen.' },
        { id: 'b2', type: 'narration', text: 'A single message: "Freedom Park. Saturday. 4PM. Come alone. — O."' },
        { id: 'b3', type: 'narration', text: 'You read it three times, like it might say something different on the fourth.' },
        { id: 'b4', type: 'narration', text: 'It doesn\'t.' },
        { id: 'b5', type: 'narration', text: 'Whoever "O" is, they know about the pendant. They know about what happened in your bedroom with no one else in the room. And now they know your name, your number, and exactly what you\'ll be tempted to do about it.' },
        { id: 'b6', type: 'narration', text: 'You set the phone face-down on the bed, like that changes anything. Outside, the rain still hasn\'t stopped.' },
        { id: 'b7', type: 'narration', text: 'Saturday is four days away. You already know you\'re going to go.' },
        { id: 'b8', type: 'narration', text: 'END OF CHAPTER 1' },
      ],
      isEnding: true,
      endingId: 'chapter-1-end',
    },
  },
};