// src/engine/StoryEngine.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Story, 
  Scene, 
  Beat, 
  Choice, 
  SaveState, 
  Stats, 
  Condition, 
  CharacterDef, 
  ChoicePoint, 
  EndingSummary, 
  CharacterUnlock,
  GemChoiceTransaction,
} from './types';
import UserDataService from '../services/UserDataService';

const SAVE_KEY_PREFIX = 'story-save:';

// UPDATED: Supports equals, min, and max
function conditionPasses(condition: Condition | undefined, stats: Stats): boolean {
  if (!condition) return true;
  
  const value = stats[condition.stat] ?? 0;
  
  // Check equals first (new)
  if (condition.equals !== undefined) {
    return value === condition.equals;
  }
  
  // Then check min/max
  if (condition.min !== undefined && value < condition.min) return false;
  if (condition.max !== undefined && value > condition.max) return false;
  
  return true;
}

export class StoryEngine {
  private story: Story;
  private state: SaveState;
  private listeners: Array<() => void> = [];

  constructor(story: Story, savedState?: SaveState) {
    this.story = story;
    this.state = savedState ?? {
      storyId: story.id,
      currentSceneId: story.startSceneId,
      beatIndex: 0,
      stats: { ...story.initialStats },
      history: [story.startSceneId],
      completed: false,
      choicePoints: [],
      choicesMade: [],
      gemChoices: [],
    };
    
    this.ensureValidBeat();
  }

  subscribe(fn: () => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }
  
  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  getCurrentScene(): Scene {
    const scene = this.story.scenes[this.state.currentSceneId];
    if (!scene) throw new Error(`Scene "${this.state.currentSceneId}" not found`);
    return scene;
  }

  private findNextValidBeatIndex(startIndex: number): number {
    const scene = this.getCurrentScene();
    for (let i = startIndex; i < scene.beats.length; i++) {
      if (conditionPasses(scene.beats[i].condition, this.state.stats)) {
        return i;
      }
    }
    return -1;
  }

  private findPreviousValidBeatIndex(startIndex: number): number {
    const scene = this.getCurrentScene();
    for (let i = startIndex; i >= 0; i--) {
      if (conditionPasses(scene.beats[i].condition, this.state.stats)) {
        return i;
      }
    }
    return -1;
  }

  private ensureValidBeat() {
    const scene = this.getCurrentScene();
    let currentIndex = this.state.beatIndex;
    
    if (currentIndex >= scene.beats.length) {
      currentIndex = scene.beats.length - 1;
    }
    if (currentIndex < 0) {
      currentIndex = 0;
    }
    
    if (currentIndex < scene.beats.length) {
      const currentBeat = scene.beats[currentIndex];
      if (!conditionPasses(currentBeat.condition, this.state.stats)) {
        const nextValid = this.findNextValidBeatIndex(currentIndex + 1);
        if (nextValid !== -1) {
          this.state.beatIndex = nextValid;
        } else {
          const prevValid = this.findPreviousValidBeatIndex(currentIndex - 1);
          if (prevValid !== -1) {
            this.state.beatIndex = prevValid;
          }
        }
      }
    }
  }

  getCurrentBeat(): Beat {
    this.ensureValidBeat();
    const scene = this.getCurrentScene();
    const beat = scene.beats[this.state.beatIndex];
    if (!beat) {
      const validIndex = this.findNextValidBeatIndex(0);
      if (validIndex !== -1) {
        this.state.beatIndex = validIndex;
        return scene.beats[validIndex];
      }
      throw new Error(`No valid beat found in scene "${scene.id}"`);
    }
    return beat;
  }

  // ============ PUBLIC GETTERS ============
  
  getCurrentSceneId(): string {
    return this.state.currentSceneId;
  }

  getBeatIndex(): number {
    return this.state.beatIndex;
  }

  getChoicesMade(): { sceneId: string; choiceId: string; choiceText: string }[] {
    return this.state.choicesMade || [];
  }

  getHistory(): string[] {
    return this.state.history;
  }

  getGemChoices(): GemChoiceTransaction[] {
    return this.state.gemChoices || [];
  }

  getTotalGemsSpent(): number {
    return (this.state.gemChoices || []).reduce((total, gc) => total + gc.cost, 0);
  }

  getStoryId(): string {
    return this.story.id;
  }

  getCompleted(): boolean {
    return this.state.completed;
  }

  getChoicePoints(): ChoicePoint[] {
    return this.state.choicePoints;
  }

  // ============ GEM HANDLING METHODS ============

