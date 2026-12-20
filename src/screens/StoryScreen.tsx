// src/screens/StoryScreen.tsx
//
// Plays any story. Everything story-specific (stats in the header, endings,
// unlocks, art) comes from the story data and the asset registry.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ImageBackground, Alert } from 'react-native';
import { Gem, ArrowLeft, X } from 'lucide-react-native';
import { PremiumChoiceNotPaidError, StoryEngine, isGemChoice } from '../engine/StoryEngine';
import { asyncSaveStorage } from '../engine/storage';
import { Story, StatDef, StoryTransition as TransitionConfig } from '../engine/types';
import { getBackground, getFace } from '../assets';
import DialogueBox from '../components/DialogueBox';
import ChoiceList from '../components/ChoiceList';
import EndingSummaryScreen from '../components/EndingSummaryScreen';
import StatPopup, { StatPopupData } from '../components/StatPopup';
import StatIcon from '../components/StatIcon';
import PovCard from '../components/PovCard';
import { FlashEffect, GlitchEffect, ShakeEffect, PulseEffect, FadeEffect } from '../components/ScreenEffects';
import { VortexTransition, BloodTransition, DreamTransition, FadeTransition } from '../components/transitions';
import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import ContinuePlayingService from '../services/ContinuePlayingService';
import { StoryAccessChecker } from '../utils/StoryAccessChecker';
import { useTheme } from '../context/ThemeContext';

type Props = {
  storyId: string;
  onExit: () => void;
  onGemPurchase?: () => void;
};

type Effect = 'flash' | 'glitch' | 'shake' | 'pulse' | 'fade' | 'none';

function Transition({ story, subtitle, onDone }: { story: Story; subtitle: string; onDone: () => void }) {
  const config: TransitionConfig = story.transition ?? { type: 'vortex' };
  const common = {
    onComplete: onDone,
    colors: config.colors,
    title: config.title ?? story.title,
    subtitle,
  };
  switch (config.type) {
    case 'none':
      onDone();
      return null;
    case 'blood':
      return <BloodTransition {...common} duration={config.duration ?? 2500} />;
    case 'dream':
      return <DreamTransition {...common} duration={config.duration ?? 2500} />;
    case 'fade':
      return <FadeTransition {...common} duration={config.duration ?? 2000} />;
    default:
      return <VortexTransition {...common} duration={config.duration ?? 2200} />;
  }
}

/** The first visible stat a choice changed, for the floating popup. */
function popupFor(story: Story, before: Record<string, number>, after: Record<string, number>): StatPopupData | null {
  for (const def of story.stats) {
    if (def.hidden) continue;
    const delta = (after[def.id] ?? 0) - (before[def.id] ?? 0);
    if (delta !== 0) return { def, value: delta };
  }
  return null;
}

