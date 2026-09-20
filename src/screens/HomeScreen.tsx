// src/screens/HomeScreen.tsx
import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Animated,
  ImageBackground,
  Alert,
  ActivityIndicator,
  Dimensions,
  Image,
  ImageSourcePropType,
} from 'react-native';
import {
  Gem,
  BookOpen,
  Download,
  Sparkles,
  Crown,
  Radio,
  Clock,
  Play,
  BookMarked,
  Library,
} from 'lucide-react-native';
import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import ContinuePlayingService, { ContinueEntry } from '../services/ContinuePlayingService';
import { StoryAccessChecker, StoryAccessStatus } from '../utils/StoryAccessChecker';
import { StoryMetadata } from '../engine/types';
import StoryDownloadModal from '../components/StoryDownloadModal';
import FeaturedStoryHero from '../components/FeaturedStoryHero';
import TopBar from '../components/TopBar';
import BottomTabBar, { TabKey } from '../components/Bottombar';
import { useTheme } from '../context/ThemeContext';

const CARD_WIDTH = 148;

type Props = {
  onSelectStory: (storyId: string) => void;
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onGemPress: () => void;
  onSettingsPress: () => void;
};

type StorySection = {
  key: string;
  title: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  data: StoryMetadata[];
  accentColor: string;
  accentSoft: string;
};

const FEATURED_STORY_ID = 'blood-of-orisha';

const FEATURED_PREVIEW_TEXT =
  "Lagos. Three days of rain, and it hasn't once let up. You haven't told anyone this, but you've counted the days because counting is easier than thinking about what they mean.";

// Helper function to get image source - uses only coverImage from StoryMetadata
const getImageSource = (story: StoryMetadata): ImageSourcePropType => {
  const imageUrl = story.coverImage;
  
  console.log(`🔍 [${story.id}] Image debug:`, {
    title: story.title,
    coverImage: story.coverImage,
    hasImage: !!imageUrl
  });
  
  if (imageUrl) {
    return { uri: imageUrl };
  }
  
  console.log(`📸 No image for ${story.id}, using placeholder`);
  // Return a placeholder to show that no image is available
  return { uri: 'https://via.placeholder.com/300x450/1a1520/666?text=No+Cover' };
};

// ============ VERTICAL CAROUSEL CARD ============
const CarouselCard: React.FC<{
  story: StoryMetadata;
  onPress: () => void;
  theme: any;
}> = ({ story, onPress, theme }) => {
  const badge = getStatusBadge(story, theme);
  const imageSource = getImageSource(story);

  return (
    <TouchableOpacity style={[styles.carouselCard]} onPress={onPress} activeOpacity={0.85}>
      <ImageBackground
        source={imageSource}
        style={styles.carouselImage}
        imageStyle={styles.carouselImageStyle}
        onError={(e) => console.log(`❌ Image load error for ${story.id}:`, e.nativeEvent.error)}
        onLoad={() => console.log(`✅ Image loaded for ${story.id}`)}
      >
        <View style={styles.carouselScrim} />
        <View style={[styles.carouselBadge, { backgroundColor: badge.bg }]}>
          <badge.Icon size={10} color={badge.color} strokeWidth={2.4} />
          <Text style={[styles.carouselBadgeText, { color: badge.color }]}>{badge.label}</Text>
        </View>
      </ImageBackground>
      <Text style={[styles.carouselTitle, { color: theme.textPrimary }]} numberOfLines={1}>
        {story.title}
      </Text>
      <View style={styles.carouselMeta}>
        <Clock size={10} color={theme.textMuted} strokeWidth={2} />
        <Text style={[styles.carouselMetaText, { color: theme.textMuted }]}>
          {story.estimatedPlayTime} min
        </Text>
      </View>
    </TouchableOpacity>
  );
};