  /**
   * Check if a choice requires gems and if the user can afford it
   */
  canAffordChoice(choice: Choice): boolean {
    if (!choice.premium || !choice.gemCost) return true;
    const userData = UserDataService.getUserData();
    return (userData?.gems ?? 0) >= choice.gemCost;
  }

  /**
   * Get the gem cost for a choice
   */
  getChoiceGemCost(choice: Choice): number {
    return choice.gemCost || 0;
  }

  /**
   * Check if a choice is a gem choice
   */
  isGemChoice(choice: Choice): boolean {
    return choice.premium === true && (choice.gemCost || 0) > 0;
  }

  /**
   * Record a gem choice transaction
   */
  private recordGemChoice(choiceId: string, choiceText: string, cost: number, sceneId: string) {
    if (!this.state.gemChoices) {
      this.state.gemChoices = [];
    }
    this.state.gemChoices.push({
      choiceId,
      choiceText,
      cost,
      sceneId,
      timestamp: new Date().toISOString(),
    });
  }

  // ============ ENDING SUMMARY METHODS ============
  
  getEndingSummary(): EndingSummary | null {
    if (!this.state.completed) return null;
    
    const stats = this.state.stats;
    const pathName = this.getPathName(stats.pathChoice);
    const pathDescription = this.getPathDescription(stats.pathChoice, stats.answeredCall);
    
    // Get unlocked characters
    const unlockedCharacters = this.getUnlockedCharacters(stats);
    
    // Get choices made
    const choicesMade = (this.state.choicesMade || []).map(cp => ({
      sceneId: cp.sceneId,
      choiceId: cp.choiceId,
      choiceText: cp.choiceText,
    }));
    
    return {
      stats: stats,
      unlockedCharacters: unlockedCharacters,
      pathName: pathName,
      pathDescription: pathDescription,
      choicesMade: choicesMade,
    };
  }

  private getPathName(pathChoice: number): string {
    switch (pathChoice) {
      case 1: return "The Awakening Path";
      case 2: return "The Denial Path";
      case 3: return "The Connection Path";
      case 4: return "The Knowledge Path";
      default: return "The Unknown Path";
    }
  }

  private getPathDescription(pathChoice: number, answeredCall: number): string {
    const answered = answeredCall === 1 
      ? "You answered the call and engaged with the truth." 
      : "You let the call ring and chose isolation.";
    
    switch (pathChoice) {
      case 1:
        return `${answered} You put on the pendant and embraced the unknown. The supernatural has touched you, and you are now marked.`;
      case 2:
        return `${answered} You locked the pendant away, trying to bury the mystery. But some things refuse to stay hidden.`;
      case 3:
        return `${answered} You stayed connected to Folake, choosing family over fear. Your aunt is now marked too.`;
      case 4:
        return `${answered} You sought knowledge from Professor Eze. But the pursuit of truth has put others in danger.`;
      default:
        return "Your journey has just begun.";
    }
  }