export default function StoryScreen({ storyId, onExit, onGemPurchase }: Props) {
  const { theme } = useTheme();
  const [story, setStory] = useState<Story | null>(null);
  const [engine, setEngine] = useState<StoryEngine | null>(null);
  const [, setTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showTransition, setShowTransition] = useState(true);
  const [showSummary, setShowSummary] = useState(false);
  const [gemBalance, setGemBalance] = useState(0);
  const [busy, setBusy] = useState(false);
  const [statPopup, setStatPopup] = useState<StatPopupData | null>(null);
  const [effect, setEffect] = useState<{ type: Effect; key: number }>({ type: 'none', key: 0 });
  const effectKey = useRef(0);

  // ── load ────────────────────────────────────────────────────────────────
  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;

    (async () => {
      setLoading(true);
      await StoryStorageService.initialize();
      await UserDataService.initialize();
      if (cancelled) return;
      setGemBalance(UserDataService.getUserData().gems);

      const access = await StoryAccessChecker.checkAccess(storyId);
      if (!access.canPlay) {
        Alert.alert('Cannot play story', access.reason, [{ text: 'OK', onPress: onExit }]);
        setLoading(false);
        return;
      }
      const data = await StoryStorageService.getStory(storyId);
      if (!data) {
        Alert.alert('Error', 'Could not load story content.', [{ text: 'OK', onPress: onExit }]);
        setLoading(false);
        return;
      }
      const loaded = await StoryEngine.load(data, asyncSaveStorage);
      if (cancelled) return;
      unsubscribe = loaded.subscribe(() => setTick((n) => n + 1));
      setStory(data);
      setEngine(loaded);
      setShowSummary(loaded.isCompleted() && loaded.isOnLastBeat());
      setLoading(false);
    })();

    const unsubscribeGems = UserDataService.subscribe((user) => setGemBalance(user.gems));
    return () => {
      cancelled = true;
      unsubscribe();
      unsubscribeGems();
    };
  }, [storyId, onExit]);

  // ── beat effects ──────────────────────────────────────────────────────────
  const beatKey = engine ? `${engine.getCurrentSceneId()}:${engine.getBeatIndex()}` : '';
  useEffect(() => {
    if (!engine) return;
    const beat = engine.getCurrentBeat();
    if (!beat.effect || beat.effect === 'none') return;
    effectKey.current += 1;
    setEffect({ type: beat.effect, key: effectKey.current });
    const timer = setTimeout(() => setEffect((e) => ({ ...e, type: 'none' })), 600);
    return () => clearTimeout(timer);
  }, [engine, beatKey]);

  const hudStats: StatDef[] = useMemo(
    () => (story ? story.stats.filter((s) => s.hud && !s.hidden).slice(0, 4) : []),
    [story],
  );

  // ── actions ───────────────────────────────────────────────────────────────
  const handleNext = useCallback(() => {
    if (!engine) return;
    const scene = engine.getCurrentScene();
    if (scene.isEnding && engine.isOnLastBeat()) {
      setShowSummary(true);
      void UserDataService.claimChapterReward(storyId, scene.endingId ?? scene.id);
      void ContinuePlayingService.refresh();
      return;
    }
    engine.advance();
    if (engine.isChapterBreak()) {
      // First time through each chapter earns a small reward on the server.
      void UserDataService.claimChapterReward(storyId, `chapter-${scene.chapter ?? 1}`);
      void ContinuePlayingService.refresh();
    }
  }, [engine, storyId]);

  const handleContinueChapter = useCallback(() => {
    if (!engine) return;
    engine.continueToNextChapter();
    setShowTransition(true);
  }, [engine]);

  const handleChoice = useCallback(
    async (choiceId: string) => {
      if (!engine || !story || busy) return;
      const scene = engine.getCurrentScene();
      const choice = engine.getAvailableChoices().find((c) => c.id === choiceId);
      if (!choice) return;
      const before = engine.getStats();
      setBusy(true);
      try {
        if (isGemChoice(choice)) {
          const cost = choice.gemCost ?? 0;
          if (UserDataService.getUserData().gems < cost) {
            Alert.alert('💎 Not enough gems', `This choice costs ${cost} gems. You have ${UserDataService.getUserData().gems}.`, [
              { text: 'Get more gems', onPress: onGemPurchase },
              { text: 'Cancel', style: 'cancel' },
            ]);
            return;
          }
          const paid = await UserDataService.spendGems({
            amount: cost,
            storyId,
            sceneId: scene.id,
            choiceId,
          });
          if (!paid) {
            Alert.alert('Something went wrong', 'Your gems were not spent. Please try again.');
            return;
          }
          engine.choose(choiceId, { paid: true });
        } else {
          engine.choose(choiceId);
        }
        setStatPopup(popupFor(story, before, engine.getStats()));
        void ContinuePlayingService.refresh();
      } catch (e) {
        if (e instanceof PremiumChoiceNotPaidError) return;
        Alert.alert('Error', e instanceof Error ? e.message : 'Could not make that choice');
      } finally {
        setBusy(false);
      }
    },
    [engine, story, busy, storyId, onGemPurchase],
  );

  const handleRestart = useCallback(async () => {
    if (!engine) return;
    engine.restart();
    setShowSummary(false);
    setShowTransition(true);
    await ContinuePlayingService.refresh();
  }, [engine]);

  // ── render ────────────────────────────────────────────────────────────────
  if (loading || !engine || !story) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <Text style={[styles.loading, { color: theme.textPrimary }]}>Loading story…</Text>
      </SafeAreaView>
    );
  }

  const background = getBackground(story.id, engine.getCurrentBackground());

  if (showSummary) {
    const summary = engine.getEndingSummary();
    if (summary) {
      return (
        <EndingSummaryScreen
          summary={summary}
          storyTitle={story.title}
          chapterNumber={story.chapters.length}
          background={background.source}
          onRestart={handleRestart}
          onExit={onExit}
        />
      );
    }
  }

  const chapterSummary = engine.getChapterSummary();
  if (chapterSummary) {
    return (
      <EndingSummaryScreen
        mode="chapter"
        summary={{
          endingId: `chapter-${chapterSummary.chapter.number}`,
          title: chapterSummary.chapter.title,
          description: chapterSummary.next
            ? `Next: Chapter ${chapterSummary.next.number}, "${chapterSummary.next.title}". ${chapterSummary.next.teaser ?? ''}`.trim()
            : '',
          stats: chapterSummary.stats,
          unlocked: chapterSummary.unlocked,
          choicesMade: chapterSummary.choicesMade,
          gemsSpent: 0,
        }}
        storyTitle={story.title}
        chapterNumber={chapterSummary.chapter.number}
        background={background.source}
        continueLabel={chapterSummary.next ? `Continue to Chapter ${chapterSummary.next.number}` : 'Continue'}
        onContinue={handleContinueChapter}
        onRestart={handleRestart}
        onExit={onExit}
      />
    );
  }

  const scene = engine.getCurrentScene();
  const beat = engine.getCurrentBeat();
  const stats = engine.getStats();
  const speaker = beat.type === 'dialogue' ? engine.getSpeaker(beat.speakerId) : undefined;
  const face = speaker ? getFace(story.id, speaker.artId ?? speaker.id, beat.expression) : null;
  const missingArt = speaker && (!face || face.missing) ? face?.expectedPath ?? `assets/stories/${story.id}/characters/${speaker.artId ?? speaker.id}/${beat.expression ?? 'normal'}.png` : background.missing ? background.expectedPath : undefined;
  const showChoices = engine.shouldShowChoices();
  const canGoBack = engine.canGoBack();
  const pov = engine.getPov();
  const povFace = pov ? getFace(story.id, pov.artId ?? pov.id, 'normal') : null;
  const showPovCard = !showTransition && engine.needsPovIntro() && !!pov;
  const chapter = engine.getChapter();
  const speakerLabel = speaker ? (speaker.id === pov?.id ? `${speaker.name} (you)` : speaker.name) : undefined;

  return (
    <ImageBackground source={background.source} style={[styles.background, { backgroundColor: theme.background }]} resizeMode="cover">
      {statPopup && <StatPopup data={statPopup} onComplete={() => setStatPopup(null)} />}
      {showTransition && (
        <Transition story={story} subtitle={`Chapter ${chapter.number}: ${chapter.title}`} onDone={() => setShowTransition(false)} />
      )}
      {showPovCard && pov && (
        <PovCard
          name={pov.name}
          intro={pov.intro ?? pov.role}
          face={povFace?.source}
          isSwitch={engine.isPovSwitch()}
          chapterLabel={`CHAPTER ${chapter.number} · ${chapter.title.toUpperCase()}`}
          onContinue={() => engine.acknowledgePov()}
        />
      )}
      {effect.type === 'flash' && <FlashEffect key={effect.key} active />}
      {effect.type === 'glitch' && <GlitchEffect key={effect.key} active />}
      {effect.type === 'shake' && <ShakeEffect key={effect.key} active />}
      {effect.type === 'pulse' && <PulseEffect key={effect.key} active />}
      {effect.type === 'fade' && <FadeEffect key={effect.key} active />}

      <SafeAreaView style={styles.overlay}>
        <View style={[styles.headerContainer, { backgroundColor: theme.surface + 'E6' }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerLeft}>
              <TouchableOpacity accessibilityLabel="Close story" onPress={onExit} style={[styles.headerButton, { borderColor: theme.border }]}>
                <X size={18} color={theme.textPrimary} strokeWidth={2} />
              </TouchableOpacity>
              {canGoBack && (
                <TouchableOpacity
                  accessibilityLabel="Previous line"
                  onPress={() => engine.goBack()}
                  style={[styles.headerButton, styles.backButton, { borderColor: theme.border }]}
                >
                  <ArrowLeft size={18} color={theme.accent} strokeWidth={2} />
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.headerCenter}>
              <Text style={[styles.storyTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                {story.title}
              </Text>
              <Text style={[styles.povChip, { color: theme.textMuted }]} numberOfLines={1}>
                Ch. {chapter.number}
                {pov ? ` · Playing as ${pov.name}` : ''}
              </Text>
            </View>
            <TouchableOpacity accessibilityLabel={`${gemBalance} gems. Get more`} onPress={onGemPurchase} style={styles.headerRight}>
              <View style={[styles.gemDisplay, { backgroundColor: theme.premiumSoft, borderColor: theme.border }]}>
                <Gem size={14} color={theme.premium} strokeWidth={2.2} />
                <Text style={[styles.gemBalance, { color: theme.premium }]}>{gemBalance}</Text>
              </View>
            </TouchableOpacity>
          </View>

          {hudStats.length > 0 && (
            <View style={styles.statsRow}>
              {hudStats.map((def, i) => (
                <View key={def.id} accessibilityLabel={`${def.label} ${stats[def.id] ?? 0}`} style={[styles.statChip, i > 0 && styles.statDivider]}>
                  <StatIcon name={def.icon} size={15} color={def.color} />
                  <Text style={[styles.statChipValue, { color: def.color }]}>{stats[def.id] ?? 0}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.flexFill} />

        <View>
          <DialogueBox
            key={beatKey}
            beat={beat}
            text={engine.getCurrentText()}
            speakerName={speakerLabel}
            faceImage={face?.source}
            missingArtPath={missingArt}
            onNext={showChoices ? () => {} : handleNext}
          />
          {showChoices && (
            <ChoiceList
              choices={engine.getAvailableChoices()}
              onChoose={handleChoice}
              gemBalance={gemBalance}
              stats={stats}
              statDefs={story.stats}
              onGemPurchasePress={onGemPurchase}
              disabled={busy}
            />
          )}
          {scene.chapterEnd && engine.isOnLastBeat() && (
            <Text style={[styles.endHint, { color: theme.accent }]}>Tap to finish Chapter {chapter.number}</Text>
          )}
          {scene.isEnding && engine.isOnLastBeat() && (
            <Text style={[styles.endHint, { color: theme.accent }]}>Tap to see how your story ended</Text>
          )}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  povChip: { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  endHint: { textAlign: 'center', fontSize: 12, marginBottom: 12, letterSpacing: 0.5 },
  safe: { flex: 1 },
  loading: { textAlign: 'center', marginTop: 40, fontSize: 16 },
  background: { flex: 1 },
  overlay: { flex: 1 },
  flexFill: { flex: 1 },
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    // Background is now more opaque with 'E6' (90% opacity)
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 60,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerRight: {
    minWidth: 60,
    alignItems: 'flex-end',
  },
  headerButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    borderColor: 'rgba(201, 166, 107, 0.4)',
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
    opacity: 0.95,
  },
  gemDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 0.5,
    gap: 3,
  },
  gemBalance: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 2,
    paddingTop: 6,
    paddingBottom: 2,
    marginTop: 2,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statDivider: {
    borderLeftWidth: 0.5,
    borderLeftColor: 'rgba(255,255,255,0.06)',
    paddingLeft: 10,
  },
  statChipValue: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 16,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 0.5 },
    textShadowRadius: 2,
  },
  exitText: {
    fontSize: 14,
    fontWeight: '400',
  },
  endingBox: {
    margin: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  endingLabel: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 12,
  },
  endingText: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  restartButton: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  restartText: {
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  effectOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    pointerEvents: 'none',
  },
});