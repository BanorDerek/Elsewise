// src/components/PovCard.tsx
//
// Full-screen card that tells the reader who they are playing:
//   "YOU ARE PLAYING AS"  at the start of a story (or a replayed chapter)
//   "NOW PLAYING AS"      whenever the story switches to another character
// Tapping anywhere continues.

import React, { useEffect, useRef } from 'react';
import { Animated, Image, ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './ui/Text';
import Button from './ui/Button';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/tokens';

type Props = {
  name: string;
  intro?: string;
  face?: ImageSourcePropType | null;
  isSwitch: boolean;
  chapterLabel?: string;
  onContinue: () => void;
};

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export default function PovCard({ name, intro, face, isSwitch, chapterLabel, onContinue }: Props) {
  const { theme } = useTheme();
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isSwitch ? 'Now playing as' : 'You are playing as'} ${name}. Tap to continue.`}
      onPress={onContinue}
      style={[StyleSheet.absoluteFill, styles.backdrop, { backgroundColor: theme.scrimStrong }]}
    >
      <Animated.View
        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, opacity: fade, transform: [{ translateY: rise }] }]}
      >
        {chapterLabel ? (
          <Text style={[styles.chapter, { color: theme.textMuted }]} numberOfLines={2}>
            {chapterLabel}
          </Text>
        ) : null}
        <View style={[styles.kickerPill, { backgroundColor: theme.accentSoft }]}>
          <Text style={[styles.kicker, { color: theme.accent }]}>{isSwitch ? 'NOW PLAYING AS' : 'YOU ARE PLAYING AS'}</Text>
        </View>
        <View style={[styles.portrait, { borderColor: theme.accent, backgroundColor: theme.surfaceElevated }]}>
          {face ? (
            <Image source={face} style={styles.portraitImage} resizeMode="cover" accessibilityLabel={`Picture of ${name}`} />
          ) : (
            <Text style={[styles.initials, { color: theme.accent }]}>{initialsOf(name)}</Text>
          )}
        </View>
        <Text style={[styles.name, { color: theme.textPrimary }]}>{name}</Text>
        {intro ? <Text style={[styles.intro, { color: theme.textSecondary }]}>{intro}</Text> : null}
        <Button label="Continue" onPress={onContinue} size="lg" style={styles.button} />
      </Animated.View>
    </Pressable>
  );
}

const PORTRAIT = 120;

const styles = StyleSheet.create({
  backdrop: { zIndex: 50, alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  chapter: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginBottom: 12, textAlign: 'center' },
  kickerPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, marginBottom: 20 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1.6 },
  portrait: {
    width: PORTRAIT,
    height: PORTRAIT,
    borderRadius: PORTRAIT / 2,
    borderWidth: 3,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  portraitImage: { width: '100%', height: '100%' },
  initials: { fontSize: 40, fontWeight: '800', letterSpacing: 1 },
  name: { fontSize: 28, lineHeight: 34, fontWeight: '800', marginBottom: 10, textAlign: 'center' },
  intro: { fontSize: 16, lineHeight: 24, textAlign: 'center', marginBottom: 22 },
  button: { alignSelf: 'stretch' },
});