  private getUnlockedCharacters(stats: Stats): CharacterUnlock[] {
    const unlocks: CharacterUnlock[] = [];
    
    // Path 1: Wear the pendant
    if (stats.pathChoice === 1) {
      unlocks.push({
        id: 'pendant_voice',
        name: 'The Pendant\'s Voice',
        description: 'A whisper from the ancient bronze. It speaks in Yoruba, guiding and warning.',
        icon: '🗣️',
        condition: (s) => s.pathChoice === 1,
      });
    }
    
    // Path 2: Lock it away
    if (stats.pathChoice === 2) {
      unlocks.push({
        id: 'pendant_presence',
        name: 'The Pendant\'s Presence',
        description: 'Even locked away, you feel it watching. The pendant refuses to be ignored.',
        icon: '👁️',
        condition: (s) => s.pathChoice === 2,
      });
    }
    
    // Path 3: Stay on call with Folake
    if (stats.pathChoice === 3) {
      unlocks.push({
        id: 'folake_informed',
        name: 'Aunty Folake (Informed)',
        description: 'Folake now knows the truth. She is your ally, but she is also in danger.',
        icon: '📞',
        condition: (s) => s.pathChoice === 3,
      });
      unlocks.push({
        id: 'the_network',
        name: 'The Network',
        description: 'A hidden organization connected to your grandmother. They are watching you.',
        icon: '🌐',
        condition: (s) => s.pathChoice === 3 || s.hasStrangerCard === 1,
      });
    }
    
    // Path 4: Call Professor Eze
    if (stats.pathChoice === 4) {
      unlocks.push({
        id: 'professor_ally',
        name: 'Professor Eze (Reluctant Ally)',
        description: 'A man who knows more than he says. He is afraid, but he wants to help.',
        icon: '📚',
        condition: (s) => s.pathChoice === 4,
      });
      unlocks.push({
        id: 'senator_people',
        name: 'The Senator\'s People',
        description: 'They are watching you now. The pursuit of knowledge has made you visible.',
        icon: '🔍',
        condition: (s) => s.pathChoice === 4,
      });
    }
    
    // Has stranger card
    if (stats.hasStrangerCard === 1) {
      unlocks.push({
        id: 'the_stranger',
        name: 'The Stranger (Contact)',
        description: 'A guardian from your grandmother\'s past. He gave you a card with a dead man\'s number.',
        icon: '🃏',
        condition: (s) => s.hasStrangerCard === 1,
      });
    }
    
    // Told Tunde about the card
    if (stats.toldTundeAboutCard === 1) {
      unlocks.push({
        id: 'tunde_committed',
        name: 'Detective Tunde (Fully Committed)',
        description: 'Tunde now knows about the card and the dead man. He is fully invested in protecting you.',
        icon: '🕵️',
        condition: (s) => s.toldTundeAboutCard === 1,
      });
      unlocks.push({
        id: 'the_dead_man',
        name: 'The Dead Man',
        description: 'A man who has been dead for ten years — but his number is on the card. Who is he?',
        icon: '💀',
        condition: (s) => s.toldTundeAboutCard === 1,
      });
    }
    
    // High professor trust
    if (stats.professorTrust >= 3) {
      unlocks.push({
        id: 'the_collector',
        name: 'The Collector',
        description: 'A mysterious figure who has begun asking the Professor about the pendant.',
        icon: '🏛️',
        condition: (s) => s.professorTrust >= 3,
      });
    }
    
    // Always unlocked characters
    unlocks.push({
      id: 'amaka_awakened',
      name: 'Amaka (Awakened)',
      description: 'You have taken your first step into a world of secrets, magic, and danger.',
      icon: '⚡',
      condition: (s) => s.ancestralBond >= 1,
    });
    
    // Folake is always unlocked (but with different states)
    if (stats.answeredCall === 1) {
      unlocks.push({
        id: 'folake_contact',
        name: 'Aunty Folake',
        description: 'Your mother\'s sister. She knows something about the pendant and is trying to protect you.',
        icon: '👩',
        condition: (s) => s.answeredCall === 1,
      });
    }
    
    // Tunde is always unlocked (but with different states)
    if (stats.trustTunde >= 1) {
      unlocks.push({
        id: 'tunde_ally',
        name: 'Detective Tunde',
        description: 'A childhood friend turned detective. He\'s investigating your grandmother\'s death and has become your ally.',
        icon: '👮',
        condition: (s) => s.trustTunde >= 1,
      });
    }
    
    return unlocks;
  }

  private getChoiceText(sceneId: string, choiceId: string): string {
    // Try to find the choice text from the story
    const scene = this.story.scenes[sceneId];
    if (scene && scene.choices) {
      const choice = scene.choices.find(c => c.id === choiceId);
      if (choice) {
        return choice.text;
      }
    }
    // Fallback: format the choice ID
    return choiceId
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .toLowerCase()
      .replace(/^\w/, c => c.toUpperCase());
  }

  // ============ END OF ENDING SUMMARY METHODS ============

  getCurrentBackground(): string {
    const scene = this.getCurrentScene();
    const beat = this.getCurrentBeat();
    return beat.background ?? scene.background;
  }

  getSpeaker(speakerId: string | undefined): CharacterDef | undefined {
    if (!speakerId) return undefined;
    return this.story.characters?.[speakerId];
  }

  private hasMoreValidBeats(): boolean {
    const nextValid = this.findNextValidBeatIndex(this.state.beatIndex + 1);
    return nextValid !== -1;
  }

  isOnLastBeat(): boolean {
    return !this.hasMoreValidBeats();
  }

  isOnFirstBeat(): boolean {
    const prevValid = this.findPreviousValidBeatIndex(this.state.beatIndex - 1);
    return prevValid === -1;
  }

  isChoicePoint(): boolean {
    return this.state.choicePoints.some(
      cp => cp.sceneId === this.state.currentSceneId && cp.beatIndex === this.state.beatIndex
    );
  }

  canGoBack(): boolean {
    if (this.state.completed) return false;
    if (this.isChoicePoint()) return false;
    if (this.isOnFirstBeat()) {
      return this.state.history.length > 1;
    }
    return true;
  }

