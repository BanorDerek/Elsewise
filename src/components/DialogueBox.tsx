// src/components/DialogueBox.tsx
//
// The words on screen.
// - dialogue: a bright speech bubble with the speaker's name on a coloured
//   ribbon and a little tail pointing at them (left for others, right for you)
// - narration: a dark glass panel, so the reader can tell it apart at a glance
//
// Tapping anywhere on it calls onNext(). Beat effects (shake, pulse, glitch,
// flash, fade) animate it.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Text } from './ui/Text';
import { Beat } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { MAX_FONT_SCALE } from '../theme/tokens';

type Props = {
  beat: Beat;
  /** The beat's text after variants are applied. Defaults to beat.text. */
  text?: string;
  speakerName?: string;
  /** True when the speaker is the character the reader is playing. */
  isYou?: boolean;
  /** The speaker's ribbon colour. */
  color?: string;
  /** Dev builds: the art file the app looked for and did not find. */
  missingArtPath?: string;
  /** Hide the "Tap to continue" hint (e.g. when choices are showing). */
  hideHint?: boolean;
  /** Overrides the hint text, e.g. "Tap to finish Chapter 2". */
  hint?: string;
  /** Tighter padding and slightly smaller text, when choices need the room. */
  dense?: boolean;
  onNext: () => void;
};

const BUBBLE = '#FFFBF3';
const INK = '#1C1A17';
const INK_SOFT = '#6B645A';

export default function DialogueBox({ beat, text, speakerName, isYou, color = '#0F766E', missingArtPath, hideHint, hint, dense, onNext }: Props) {
  const { theme } = useTheme();
  const isDialogue = beat.type === 'dialogue';
  const effect = beat.effect || 'none';
  const side = isYou ? 'right' : 'left';

  const entry = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const flash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    entry.setValue(0);
    Animated.timing(entry, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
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
            Animated.timing(pulse, { toValue: 1.025, duration: 240, useNativeDriver: true }),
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

  const translateY = entry.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  const scaleIn = entry.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] });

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
          transform: [{ translateY }, { translateX: shake }, { scale: Animated.multiply(pulse, scaleIn) }],
        }}
      >
        {isDialogue ? (
          <View>
            {speakerName ? (
              <View style={[styles.ribbonRow, side === 'right' && styles.ribbonRowRight]}>
                <View style={[styles.ribbon, { backgroundColor: color }]}>
                  <Text style={styles.ribbonText} numberOfLines={1}>
                    {speakerName.toUpperCase()}
                  </Text>
                  {isYou && (
                    <View style={styles.youTag}>
                      <Text style={[styles.youText, { color }]}>YOU</Text>
                    </View>
                  )}
                </View>
              </View>
            ) : null}
            <View style={[styles.bubble, dense && styles.bubbleDense, { borderColor: color }]}>
              <Animated.Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.speech, dense && styles.speechDense]}>
                {text ?? beat.text}
              </Animated.Text>
              {__DEV__ && missingArtPath ? <Text style={styles.missingArt}>art missing: {missingArtPath}</Text> : null}
              {!hideHint && <Hint label={hint} color={hint ? color : INK_SOFT} />}
              <Animated.View pointerEvents="none" style={[styles.flash, { opacity: flash }]} />
            </View>
          </View>
        ) : (
          <View style={[styles.narration, dense && styles.narrationDense, { borderColor: effect === 'glitch' || effect === 'flash' ? theme.accent : 'rgba(255,255,255,0.14)' }]}>
            <Animated.Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.narrationText, dense && styles.speechDense]}>
              {text ?? beat.text}
            </Animated.Text>
            {__DEV__ && missingArtPath ? <Text style={styles.missingArt}>art missing: {missingArtPath}</Text> : null}
            {!hideHint && <Hint label={hint} color={hint ? theme.accent : 'rgba(255,255,255,0.6)'} />}
            <Animated.View pointerEvents="none" style={[styles.flash, { opacity: flash }]} />
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

function Hint({ label, color }: { label?: string; color: string }) {
  return (
    <View style={styles.hintRow}>
      <Text style={[styles.hint, { color }]} numberOfLines={1}>
        {label ?? 'Tap to continue'}
      </Text>
      <ChevronRight size={14} color={color} strokeWidth={2.6} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 14, paddingBottom: 10 },

  ribbonRow: { flexDirection: 'row', paddingHorizontal: 18, marginBottom: -16, zIndex: 3, elevation: 13 },
  ribbonRowRight: { justifyContent: 'flex-end' },
  ribbon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  ribbonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', letterSpacing: 1.4, flexShrink: 1 },
  youTag: { backgroundColor: '#FFFFFF', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  youText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },

  bubble: {
    backgroundColor: BUBBLE,
    borderRadius: 24,
    borderWidth: 3,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 12,
  },
  speech: { color: INK, fontSize: 18, lineHeight: 27, fontWeight: '600' },

  narration: {
    backgroundColor: 'rgba(11, 15, 20, 0.86)',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  narrationText: { color: '#F3F5F7', fontSize: 17, lineHeight: 27, fontWeight: '400' },
  bubbleDense: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 10 },
  narrationDense: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 10 },
  speechDense: { fontSize: 16, lineHeight: 22 },

  missingArt: { marginTop: 6, fontSize: 11, color: '#D13F3F' },
  hintRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2, marginTop: 8 },
  hint: { fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },
  flash: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#FFFFFF' },
});
