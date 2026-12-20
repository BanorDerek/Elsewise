// src/screens/HomeScreen.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { BookMarked, Crown, Download, Gem, Play, Radio, Sparkles } from 'lucide-react-native';
import { Text } from '../components/ui/Text';
import StoryCover from '../components/ui/StoryCover';
import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import ContinuePlayingService, { ContinueEntry } from '../services/ContinuePlayingService';
import { StoryAccessChecker, StoryAccessStatus } from '../utils/StoryAccessChecker';
import { StoryMetadata } from '../engine/types';
import { FEATURED_STORY_ID } from '../stories';
import StoryDownloadModal from '../components/StoryDownloadModal';
import FeaturedStoryHero from '../components/FeaturedStoryHero';
import TopBar from '../components/TopBar';
import BottomTabBar, { TabKey } from '../components/Bottombar';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors } from '../theme/colors';
import { radius } from '../theme/tokens';

const CARD_WIDTH = 150;
const CONTINUE_WIDTH = 280;

type Props = {
  onSelectStory: (storyId: string) => void;
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onGemPress: () => void;
  onSettingsPress: () => void;
};

type StorySection = { key: string; title: string; data: StoryMetadata[] };

type Badge = { label: string; Icon: typeof Gem; color: string; bg: string };

function getStatusBadge(story: StoryMetadata, theme: ThemeColors): Badge | null {
  if (story.accessType === 'base') return null; // included with the app: no badge needed
  if (story.isDownloaded) return { label: 'Saved', Icon: Download, color: theme.textPrimary, bg: theme.scrimStrong };
  if (story.accessType === 'premium') return { label: `${story.price}`, Icon: Gem, color: theme.premium, bg: theme.scrimStrong };
  if (story.accessType === 'subscription') return { label: story.subscriptionTier, Icon: Crown, color: theme.subscription, bg: theme.scrimStrong };
  if (story.accessType === 'free') return { label: 'Free', Icon: Download, color: theme.free, bg: theme.scrimStrong };
  if (story.accessType === 'live') return { label: 'Live', Icon: Radio, color: theme.live, bg: theme.scrimStrong };
  return { label: 'New', Icon: Sparkles, color: theme.accent, bg: theme.scrimStrong };
}

