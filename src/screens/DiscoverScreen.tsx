// src/screens/DiscoverScreen.tsx
import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ImageBackground,
  ActivityIndicator,
  Animated,
  LayoutChangeEvent,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { Search, Tag } from 'lucide-react-native';

import StoryStorageService from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import { StoryMetadata } from '../engine/types';
import { useTheme } from '../context/ThemeContext';

import TopBar from '../components/TopBar';
import BottomBar, { TabKey } from '../components/Bottombar';

type Props = {
  onSelectStory: (storyId: string) => void;
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onGemPress: () => void;
  onSettingsPress: () => void;
};

// Helper function to get image source (this is not a hook, it's fine)
const getImageSource = (story: StoryMetadata): ImageSourcePropType => {
  if (story.coverImage) {
    return { uri: story.coverImage };
  }
  return require('../../assets/backgrounds/bookcover.png');
};

export default function DiscoverScreen({
  onSelectStory,
  activeTab,
  onTabPress,
  onGemPress,
  onSettingsPress,
}: Props) {
  // ALL HOOKS MUST BE CALLED AT THE TOP LEVEL
  const { theme } = useTheme();
  const [stories, setStories] = useState<StoryMetadata[]>([]);
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [genreRowHeight, setGenreRowHeight] = useState(0);
  const [gemBalance, setGemBalance] = useState(0);

  // Load data effect - at top level
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await StoryStorageService.initialize();
    await UserDataService.initialize();
    
    const userData = UserDataService.getUserData();
    if (userData) {
      setGemBalance(userData.gems);
    }
    
    setStories(StoryStorageService.getAllMetadata());
    setIsLoading(false);
  };

  const genres = useMemo(() => {
    const set = new Set<string>();
    stories.forEach((s) => s.genre.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [stories]);

  const filteredStories = useMemo(() => {
    if (!activeGenre) return stories;
    return stories.filter((s) => s.genre.includes(activeGenre));
  }, [stories, activeGenre]);

  const handleGenreRowLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setGenreRowHeight(height);
  };

  // Loading state - after all hooks
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, styles.centerContent, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  // Main render - after all hooks and conditional checks
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBar
        gemBalance={gemBalance}
        onGemPress={onGemPress}
        onSettingsPress={onSettingsPress}
      />

      {/* FIXED HEADER - always visible */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Search size={18} color={theme.textPrimary} strokeWidth={2.2} />
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Shelf</Text>
        </View>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Browse by genre</Text>
      </View>

      {/* GENRE TABS - fixed height */}
      <View 
        style={styles.genreRowWrapper}
        onLayout={handleGenreRowLayout}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreRowContent}
        >
          <TouchableOpacity
            style={[
              styles.genreTab,
              { 
                backgroundColor: 'rgba(255,255,255,0.04)',
                borderColor: 'rgba(255,255,255,0.08)',
              },
              !activeGenre && [styles.genreTabActive, { backgroundColor: theme.accent, borderColor: theme.accent }],
            ]}
            onPress={() => setActiveGenre(null)}
          >
            <Tag
              size={13}
              color={!activeGenre ? theme.background : theme.textMuted}
            />
            <Text
              style={[
                styles.genreTabText,
                { color: theme.textMuted },
                !activeGenre && [styles.genreTabTextActive, { color: theme.background }],
              ]}
            >
              All
            </Text>
          </TouchableOpacity>

          {genres.map((genre) => {
            const isActive = activeGenre === genre;

            return (
              <TouchableOpacity
                key={genre}
                style={[
                  styles.genreTab,
                  { 
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    borderColor: 'rgba(255,255,255,0.08)',
                  },
                  isActive && [styles.genreTabActive, { backgroundColor: theme.accent, borderColor: theme.accent }],
                ]}
                onPress={() => setActiveGenre(genre)}
              >
                <Tag
                  size={13}
                  color={isActive ? theme.background : theme.textMuted}
                />
                <Text
                  style={[
                    styles.genreTabText,
                    { color: theme.textMuted },
                    isActive && [styles.genreTabTextActive, { color: theme.background }],
                  ]}
                >
                  {genre}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* FIXED GRID - consistent spacing */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.gridContainer,
          { paddingTop: 12 }
        ]}
        decelerationRate="fast"
      >
        <View style={styles.grid}>
          {filteredStories.map((story) => (
            <PremiumCard
              key={story.id}
              story={story}
              onPress={() => onSelectStory(story.id)}
              theme={theme}
            />
          ))}
        </View>

        {filteredStories.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyStateText, { color: theme.textMuted }]}>
              No stories in this genre yet.
            </Text>
          </View>
        )}
        
        {/* Add bottom padding to ensure content doesn't get cut off */}
        <View style={{ height: 20 }} />
      </ScrollView>

      <BottomBar activeTab={activeTab} onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const PremiumCard = ({ story, onPress, theme }: any) => {
  // All hooks at top level
  const scale = useRef(new Animated.Value(1)).current;
  const imageSource = getImageSource(story);

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }], width: '48%' }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        <ImageBackground
          source={imageSource}
          style={styles.gridImage}
          imageStyle={styles.gridImageStyle}
        >
          <View style={styles.gridScrim} />
        </ImageBackground>

        <Text style={[styles.gridTitle, { color: theme.textPrimary }]} numberOfLines={1}>
          {story.title}
        </Text>

        <Text style={[styles.gridTagline, { color: theme.textMuted }]} numberOfLines={1}>
          {story.tagline}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },

  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },

  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },

  // GENRE TABS - fixed height wrapper
  genreRowWrapper: {
    height: 48,
    justifyContent: 'center',
  },

  genreRowContent: {
    paddingHorizontal: 20,
    paddingVertical: 4,
    gap: 8,
  },

  genreTab: {
    height: 36,
    minWidth: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
  },

  genreTabActive: {
    borderColor: 'transparent',
  },

  genreTabText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },

  genreTabTextActive: {
    color: 'transparent',
  },

  // FIXED GRID SPACING
  gridContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },

  gridImage: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },

  gridImageStyle: {
    borderRadius: 16,
  },

  gridScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(21, 17, 28, 0.2)',
  },

  gridTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },

  gridTagline: {
    fontSize: 12,
    marginTop: 2,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },

  emptyStateText: {
    fontSize: 14,
  },
});