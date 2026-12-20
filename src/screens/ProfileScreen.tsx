// src/screens/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { BookOpen, Gem, User } from 'lucide-react-native';
import { Text } from '../components/ui/Text';
import StoryCover from '../components/ui/StoryCover';
import { useTheme } from '../context/ThemeContext';
import TopBar from '../components/TopBar';
import BottomBar, { TabKey } from '../components/Bottombar';
import UserDataService from '../services/UserDataService';
import ContinuePlayingService, { ContinueEntry } from '../services/ContinuePlayingService';
import { radius } from '../theme/tokens';

type Props = {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onGemPress: () => void;
  onSettingsPress: () => void;
};

export default function ProfileScreen({ activeTab, onTabPress, onGemPress, onSettingsPress }: Props) {
  const { theme } = useTheme();
  const [gemBalance, setGemBalance] = useState(0);
  const [reading, setReading] = useState<ContinueEntry[]>([]);

  useEffect(() => {
    setGemBalance(UserDataService.getUserData()?.gems || 0);
    ContinuePlayingService.getInProgressStories().then(setReading).catch(() => {});
    return UserDataService.subscribe((u) => setGemBalance(u.gems));
  }, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBar title="Profile" gemBalance={gemBalance} onGemPress={onGemPress} onSettingsPress={onSettingsPress} />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.avatar, { backgroundColor: theme.accentSoft }]}>
            <User size={30} color={theme.accent} strokeWidth={2.2} />
          </View>
          <View style={styles.heroText}>
            <Text style={[styles.name, { color: theme.textPrimary }]}>Reader</Text>
            <Text style={[styles.sub, { color: theme.textSecondary }]}>Your choices, your stories.</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Stat icon={<Gem size={20} color={theme.premium} strokeWidth={2.2} />} value={String(gemBalance)} label="Gems" />
          <Stat icon={<BookOpen size={20} color={theme.accent} strokeWidth={2.2} />} value={String(reading.length)} label="Reading now" />
        </View>

        {reading.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>In progress</Text>
            {reading.map((e) => (
              <View key={e.storyId} style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <StoryCover story={e.metadata} radius={radius.sm} style={styles.thumb} showTitle={false} />
                <View style={styles.rowBody}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                    {e.metadata.title}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]} numberOfLines={1}>
                    {e.chapterNumber ? `Chapter ${e.chapterNumber} of ${e.metadata.chapters} · ${e.chapterTitle}` : 'In progress'}
                  </Text>
                  <View style={[styles.track, { backgroundColor: theme.surfaceElevated }]}>
                    <View style={[styles.fill, { width: `${e.progressPercent}%`, backgroundColor: theme.accent }]} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomBar activeTab={activeTab} onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {icon}
      <Text style={[styles.statValue, { color: theme.textPrimary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28, gap: 16 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: radius.xl, borderWidth: 1 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  heroText: { flex: 1, gap: 2 },
  name: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, alignItems: 'flex-start', gap: 6, padding: 16, borderRadius: radius.lg, borderWidth: 1 },
  statValue: { fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 13, fontWeight: '600' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: radius.lg, borderWidth: 1 },
  thumb: { width: 48, height: 64 },
  rowBody: { flex: 1, gap: 4 },
  rowTitle: { fontSize: 15, fontWeight: '700' },
  rowSub: { fontSize: 13 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 2 },
  fill: { height: '100%', borderRadius: 2 },
});