function getStatusBadge(story: StoryMetadata, theme: any) {
  if (story.accessType === 'base') {
    return { 
      label: 'IN LIBRARY', 
      Icon: BookMarked, 
      color: theme.accent,
      bg: theme.accentSoft
    };
  }
  if (story.isDownloaded) {
    return { label: 'SAVED', Icon: Download, color: theme.accent, bg: theme.accentSoft };
  }
  if (story.accessType === 'premium') {
    return { label: `${story.price}`, Icon: Gem, color: theme.premium, bg: theme.premiumSoft };
  }
  if (story.accessType === 'subscription') {
    return { label: story.subscriptionTier, Icon: Crown, color: theme.subscription, bg: theme.subscriptionSoft };
  }
  if (story.accessType === 'free') {
    return { label: 'FREE', Icon: Download, color: theme.free, bg: theme.freeSoft };
  }
  if (story.accessType === 'live') {
    return { label: 'LIVE', Icon: Radio, color: theme.live, bg: theme.liveSoft };
  }
  return { label: 'NEW', Icon: Sparkles, color: theme.accent, bg: theme.accentSoft };
}

// ============ CONTINUE PLAYING CARD ============
const ContinueCard: React.FC<{
  entry: ContinueEntry;
  onPress: () => void;
  theme: any;
}> = ({ entry, onPress, theme }) => {
  const getProgressText = (percent: number) => {
    if (percent < 25) return 'Just started';
    if (percent < 50) return 'Getting into it';
    if (percent < 75) return 'Halfway through';
    if (percent < 90) return 'Nearly done';
    return 'Almost finished';
  };

  const imageSource = getImageSource(entry.metadata);

  return (
    <TouchableOpacity style={styles.continueCard} onPress={onPress} activeOpacity={0.85}>
      <ImageBackground
        source={imageSource}
        style={styles.continueImage}
        imageStyle={styles.continueImageStyle}
        onError={(e) => console.log(`❌ Continue image error for ${entry.metadata.id}:`, e.nativeEvent.error)}
        onLoad={() => console.log(`✅ Continue image loaded for ${entry.metadata.id}`)}
      >
        <View style={styles.continueScrim} />
        <View style={[styles.continuePlayButton, { backgroundColor: theme.accent }]}>
          <Play size={14} color={theme.background} fill={theme.background} strokeWidth={0} />
        </View>
      </ImageBackground>
      <View style={styles.continueTextWrap}>
        <Text style={[styles.continueTitle, { color: theme.textPrimary }]} numberOfLines={1}>
          {entry.metadata.title}
        </Text>
        <Text style={[styles.continueProgressText, { color: theme.textMuted }]}>
          {getProgressText(entry.progressPercent)}
        </Text>
        <View style={[styles.progressTrack, { backgroundColor: theme.surfaceElevated }]}>
          <View style={[styles.progressFill, { width: `${entry.progressPercent}%`, backgroundColor: theme.accent }]} />
        </View>
        <View style={styles.continueButtonContainer}>
          <View style={[styles.continueButton, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
            <Text style={[styles.continueButtonText, { color: theme.accent }]}>Continue</Text>
            <Play size={10} color={theme.accent} fill={theme.accent} strokeWidth={0} style={styles.continueIcon} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ============ MAIN SCREEN ============
export default function HomeScreen({
  onSelectStory,
  activeTab,
  onTabPress,
  onGemPress,
  onSettingsPress,
}: Props) {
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
  const headerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerOpacity, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    loadStories();
  }, []);

  const loadStories = useCallback(async () => {
    setIsLoading(true);

    await StoryStorageService.initialize();
    await UserDataService.initialize();

    const userData = UserDataService.getUserData();
    if (userData) setGemBalance(userData.gems);

    const allStories = StoryStorageService.getAllMetadata();
    
    // Log all stories with their image data for debugging
    console.log('📚 ===== ALL STORIES FROM DB =====');
    allStories.forEach((story, index) => {
      console.log(`📚 Story ${index + 1}:`, {
        id: story.id,
        title: story.title,
        coverImage: story.coverImage,
        hasImage: !!story.coverImage,
        allKeys: Object.keys(story)
      });
    });
    console.log('📚 ===== END STORIES =====');

    // Log the first story in detail
    if (allStories.length > 0) {
      console.log('📚 First story FULL DATA:', JSON.stringify(allStories[0], null, 2));
    }

    // Find featured story
    const featured = allStories.find((s) => s.id === FEATURED_STORY_ID) ?? null;
    if (featured) {
      console.log('⭐ Featured story image:', featured.coverImage);
    }
    setFeaturedStory(featured);

    // Organize stories by type
    setSections(organizeStoriesByType(allStories, theme));

    // Get continue entries
    const inProgress = await ContinuePlayingService.getInProgressStories();
    setContinueEntries(inProgress);

    setIsLoading(false);
  }, [theme]);

  const organizeStoriesByType = (allStories: StoryMetadata[], theme: any): StorySection[] => {
    const sectionConfigs: Omit<StorySection, 'data'>[] = [
      { 
        key: 'base', 
        title: 'Story Library', 
        Icon: Library, 
        accentColor: theme.free, 
        accentSoft: theme.freeSoft 
      },
      { key: 'free', title: 'Free Stories', Icon: Download, accentColor: theme.accent, accentSoft: theme.accentSoft },
      { key: 'premium', title: 'Premium Stories', Icon: Gem, accentColor: theme.premium, accentSoft: theme.premiumSoft },
      { key: 'subscription', title: 'Subscription Stories', Icon: Crown, accentColor: theme.subscription, accentSoft: theme.subscriptionSoft },
      { key: 'live', title: 'Live Stories', Icon: Radio, accentColor: theme.live, accentSoft: theme.liveSoft },
    ];

    const result: StorySection[] = [];
    for (const config of sectionConfigs) {
      const filtered = allStories.filter((s) => s.accessType === config.key);
      if (filtered.length > 0) {
        result.push({ ...config, data: filtered });
      }
    }
    return result;
  };

  const handleStoryPress = async (story: StoryMetadata) => {
    const access = await StoryAccessChecker.checkAccess(story.id);

    if (access.canPlay) {
      onSelectStory(story.id);
    } else if (access.needsPurchase || access.needsDownload || access.needsSubscription) {
      setSelectedStory(story);
      setAccessStatus(access.status);
      setShowDownloadModal(true);
    } else {
      Alert.alert('Not Available', access.reason || 'This story is not available.', [{ text: 'OK' }]);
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
        const userData = UserDataService.getUserData();
        if (userData) setGemBalance(userData.gems);

        await handleDownload();
        await loadStories();
      } else {
        Alert.alert('Error', 'Failed to purchase story.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to purchase story.');
    }

    setIsPurchasing(false);
  };

  const handleDownloadPress = (story: StoryMetadata) => {
    setSelectedStory(story);
    setShowDownloadModal(true);
    StoryAccessChecker.checkAccess(story.id).then((access) => setAccessStatus(access.status));
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading stories...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBar gemBalance={gemBalance} onGemPress={onGemPress} onSettingsPress={onSettingsPress} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      >
        <Animated.View style={{ opacity: headerOpacity, paddingHorizontal: 20 }}>
          <Text style={[styles.appSubtitle, { color: theme.accent }]}>
            One choice can change everything.
          </Text>
        </Animated.View>

        {featuredStory && (
          <FeaturedStoryHero
            story={featuredStory}
            previewText={FEATURED_PREVIEW_TEXT}
            onPress={() => handleStoryPress(featuredStory)}
            imageUrl={featuredStory.coverImage}
          />
        )}

        {/* Continue Reading Section */}
        {continueEntries.length > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <BookOpen size={15} color={theme.accent} strokeWidth={2.2} />
              <Text style={[styles.sectionHeaderTitle, { color: theme.textPrimary }]}>
                Continue Reading
              </Text>
              <Text style={[styles.sectionCount, { color: theme.textMuted }]}>
                ({continueEntries.length})
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselRow}
            >
              {continueEntries.map((entry) => (
                <ContinueCard
                  key={entry.metadata.id}
                  entry={entry}
                  onPress={() => onSelectStory(entry.metadata.id)}
                  theme={theme}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Story Sections */}
        {sections.map((section) => (
          <View key={section.key} style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <section.Icon size={15} color={section.accentColor} strokeWidth={2.2} />
              <Text style={[styles.sectionHeaderTitle, { color: section.accentColor }]}>
                {section.title}
              </Text>
              <Text style={[styles.sectionCount, { color: theme.textMuted }]}>
                ({section.data.length})
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselRow}
            >
              {section.data.map((story) => (
                <CarouselCard
                  key={story.id}
                  story={story}
                  onPress={() => handleStoryPress(story)}
                  theme={theme}
                />
              ))}
            </ScrollView>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>
            More stories coming soon...
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Tab Bar */}
      <BottomTabBar activeTab={activeTab} onTabPress={onTabPress} />

      {/* Download Modal */}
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

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerContent: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 20 },
  loadingText: { marginTop: 12, fontSize: 14 },

  appSubtitle: {
    fontSize: 13,
    letterSpacing: 0.2,
    marginBottom: 14,
  },

  sectionBlock: { marginBottom: 22 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionHeaderTitle: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  sectionCount: { fontSize: 12 },

  carouselRow: { paddingHorizontal: 20, gap: 12 },

  carouselCard: { width: CARD_WIDTH },
  carouselImage: { 
    width: CARD_WIDTH, 
    height: CARD_WIDTH * 1.4, 
    borderRadius: 14, 
    overflow: 'hidden' 
  },
  carouselImageStyle: { borderRadius: 14 },
  carouselScrim: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0,
    backgroundColor: 'rgba(21, 17, 28, 0.2)', 
    borderRadius: 14,
  },
  carouselBadge: {
    position: 'absolute', 
    bottom: 8, 
    left: 8,
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4,
    paddingHorizontal: 7, 
    paddingVertical: 3, 
    borderRadius: 7,
  },
  carouselBadgeText: { 
    fontSize: 8, 
    fontWeight: '700', 
    letterSpacing: 0.3 
  },
  carouselTitle: { 
    fontSize: 13, 
    fontWeight: '600', 
    marginTop: 8 
  },
  carouselMeta: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4, 
    marginTop: 3 
  },
  carouselMetaText: { fontSize: 10 },

  continueCard: { width: CARD_WIDTH + 20 },
  continueImage: { 
    width: CARD_WIDTH + 20, 
    height: 100, 
    borderRadius: 14, 
    overflow: 'hidden', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  continueImageStyle: { borderRadius: 14 },
  continueScrim: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0,
    backgroundColor: 'rgba(21, 17, 28, 0.45)', 
    borderRadius: 14,
  },
  continuePlayButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17,
    justifyContent: 'center', 
    alignItems: 'center',
  },
  continueTextWrap: { marginTop: 8, width: '100%' },
  continueTitle: { 
    fontSize: 13, 
    fontWeight: '600', 
    marginBottom: 2 
  },
  continueProgressText: { 
    fontSize: 10, 
    marginBottom: 4 
  },
  progressTrack: {
    height: 3, 
    borderRadius: 1.5, 
    overflow: 'hidden', 
    width: '100%',
  },
  progressFill: { 
    height: '100%', 
    borderRadius: 1.5 
  },
  continueButtonContainer: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  continueButtonText: {
    fontSize: 10,
    fontWeight: '600',
  },
  continueIcon: {
    marginLeft: 2,
  },

  footer: { 
    marginTop: 8, 
    alignItems: 'center', 
    paddingVertical: 20 
  },
  footerText: { 
    fontSize: 13, 
    letterSpacing: 0.2 
  },
});