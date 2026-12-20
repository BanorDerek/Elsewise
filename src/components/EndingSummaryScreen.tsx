// src/components/EndingSummaryScreen.tsx
// End-of-chapter summary for any story: ending title, the story's own visible
// stats, unlocks earned, and every choice made along the way.
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  ImageBackground,
  ImageSourcePropType,
} from 'react-native';
import { EndingSummary, UnlockDef } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { ChevronRight, Home, RotateCcw } from 'lucide-react-native';
import StatIcon from './StatIcon';

type Props = {
  summary: EndingSummary;
  onRestart: () => void;
  onExit: () => void;
  storyTitle: string;
  chapterNumber: number;
  background: ImageSourcePropType;
  /** 'chapter': a chapter just finished and the story goes on. 'ending': the story is over. */
  mode?: 'chapter' | 'ending';
  /** Chapter mode: what the main button says, e.g. "Continue to Chapter 3". */
  continueLabel?: string;
  onContinue?: () => void;
};

const StatBar: React.FC<{
  label: string;
  value: number;
  max: number;
  color: string;
  theme: any;
  icon: React.ReactNode;
}> = ({ label, value, max, color, theme, icon }) => {
  const fillWidth = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <View style={styles.statRow}>
      <View style={styles.statIconContainer}>{icon}</View>
      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</Text>
      <View style={[styles.statBarContainer, { backgroundColor: theme.surfaceElevated }]}>
        <View style={[styles.statBarFill, { width: `${fillWidth}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.statValue, { color: theme.textPrimary }]}>{value}</Text>
    </View>
  );
};

const UnlockCard: React.FC<{ unlock: UnlockDef; theme: any }> = ({ unlock, theme }) => (
  <View style={[styles.characterCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
    <View style={[styles.characterIconContainer, { backgroundColor: theme.accentSoft }]}>
      <Text style={styles.unlockEmoji}>{unlock.icon ?? '✦'}</Text>
    </View>
    <View style={styles.characterInfo}>
      <Text style={[styles.characterName, { color: theme.textPrimary }]}>{unlock.name}</Text>
      <Text style={[styles.characterDescription, { color: theme.textMuted }]}>{unlock.description}</Text>
    </View>
    <View style={[styles.characterBadge, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
      <Text style={[styles.characterBadgeText, { color: theme.accent }]}>UNLOCKED</Text>
    </View>
  </View>
);

export default function EndingSummaryScreen({
  summary,
  onRestart,
  onExit,
  storyTitle,
  chapterNumber,
  background,
  mode = 'ending',
  continueLabel,
  onContinue,
}: Props) {
  const isChapter = mode === 'chapter';
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const statsFade = useRef(new Animated.Value(0)).current;
  const charsFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
      Animated.timing(statsFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(charsFade, { toValue: 1, duration: 400, delay: 200, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim, statsFade, charsFade]);

  const maxStat = Math.max(5, ...summary.stats.map((s) => s.value));
  const isDarkMode = theme.background === '#15111C';

  return (
    <ImageBackground
      source={background}
      style={[styles.background, { backgroundColor: theme.background }]}
      resizeMode="cover"
      imageStyle={{ opacity: isDarkMode ? 0.4 : 0.15 }}
    >
      <View style={[styles.overlay, { backgroundColor: theme.background + 'CC' }]} />
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <Text style={[styles.chapterTitle, { color: theme.textMuted }]}>
                {isChapter ? `CHAPTER ${chapterNumber} COMPLETE` : 'THE END'}
              </Text>
              <Text style={[styles.storyTitle, { color: theme.textPrimary }]}>{storyTitle}</Text>
              <View style={[styles.divider, { backgroundColor: theme.accent + '4D' }]} />
            </View>

            <View style={[styles.pathContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.pathBadge, { backgroundColor: theme.accent + '20', borderColor: theme.accent }]}>
                <Text style={[styles.pathBadgeText, { color: theme.accent }]}>{summary.title}</Text>
              </View>
              <Text style={[styles.pathDescription, { color: theme.textSecondary }]}>{summary.description}</Text>
              {summary.gemsSpent > 0 && (
                <Text style={[styles.pathDescription, { color: theme.premium, marginTop: 8 }]}>
                  💎 {summary.gemsSpent} gems spent on premium choices
                </Text>
              )}
            </View>

            {summary.stats.length > 0 && (
              <Animated.View style={[styles.section, { opacity: statsFade }]}>
                <Text style={[styles.sectionTitle, { color: theme.accent }]}>{isChapter ? '✦ WHERE YOU STAND' : '✦ FINAL STATS'}</Text>
                <View style={[styles.statsContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  {summary.stats.map(({ def, value }) => (
                    <StatBar
                      key={def.id}
                      label={def.label}
                      value={value}
                      max={maxStat}
                      color={def.color}
                      theme={theme}
                      icon={<StatIcon name={def.icon} size={16} color={def.color} />}
                    />
                  ))}
                </View>
              </Animated.View>
            )}

            <Animated.View style={[styles.section, { opacity: charsFade }]}>
              <Text style={[styles.sectionTitle, { color: theme.accent }]}>
                {summary.unlocked.length ? `✦ UNLOCKED (${summary.unlocked.length})` : '✦ NOTHING UNLOCKED'}
              </Text>
              {summary.unlocked.length ? (
                summary.unlocked.map((u) => <UnlockCard key={u.id} unlock={u} theme={theme} />)
              ) : (
                <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                  <Text style={[styles.emptyStateText, { color: theme.textMuted }]}>Nothing unlocked this chapter.</Text>
                  <Text style={[styles.emptyStateSubtext, { color: theme.textMuted + '80' }]}>
                    Make different choices next time to discover more.
                  </Text>
                </View>
              )}
            </Animated.View>

            <Animated.View style={[styles.section, { opacity: charsFade }]}>
              <Text style={[styles.sectionTitle, { color: theme.accent }]}>{isChapter ? '✦ CHOICES THIS CHAPTER' : '✦ EVERY CHOICE YOU MADE'}</Text>
              <View style={[styles.choicesContainer, { backgroundColor: theme.surface }]}>
                {summary.choicesMade.map((c, index) => (
                  <View key={`${c.sceneId}-${c.choiceId}`} style={[styles.choiceRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.choiceNumber, { color: theme.textMuted }]}>{index + 1}.</Text>
                    <Text style={[styles.choiceText, { color: theme.textSecondary }]}>{c.choiceText}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>

            <View style={styles.buttonContainer}>
              {isChapter && onContinue ? (
                <TouchableOpacity style={[styles.restartButton, { backgroundColor: theme.accent }]} onPress={onContinue} activeOpacity={0.7}>
                  <Text style={[styles.restartButtonText, { color: theme.background }]}>{continueLabel ?? 'Continue'}</Text>
                  <ChevronRight size={16} color={theme.background} strokeWidth={2.2} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.restartButton, { backgroundColor: theme.accent }]} onPress={onRestart} activeOpacity={0.7}>
                  <RotateCcw size={16} color={theme.background} strokeWidth={2.2} />
                  <Text style={[styles.restartButtonText, { color: theme.background }]}>Play Again</Text>
                </TouchableOpacity>
              )}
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
  unlockEmoji: { fontSize: 26 },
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
    width: '32%',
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