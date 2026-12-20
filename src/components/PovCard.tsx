// src/components/PovCard.tsx
//
// Full-screen card that tells the reader who they are playing:
//   "YOU ARE PLAYING AS"  at the start of a story
//   "NOW PLAYING AS"      whenever the story switches to another character
// Tapping anywhere continues.

import React, { useEffect, useRef } from 'react';
import { Animated, Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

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
  const rise = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isSwitch ? 'Now playing as' : 'You are playing as'} ${name}. Tap to continue.`}
      onPress={onContinue}
      style={[StyleSheet.absoluteFill, styles.backdrop, { backgroundColor: theme.background + 'F2' }]}
    >
      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: rise }] }]}>
        {chapterLabel ? <Text style={[styles.chapter, { color: theme.textMuted }]}>{chapterLabel}</Text> : null}
        <Text style={[styles.kicker, { color: theme.accent }]}>{isSwitch ? 'NOW PLAYING AS' : 'YOU ARE PLAYING AS'}</Text>
        <View style={[styles.portrait, { borderColor: theme.accent }]}>
          {face ? (
            <Image source={face} style={styles.portraitImage} resizeMode="cover" />
          ) : (
            <Text style={[styles.initials, { color: theme.accent }]}>{initialsOf(name)}</Text>
          )}
        </View>
        <Text style={[styles.name, { color: theme.textPrimary }]}>{name}</Text>
        {intro ? <Text style={[styles.intro, { color: theme.textSecondary }]}>{intro}</Text> : null}
        <Text style={[styles.tap, { color: theme.textMuted }]}>Tap to continue</Text>
      </Animated.View>
    </Pressable>
  );
}

const PORTRAIT = 132;

const styles = StyleSheet.create({
  backdrop: { zIndex: 50, alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: { alignItems: 'center', maxWidth: 420 },
  chapter: { fontSize: 12, letterSpacing: 2, marginBottom: 10 },
  kicker: { fontSize: 13, fontWeight: '700', letterSpacing: 3, marginBottom: 22 },
  portrait: {
    width: PORTRAIT,
    height: PORTRAIT,
    borderRadius: PORTRAIT / 2,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  portraitImage: { width: '100%', height: '100%' },
  initials: { fontSize: 44, fontWeight: '700', letterSpacing: 2 },
  name: { fontSize: 28, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  intro: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 28 },
  tap: { fontSize: 12, letterSpacing: 1 },
});
