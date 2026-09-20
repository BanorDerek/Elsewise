// src/components/FeaturedStoryHero.tsx
import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Animated,
  Dimensions,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { Play, ChevronDown, ChevronUp, Clock, Layers, BookOpen } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { StoryMetadata } from '../engine/types';
import ContinuePlayingService from '../services/ContinuePlayingService';
import StoryStorageService from '../services/StoryStorageService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 420;

interface Props {
  story: StoryMetadata;
  previewText?: string;
  onPress: () => void;
  imageUrl?: string; // Optional image URL from the story data
}

export default function FeaturedStoryHero({ story, previewText, onPress, imageUrl }: Props) {
  // ALL HOOKS MUST BE AT THE TOP LEVEL
  const { theme } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [hasProgress, setHasProgress] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [imageLoadError, setImageLoadError] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;
  const previewHeight = useRef(new Animated.Value(0)).current;

  // Check if story has been started - useEffect at top level
  useEffect(() => {
    const checkProgress = async () => {
      try {
        // Get the continue entries
        const inProgress = await ContinuePlayingService.getInProgressStories();
        const found = inProgress.find(entry => entry.metadata.id === story.id);
        if (found) {
          setHasProgress(true);
          setProgressPercent(found.progressPercent || 0);
        }
      } catch (error) {
        console.warn('Failed to check story progress:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkProgress();
  }, [story.id]);

  // Animation effect - at top level
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(rise, { toValue: 0, useNativeDriver: true, speed: 12, bounciness: 6 }),
    ]).start();
  }, []);

  // Helper functions (not hooks)
  const togglePreview = () => {
    const next = !expanded;
    setExpanded(next);
    Animated.timing(previewHeight, {
      toValue: next ? 84 : 0,
      duration: 280,
      useNativeDriver: false,
    }).start();
  };

  // Determine if we're in dark mode
  const isDarkMode = theme.background === '#15111C';

  // Get the image source - use provided imageUrl or fallback to default
  const getImageSource = (): ImageSourcePropType => {
    // Check for imageUrl from props first, then from story.coverImage
    const finalImageUrl = imageUrl || story.coverImage;
    
    console.log(`🎯 FeaturedStoryHero [${story.id}]:`, {
      imageUrlProp: imageUrl,
      storyCoverImage: story.coverImage,
      finalImageUrl: finalImageUrl,
      hasImage: !!finalImageUrl
    });
    
    if (finalImageUrl) {
      console.log(`✅ Featured story has image URL:`, finalImageUrl);
      return { uri: finalImageUrl };
    }
    
    console.log(`❌ Featured story has NO image URL, using placeholder`);
    // Return a placeholder that will show as broken image
    return { uri: 'https://via.placeholder.com/800x420/1a1520/666?text=No+Cover+Image' };
  };

  // Get progress text
  const getProgressText = (percent: number) => {
    if (percent < 25) return 'Just started';
    if (percent < 50) return 'Getting into it';
    if (percent < 75) return 'Halfway through';
    if (percent < 90) return 'Nearly done';
    return 'Almost finished';
  };

  // Determine button text
  const buttonText = hasProgress ? 'Continue Reading' : 'Begin Reading';

  const imageSource = getImageSource();

  return (
    <Animated.View
      style={[
        styles.wrap,
        { 
          opacity: fade, 
          transform: [{ translateY: rise }],
          borderColor: theme.border,
          shadowColor: theme.accent,
        },
      ]}
    >
      <ImageBackground
        source={imageSource}
        style={styles.image}
        imageStyle={styles.imageStyle}
        onError={(e) => {
          console.log(`❌ Featured image load error for ${story.id}:`, e.nativeEvent.error);
          setImageLoadError(true);
        }}
        onLoad={() => {
          console.log(`✅ Featured image loaded for ${story.id}`);
          setImageLoadError(false);
        }}
      >
        {/* Dynamic scrims based on theme */}
        <View style={[styles.scrimTop, { 
          backgroundColor: isDarkMode ? 'rgba(21, 17, 28, 0.4)' : 'rgba(248, 244, 240, 0.4)'
        }]} />
        <View style={[styles.scrimBottom, { 
          backgroundColor: isDarkMode ? 'rgba(21, 17, 28, 0.92)' : 'rgba(248, 244, 240, 0.92)'
        }]} />

        <View style={[styles.badge, { 
          backgroundColor: theme.accentSoft, 
          borderColor: theme.border 
        }]}>
          <Text style={[styles.badgeText, { color: theme.accent }]}>FEATURED</Text>
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={2}>
            {story.title}
          </Text>
          <Text style={[styles.tagline, { color: theme.textSecondary }]}>
            {story.tagline}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Layers size={14} color={theme.textSecondary} strokeWidth={2} />
              <Text style={[styles.metaText, { color: theme.textSecondary }]}>
                {story.chapters} Chapter{story.chapters > 1 ? 's' : ''}
              </Text>
            </View>
            <View style={[styles.metaDot, { backgroundColor: theme.textMuted }]} />
            <View style={styles.metaItem}>
              <Clock size={14} color={theme.textSecondary} strokeWidth={2} />
              <Text style={[styles.metaText, { color: theme.textSecondary }]}>
                {story.estimatedPlayTime} min
              </Text>
            </View>
          </View>

          {/* Show progress if story has been started */}
          {hasProgress && !isLoading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <BookOpen size={12} color={theme.accent} strokeWidth={2} />
                <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                  {getProgressText(progressPercent)}
                </Text>
                <Text style={[styles.progressPercent, { color: theme.accent }]}>
                  {progressPercent}%
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: theme.surfaceElevated }]}>
                <View style={[styles.progressFill, { width: `${progressPercent}%`, backgroundColor: theme.accent }]} />
              </View>
            </View>
          )}

          {previewText && (
            <>
              <TouchableOpacity onPress={togglePreview} style={styles.previewToggle} activeOpacity={0.7}>
                <Text style={[styles.previewToggleText, { color: theme.accent }]}>
                  {expanded ? 'Hide preview' : 'Peek inside'}
                </Text>
                {expanded ? (
                  <ChevronUp size={16} color={theme.accent} strokeWidth={2} />
                ) : (
                  <ChevronDown size={16} color={theme.accent} strokeWidth={2} />
                )}
              </TouchableOpacity>

              <Animated.View style={{ height: previewHeight, overflow: 'hidden' }}>
                <Text style={[styles.previewText, { color: theme.textSecondary }]} numberOfLines={3}>
                  {previewText}
                </Text>
              </Animated.View>
            </>
          )}

          <TouchableOpacity 
            style={[styles.ctaButton, { backgroundColor: theme.accent }]} 
            onPress={onPress} 
            activeOpacity={0.85}
          >
            <Play size={16} color={theme.background} fill={theme.background} strokeWidth={0} />
            <Text style={[styles.ctaText, { color: theme.background }]}>
              {buttonText}
            </Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 20,
    marginBottom: 28,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  image: {
    width: '100%',
    height: HERO_HEIGHT,
    justifyContent: 'flex-end',
  },
  imageStyle: {
    borderRadius: 24,
  },
  scrimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  scrimBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 260,
  },
  badge: {
    position: 'absolute',
    top: 16,
    left: 16,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    zIndex: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  content: {
    padding: 20,
    zIndex: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginHorizontal: 10,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  progressPercent: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  previewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  previewToggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  previewText: {
    fontSize: 13,
    lineHeight: 19,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 8,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});