// src/components/EndingSummaryScreen.tsx
// Shown when a chapter finishes ("Chapter 2 complete") and when the story
// ends ("The End"): the outcome, the story's own stats, unlocks earned and
// every choice made. Buttons stack full-width so long labels always fit.

import React, { useEffect, useRef } from 'react';
import { Animated, ImageBackground, ImageSourcePropType, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { ArrowRight, Gem, Home, ListOrdered, RotateCcw } from 'lucide-react-native';
import { Text } from './ui/Text';
import Button from './ui/Button';
import StatIcon from './StatIcon';
import { EndingSummary, UnlockDef } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors } from '../theme/colors';
import { radius } from '../theme/tokens';

type Props = {
  summary: EndingSummary;
  onRestart: () => void;
  onExit: () => void;
  /** Opens the chapter list so the reader can replay a chapter. */
  onChapters?: () => void;
  storyTitle: string;
  chapterNumber: number;
  background: ImageSourcePropType;
  /** 'chapter': a chapter just finished and the story goes on. 'ending': the story is over. */
  mode?: 'chapter' | 'ending';
  /** Chapter mode: what the main button says, e.g. "Continue to Chapter 3". */
  continueLabel?: string;
  onContinue?: () => void;
  children?: React.ReactNode;
};

function StatRow({ label, value, max, color, icon, theme }: { label: string; value: number; max: number; color: string; icon: React.ReactNode; theme: ThemeColors }) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <View style={styles.statRow}>
      <View style={styles.statHead}>
        {icon}
        <Text style={[styles.statLabel, { color: theme.textPrimary }]} numberOfLines={1}>
          {label}
        </Text>
        <Text style={[styles.statValue, { color: theme.textPrimary }]}>{value}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.surfaceElevated }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function UnlockCard({ unlock, theme }: { unlock: UnlockDef; theme: ThemeColors }) {
  return (
    <View style={[styles.unlock, { backgroundColor: theme.surfaceElevated }]}>
      <View style={[styles.unlockIcon, { backgroundColor: theme.accentSoft }]}>
        <Text style={styles.unlockEmoji}>{unlock.icon ?? '✦'}</Text>
      </View>
      <View style={styles.unlockBody}>
        <Text style={[styles.unlockName, { color: theme.textPrimary }]}>{unlock.name}</Text>
        <Text style={[styles.unlockDesc, { color: theme.textSecondary }]}>{unlock.description}</Text>
      </View>
    </View>
  );
}