// ── story card ──────────────────────────────────────────────────────────────
function StoryCard({ story, onPress, theme }: { story: StoryMetadata; onPress: () => void; theme: ThemeColors }) {
  const badge = getStatusBadge(story, theme);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${story.title}. ${story.chapters} chapters, ${story.estimatedPlayTime} minutes`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <StoryCover story={story} radius={radius.lg} style={styles.cardCover}>
        {badge && (
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <badge.Icon size={12} color={badge.color} strokeWidth={2.4} />
            <Text style={[styles.badgeText, { color: badge.color }]} numberOfLines={1}>
              {badge.label}
            </Text>
          </View>
        )}
      </StoryCover>
      <Text style={[styles.cardTitle, { color: theme.textPrimary }]} numberOfLines={2}>
        {story.title}
      </Text>
      <Text style={[styles.cardMeta, { color: theme.textMuted }]} numberOfLines={1}>
        {story.chapters} chapters · {story.estimatedPlayTime} min
      </Text>
    </Pressable>
  );
}

// ── continue card ───────────────────────────────────────────────────────────
function ContinueCard({ entry, onPress, theme }: { entry: ContinueEntry; onPress: () => void; theme: ThemeColors }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Continue ${entry.metadata.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.continueCard, { backgroundColor: theme.surface, borderColor: theme.border }, pressed && styles.pressed]}
    >
      <StoryCover story={entry.metadata} radius={radius.md} style={styles.continueThumb} showTitle={false} />
      <View style={styles.continueBody}>
        <Text style={[styles.continueTitle, { color: theme.textPrimary }]} numberOfLines={1}>
          {entry.metadata.title}
        </Text>
        <Text style={[styles.continueChapter, { color: theme.textSecondary }]} numberOfLines={1}>
          {entry.chapterNumber ? `Chapter ${entry.chapterNumber} · ${entry.chapterTitle}` : 'In progress'}
        </Text>
        <View style={[styles.track, { backgroundColor: theme.surfaceElevated }]}>
          <View style={[styles.fill, { width: `${entry.progressPercent}%`, backgroundColor: theme.accent }]} />
        </View>
      </View>
      <View style={[styles.playButton, { backgroundColor: theme.accent }]}>
        <Play size={16} color={theme.onAccent} fill={theme.onAccent} strokeWidth={0} />
      </View>
    </Pressable>
  );
}

function SectionHeader({ title, count, theme }: { title: string; count?: number; theme: ThemeColors }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>{title}</Text>
      {count !== undefined && (
        <View style={[styles.countPill, { backgroundColor: theme.surfaceElevated }]}>
          <Text style={[styles.countText, { color: theme.textSecondary }]}>{count}</Text>
        </View>
      )}
    </View>
  );
}

// ── screen ──────────────────────────────────────────────────────────────────
export default function HomeScreen({ onSelectStory, activeTab, onTabPress, onGemPress, onSettingsPress }: Props) {
  const { theme } = useTheme();
  const [sections, setSections] = useState<StorySection[]>([]);
  const [featuredStory, setFeaturedStory] = useState<StoryMetadata | null>(null);
  const [continueEntries, setContinueEntries] = useState<ContinueEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [gemBalance, setGemBalance] = useState(0);
  const [selectedStory, setSelectedStory] = useState<StoryMetadata | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [accessStatus, setAccessStatus] = useState<StoryAccessStatus>(StoryAccessStatus.NOT_AVAILABLE);

  const loadStories = useCallback(async () => {
    setIsLoading(true);
    await StoryStorageService.initialize();
    await UserDataService.initialize();
    setGemBalance(UserDataService.getUserData().gems);

    const allStories = StoryStorageService.getAllMetadata();
    setFeaturedStory(allStories.find((s) => s.id === FEATURED_STORY_ID) ?? null);
    setSections(organizeStoriesByType(allStories));
    setContinueEntries(await ContinuePlayingService.getInProgressStories());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadStories();
    const unsubscribe = UserDataService.subscribe((user) => setGemBalance(user.gems));
    return unsubscribe;
  }, [loadStories]);

  const handleStoryPress = async (story: StoryMetadata) => {
    const access = await StoryAccessChecker.checkAccess(story.id);
    if (access.canPlay) {
      onSelectStory(story.id);
    } else if (access.needsPurchase || access.needsDownload || access.needsSubscription) {
      setSelectedStory(story);
      setAccessStatus(access.status);
      setShowDownloadModal(true);
    } else {
      Alert.alert('Not available', access.reason || 'This story is not available.', [{ text: 'OK' }]);
    }
  };

  const handleDownload = async () => {
    if (!selectedStory) return;
    setIsDownloading(true);
    try {
      const storyData = await StoryStorageService.getStory(selectedStory.id);
      if (!storyData) {
        Alert.alert('Error', 'Could not retrieve story content. Please check your connection and try again.');
        setIsDownloading(false);
        return;
      }
      const success = await StoryStorageService.downloadStory(selectedStory.id, storyData);
      if (success) {
        await loadStories();
        setShowDownloadModal(false);
        const access = await StoryAccessChecker.checkAccess(selectedStory.id);
        if (access.canPlay) onSelectStory(selectedStory.id);
      } else {
        Alert.alert('Error', 'Failed to download story.');
      }
    } catch (error) {
      console.warn('Download failed:', error);
      Alert.alert('Error', 'Failed to download story.');
    }
    setIsDownloading(false);
  };

  const handlePurchase = async () => {
    if (!selectedStory) return;
    setIsPurchasing(true);
    try {
      const success = await UserDataService.purchaseStory(selectedStory.id, selectedStory.price);
      if (success) {
        setGemBalance(UserDataService.getUserData().gems);
        await handleDownload();
        await loadStories();
      } else {
        Alert.alert('Error', 'Failed to purchase story.');
      }
    } catch {
      Alert.alert('Error', 'Failed to purchase story.');
    }
    setIsPurchasing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading stories…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBar gemBalance={gemBalance} onGemPress={onGemPress} onSettingsPress={onSettingsPress} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>One choice can change everything.</Text>

        {featuredStory && (
          <FeaturedStoryHero story={featuredStory} previewText={featuredStory.synopsis} onPress={() => handleStoryPress(featuredStory)} />
        )}

        {continueEntries.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Continue reading" theme={theme} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              {continueEntries.map((entry) => (
                <ContinueCard key={entry.metadata.id} entry={entry} onPress={() => onSelectStory(entry.metadata.id)} theme={theme} />
              ))}
            </ScrollView>
          </View>
        )}

        {sections.map((section) => (
          <View key={section.key} style={styles.section}>
            <SectionHeader title={section.title} count={section.data.length} theme={theme} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              {section.data.map((story) => (
                <StoryCard key={story.id} story={story} onPress={() => handleStoryPress(story)} theme={theme} />
              ))}
            </ScrollView>
          </View>
        ))}

        <Text style={[styles.footer, { color: theme.textMuted }]}>More stories coming soon</Text>
      </ScrollView>

      <BottomTabBar activeTab={activeTab} onTabPress={onTabPress} />

      <StoryDownloadModal
        visible={showDownloadModal}
        metadata={selectedStory}
        accessStatus={accessStatus}
        gemBalance={gemBalance}
        isDownloading={isDownloading}
        isPurchasing={isPurchasing}
        onDownload={handleDownload}
        onPurchase={handlePurchase}
        onCancel={() => {
          setShowDownloadModal(false);
          setSelectedStory(null);
        }}
      />
    </SafeAreaView>
  );
}

function organizeStoriesByType(allStories: StoryMetadata[]): StorySection[] {
  const configs: Omit<StorySection, 'data'>[] = [
    { key: 'base', title: 'All stories' },
    { key: 'free', title: 'Free to download' },
    { key: 'premium', title: 'Premium' },
    { key: 'subscription', title: 'With a subscription' },
    { key: 'live', title: 'Live' },
  ];
  return configs
    .map((c) => ({ ...c, data: allStories.filter((s) => s.accessType === c.key) }))
    .filter((s) => s.data.length > 0);
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 24 },
  loadingText: { marginTop: 12, fontSize: 15 },
  subtitle: { fontSize: 15, paddingHorizontal: 20, marginBottom: 16 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  countPill: { minWidth: 26, height: 22, paddingHorizontal: 8, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 12, fontWeight: '700' },
  row: { paddingHorizontal: 20, gap: 14 },

  card: { width: CARD_WIDTH },
  cardCover: { width: CARD_WIDTH, height: CARD_WIDTH * 1.45 },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    maxWidth: CARD_WIDTH - 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 11, fontWeight: '700', flexShrink: 1, textTransform: 'capitalize' },
  cardTitle: { fontSize: 15, lineHeight: 20, fontWeight: '700', marginTop: 10 },
  cardMeta: { fontSize: 12, marginTop: 2 },

  continueCard: {
    width: CONTINUE_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  continueThumb: { width: 56, height: 76 },
  continueBody: { flex: 1, gap: 4 },
  continueTitle: { fontSize: 15, fontWeight: '700' },
  continueChapter: { fontSize: 13 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', borderRadius: 2 },
  playButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', paddingLeft: 2 },

  footer: { textAlign: 'center', fontSize: 13, paddingVertical: 12 },
});
