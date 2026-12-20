// src/components/FeaturedStoryHero.tsx
// The big card at the top of Home: cover art, title, a short pitch and one
// clear button. Text sits on a dark gradient so it reads on any artwork.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BookOpen, Clock3, Layers, Play } from 'lucide-react-native';
import { Text } from './ui/Text';
import Button from './ui/Button';
import StoryCover from './ui/StoryCover';
import { useTheme } from '../context/ThemeContext';
import { StoryMetadata } from '../engine/types';
import ContinuePlayingService, { ContinueEntry } from '../services/ContinuePlayingService';
import { onArt } from '../theme/colors';
import { radius } from '../theme/tokens';

interface Props {
  story: StoryMetadata;
  previewText?: string;
  onPress: () => void;
  /** Kept for compatibility; the cover comes from the story itself. */
  image?: unknown;
}

const HERO_HEIGHT = 460;

export default function FeaturedStoryHero({ story, previewText, onPress }: Props) {
  const { theme } = useTheme();
  const [progress, setProgress] = useState<ContinueEntry | null>(null);
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    let alive = true;
    ContinuePlayingService.getInProgressStories()
      .then((entries) => alive && setProgress(entries.find((e) => e.metadata.id === story.id) ?? null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [story.id]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  return (
    <Animated.View style={[styles.wrap, { opacity: fade, transform: [{ translateY: rise }], borderColor: theme.border }]}>
      <StoryCover story={story} radius={radius.xl} style={styles.cover} showTitle={false}>
        <LinearGradient
          colors={['rgba(11,15,20,0)', 'rgba(11,15,20,0.7)', 'rgba(11,15,20,0.97)']}
          locations={[0.2, 0.5, 0.78]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={[styles.badge, { backgroundColor: theme.accent }]}>
          <Text style={[styles.badgeText, { color: theme.onAccent }]}>FEATURED</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {story.title}
          </Text>
          <Text style={styles.tagline} numberOfLines={2}>
            {story.tagline}
          </Text>

          <View style={styles.metaRow}>
            <Meta icon={Layers} text={`${story.chapters} chapter${story.chapters === 1 ? '' : 's'}`} />
            <Meta icon={Clock3} text={`${story.estimatedPlayTime} min`} />
            {story.genre?.[0] ? <Meta text={story.genre[0]} /> : null}
          </View>

          {progress ? (
            <View style={styles.progressBlock}>
              <View style={styles.progressHeader}>
                <BookOpen size={14} color={onArt.body} strokeWidth={2} />
                <Text style={styles.progressText} numberOfLines={1}>
                  {progress.chapterNumber ? `Chapter ${progress.chapterNumber}: ${progress.chapterTitle}` : 'In progress'}
                </Text>
                <Text style={[styles.progressPercent, { color: theme.accent }]}>{progress.progressPercent}%</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${progress.progressPercent}%`, backgroundColor: theme.accent }]} />
              </View>
            </View>
          ) : previewText ? (
            <Text style={styles.preview} numberOfLines={2}>
              {previewText}
            </Text>
          ) : null}

          <Button
            label={progress ? 'Continue reading' : 'Start reading'}
            icon={Play}
            size="lg"
            onPress={onPress}
            style={styles.cta}
          />
        </View>
      </StoryCover>
    </Animated.View>
  );
}

function Meta({ icon: Icon, text }: { icon?: typeof Clock3; text: string }) {
  return (
    <View style={styles.metaChip}>
      {Icon ? <Icon size={13} color={onArt.body} strokeWidth={2.2} /> : null}
      <Text style={styles.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 20,
    marginBottom: 28,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
  },
  cover: { width: '100%', height: HERO_HEIGHT, justifyContent: 'flex-end' },
  badge: { position: 'absolute', top: 16, left: 16, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  content: { padding: 20, gap: 10 },
  title: { color: onArt.title, fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { color: onArt.body, fontSize: 16, lineHeight: 22 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  metaText: { color: onArt.body, fontSize: 13, fontWeight: '600' },
  preview: { color: onArt.muted, fontSize: 14, lineHeight: 20 },
  progressBlock: { gap: 6 },
  progressHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressText: { color: onArt.body, fontSize: 13, fontWeight: '600', flex: 1 },
  progressPercent: { fontSize: 13, fontWeight: '800' },
  track: { height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  cta: { marginTop: 4 },
});
