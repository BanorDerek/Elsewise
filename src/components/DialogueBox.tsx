// src/components/DialogueBox.tsx
//
// The reading panel at the bottom of the story screen.
// - narration: text only
// - dialogue: the speaker's portrait sits on the panel's top edge, with
//   their name in a pill; "(you)" marks the character the reader plays
//
// Tapping anywhere on the panel calls onNext(). Beat effects (shake, pulse,
// glitch, flash, fade) animate the panel.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Text } from './ui/Text';
import { Beat } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { MAX_FONT_SCALE, radius } from '../theme/tokens';

type Props = {
  beat: Beat;
  /** The beat's text after variants are applied. Defaults to beat.text. */
  text?: string;
  speakerName?: string;
  /** True when the speaker is the character the reader is playing. */
  isYou?: boolean;
  faceImage?: any;
  /** Dev builds: the face file the app looked for and did not find. */
  missingArtPath?: string;
  /** Hide the "Tap to continue" hint (e.g. when choices are showing). */
  hideHint?: boolean;
  /** Overrides the hint text, e.g. "Tap to finish Chapter 2". */
  hint?: string;
  onNext: () => void;
};

const PORTRAIT = 84;

function initialsOf(name?: string) {
  if (!name) return '?';
  const parts = name.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/);
  return (parts[0]?.[0] ?? '?').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
}

export default function DialogueBox({ beat, text, speakerName, isYou, faceImage, missingArtPath, hideHint, hint, onNext }: Props) {
  const { theme, isDarkMode } = useTheme();
  const isDialogue = beat.type === 'dialogue';
  const effect = beat.effect || 'none';

  const entry = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const flash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    entry.setValue(0);
    Animated.timing(entry, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [beat.id, entry]);

  useEffect(() => {
    shake.setValue(0);
    pulse.setValue(1);
    fade.setValue(1);
    flash.setValue(0);
    let anim: Animated.CompositeAnimation | null = null;
    const seq = (values: number[]) =>
      Animated.sequence(values.map((v) => Animated.timing(shake, { toValue: v, duration: 40, useNativeDriver: true })));
    switch (effect) {
      case 'shake':
        anim = seq([12, -10, 9, -7, 5, -4, 3, -2, 0]);
        break;
      case 'glitch':
        anim = Animated.parallel([
          seq([8, -6, 5, -3, 0]),
          Animated.sequence([
            Animated.timing(flash, { toValue: 0.35, duration: 40, useNativeDriver: true }),
            Animated.timing(flash, { toValue: 0, duration: 260, useNativeDriver: true }),
          ]),
        ]);
        break;
      case 'pulse':
        anim = Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, { toValue: 1.02, duration: 240, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 1, duration: 240, useNativeDriver: true }),
          ]),
          { iterations: 3 },
        );
        break;
      case 'fade':
        fade.setValue(0.25);
        anim = Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true });
        break;
      case 'flash':
        anim = Animated.sequence([
          Animated.timing(flash, { toValue: 0.8, duration: 40, useNativeDriver: true }),
          Animated.timing(flash, { toValue: 0, duration: 420, useNativeDriver: true }),
        ]);
        break;
    }
    anim?.start();
    return () => anim?.stop();
  }, [effect, shake, pulse, fade, flash]);

  const translateY = entry.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  const panelBg = isDarkMode ? 'rgba(20, 26, 33, 0.94)' : 'rgba(255, 255, 255, 0.96)';
  const glow = effect === 'glitch' || effect === 'flash';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${speakerName ? speakerName + ': ' : ''}${text ?? beat.text}`}
      accessibilityHint={hideHint ? undefined : 'Tap to continue'}
      onPress={onNext}
      style={styles.container}
    >
      <Animated.View
        style={{
          opacity: Animated.multiply(entry, fade),
          transform: [{ translateY }, { translateX: shake }, { scale: pulse }],
        }}
      >
        {isDialogue && (
          <View style={styles.portraitRow}>
            <View style={[styles.portrait, { borderColor: isYou ? theme.accent : theme.borderStrong, backgroundColor: theme.surfaceElevated }]}>
              {faceImage ? (
                <Image source={faceImage} style={styles.portraitImage} resizeMode="cover" />
              ) : (
                <Text style={[styles.initials, { color: theme.textSecondary }]}>{initialsOf(speakerName)}</Text>
              )}
            </View>
          </View>
        )}

        <View
          style={[
            styles.panel,
            isDialogue && styles.panelWithPortrait,
            { backgroundColor: panelBg, borderColor: glow ? theme.accent : theme.border },
          ]}
        >
          {isDialogue && speakerName ? (
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: theme.textPrimary }]} numberOfLines={1}>
                {speakerName}
              </Text>
              {isYou && (
                <View style={[styles.youPill, { backgroundColor: theme.accent }]}>
                  <Text style={[styles.youText, { color: theme.onAccent }]}>YOU</Text>
                </View>
              )}
            </View>
          ) : null}

          <Animated.Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            style={[styles.body, { color: theme.textPrimary }, !isDialogue && styles.narration]}
          >
            {text ?? beat.text}
          </Animated.Text>

          {__DEV__ && missingArtPath ? <Text style={[styles.missingArt, { color: theme.danger }]}>art missing: {missingArtPath}</Text> : null}

          {!hideHint && (
            <View style={styles.hintRow}>
              <Text style={[styles.hint, { color: hint ? theme.accent : theme.textMuted }]} numberOfLines={1}>
                {hint ?? 'Tap to continue'}
              </Text>
              <ChevronRight size={14} color={hint ? theme.accent : theme.textMuted} strokeWidth={2.4} />
            </View>
          )}

          <Animated.View pointerEvents="none" style={[styles.flash, { opacity: flash }]} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 14, paddingBottom: 10 },
  portraitRow: { paddingLeft: 18, zIndex: 2, marginBottom: -PORTRAIT / 2 },
  portrait: {
    width: PORTRAIT,
    height: PORTRAIT,
    borderRadius: PORTRAIT / 2,
    borderWidth: 2.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  portraitImage: { width: '100%', height: '100%' },
  initials: { fontSize: 28, fontWeight: '800', letterSpacing: 1 },
  panel: {
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  panelWithPortrait: { paddingTop: PORTRAIT / 2 + 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  name: { fontSize: 15, fontWeight: '800', letterSpacing: 0.2, flexShrink: 1 },
  youPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  youText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  body: { fontSize: 18, lineHeight: 28, fontWeight: '400', letterSpacing: 0.1 },
  narration: { fontStyle: 'normal' },
  missingArt: { marginTop: 6, fontSize: 11 },
  hintRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2, marginTop: 10 },
  hint: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  flash: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#FFFFFF' },
});
