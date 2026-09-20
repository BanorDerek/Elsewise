// src/components/EndingSummaryScreen.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { EndingSummary, CharacterUnlock } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { Home, RotateCcw } from 'lucide-react-native';
import Svg, { Path, Circle, G, Defs, LinearGradient, Stop } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Props = {
  summary: EndingSummary;
  onRestart: () => void;
  onExit: () => void;
  storyTitle: string;
};

// ============ SVG STAT ICONS ============
const AncestralIcon = ({ size = 16, color = '#C9A66B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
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
    <Path d="M12 21 C12 21 4 16 4 9.5 C4 6 7 4 10 4.5 C11.5 4.8 12 5.5 12 5.5 C12 5.5 12.5 4.8 14 4.5 C17 4 20 6 20 9.5 C20 16 12 21 12 21Z" stroke={color} strokeWidth="1.5" fill="none" />
    <Path d="M12 8 L12 14 M9 11 L15 11" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Circle cx="12" cy="12" r="2" stroke={color} strokeWidth="1" fill={color} opacity="0.2" />
  </Svg>
);

const ProfessorIcon = ({ size = 16, color = '#E8C84A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 2 L14 8 L20 8 L15.5 12.5 L17.5 18.5 L12 14.5 L6.5 18.5 L8.5 12.5 L4 8 L10 8 L12 2Z" stroke={color} strokeWidth="1.5" fill="none" />
    <Circle cx="12" cy="10" r="1.5" fill={color} opacity="0.3" />
    <Path d="M12 5 L12 7 M12 13 L12 15" stroke={color} strokeWidth="0.8" opacity="0.4" />
  </Svg>
);

const AwakeningIcon = ({ size = 16, color = '#D4A5F5' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.3" />
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" />
    <Path d="M12 3 L12 6 M12 18 L12 21 M3 12 L6 12 M18 12 L21 12" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M5.5 5.5 L7.5 7.5 M16.5 16.5 L18.5 18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    <Path d="M18.5 5.5 L16.5 7.5 M7.5 16.5 L5.5 18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    <Circle cx="12" cy="12" r="2.5" stroke={color} strokeWidth="1.2" fill="none" />
    <Circle cx="12" cy="12" r="1" fill={color} opacity="0.6" />
  </Svg>
);

const PendantIcon = ({ size = 16, color = '#FF6B6B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" />
    <Path d="M12 3 L12 8 M12 16 L12 21" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M3 12 L8 12 M16 12 L21 12" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Circle cx="12" cy="12" r="2.5" stroke={color} strokeWidth="1.2" fill="none" />
    <Circle cx="12" cy="12" r="1" fill={color} opacity="0.4" />
  </Svg>
);

const SenatorIcon = ({ size = 16, color = '#FF4444' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Path d="M12 3 L12 6 M12 18 L12 21" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Circle cx="12" cy="10" r="3.5" stroke={color} strokeWidth="1.5" fill="none" />
    <Path d="M8.5 15 L15.5 15" stroke={color} strokeWidth="1.5" />
    <Path d="M10 14 L10 16 M14 14 L14 16" stroke={color} strokeWidth="0.8" opacity="0.5" />
  </Svg>
);

// ============ SVG CHARACTER UNLOCK ICONS ============
const CharacterIconMap: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  'tunde': ({ size = 28, color = '#4A90D9' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="10" r="5" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M4 22 C4 17 8 14 12 14 C16 14 20 17 20 22" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M9 10 L15 10 M12 7 L12 13" stroke={color} strokeWidth="1" opacity="0.5" />
    </Svg>
  ),
  'obi': ({ size = 28, color = '#D4A5F5' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M12 3 L12 8 M12 16 L12 21 M3 12 L8 12 M16 12 L21 12" stroke={color} strokeWidth="1.2" opacity="0.5" />
      <Path d="M6 6 L8.5 8.5 M15.5 15.5 L18 18" stroke={color} strokeWidth="0.8" opacity="0.3" />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.2" fill="none" />
    </Svg>
  ),
  'professor': ({ size = 28, color = '#E8C84A' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2 L14 8 L20 8 L15.5 12.5 L17.5 18.5 L12 14.5 L6.5 18.5 L8.5 12.5 L4 8 L10 8 L12 2Z" stroke={color} strokeWidth="1.5" fill="none" />
      <Circle cx="12" cy="10" r="1.5" fill={color} opacity="0.3" />
      <Path d="M8 8 L10 8 M14 8 L16 8" stroke={color} strokeWidth="0.6" opacity="0.3" />
    </Svg>
  ),
  'stranger': ({ size = 28, color = '#C9A66B' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="10" r="5" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M4 22 C4 17 8 14 12 14 C16 14 20 17 20 22" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M8 8 L10 10 M14 8 L16 10" stroke={color} strokeWidth="1.2" opacity="0.5" />
      <Path d="M11 11 L13 11" stroke={color} strokeWidth="0.8" opacity="0.3" />
    </Svg>
  ),
  'guardian': ({ size = 28, color = '#6FBF8B' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2 L3 7 L3 17 L12 22 L21 17 L21 7 L12 2Z" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M9 12 L11 14 L15 10" stroke={color} strokeWidth="1.5" fill="none" />
      <Circle cx="12" cy="12" r="1" fill={color} opacity="0.3" />
    </Svg>
  ),
  'senator': ({ size = 28, color = '#FF4444' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="10" r="5" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M4 22 C4 17 8 14 12 14 C16 14 20 17 20 22" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M9 8 L15 8" stroke={color} strokeWidth="1.2" opacity="0.5" />
      <Path d="M10 10 L14 10" stroke={color} strokeWidth="0.8" opacity="0.3" />
    </Svg>
  ),
  'journalist': ({ size = 28, color = '#4A90D9' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 4 L20 4 L20 20 L4 20 L4 4Z" stroke={color} strokeWidth="1.5" fill="none" />
      <Path d="M8 8 L16 8 M8 12 L14 12 M8 16 L12 16" stroke={color} strokeWidth="1" opacity="0.5" />
      <Path d="M18 8 L18 16" stroke={color} strokeWidth="0.8" opacity="0.3" />
    </Svg>
  ),
};

// Default character icon if not found
const DefaultCharacterIcon = ({ size = 28, color = '#C9A66B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" fill="none" opacity="0.3" />
    <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.5" fill="none" />
    <Path d="M12 2 L12 6 M12 18 L12 22 M2 12 L6 12 M18 12 L22 12" stroke={color} strokeWidth="1" opacity="0.4" />
  </Svg>
);

// ============ STAT BAR COMPONENT ============
const StatBar: React.FC<{ 
  label: string; 
  value: number; 
  max?: number; 
  color?: string;
  theme: any;
  icon: React.ReactNode;
}> = ({ label, value, max = 5, color, theme, icon }) => {
  const fillWidth = Math.min(Math.max((value / max) * 100, 0), 100);
  
  return (
    <View style={styles.statRow}>
      <View style={styles.statIconContainer}>
        {icon}
      </View>
      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</Text>
      <View style={[styles.statBarContainer, { backgroundColor: theme.surfaceElevated }]}>
        <View style={[styles.statBarFill, { width: `${fillWidth}%`, backgroundColor: color || theme.accent }]} />
      </View>
      <Text style={[styles.statValue, { color: theme.textPrimary }]}>{value}</Text>
    </View>
  );
};

// ============ CHARACTER CARD ============
const CharacterCard: React.FC<{ character: CharacterUnlock; theme: any }> = ({ character, theme }) => {
  // Get the appropriate icon component based on character ID
  const IconComponent = CharacterIconMap[character.id] || DefaultCharacterIcon;
  const iconColor = theme.accent;

  return (
    <View style={[styles.characterCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.characterIconContainer, { backgroundColor: theme.accentSoft }]}>
        <IconComponent size={32} color={iconColor} />
      </View>
      <View style={styles.characterInfo}>
        <Text style={[styles.characterName, { color: theme.textPrimary }]}>{character.name}</Text>
        <Text style={[styles.characterDescription, { color: theme.textMuted }]}>{character.description}</Text>
      </View>
      <View style={[styles.characterBadge, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
        <Text style={[styles.characterBadgeText, { color: theme.accent }]}>UNLOCKED</Text>
      </View>
    </View>
  );
};

// ============ PATH BADGE ============
const PathBadge: React.FC<{ pathName: string; color: string }> = ({ pathName, color }) => {
  return (
    <View style={[styles.pathBadge, { backgroundColor: color + '20', borderColor: color }]}>
      <Text style={[styles.pathBadgeText, { color }]}>{pathName}</Text>
    </View>
  );
};

// ============ MAIN COMPONENT ============
export default function EndingSummaryScreen({ summary, onRestart, onExit, storyTitle }: Props) {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const statsFade = useRef(new Animated.Value(0)).current;
  const charsFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(statsFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(charsFade, {
        toValue: 1,
        duration: 400,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const hasUnlockedCharacters = summary.unlockedCharacters.length > 0;
  const isDarkMode = theme.background === '#15111C';

  return (
    <ImageBackground
      source={require('../../assets/backgrounds/ikoyi_bedroom_night.png')}
      style={[styles.background, { backgroundColor: theme.background }]}
      resizeMode="cover"
      imageStyle={{ opacity: isDarkMode ? 0.4 : 0.15 }}
    >
      <View style={[styles.overlay, { backgroundColor: theme.background + 'CC' }]} />
      
      <SafeAreaView style={styles.safe}>
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.chapterTitle, { color: theme.textMuted }]}>CHAPTER 1 COMPLETE</Text>
              <Text style={[styles.storyTitle, { color: theme.textPrimary }]}>{storyTitle}</Text>
              <View style={[styles.divider, { backgroundColor: theme.accent + '4D' }]} />
            </View>

            {/* Path Summary */}
            <View style={[styles.pathContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <PathBadge pathName={summary.pathName} color={theme.accent} />
              <Text style={[styles.pathDescription, { color: theme.textSecondary }]}>{summary.pathDescription}</Text>
            </View>

            {/* Stats Section */}
            <Animated.View style={[styles.section, { opacity: statsFade }]}>
              <Text style={[styles.sectionTitle, { color: theme.accent }]}>✦ STATS EARNED</Text>
              <View style={[styles.statsContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <StatBar 
                  label="Ancestral Bond" 
                  value={summary.stats.ancestralBond || 0} 
                  color={theme.accent} 
                  theme={theme}
                  icon={<AncestralIcon size={16} color={theme.accent} />}
                />
                <StatBar 
                  label="Trust: Tunde" 
                  value={summary.stats.trustTunde || 0} 
                  color="#4A90D9" 
                  theme={theme}
                  icon={<TrustIcon size={16} color="#4A90D9" />}
                />
                <StatBar 
                  label="Trust: Professor" 
                  value={summary.stats.professorTrust || 0} 
                  color="#E8C84A" 
                  theme={theme}
                  icon={<ProfessorIcon size={16} color="#E8C84A" />}
                />
                <StatBar 
                  label="Awakening Level" 
                  value={summary.stats.awakeningLevel || 0} 
                  color="#D4A5F5" 
                  theme={theme}
                  icon={<AwakeningIcon size={16} color="#D4A5F5" />}
                />
                <StatBar 
                  label="Pendant Knowledge" 
                  value={summary.stats.pendantKnowledge || 0} 
                  color="#FF6B6B" 
                  theme={theme}
                  icon={<PendantIcon size={16} color="#FF6B6B" />}
                />
                <StatBar 
                  label="Senator Suspicion" 
                  value={summary.stats.senatorSuspicion || 0} 
                  color="#FF4444" 
                  theme={theme}
                  icon={<SenatorIcon size={16} color="#FF4444" />}
                />
              </View>
            </Animated.View>

            {/* Characters Unlocked Section */}
            <Animated.View style={[styles.section, { opacity: charsFade }]}>
              <Text style={[styles.sectionTitle, { color: theme.accent }]}>
                {hasUnlockedCharacters ? `✦ CHARACTERS UNLOCKED (${summary.unlockedCharacters.length})` : '✦ NO NEW CHARACTERS'}
              </Text>
              
              {hasUnlockedCharacters ? (
                summary.unlockedCharacters.map((character) => (
                  <CharacterCard key={character.id} character={character} theme={theme} />
                ))
              ) : (
                <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                  <Text style={[styles.emptyStateText, { color: theme.textMuted }]}>
                    No new characters unlocked this chapter.
                  </Text>
                  <Text style={[styles.emptyStateSubtext, { color: theme.textMuted + '80' }]}>
                    Make different choices next time to meet new people.
                  </Text>
                </View>
              )}
            </Animated.View>

            {/* Choices Made */}
            <Animated.View style={[styles.section, { opacity: charsFade }]}>
              <Text style={[styles.sectionTitle, { color: theme.accent }]}>✦ CHOICES MADE</Text>
              <View style={[styles.choicesContainer, { backgroundColor: theme.surface }]}>
                {summary.choicesMade.map((choice, index) => (
                  <View key={index} style={[styles.choiceRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.choiceNumber, { color: theme.textMuted }]}>{index + 1}.</Text>
                    <Text style={[styles.choiceText, { color: theme.textSecondary }]}>{choice.choiceText}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={[styles.restartButton, { backgroundColor: theme.accent }]}
                onPress={onRestart}
                activeOpacity={0.7}
              >
                <RotateCcw size={16} color={theme.background} strokeWidth={2.2} />
                <Text style={[styles.restartButtonText, { color: theme.background }]}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.exitButton, { borderColor: theme.border, backgroundColor: theme.surface }]}
                onPress={onExit}
                activeOpacity={0.7}
              >
                <Home size={16} color={theme.textSecondary} strokeWidth={2.2} />
                <Text style={[styles.exitButtonText, { color: theme.textSecondary }]}>Home</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  safe: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  scrollContent: { paddingBottom: 40, flexGrow: 1 },
  header: { alignItems: 'center', marginBottom: 20 },
  chapterTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  storyTitle: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'center',
  },
  divider: {
    width: 60,
    height: 2,
    marginTop: 12,
    borderRadius: 1,
  },
  pathContainer: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  pathBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  pathBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  pathDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  statsContainer: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  statIconContainer: {
    width: 24,
    alignItems: 'center',
    marginRight: 6,
  },
  statLabel: {
    fontSize: 13,
    width: SCREEN_WIDTH * 0.32,
  },
  statBarContainer: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
    width: 24,
    textAlign: 'right',
  },
  characterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  characterIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  characterInfo: { flex: 1 },
  characterName: {
    fontSize: 15,
    fontWeight: '600',
  },
  characterDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  characterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 0.5,
  },
  characterBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyState: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 13,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  choicesContainer: {
    borderRadius: 12,
    padding: 12,
  },
  choiceRow: {
    flexDirection: 'row',
    paddingVertical: 4,
    borderBottomWidth: 0.5,
  },
  choiceNumber: {
    fontSize: 12,
    fontWeight: '600',
    width: 28,
  },
  choiceText: {
    fontSize: 13,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  restartButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  restartButtonText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  exitButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
  },
  exitButtonText: {
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});