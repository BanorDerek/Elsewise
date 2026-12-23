// src/screens/StoryScreen.tsx
//
// Plays any story. Everything story-specific (stats in the header, endings,
// unlocks, art) comes from the story data and the asset registry.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, StyleSheet, SafeAreaView, ImageBackground, Alert, Animated, Image, ImageSourcePropType, AccessibilityInfo, ScrollView } from 'react-native';
import { Text } from '../components/ui/Text';
import { Gem, ArrowLeft, X, ListOrdered, Volume2, VolumeX } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { OutfitNotPaidError, PremiumChoiceNotPaidError, StoryEngine, isGemChoice } from '../engine/StoryEngine';
import { asyncSaveStorage } from '../engine/storage';
import { Story, StatDef, StoryTransition as TransitionConfig } from '../engine/types';
import { getBackground, getFace, getFullLook, useArtVersion } from '../assets';
import RemoteArtService from '../services/RemoteArtService';
import SoundService from '../services/SoundService';
import DialogueBox from '../components/DialogueBox';
import ChoiceTimer from '../components/ChoiceTimer';
import ChoiceList from '../components/ChoiceList';
import EndingSummaryScreen from '../components/EndingSummaryScreen';
import StatPopup, { StatPopupData } from '../components/StatPopup';
import StatIcon from '../components/StatIcon';
import PovCard from '../components/PovCard';
import ChapterSelectSheet from '../components/ChapterSelectSheet';
import CharacterStage from '../components/CharacterStage';
import WardrobePicker, { LookStage, WardrobeCard } from '../components/WardrobePicker';
import { characterColor, choicePalette } from '../theme/storyColors';
import { characterAlt, sceneAlt } from '../utils/a11y';
import { STORIES_BY_ID } from '../stories';
import { onArt } from '../theme/colors';
import { radius } from '../theme/tokens';
import { FlashEffect, GlitchEffect, ShakeEffect, PulseEffect, FadeEffect } from '../components/ScreenEffects';
import { CurtainTransition } from '../components/transitions';
import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import ContinuePlayingService from '../services/ContinuePlayingService';
import { timedChoicesEnabled } from '../services/TimedChoicesSetting';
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
  if (config.type === 'none') {
    onDone();
    return null;
  }
  // Every story opens like a stage: curtains in the story's colour draw apart.
  return <CurtainTransition {...common} duration={3000} />;
}

