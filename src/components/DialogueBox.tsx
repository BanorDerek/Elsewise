// src/components/DialogueBox.tsx
//
// The bottom text container. Two visual modes:
// - narration beat: full-width text, no portrait
// - dialogue beat: a large, elegant portrait with depth
//
// Tapping anywhere on the box calls onNext().
//
// Effects:
// - glitch: text jitters and distorts (supernatural moments)
// - flash: white flash overlay (shock/surprise)
// - shake: box shakes violently (car chase, action)
// - pulse: box pulses like a heartbeat (tension)
// - fade: box fades in/out (calm/resolve)

import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated, Easing, Dimensions } from 'react-native';
import { Beat } from '../engine/types';
import { useTheme } from '../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Props = {
  beat: Beat;
  /** The beat's text after variants are applied. Defaults to beat.text. */
  text?: string;
  speakerName?: string;
  faceImage?: any;
  /** Dev builds: the face file the app looked for and did not find. */
  missingArtPath?: string;
  onNext: () => void;
};

function initialsOf(name?: string) {
  if (!name) return '?';
  const parts = name.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/);
  return (parts[0]?.[0] ?? '?').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
}

export default function DialogueBox({ beat, text, speakerName, faceImage, missingArtPath, onNext }: Props) {
  const { theme } = useTheme();
  const isDialogue = beat.type === 'dialogue';
  const effect = beat.effect || 'none';

  // ALL hooks must be called unconditionally
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const glitchOffsetX = useRef(new Animated.Value(0)).current;
  const glitchOffsetY = useRef(new Animated.Value(0)).current;
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const entryAnim = useRef(new Animated.Value(0)).current;

  // Entry animation
  useEffect(() => {
    entryAnim.setValue(0);
    Animated.timing(entryAnim, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [beat.id, entryAnim]);

  // Effect animations
  useEffect(() => {
    shakeAnim.setValue(0);
    pulseAnim.setValue(1);
    fadeAnim.setValue(1);
    glitchOffsetX.setValue(0);
    glitchOffsetY.setValue(0);
    flashOpacity.setValue(0);

    shakeAnim.stopAnimation();
    pulseAnim.stopAnimation();
    fadeAnim.stopAnimation();
    glitchOffsetX.stopAnimation();
    glitchOffsetY.stopAnimation();
    flashOpacity.stopAnimation();

    if (!effect || effect === 'none') {
      return;
    }

    switch (effect) {
      case 'shake':
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 1.5, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -1.2, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 1.2, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -0.8, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0.8, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -0.6, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0.6, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -0.4, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0.4, duration: 40, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
        ]).start();
        break;

      case 'pulse':
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, { toValue: 1.02, duration: 250, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 0.98, duration: 250, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
          ]),
          { iterations: 3 }
        ).start();
        break;

      case 'fade':
        fadeAnim.setValue(0.3);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
          easing: Easing.ease,
        }).start();
        break;

      case 'glitch': {
        const glitchSequence = Animated.sequence([
          Animated.parallel([
            Animated.timing(glitchOffsetX, { toValue: 10, duration: 30, useNativeDriver: true }),
            Animated.timing(glitchOffsetY, { toValue: -6, duration: 30, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(glitchOffsetX, { toValue: -8, duration: 30, useNativeDriver: true }),
            Animated.timing(glitchOffsetY, { toValue: 4, duration: 30, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(glitchOffsetX, { toValue: 6, duration: 30, useNativeDriver: true }),
            Animated.timing(glitchOffsetY, { toValue: -3, duration: 30, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(glitchOffsetX, { toValue: -4, duration: 30, useNativeDriver: true }),
            Animated.timing(glitchOffsetY, { toValue: 2, duration: 30, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(glitchOffsetX, { toValue: 0, duration: 30, useNativeDriver: true }),
            Animated.timing(glitchOffsetY, { toValue: 0, duration: 30, useNativeDriver: true }),
          ]),
        ]);

        Animated.sequence([
          Animated.timing(flashOpacity, { toValue: 0.4, duration: 30, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0.2, duration: 30, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0.1, duration: 30, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();

        glitchSequence.start();
        break;
      }

      case 'flash':
        Animated.sequence([
          Animated.timing(flashOpacity, { toValue: 0.9, duration: 40, useNativeDriver: true }),
          Animated.timing(flashOpacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
        ]).start();
        break;

      default:
        break;
    }

    return () => {
      shakeAnim.stopAnimation();
      pulseAnim.stopAnimation();
      fadeAnim.stopAnimation();
      glitchOffsetX.stopAnimation();
      glitchOffsetY.stopAnimation();
      flashOpacity.stopAnimation();
    };
  }, [effect, shakeAnim, pulseAnim, fadeAnim, glitchOffsetX, glitchOffsetY, flashOpacity]);

  // Interpolations
  const shakeTranslateX = shakeAnim.interpolate({
    inputRange: [-1.5, -1.2, -0.8, -0.6, -0.4, 0, 0.4, 0.6, 0.8, 1.2, 1.5],
    outputRange: [-14, -10, -7, -5, -3, 0, 3, 5, 7, 10, 14],
  });

  const shakeTranslateY = shakeAnim.interpolate({
    inputRange: [-1.5, -1.2, -0.8, -0.6, -0.4, 0, 0.4, 0.6, 0.8, 1.2, 1.5],
    outputRange: [8, 6, 4, 3, 2, 0, -2, -3, -4, -6, -8],
  });

  const entryTranslateY = entryAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  let transform: any[] = [{ translateY: entryTranslateY }];
  let boxOpacity: any = entryAnim;
  let textOpacity = 1;

  if (effect === 'shake') {
    transform = [{ translateX: shakeTranslateX }, { translateY: shakeTranslateY }];
    boxOpacity = 1;
  } else if (effect === 'glitch') {
    transform = [{ translateX: glitchOffsetX }, { translateY: glitchOffsetY }];
    boxOpacity = 1;
  } else if (effect === 'pulse') {
    transform = [{ scale: pulseAnim }];
    boxOpacity = 1;
  } else if (effect === 'fade') {
    boxOpacity = fadeAnim as any;
    textOpacity = fadeAnim as any;
  }

  const showFlash = effect === 'flash' || effect === 'glitch';
  const showGlitch = effect === 'glitch';
  const showBorderGlow = effect === 'glitch' || effect === 'flash';

  return (
    <TouchableOpacity activeOpacity={0.92} onPress={onNext} style={styles.container}>
      {/* Large Portrait - prominent and elegant */}
      {isDialogue && (
        <Animated.View
          style={[
            styles.portraitWrap,
            {
              transform: [
                { translateY: entryTranslateY },
                ...(effect === 'pulse' ? [{ scale: pulseAnim }] : []),
                ...(effect === 'glitch' ? [{ translateX: glitchOffsetX }, { translateY: glitchOffsetY }] : []),
              ],
              opacity: entryAnim,
            },
          ]}
        >
          <View style={[styles.portraitContainer, { shadowColor: theme.accent }]}>
            <View style={[styles.portraitGlow, { backgroundColor: theme.accent + '0A', shadowColor: theme.accent }]} />
            {faceImage ? (
              <Image source={faceImage} style={styles.portraitImage} resizeMode="cover" />
            ) : (
              <View style={[styles.portraitImage, styles.initials, { borderColor: theme.accent + '55' }]}>
                <Text style={[styles.initialsText, { color: theme.accent }]}>{initialsOf(speakerName)}</Text>
              </View>
            )}
            <View style={[styles.portraitAccent, { borderColor: theme.accent + '33' }]} />
            {showGlitch && <View style={styles.portraitGlitchOverlay} />}
          </View>
        </Animated.View>
      )}

      <Animated.View
        style={[
          styles.box,
          isDialogue && styles.boxWithPortrait,
          {
            opacity: boxOpacity,
            transform,
            backgroundColor: theme.surface + 'EE',
            borderColor: theme.border,
          },
          showBorderGlow && [styles.glowBorder, { borderColor: theme.accent, shadowColor: theme.accent }],
        ]}
      >
        <View style={[styles.decorativeGoldLine, { backgroundColor: theme.accent + '26' }]} />

        <View style={styles.textArea}>
          {isDialogue && speakerName && (
            <View style={styles.speakerPlaque}>
              <View style={[styles.speakerDot, { backgroundColor: theme.accent }]} />
              <Animated.Text
                style={[
                  styles.speakerName,
                  { color: theme.accent },
                  effect === 'fade' ? { opacity: fadeAnim } : {},
                  effect === 'glitch' && styles.glitchText,
                ]}
              >
                {speakerName}
              </Animated.Text>
            </View>
          )}
          <Animated.Text
            style={[
              styles.bodyText,
              { color: theme.textPrimary },
              effect === 'fade' ? { opacity: fadeAnim } : {},
              effect === 'glitch' && styles.glitchText,
            ]}
          >
            {text ?? beat.text}
          </Animated.Text>
          {__DEV__ && missingArtPath && (
            <Text style={styles.missingArt}>art missing: {missingArtPath}</Text>
          )}
        </View>

        {showFlash && (
          <Animated.View style={[styles.flashOverlay, { opacity: flashOpacity }]} />
        )}

        {showGlitch && <Animated.View style={[styles.glitchOverlay, { opacity: 0.08 }]} />}

        {showGlitch && (
          <Animated.View
            style={[styles.scanline, { transform: [{ translateY: glitchOffsetY }] }]}
          />
        )}
      </Animated.View>

      <Animated.Text
        style={[
          styles.nextHint,
          { color: theme.textMuted },
          effect === 'fade' ? { opacity: fadeAnim } : {},
        ]}
      >
        tap to continue ▸
      </Animated.Text>
    </TouchableOpacity>
  );
}

const PORTRAIT_SIZE = 110;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  portraitWrap: {
    alignItems: 'flex-start',
    marginLeft: 16,
    zIndex: 2,
  },
  portraitContainer: {
    width: PORTRAIT_SIZE,
    height: PORTRAIT_SIZE,
    borderRadius: PORTRAIT_SIZE / 2,
    position: 'relative',
    overflow: 'visible',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  portraitGlow: {
    position: 'absolute',
    top: -12,
    left: -12,
    right: -12,
    bottom: -12,
    borderRadius: (PORTRAIT_SIZE + 24) / 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
  },
  initials: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  initialsText: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: 2,
  },
  missingArt: {
    marginTop: 6,
    fontSize: 10,
    color: '#FF8A80',
  },
  portraitImage: {
    width: '100%',
    height: '100%',
    borderRadius: PORTRAIT_SIZE / 2,
    backgroundColor: '#0F0B14',
  },
  portraitAccent: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: (PORTRAIT_SIZE + 4) / 2,
    borderWidth: 0.5,
  },
  portraitGlitchOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: PORTRAIT_SIZE / 2,
    backgroundColor: 'rgba(74, 144, 217, 0.12)',
  },
  box: {
    borderRadius: 24,
    borderWidth: 0.5,
    padding: 24,
    paddingRight: 20,
    paddingLeft: 28,
    minHeight: 100,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  boxWithPortrait: {
    marginTop: -(PORTRAIT_SIZE / 2) - 8,
    paddingTop: PORTRAIT_SIZE / 2 + 24,
    paddingLeft: 28,
  },
  glowBorder: {
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 16,
  },
  decorativeGoldLine: {
    position: 'absolute',
    left: 0,
    top: 24,
    bottom: 24,
    width: 2.5,
    borderRadius: 2,
  },
  textArea: {
    justifyContent: 'center',
    paddingLeft: 8,
  },
  speakerPlaque: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  speakerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 10,
    opacity: 0.6,
  },
  speakerName: {
    fontWeight: '500',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.75,
  },
  bodyText: {
    fontSize: 17,
    lineHeight: 26,
    letterSpacing: 0.4,
    fontWeight: '400',
  },
  glitchText: {
    textShadowColor: 'rgba(74, 144, 217, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  nextHint: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 8,
    marginRight: 8,
    letterSpacing: 0.6,
    opacity: 0.35,
  },
  flashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 24,
    pointerEvents: 'none',
  },
  glitchOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(74, 144, 217, 0.05)',
    borderRadius: 24,
    pointerEvents: 'none',
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(74, 144, 217, 0.1)',
    borderRadius: 24,
    pointerEvents: 'none',
    top: '50%',
  },
});