  goBack() {
    if (!this.canGoBack()) return;

    if (this.isOnFirstBeat()) {
      if (this.state.history.length > 1) {
        this.state.history.pop();
        const previousSceneId = this.state.history[this.state.history.length - 1];
        const previousScene = this.story.scenes[previousSceneId];
        if (previousScene) {
          this.state.currentSceneId = previousSceneId;
          const lastValid = this.findPreviousValidBeatIndex(previousScene.beats.length - 1);
          this.state.beatIndex = lastValid !== -1 ? lastValid : 0;
        }
      }
    } else {
      const prevValid = this.findPreviousValidBeatIndex(this.state.beatIndex - 1);
      if (prevValid !== -1) {
        this.state.beatIndex = prevValid;
      }
    }

    this.notify();
    this.persist();
  }

  private recordChoicePoint(choiceId: string) {
    this.state.choicePoints.push({
      sceneId: this.state.currentSceneId,
      beatIndex: this.state.beatIndex,
      choiceId: choiceId,
    });
  }

  shouldShowChoices(): boolean {
    const scene = this.getCurrentScene();
    if (!scene.choices || scene.choices.length === 0) return false;
    
    const isLast = this.isOnLastBeat();
    const availableChoices = this.getAvailableChoices();
    
    return isLast && availableChoices.length > 0;
  }

  getAvailableChoices(): Choice[] {
    const scene = this.getCurrentScene();
    if (!scene.choices) return [];
    return scene.choices.filter((c) => conditionPasses(c.condition, this.state.stats));
  }

  getStats(): Stats {
    return { ...this.state.stats };
  }

  isCompleted(): boolean {
    return this.state.completed;
  }

  advance() {
    const scene = this.getCurrentScene();
    
    const nextValid = this.findNextValidBeatIndex(this.state.beatIndex + 1);
    
    if (nextValid !== -1) {
      this.state.beatIndex = nextValid;
      this.notify();
      this.persist();
      return;
    }
    
    if (scene.choices && scene.choices.length > 0) {
      const availableChoices = this.getAvailableChoices();
      if (availableChoices.length > 0) {
        this.notify();
        return;
      }
    }
    if (scene.nextSceneId) {
      this.goToScene(scene.nextSceneId);
    }
  }

  /**
   * Process a choice with gem handling
   */
  choose(choiceId: string) {
    const scene = this.getCurrentScene();
    const choice = scene.choices?.find((c) => c.id === choiceId);
    if (!choice) throw new Error(`Choice "${choiceId}" not found on scene "${scene.id}"`);

    // Check if premium choice and if user can afford it
    if (this.isGemChoice(choice)) {
      const cost = this.getChoiceGemCost(choice);
      const userData = UserDataService.getUserData();
      
      if (!userData || userData.gems < cost) {
        throw new Error(`Insufficient gems. Need ${cost}, have ${userData?.gems || 0}`);
      }

      // Record the gem choice
      this.recordGemChoice(choiceId, choice.text, cost, scene.id);
    }

    this.recordChoicePoint(choiceId);

    // Track the choice made with text
    if (!this.state.choicesMade) {
      this.state.choicesMade = [];
    }
    this.state.choicesMade.push({
      sceneId: scene.id,
      choiceId: choiceId,
      choiceText: choice.text,
    });

    if (choice.effects) {
      for (const [key, delta] of Object.entries(choice.effects)) {
        this.state.stats[key] = (this.state.stats[key] ?? 0) + delta;
      }
    }
    this.goToScene(choice.nextSceneId);
  }

  private goToScene(sceneId: string) {
    this.state.currentSceneId = sceneId;
    this.state.beatIndex = 0;
    this.state.history.push(sceneId);
    
    this.ensureValidBeat();

    const nextScene = this.story.scenes[sceneId];
    if (nextScene?.isEnding) {
      this.state.completed = true;
    }
    this.notify();
    this.persist();
  }

  restart() {
    this.state = {
      storyId: this.story.id,
      currentSceneId: this.story.startSceneId,
      beatIndex: 0,
      stats: { ...this.story.initialStats },
      history: [this.story.startSceneId],
      completed: false,
      choicePoints: [],
      choicesMade: [],
      gemChoices: [],
    };
    this.ensureValidBeat();
    this.notify();
    this.persist();
  }

  private async persist() {
    try {
      await AsyncStorage.setItem(SAVE_KEY_PREFIX + this.story.id, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save story progress', e);
    }
  }

  static async load(story: Story): Promise<StoryEngine> {
    try {
      const raw = await AsyncStorage.getItem(SAVE_KEY_PREFIX + story.id);
      if (raw) {
        const savedState: SaveState = JSON.parse(raw);
        return new StoryEngine(story, savedState);
      }
    } catch (e) {
      console.warn('Failed to load saved progress, starting fresh', e);
    }
    return new StoryEngine(story);
  }
}