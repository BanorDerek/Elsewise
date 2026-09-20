// src/screens/StoryScreen.tsx
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ImageBackground, Animated, Easing, Alert } from 'react-native';
import { StoryEngine } from '../engine/StoryEngine';
import { Story } from '../engine/types';
import { getBackground } from '../assets/backgrounds';
import { getFace } from '../assets/faces';
import DialogueBox from '../components/DialogueBox';
import ChoiceList from '../components/ChoiceList';
import EndingSummaryScreen from '../components/EndingSummaryScreen';
import StatPopup, { StatPopupData } from '../components/StatPopup';
import { VortexTransition, BloodTransition, DreamTransition, FadeTransition } from '../components/transitions';
import { bloodOfOrisha, getStrangerDialogue } from '../stories/bloodOfOrisha';
import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import ContinuePlayingService from '../services/ContinuePlayingService';
import { StoryAccessChecker, StoryAccessStatus } from '../utils/StoryAccessChecker';
import { useTheme } from '../context/ThemeContext';
import { Gem, ArrowLeft, X } from 'lucide-react-native';
import Svg, { Path, Circle, G, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const STORY_MAP: Record<string, typeof bloodOfOrisha> = {
  [bloodOfOrisha.id]: bloodOfOrisha,
};

type Props = {
  storyId: string;
  onExit: () => void;
  onGemPurchase?: () => void;
};

// ============ STATS THAT SHOULD NEVER SHOW POPUPS ============
const HIDDEN_STATS = [
  'answeredCall',
  'pathChoice',
  'hasStrangerCard',
  'toldTundeAboutCard',
];

// ============ SVG ICONS FOR STATS ============
const AncestralBondIcon = ({ size = 16, color = '#C9A66B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="ancestralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#F5D9A0" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.5" />
    <Path d="M12 2 L12 8 M12 16 L12 22" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M2 12 L8 12 M16 12 L22 12" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M5 5 L9 9 M15 15 L19 19" stroke={color} strokeWidth="1.2" opacity="0.4" />
    <Path d="M19 5 L15 9 M9 15 L5 19" stroke={color} strokeWidth="1.2" opacity="0.4" />
    <Circle cx="12" cy="12" r="3" fill={color} opacity="0.3" />
    <Circle cx="12" cy="12" r="1" fill={color} />
  </Svg>
);

const TrustIcon = ({ size = 16, color = '#4A90D9' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="trustGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#6BB5FF" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Path d="M12 21 C12 21 4 16 4 9.5 C4 6 7 4 10 4.5 C11.5 4.8 12 5.5 12 5.5 C12 5.5 12.5 4.8 14 4.5 C17 4 20 6 20 9.5 C20 16 12 21 12 21Z" stroke={color} strokeWidth="1.5" fill="none" />
    <Path d="M12 8 L12 14 M9 11 L15 11" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M8 7 L10 9 M14 15 L16 17" stroke={color} strokeWidth="0.8" opacity="0.3" />
    <Circle cx="12" cy="12" r="2" stroke={color} strokeWidth="1" fill={color} opacity="0.2" />
  </Svg>
);

const ProfessorTrustIcon = ({ size = 16, color = '#E8C84A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="profGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#F5E07A" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Path d="M12 2 L14 8 L20 8 L15.5 12.5 L17.5 18.5 L12 14.5 L6.5 18.5 L8.5 12.5 L4 8 L10 8 L12 2Z" stroke={color} strokeWidth="1.5" fill="none" />
    <Circle cx="12" cy="10" r="1.5" fill={color} opacity="0.3" />
    <Path d="M12 5 L12 7 M12 13 L12 15" stroke={color} strokeWidth="0.8" opacity="0.4" />
    <Path d="M8.5 9 L10.5 9 M13.5 9 L15.5 9" stroke={color} strokeWidth="0.6" opacity="0.3" />
  </Svg>
);

const AwakeningIcon = ({ size = 16, color = '#D4A5F5' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="awakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#E8C4FF" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.3" />
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" />
    <Path d="M12 3 L12 6 M12 18 L12 21 M3 12 L6 12 M18 12 L21 12" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M5.5 5.5 L7.5 7.5 M16.5 16.5 L18.5 18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    <Path d="M18.5 5.5 L16.5 7.5 M7.5 16.5 L5.5 18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    <Circle cx="12" cy="12" r="2.5" stroke={color} strokeWidth="1.2" fill="none" />
    <Circle cx="12" cy="12" r="1" fill={color} opacity="0.6" />
    <Path d="M12 9 L12 11 M12 13 L12 15" stroke={color} strokeWidth="0.6" opacity="0.4" />
  </Svg>
);

// ============ EFFECT COMPONENTS ============
const FlashEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(1);
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.ease,
      }).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          opacity,
        },
      ]}
    />
  );
};

const GlitchEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(1);
      
      const glitchSequence = Animated.sequence([
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 12,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -6,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: -10,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 4,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 6,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -3,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: -4,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 2,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 0,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
      ]);

      Animated.parallel([
        glitchSequence,
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          delay: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.15)',
          transform: [{ translateX }, { translateY }],
          opacity,
        },
      ]}
    />
  );
};

const ShakeEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      shakeAnim.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0.5,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -0.5,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 60,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  const translateX = shakeAnim.interpolate({
    inputRange: [-1, -0.5, 0, 0.5, 1],
    outputRange: [-10, -5, 0, 5, 10],
  });

  const translateY = shakeAnim.interpolate({
    inputRange: [-1, -0.5, 0, 0.5, 1],
    outputRange: [5, 2, 0, -2, -5],
  });

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.08)',
          transform: [{ translateX }, { translateY }],
        },
      ]}
    />
  );
};

const PulseEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(0.5);
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.03,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.97,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(201, 166, 107, 0.08)',
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
};

const FadeEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          opacity,
        },
      ]}
    />
  );
};

// ============ MAIN COMPONENT ============
export default function StoryScreen({ storyId, onExit, onGemPurchase }: Props) {
  console.log('StoryScreen rendered with onGemPurchase:', !!onGemPurchase);
  // ALL HOOKS MUST BE CALLED AT THE TOP LEVEL, BEFORE ANY CONDITIONAL RETURNS
  const { theme } = useTheme();
  const [story, setStory] = useState<Story | null>(STORY_MAP[storyId] ?? null);
  const [engine, setEngine] = useState<StoryEngine | null>(null);
  const [, forceRender] = useState(0);
  const [activeEffect, setActiveEffect] = useState<'flash' | 'glitch' | 'shake' | 'pulse' | 'fade' | 'none'>('none');
  const [effectKey, setEffectKey] = useState(0);
  const [showTransition, setShowTransition] = useState(true);
  const [showEndingSummary, setShowEndingSummary] = useState(false);
  const [gemBalance, setGemBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [storyAccess, setStoryAccess] = useState<StoryAccessStatus | null>(null);
  const [statPopup, setStatPopup] = useState<StatPopupData | null>(null);
  const [currentStats, setCurrentStats] = useState<Record<string, number>>({});
  const [displayStats, setDisplayStats] = useState<Record<string, number>>({
    ancestralBond: 0,
    trustTunde: 0,
    professorTrust: 0,
    awakeningLevel: 0,
    pendantKnowledge: 0,
  });

  // Helper function to update display stats
  const updateDisplayStats = (stats: Record<string, number>) => {
    setDisplayStats({
      ancestralBond: stats.ancestralBond || 0,
      trustTunde: stats.trustTunde || 0,
      professorTrust: stats.professorTrust || 0,
      awakeningLevel: stats.awakeningLevel || 0,
      pendantKnowledge: stats.pendantKnowledge || 0,
    });
  };

  // Initialize services and load story
  useEffect(() => {
    const initializeStory = async () => {
      setIsLoading(true);
      
      await StoryStorageService.initialize();
      await UserDataService.initialize();
      
      const userData = UserDataService.getUserData();
      if (userData) {
        setGemBalance(userData.gems);
      }
      
      const access = await StoryAccessChecker.checkAccess(storyId);
      setStoryAccess(access.status);
      
      if (!access.canPlay) {
        Alert.alert(
          'Cannot Play Story',
          access.reason,
          [{ text: 'OK', onPress: onExit }]
        );
        setIsLoading(false);
        return;
      }
      
      let storyData: Story | null = STORY_MAP[storyId] ?? null;
      
      if (!StoryStorageService.isBundleStory(storyId)) {
        const downloaded = await StoryStorageService.loadDownloadedStory(storyId);
        if (downloaded) {
          storyData = downloaded.storyData;
        }
      }
      
      if (!storyData) {
        Alert.alert(
          'Error',
          'Could not load story content.',
          [{ text: 'OK', onPress: onExit }]
        );
        setIsLoading(false);
        return;
      }
      
      setStory(storyData);
      
      let unsubscribe = () => {};
      StoryEngine.load(storyData).then((loadedEngine) => {
        setEngine(loadedEngine);
        unsubscribe = loadedEngine.subscribe(() => {
          forceRender((n) => n + 1);
          if (loadedEngine.isCompleted()) {
            setShowEndingSummary(true);
          }
          const stats = loadedEngine.getStats();
          setCurrentStats(stats);
          updateDisplayStats(stats);
        });
        const stats = loadedEngine.getStats();
        setCurrentStats(stats);
        updateDisplayStats(stats);
        setIsLoading(false);
      });
      
      return () => unsubscribe();
    };
    
    initializeStory();
  }, [storyId]);

  // Update gem balance
  useEffect(() => {
    if (!engine) return;
    
    const updateGems = async () => {
      const userData = UserDataService.getUserData();
      if (userData) {
        setGemBalance(userData.gems);
      }
    };
    updateGems();
  }, [engine, forceRender]);

  // Trigger effects when beat changes
  useEffect(() => {
    if (!engine) return;
    
    try {
      const beat = engine.getCurrentBeat();
      if (beat.effect && beat.effect !== 'none') {
        setActiveEffect(beat.effect);
        setEffectKey(prev => prev + 1);
        const timer = setTimeout(() => {
          setActiveEffect('none');
        }, 600);
        return () => clearTimeout(timer);
      } else {
        setActiveEffect('none');
      }
    } catch (e) {
      // Beat might not be available yet
    }
  }, [engine, forceRender]);

  // ============ CHECK FOR STAT CHANGES ============
  useEffect(() => {
    if (!engine) return;
    
    try {
      const beat = engine.getCurrentBeat();
      if (beat.statChange && beat.statChange.value !== 0) {
        if (!HIDDEN_STATS.includes(beat.statChange.stat)) {
          setStatPopup({
            stat: beat.statChange.stat,
            value: beat.statChange.value,
            icon: beat.statChange.icon,
            color: beat.statChange.color,
          });
        }
        const stats = engine.getStats();
        setCurrentStats(stats);
        updateDisplayStats(stats);
      }
    } catch (e) {
      // Beat might not be available yet
    }
  }, [engine, forceRender]);

  const handleTransitionComplete = () => {
    setShowTransition(false);
  };

  const renderTransition = () => {
    if (!story) return null;
    const config = story.transition || { type: 'vortex' };
    
    switch (config.type) {
      case 'blood':
        return (
          <BloodTransition
            onComplete={handleTransitionComplete}
            duration={config.duration || 2500}
            colors={config.colors}
            title={config.title || story.title}
            subtitle={config.subtitle || story.tagline || ''}
          />
        );
      case 'dream':
        return (
          <DreamTransition
            onComplete={handleTransitionComplete}
            duration={config.duration || 2500}
            colors={config.colors}
            title={config.title || story.title}
            subtitle={config.subtitle || story.tagline || ''}
          />
        );
      case 'fade':
        return (
          <FadeTransition
            onComplete={handleTransitionComplete}
            duration={config.duration || 2000}
            colors={config.colors}
            title={config.title || story.title}
            subtitle={config.subtitle || story.tagline || ''}
          />
        );
      case 'vortex':
      default:
        return (
          <VortexTransition
            onComplete={handleTransitionComplete}
            duration={config.duration || 2200}
            colors={config.colors}
            title={config.title || story.title}
            subtitle={config.subtitle || story.tagline || ''}
          />
        );
    }
  };

  const handleEndingRestart = async () => {
    if (engine) {
      await UserDataService.restartStory(storyId);
      engine.restart();
      setShowEndingSummary(false);
      setShowTransition(true);
      const stats = engine.getStats();
      setCurrentStats(stats);
      updateDisplayStats(stats);
      // Refresh continue entries after restart
      await ContinuePlayingService.refresh();
    }
  };

  const handleEndingExit = () => {
    setShowEndingSummary(false);
    onExit();
  };

  // ============ HANDLE CHOICE ============
  const handleChoice = async (choiceId: string) => {
    if (!engine) return;
    
    try {
      const scene = engine.getCurrentScene();
      const choice = scene.choices?.find(c => c.id === choiceId);
      if (!choice) return;
      
      // Check if premium choice
      if (choice.premium && choice.gemCost) {
        const userData = UserDataService.getUserData();
        const currentGems = userData?.gems ?? 0;
        
        if (currentGems < choice.gemCost) {
          Alert.alert(
            '💎 Out of Gems',
            `You need ${choice.gemCost} gems for this choice. You have ${currentGems}.`,
            [
              { 
                text: 'Get More Gems', 
                onPress: () => {
                  // Navigate to gem purchase screen
                  console.log('Navigate to gem purchase');
                },
                style: 'default'
              },
              { text: 'Cancel', style: 'cancel' }
            ]
          );
          return;
        }
        
        const success = await UserDataService.spendGems(
          choice.gemCost,
          storyId,
          choiceId,
          choice.text
        );
        
        if (!success) {
          Alert.alert('Error', 'Failed to spend gems. Please try again.');
          return;
        }
        
        const updatedUserData = UserDataService.getUserData();
        if (updatedUserData) {
          setGemBalance(updatedUserData.gems);
        }
      }
      
      // Make the choice
      engine.choose(choiceId);
      
      // ============ REFRESH CONTINUE PLAYING ============
      // After making a choice, refresh the continue entries
      await ContinuePlayingService.refresh();
      
      // Show stat popup
      if (choice.effects) {
        const entries = Object.entries(choice.effects);
        const nonZero = entries.find(
          ([stat, value]) => value !== 0 && !HIDDEN_STATS.includes(stat)
        );
        if (nonZero) {
          const [stat, value] = nonZero;
          setStatPopup({
            stat,
            value,
          });
        }
        const stats = engine.getStats();
        setCurrentStats(stats);
        updateDisplayStats(stats);
      }
      
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to make choice');
    }
  };

  // ============ CONDITIONAL RETURNS (after all Hooks) ============
  
  // Show ending summary if completed
  if (showEndingSummary && engine && story) {
    const summary = engine.getEndingSummary();
    if (summary) {
      return (
        <EndingSummaryScreen
          summary={summary}
          onRestart={handleEndingRestart}
          onExit={handleEndingExit}
          storyTitle={story.title}
        />
      );
    }
  }

  // Show loading state
  if (isLoading || !engine || !story) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <Text style={[styles.loading, { color: theme.textPrimary }]}>Loading story...</Text>
      </SafeAreaView>
    );
  }

  // ============ RENDER MAIN CONTENT ============
  const scene = engine.getCurrentScene();
  const beat = engine.getCurrentBeat();
  const showChoices = engine.shouldShowChoices();
  const choices = engine.getAvailableChoices();
  const backgroundKey = engine.getCurrentBackground();
  const canGoBack = engine.canGoBack();

  // Resolve dynamic text for stranger dialogue
  let resolvedText = beat.text;
  if (beat.id === 'b3' && beat.text === '{{strangerDialogue}}') {
    const stats = engine.getStats();
    resolvedText = getStrangerDialogue(stats.pathChoice, stats.answeredCall);
  }

  const resolvedBeat = {
    ...beat,
    text: resolvedText,
  };

  const speaker = beat.type === 'dialogue' ? engine.getSpeaker(beat.speakerId) : undefined;
  const expressionKey = beat.expression ?? 'normal';
  const faceAssetKey = speaker?.expressions?.[expressionKey];
  const faceImage = getFace(faceAssetKey);

  const handleBack = () => {
    if (canGoBack) {
      engine.goBack();
    }
  };

  const backgroundImage = getBackground(backgroundKey);

  return (
    <ImageBackground source={backgroundImage} style={[styles.background, { backgroundColor: theme.background }]} resizeMode="cover">
      {/* Stat Popup */}
      {statPopup && <StatPopup data={statPopup} onComplete={() => setStatPopup(null)} />}

      {showTransition && renderTransition()}

      {activeEffect === 'flash' && <FlashEffect key={effectKey} active={true} />}
      {activeEffect === 'glitch' && <GlitchEffect key={effectKey} active={true} />}
      {activeEffect === 'shake' && <ShakeEffect key={effectKey} active={true} />}
      {activeEffect === 'pulse' && <PulseEffect key={effectKey} active={true} />}
      {activeEffect === 'fade' && <FadeEffect key={effectKey} active={true} />}

      <SafeAreaView style={styles.overlay}>
        <View style={[styles.headerContainer, { backgroundColor: theme.surface + 'E6' }]}>
          {/* Header Top Row */}
          <View style={styles.headerTopRow}>
            <View style={styles.headerLeft}>
              <TouchableOpacity onPress={onExit} style={[styles.headerButton, { borderColor: theme.border }]}>
                <X size={18} color={theme.textPrimary} strokeWidth={2} />
              </TouchableOpacity>
              {canGoBack && !scene.isEnding && (
                <TouchableOpacity onPress={handleBack} style={[styles.headerButton, styles.backButton, { borderColor: theme.border }]}>
                  <ArrowLeft size={18} color={theme.accent} strokeWidth={2} />
                </TouchableOpacity>
              )}
            </View>
            
            <View style={styles.headerCenter}>
              <Text style={[styles.storyTitle, { color: theme.textPrimary }]} numberOfLines={1}>{story.title}</Text>
            </View>
            
            <View style={styles.headerRight}>
              <View style={[styles.gemDisplay, { backgroundColor: theme.premiumSoft, borderColor: theme.border }]}>
                <Gem size={14} color={theme.premium} strokeWidth={2.2} />
                <Text style={[styles.gemBalance, { color: theme.premium }]}>{gemBalance}</Text>
              </View>
            </View>
          </View>

          {/* Stats Row inside header */}
          <View style={styles.statsRow}>
            <View style={styles.statChip}>
              <AncestralBondIcon size={15} color={theme.accent} />
              <Text style={[styles.statChipValue, { color: theme.accent }]}>{displayStats.ancestralBond || 0}</Text>
            </View>
            <View style={[styles.statChip, styles.statDivider]}>
              <TrustIcon size={15} color="#4A90D9" />
              <Text style={[styles.statChipValue, { color: '#4A90D9' }]}>{displayStats.trustTunde || 0}</Text>
            </View>
            <View style={[styles.statChip, styles.statDivider]}>
              <ProfessorTrustIcon size={15} color="#E8C84A" />
              <Text style={[styles.statChipValue, { color: '#E8C84A' }]}>{displayStats.professorTrust || 0}</Text>
            </View>
            <View style={[styles.statChip, styles.statDivider]}>
              <AwakeningIcon size={15} color="#D4A5F5" />
              <Text style={[styles.statChipValue, { color: '#D4A5F5' }]}>{displayStats.awakeningLevel || 0}</Text>
            </View>
          </View>
        </View>

        <View style={styles.flexFill} />

        {scene.isEnding ? (
          <View style={[styles.endingBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.endingLabel, { color: theme.accent }]}>— THE END —</Text>
            <Text style={[styles.endingText, { color: theme.textPrimary }]}>{resolvedBeat.text}</Text>
            <TouchableOpacity style={[styles.restartButton, { backgroundColor: theme.accent }]} onPress={() => {
              engine.restart();
              setShowEndingSummary(false);
              setShowTransition(true);
              const stats = engine.getStats();
              setCurrentStats(stats);
              updateDisplayStats(stats);
            }}>
              <Text style={[styles.restartText, { color: theme.background }]}>↻ Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onExit} style={{ marginTop: 12 }}>
              <Text style={[styles.exitText, { color: theme.accent }]}>Back to stories</Text>
            </TouchableOpacity>
          </View>
        ) : showChoices ? (
          <View>
            <DialogueBox beat={resolvedBeat} speakerName={speaker?.name} faceImage={faceImage} onNext={() => {}} />
            <ChoiceList 
              choices={choices} 
              onChoose={handleChoice}
              gemBalance={gemBalance}
              stats={currentStats}
              showGemCosts={true}
              onGemPurchasePress={onGemPurchase}
            />
          </View>
        ) : (
          <DialogueBox
            beat={resolvedBeat}
            speakerName={speaker?.name}
            faceImage={faceImage}
            onNext={() => engine.advance()}
          />
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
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