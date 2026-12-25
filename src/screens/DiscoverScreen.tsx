// src/screens/DiscoverScreen.tsx
// The Shelf: every story in a two-column grid, filtered by genre.

import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '../components/ui/Text';
import StoryCover from '../components/ui/StoryCover';
import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import { StoryMetadata } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors } from '../theme/colors';
import { radius } from '../theme/tokens';
import TopBar from '../components/TopBar';
import BottomBar, { TabKey } from '../components/Bottombar';

type Props = {
  onSelectStory: (storyId: string) => void;
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onGemPress: () => void;
  onSettingsPress: () => void;
};

const PAD = 20;
const GAP = 14;

export default function DiscoverScreen({ onSelectStory, activeTab, onTabPress, onGemPress, onSettingsPress }: Props) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const [stories, setStories] = useState<StoryMetadata[]>([]);
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [gemBalance, setGemBalance] = useState(0);

  useEffect(() => {
    (async () => {
      await StoryStorageService.initialize();
      await UserDataService.initialize();
      setGemBalance(UserDataService.getUserData().gems);
      setStories(StoryStorageService.getAllMetadata());
      setIsLoading(false);
    })();
    const offUser = UserDataService.subscribe((u) => setGemBalance(u.gems));
    const offLibrary = StoryStorageService.subscribe(() => setStories(StoryStorageService.getAllMetadata()));
    return () => {
      offUser();
      offLibrary();
    };
  }, []);

  const genres = useMemo(() => {
    const set = new Set<string>();
    stories.forEach((s) => s.genre.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [stories]);

  const filtered = useMemo(
    () => (activeGenre ? stories.filter((s) => s.genre.includes(activeGenre)) : stories),
    [stories, activeGenre],
  );

  const cardWidth = Math.floor((Math.min(width, 700) - PAD * 2 - GAP) / 2);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBar title="Shelf" gemBalance={gemBalance} onGemPress={onGemPress} onSettingsPress={onSettingsPress} />
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        {stories.length} stories · filter by genre
      </Text>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="All" active={!activeGenre} onPress={() => setActiveGenre(null)} theme={theme} />
          {genres.map((g) => (
            <Chip key={g} label={g} active={activeGenre === g} onPress={() => setActiveGenre(g)} theme={theme} />
          ))}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.gridContainer}>
        <View style={styles.grid}>
          {filtered.map((story) => (
            <Pressable
              key={story.id}
              accessibilityRole="button"
              accessibilityLabel={story.title}
              onPress={() => onSelectStory(story.id)}
              style={({ pressed }) => [{ width: cardWidth }, pressed && styles.pressed]}
            >
              <StoryCover story={story} radius={radius.lg} style={{ width: cardWidth, height: cardWidth * 1.45 }} />
              <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={2}>
                {story.title}
              </Text>
              <Text style={[styles.tagline, { color: theme.textSecondary }]} numberOfLines={2}>
                {story.tagline}
              </Text>
              <Text style={[styles.meta, { color: theme.textMuted }]} numberOfLines={1}>
                {story.chapters} chapters · {story.estimatedPlayTime} min
              </Text>
            </Pressable>
          ))}
        </View>

        {filtered.length === 0 && (
          <Text style={[styles.empty, { color: theme.textMuted }]}>No stories in this genre yet.</Text>
        )}
      </ScrollView>

      <BottomBar activeTab={activeTab} onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

function Chip({ label, active, onPress, theme }: { label: string; active: boolean; onPress: () => void; theme: ThemeColors }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.chip,
        active
          ? { backgroundColor: theme.textPrimary, borderColor: theme.textPrimary }
          : { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.chipText, { color: active ? theme.background : theme.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  subtitle: { fontSize: 15, paddingHorizontal: PAD, marginBottom: 12 },
  chips: { paddingHorizontal: PAD, gap: 8, paddingBottom: 12 },
  chip: { height: 38, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontSize: 14, fontWeight: '700' },
  gridContainer: { paddingHorizontal: PAD, paddingTop: 4, paddingBottom: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 22 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  title: { fontSize: 16, lineHeight: 21, fontWeight: '800', marginTop: 10 },
  tagline: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  meta: { fontSize: 12, marginTop: 4, fontWeight: '600' },
  empty: { textAlign: 'center', paddingVertical: 60, fontSize: 15 },
});