/** The first visible stat a choice changed, for the floating popup. */
function popupFor(story: Story, before: Record<string, number>, after: Record<string, number>, first?: string): StatPopupData | null {
  // A power move shows what it used up first.
  const ordered = first ? [...story.stats].sort((a, b) => (a.id === first ? -1 : b.id === first ? 1 : 0)) : story.stats;
  for (const def of ordered) {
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
  // Timed choices count down unless the reader turned them off in Settings,
  // or a screen reader is on (reading the choices aloud takes time).
  const [timersOn, setTimersOn] = useState(false);
  useEffect(() => {
    let setting = true;
    let reader = false;
    const update = () => setTimersOn(setting && !reader);
    void timedChoicesEnabled().then((on) => {
      setting = on;
      update();
    });
    AccessibilityInfo.isScreenReaderEnabled()
      .then((on) => {
        reader = on;
        update();
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', (on) => {
      reader = on;
      update();
    });
    return () => sub.remove();
  }, []);
  const [statPopup, setStatPopup] = useState<StatPopupData | null>(null);
  const [showChapters, setShowChapters] = useState(false);
  const [effect, setEffect] = useState<{ type: Effect; key: number }>({ type: 'none', key: 0 });
  const artVersion = useArtVersion();

  // Save this story's pictures and sounds on the phone so it plays offline next time.
  useEffect(() => {
    void RemoteArtService.downloadStory(storyId).catch(() => {});
  }, [storyId]);

  // ── sound ─────────────────────────────────────────────────────────────────
  const [muted, setMuted] = useState(false);
  // The outfit the reader is looking at in a wardrobe moment (null = the scene as normal).
  const [lookId, setLookId] = useState<string | null>(null);
  // Whether that outfit is open full screen. Closing it keeps the outfit selected.
  const [showLook, setShowLook] = useState(false);
  // Scenes whose full-screen character reveal the reader has already tapped past.
  const [revealsSeen, setRevealsSeen] = useState<string[]>([]);
  const bottomScroll = useRef<ScrollView>(null);
  const [bottomBox, setBottomBox] = useState(0);
  const [bottomContent, setBottomContent] = useState(0);
  const bottomOverflows = bottomContent > bottomBox + 1;
  // When a line and its choices don't fit, the portrait steps aside and the
  // text and buttons tighten, for that line only.
  const [denseFor, setDenseFor] = useState<string | null>(null);
  // The clock stops for good once the gem store opens, so nobody is rushed into paying.
  const [timerStoppedFor, setTimerStoppedFor] = useState<string | null>(null);
  const wardrobeSceneId = engine?.isWardrobeOpen() ? engine.getCurrentSceneId() : null;
  useEffect(() => {
    setLookId(null);
    setShowLook(false);
  }, [wardrobeSceneId]);
  useEffect(() => {
    void SoundService.enterStory(storyId);
    void SoundService.getSettings().then((s) => setMuted(s.muted));
    const unsubscribe = SoundService.subscribe((s) => setMuted(s.muted));
    return () => {
      unsubscribe();
      SoundService.leaveStory();
    };
  }, [storyId]);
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
      // Carry over gem choices bought before they were remembered per player,
      // so restarting or replaying never asks for them again.
      const saved = loaded.getState();
      const bought = [saved, ...Object.values(saved.chapterStarts ?? {})].flatMap((st) => st.gemChoices ?? []);
      if (bought.length) void UserDataService.rememberChoices(storyId, bought);
      setShowSummary(loaded.isCompleted() && loaded.isOnLastBeat());
      setLoading(false);

      // A sequel: did the reader finish the earlier part again since starting this one?
      if ((await loaded.checkEarlierStory()) === 'ask' && !cancelled) {
        const earlier = data.continues ? STORIES_BY_ID[data.continues.storyId]?.title ?? 'the earlier part' : 'the earlier part';
        Alert.alert(
          'New choices from Part 1',
          `You finished ${earlier} again since you started this story. Use your new choices here? This story will start again from the beginning, and your progress in it will be lost.`,
          [
            { text: 'Keep my progress', style: 'cancel', onPress: () => void loaded.declineEarlierUpdate() },
            {
              text: 'Use new choices',
              onPress: async () => {
                await loaded.acceptEarlierUpdate();
                setShowSummary(false);
                setShowTransition(true);
              },
            },
          ],
        );
      }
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

  const palette = useMemo(() => choicePalette(story?.transition?.colors?.primary), [story]);

  // Music and ambience follow the scene and its background.
  const soundScene = engine?.getCurrentSceneId();
  const soundBackground = engine?.getCurrentBackground();
  useEffect(() => {
    if (soundScene && soundBackground) SoundService.update(storyId, soundScene, soundBackground);
  }, [storyId, soundScene, soundBackground, artVersion]);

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
        if (isGemChoice(choice) && UserDataService.ownsChoice(storyId, scene.id, choiceId)) {
          // Bought in an earlier playthrough: free this time.
          engine.choose(choiceId, { paid: true });
        } else if (isGemChoice(choice)) {
          const cost = choice.gemCost ?? 0;
          if (UserDataService.getUserData().gems < cost) {
            Alert.alert('Not enough gems', `This choice costs ${cost} gems. You have ${UserDataService.getUserData().gems}.`, [
              { text: 'Get more gems', onPress: onGemPurchase },
              { text: 'Cancel', style: 'cancel' },
            ]);
            return;
          }
          const paid = await UserDataService.buyChoice({ cost, storyId, sceneId: scene.id, choiceId });
          if (!paid) {
            Alert.alert('Something went wrong', 'Your gems were not spent. Please try again.');
            return;
          }
          engine.choose(choiceId, { paid: true });
        } else {
          engine.choose(choiceId);
        }
        setStatPopup(popupFor(story, before, engine.getStats(), choice.statCost?.stat));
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

  // Time ran out on a timed choice: take a random free choice for the reader
  // (never one that costs gems or needs a stat).
  const handleTimeout = useCallback(() => {
    if (!engine) return;
    const free = engine.getAvailableChoices().filter((c) => !isGemChoice(c) && !c.statRequirement && !c.statCost);
    if (!free.length) return;
    const pick = free[Math.floor(Math.random() * free.length)];
    void handleChoice(pick.id);
  }, [engine, handleChoice]);

  const handleWear = useCallback(
    async (outfitId: string) => {
      if (!engine || !story || busy) return;
      const scene = engine.getCurrentScene();
      const wardrobe = scene.wardrobe;
      const option = wardrobe?.options.find((o) => o.outfitId === outfitId);
      if (!wardrobe || !option) return;
      const before = engine.getStats();
      const cost = option.gemCost ?? 0;
      setBusy(true);
      try {
        if (cost > 0 && UserDataService.ownsOutfit(story.id, wardrobe.character, outfitId)) {
          engine.chooseOutfit(outfitId, { paid: true });
        } else if (cost > 0) {
          if (UserDataService.getUserData().gems < cost) {
            onGemPurchase?.();
            return;
          }
          const bought = await UserDataService.buyOutfit({ storyId: story.id, sceneId: scene.id, characterId: wardrobe.character, outfitId, cost });
          if (!bought) {
            Alert.alert('Something went wrong', 'Your gems were not spent. Please try again.');
            return;
          }
          engine.chooseOutfit(outfitId, { paid: true, boughtNow: true });
        } else {
          engine.chooseOutfit(outfitId);
        }
        setStatPopup(popupFor(story, before, engine.getStats()));
        void ContinuePlayingService.refresh();
      } catch (e) {
        if (e instanceof OutfitNotPaidError) return;
        Alert.alert('Error', e instanceof Error ? e.message : 'Could not change outfit');
      } finally {
        setBusy(false);
      }
    },
    [engine, story, busy, onGemPurchase],
  );

  const handleReplayChapter = useCallback(
    async (n: number) => {
      if (!engine) return;
      engine.replayChapter(n);
      setShowChapters(false);
      setShowSummary(false);
      setShowTransition(true);
      await ContinuePlayingService.refresh();
    },
    [engine],
  );

  const chapterSheet = engine && story && (
    <ChapterSelectSheet
      visible={showChapters}
      storyTitle={story.title}
      chapters={engine.getChapterProgress()}
      onReplay={handleReplayChapter}
      onClose={() => setShowChapters(false)}
    />
  );

  const handleRestart = useCallback(async () => {
    if (!engine) return;
    engine.restart();
    // A sequel started before Part 1 was finished picks up Part 1 now.
    await engine.applyCarryOver();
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
          onChapters={() => setShowChapters(true)}
          onExit={onExit}
        >
          {chapterSheet}
        </EndingSummaryScreen>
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
        onChapters={() => setShowChapters(true)}
        onExit={onExit}
      >
        {chapterSheet}
      </EndingSummaryScreen>
    );
  }

  const scene = engine.getCurrentScene();
  const beat = engine.getCurrentBeat();
  const stats = engine.getStats();
  const speaker = beat.type === 'dialogue' ? engine.getSpeaker(beat.speakerId) : undefined;
  const face = speaker ? getFace(story.id, speaker.artId ?? speaker.id, beat.expression, engine.getOutfit(speaker.id)) : null;
  const missingArt = speaker && (!face || face.missing) ? face?.expectedPath ?? `assets/stories/${story.id}/characters/${speaker.artId ?? speaker.id}/${beat.expression ?? 'normal'}.png` : background.missing ? background.expectedPath : undefined;
  const showWardrobe = engine.isWardrobeOpen();
  const showChoices = engine.shouldShowChoices() || showWardrobe;
  const dense = showChoices && denseFor === beatKey;
  const timer = timersOn && !showWardrobe ? scene.timer : undefined;
  const wardrobe = engine.getWardrobe();
  const wardrobeCards: WardrobeCard[] =
    showWardrobe && wardrobe
      ? wardrobe.options.map((o) => {
          const who = story.characters[wardrobe.character];
          const def = who?.outfits?.[o.outfitId];
          const artId = who?.artId ?? wardrobe.character;
          const art = o.outfitId === 'default' ? getFace(story.id, artId, 'normal') : getFace(story.id, artId, 'normal', o.outfitId);
          return {
            outfitId: o.outfitId,
            name: def?.name ?? 'Usual look',
            description: def?.description,
            gemCost: o.gemCost ?? 0,
            owned: (o.gemCost ?? 0) > 0 && UserDataService.ownsOutfit(story.id, wardrobe.character, o.outfitId),
            preview: art && !(o.outfitId !== 'default' && art.missing) ? art.source : null,
            full: getFullLook(story.id, artId, o.outfitId),
          };
        })
      : [];
  const lookCard = showWardrobe && showLook ? wardrobeCards.find((c) => c.outfitId === lookId) ?? null : null;
  const canGoBack = engine.canGoBack();
  const pov = engine.getPov();
  const povFace = pov ? getFace(story.id, pov.artId ?? pov.id, 'normal', engine.getOutfit(pov.id)) : null;
  const showPovCard = !showTransition && engine.needsPovIntro() && !!pov;
  // A full-screen, head-to-toe look before the scene starts (e.g. the bride before the wedding chapter).
  const reveal = scene.reveal;
  const revealWho = reveal ? story.characters[reveal.character] : undefined;
  const revealCard: WardrobeCard | null = (() => {
    if (!reveal || !revealWho) return null;
    const artId = revealWho.artId ?? revealWho.id;
    const full = getFullLook(story.id, artId, reveal.outfit);
    const waistUp = getFace(story.id, artId, 'normal', reveal.outfit && reveal.outfit !== 'default' ? reveal.outfit : undefined);
    const preview = waistUp && !waistUp.missing ? waistUp.source : null;
    if (!full && !preview) return null; // no art yet: skip quietly
    return { outfitId: reveal.outfit ?? 'default', name: reveal.caption, gemCost: 0, owned: true, preview, full };
  })();
  const showReveal =
    !!revealCard && !showTransition && !showPovCard && engine.isAtSceneStart() && !revealsSeen.includes(scene.id);
  const chapter = engine.getChapter();
  const isYou = !!speaker && speaker.id === pov?.id;
  const speakerColor = speaker ? (isYou ? palette.fill : characterColor(speaker.id, palette.fill)) : palette.fill;
  const endHint = engine.isOnLastBeat()
    ? scene.chapterEnd
      ? `Tap to finish Chapter ${chapter.number}`
      : scene.isEnding
        ? 'Tap to see how your story ended'
        : undefined
    : undefined;

  return (
    <ImageBackground source={background.source} style={[styles.background, { backgroundColor: theme.background }]} resizeMode="cover">
      {statPopup && <StatPopup data={statPopup} onComplete={() => setStatPopup(null)} />}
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
        {/* Simple alt text for the scene picture, read first by screen readers. */}
        <View accessible accessibilityRole="image" accessibilityLabel={`Scene: ${sceneAlt(engine.getCurrentBackground())}`} style={styles.srOnly} />
        <LinearGradient colors={['rgba(11,15,20,0.85)', 'rgba(11,15,20,0)']} style={styles.topShade} pointerEvents="none" />
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerSide}>
              <IconButton label="Close story" onPress={onExit}>
                <X size={20} color={onArt.title} strokeWidth={2.4} />
              </IconButton>
              {canGoBack && (
                <IconButton label="Previous line" onPress={() => engine.goBack()}>
                  <ArrowLeft size={20} color={onArt.title} strokeWidth={2.4} />
                </IconButton>
              )}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Chapter ${chapter.number}, ${chapter.title}. Open chapters`}
              onPress={() => setShowChapters(true)}
              style={styles.headerCenter}
            >
              <Text style={styles.storyTitle} numberOfLines={1}>
                {story.title}
              </Text>
              <View style={styles.chapterChip}>
                <ListOrdered size={13} color={onArt.body} strokeWidth={2.4} />
                <Text style={styles.chapterChipText} numberOfLines={1}>
                  Chapter {chapter.number} of {story.chapters.length}
                </Text>
              </View>
            </Pressable>

            <View style={[styles.headerSide, styles.headerRight]}>
              <IconButton label={muted ? 'Turn sound on' : 'Mute sound'} onPress={() => void SoundService.updateSettings({ muted: !muted })}>
                {muted ? (
                  <VolumeX size={18} color={onArt.title} strokeWidth={2.4} />
                ) : (
                  <Volume2 size={18} color={onArt.title} strokeWidth={2.4} />
                )}
              </IconButton>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${gemBalance} gems. Get more`}
                onPress={onGemPurchase}
                style={({ pressed }) => [styles.gemPill, { opacity: pressed ? 0.8 : 1 }]}
              >
                <Gem size={15} color={theme.premium} strokeWidth={2.4} />
                <Text style={styles.gemText}>{gemBalance}</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.subRow}>
            {pov && (
              <View style={styles.povPill}>
                <View style={[styles.povDot, { backgroundColor: theme.accent }]} />
                <Text style={styles.povText} numberOfLines={1}>
                  Playing as <Text style={styles.povName}>{pov.name}</Text>
                </Text>
              </View>
            )}
            {hudStats.length > 0 && (
              <View style={styles.statsRow}>
                {hudStats.map((def) => (
                  <View key={def.id} accessible accessibilityLabel={`${def.label} ${stats[def.id] ?? 0}`} style={styles.statChip}>
                    <StatIcon name={def.icon} size={14} color={def.color} />
                    <Text style={styles.statValue}>{stats[def.id] ?? 0}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.flexFill} />

        <LinearGradient colors={['rgba(11,15,20,0)', 'rgba(11,15,20,0.6)']} style={styles.bottomShade} pointerEvents="none" />
        <View style={styles.bottom}>
          {speaker && !dense && (
            <CharacterStage
              key={`${speaker.id}:${scene.id}:${beat.phone ? 'phone' : 'here'}`}
              name={speaker.name}
              image={face?.source}
              cutout={face?.cutout}
              color={speakerColor}
              side={isYou ? 'right' : 'left'}
              compact={showChoices}
              phone={beat.phone}
              alt={characterAlt(speaker.name, beat.expression)}
            />
          )}
          {/* The clock is pinned above the text, so scrolling can never hide it. */}
          {showChoices && timer ? (
            <ChoiceTimer key={scene.id} seconds={timer} onTimeout={handleTimeout} stopped={busy || timerStoppedFor === scene.id} small={dense} />
          ) : null}
          {/* A long line plus long choices can be taller than the screen: then the
              text and choices scroll, and open scrolled to the choices, so the
              last choice can never be pushed off screen. */}
          <ScrollView
            ref={bottomScroll}
            style={styles.bottomScroll}
            contentContainerStyle={styles.bottomScrollContent}
            scrollEnabled={bottomOverflows}
            showsVerticalScrollIndicator={bottomOverflows}
            onLayout={(e) => setBottomBox(e.nativeEvent.layout.height)}
            onContentSizeChange={(_w, h) => {
              setBottomContent(h);
              if (showChoices && !dense && bottomBox > 0 && h > bottomBox + 1) setDenseFor(beatKey);
              if (showChoices) bottomScroll.current?.scrollToEnd({ animated: false });
            }}
          >
          <DialogueBox
            key={beatKey}
            beat={beat}
            text={engine.getCurrentText()}
            speakerName={speaker?.name}
            isYou={isYou}
            color={speakerColor}
            missingArtPath={missingArt}
            hideHint={showChoices}
            hint={endHint}
            dense={dense}
            onNext={showChoices ? () => {} : handleNext}
          />
          {showWardrobe && wardrobe ? (
            <WardrobePicker
              key={scene.id}
              prompt={wardrobe.prompt}
              cards={wardrobeCards}
              gemBalance={gemBalance}
              palette={palette}
              busy={busy}
              selected={lookId}
              onSelect={(id) => {
                setLookId(id);
                setShowLook(true);
              }}
              onWear={handleWear}
              onGetGems={() => onGemPurchase?.()}
            />
          ) : showChoices && (
            <ChoiceList
              choices={engine.getAvailableChoices()}
              onChoose={handleChoice}
              gemBalance={gemBalance}
              isOwned={(c) => UserDataService.ownsChoice(storyId, scene.id, c.id)}
              stats={stats}
              statDefs={story.stats}
              onGemPurchasePress={() => {
                setTimerStoppedFor(scene.id);
                onGemPurchase?.();
              }}
              disabled={busy}
              palette={palette}
              dense={dense}
              key={`${scene.id}`}
            />
          )}
          </ScrollView>
        </View>
      </SafeAreaView>
      {chapterSheet}
      {showReveal && revealCard && (
        <LookOverlay
          card={revealCard}
          palette={palette}
          wearer=""
          background={background.source}
          mode="continue"
          onClose={() => setRevealsSeen((seen) => [...seen, scene.id])}
        />
      )}
      {lookCard && wardrobe && (
        <LookOverlay
          card={lookCard}
          palette={palette}
          wearer={story.characters[wardrobe.character]?.name ?? 'Your character'}
          background={background.source}
          onClose={() => setShowLook(false)}
        />
      )}
      {/* The opening curtain sits on top of everything, header included. */}
      {showTransition && (
        <Transition story={story} subtitle={`Chapter ${chapter.number}: ${chapter.title}`} onDone={() => setShowTransition(false)} />
      )}
    </ImageBackground>
  );
}

/**
 * An outfit, full screen: the whole screen blurs (the scene, the dialogue and
 * the picker are all behind it) and the look stands head to toe in the middle,
 * with a close button. Screen readers stay inside it until it's closed.
 */
function LookOverlay({
  card,
  palette,
  wearer,
  background,
  onClose,
  mode = 'close',
}: {
  card: WardrobeCard;
  palette: ReturnType<typeof choicePalette>;
  wearer: string;
  background: ImageSourcePropType;
  onClose: () => void;
  /** 'close': an X button (outfit picker). 'continue': tap anywhere to go on (scene reveal). */
  mode?: 'close' | 'continue';
}) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [fade]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]} accessibilityViewIsModal onAccessibilityEscape={onClose}>
      {/* Solid base first, so nothing behind can show through the blur's soft edges. */}
      <View style={[StyleSheet.absoluteFill, styles.lookBase]} />
      <Image source={background} blurRadius={24} resizeMode="cover" style={StyleSheet.absoluteFill} accessible={false} />
      <View style={[StyleSheet.absoluteFill, styles.lookTint]} />
      <SafeAreaView style={styles.safe}>
        {mode === 'close' ? (
          <View style={styles.lookTop}>
            <IconButton label="Close outfit view" onPress={onClose}>
              <X size={22} color={onArt.title} strokeWidth={2.4} />
            </IconButton>
          </View>
        ) : (
          <View style={styles.lookTopSpacer} />
        )}
        <LookStage card={card} palette={palette} wearer={wearer} />
        {card.description ? <Text style={styles.lookDescription}>{card.description}</Text> : null}
        {mode === 'continue' && (
          <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={onClose} style={styles.lookContinue}>
            <Text style={styles.lookContinueText}>Tap to continue</Text>
          </Pressable>
        )}
      </SafeAreaView>
      {mode === 'continue' && (
        // Tap anywhere to go on.
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} importantForAccessibility="no" />
      )}
    </Animated.View>
  );
}