export default function EndingSummaryScreen({
  summary,
  onRestart,
  onExit,
  onChapters,
  storyTitle,
  chapterNumber,
  background,
  mode = 'ending',
  continueLabel,
  onContinue,
  children,
}: Props) {
  const isChapter = mode === 'chapter';
  const { theme, isDarkMode } = useTheme();
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  const maxStat = Math.max(5, ...summary.stats.map((s) => s.value));

  return (
    <ImageBackground
      source={background}
      style={[styles.background, { backgroundColor: theme.background }]}
      resizeMode="cover"
      imageStyle={{ opacity: isDarkMode ? 0.35 : 0.12 }}
    >
      <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.background, opacity: 0.8 }]} />
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.flex, { opacity: fade, transform: [{ translateY: rise }] }]}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <View style={[styles.kicker, { backgroundColor: isChapter ? theme.accentSoft : theme.surfaceElevated }]}>
                <Text style={[styles.kickerText, { color: isChapter ? theme.accent : theme.textSecondary }]}>
                  {isChapter ? `CHAPTER ${chapterNumber} COMPLETE` : 'THE END'}
                </Text>
              </View>
              <Text style={[styles.storyTitle, { color: theme.textMuted }]}>{storyTitle}</Text>
              <Text style={[styles.outcome, { color: theme.textPrimary }]}>{summary.title}</Text>
              {summary.description ? (
                <Text style={[styles.description, { color: theme.textSecondary }]}>{summary.description}</Text>
              ) : null}
              {summary.gemsSpent > 0 && (
                <View style={styles.gemRow}>
                  <Gem size={15} color={theme.premium} strokeWidth={2.4} />
                  <Text style={[styles.gems, { color: theme.premium }]}>{summary.gemsSpent} gems spent on premium choices</Text>
                </View>
              )}
            </View>

            <View style={styles.actions}>
              {isChapter && onContinue ? (
                <Button label={continueLabel ?? 'Continue'} icon={ArrowRight} iconRight size="lg" onPress={onContinue} />
              ) : (
                <Button label="Play again from the start" icon={RotateCcw} size="lg" onPress={onRestart} />
              )}
              <View style={styles.actionRow}>
                {onChapters && (
                  <Button label="Chapters" icon={ListOrdered} variant="secondary" onPress={onChapters} style={styles.half} />
                )}
                <Button label="Home" icon={Home} variant="secondary" onPress={onExit} style={styles.half} />
              </View>
            </View>

            {summary.stats.length > 0 && (
              <Section title={isChapter ? 'Where you stand' : 'Final stats'} theme={theme}>
                {summary.stats.map(({ def, value }) => (
                  <StatRow
                    key={def.id}
                    label={def.label}
                    value={value}
                    max={maxStat}
                    color={def.color}
                    theme={theme}
                    icon={<StatIcon name={def.icon} size={16} color={def.color} />}
                  />
                ))}
              </Section>
            )}

            {summary.unlocked.length > 0 && (
              <Section title={`Unlocked (${summary.unlocked.length})`} theme={theme}>
                {summary.unlocked.map((u) => (
                  <UnlockCard key={u.id} unlock={u} theme={theme} />
                ))}
              </Section>
            )}

            {summary.choicesMade.length > 0 && (
              <Section title={isChapter ? 'Your choices this chapter' : 'Every choice you made'} theme={theme}>
                {summary.choicesMade.map((c, index) => (
                  <View key={`${c.sceneId}-${c.choiceId}-${index}`} style={styles.choiceRow}>
                    <View style={[styles.choiceNum, { backgroundColor: theme.surfaceElevated }]}>
                      <Text style={[styles.choiceNumText, { color: theme.textSecondary }]}>{index + 1}</Text>
                    </View>
                    <Text style={[styles.choiceText, { color: theme.textPrimary }]}>{c.choiceText}</Text>
                  </View>
                ))}
              </Section>
            )}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
      {children}
    </ImageBackground>
  );
}

function Section({ title, theme, children }: { title: string; theme: ThemeColors; children: React.ReactNode }) {
  return (
    <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  gemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  background: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40, gap: 16 },
  header: { alignItems: 'center', gap: 8, paddingBottom: 4 },
  kicker: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  kickerText: { fontSize: 12, fontWeight: '800', letterSpacing: 1.4 },
  storyTitle: { fontSize: 14, fontWeight: '600', marginTop: 6 },
  outcome: { fontSize: 30, lineHeight: 36, fontWeight: '800', textAlign: 'center', letterSpacing: -0.4 },
  description: { fontSize: 16, lineHeight: 24, textAlign: 'center' },
  gems: { fontSize: 14, fontWeight: '600' },
  actions: { gap: 10 },
  actionRow: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  section: { borderRadius: radius.lg, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 12 },
  sectionBody: { gap: 12 },
  statRow: { gap: 6 },
  statHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  statValue: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  unlock: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md },
  unlockIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  unlockEmoji: { fontSize: 22 },
  unlockBody: { flex: 1, gap: 2 },
  unlockName: { fontSize: 15, fontWeight: '700' },
  unlockDesc: { fontSize: 13, lineHeight: 18 },
  choiceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  choiceNum: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  choiceNumText: { fontSize: 12, fontWeight: '800' },
  choiceText: { flex: 1, fontSize: 15, lineHeight: 22, paddingTop: 2 },
});