function IconButton({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.75 : 1 }]}
    >
      {children}
    </Pressable>
  );
}

const glass = { backgroundColor: 'rgba(11, 15, 20, 0.62)', borderColor: 'rgba(255, 255, 255, 0.14)', borderWidth: 1 };

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loading: { textAlign: 'center', marginTop: 40, fontSize: 16 },
  background: { flex: 1 },
  overlay: { flex: 1 },
  flexFill: { flex: 1 },
  bottom: { flexShrink: 1 },
  bottomScroll: { flexGrow: 0, flexShrink: 1 },
  bottomScrollContent: { flexGrow: 1, justifyContent: 'flex-end' },
  srOnly: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  lookBase: { backgroundColor: '#0B0F14' },
  lookTint: { backgroundColor: 'rgba(11,15,20,0.4)' },
  lookTop: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 14, paddingTop: 6 },
  lookTopSpacer: { height: 30 },
  lookContinue: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 18, marginBottom: 14 },
  lookContinueText: { color: onArt.body, fontSize: 14, fontWeight: '700', letterSpacing: 0.6, opacity: 0.85 },
  lookDescription: { color: onArt.body, fontSize: 15, lineHeight: 21, textAlign: 'center', paddingHorizontal: 28, paddingBottom: 18, paddingTop: 6 },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 170 },
  bottomShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 320 },
  header: { paddingHorizontal: 14, paddingTop: 6, gap: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerSide: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 92 },
  headerRight: { justifyContent: 'flex-end' },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', ...glass },
  headerCenter: { flex: 1, alignItems: 'center', gap: 4 },
  storyTitle: { color: onArt.title, fontSize: 15, fontWeight: '800', letterSpacing: 0.1 },
  chapterChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, ...glass },
  chapterChipText: { color: onArt.body, fontSize: 12, fontWeight: '700' },
  gemPill: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 36, paddingHorizontal: 12, borderRadius: radius.pill, ...glass },
  gemText: { color: onArt.title, fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  subRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  povPill: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, height: 32, borderRadius: radius.pill, flexShrink: 1, ...glass },
  povDot: { width: 8, height: 8, borderRadius: 4 },
  povText: { color: onArt.body, fontSize: 13, fontWeight: '600', flexShrink: 1 },
  povName: { color: onArt.title, fontWeight: '800' },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, height: 32, borderRadius: radius.pill, ...glass },
  statChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 5 },
  statValue: { color: onArt.title, fontSize: 13, fontWeight: '800', minWidth: 10, fontVariant: ['tabular-nums'] },
});
