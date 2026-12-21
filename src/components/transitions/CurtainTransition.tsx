// src/components/transitions/CurtainTransition.tsx
//
// The story opens like a stage. Heavy velvet curtains in the story's colour
// fill the screen with a gold-trimmed valance across the top. The title fades
// in between them, holds, then the curtains draw apart and the first scene
// is there behind them. Tap anywhere to skip.

import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from '../ui/Text';

type Props = {
  onComplete: () => void;
  duration?: number;
  colors?: { primary: string; secondary: string; accent: string };
  title?: string;
  subtitle?: string;
};

const FOLDS = 5;
const GOLD = ['#7A5A1E', '#F3D27A', '#B8862B'];

/** Darkens a #RRGGBB colour; amount 0..1. */
function shade(hex: string, amount: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const f = (c: number) =>
    Math.max(0, Math.min(255, Math.round(c * (1 - amount))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function Curtain({
  side,
  color,
  width,
}: {
  side: 'left' | 'right';
  color: string;
  width: number;
}) {
  const dark = shade(color, 0.72);
  const mid = shade(color, 0.45);
  const lit = shade(color, 0.15);
  return (
    <View style={[styles.curtain, { width }]}>
      {Array.from({ length: FOLDS }).map((_, i) => (
        <LinearGradient
          key={i}
          colors={[dark, mid, lit, mid, dark]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.fold}
        />
      ))}
      {/* Gold trim along the edge where the two curtains meet. */}
      <LinearGradient
        colors={GOLD}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.trim, side === 'left' ? { right: 0 } : { left: 0 }]}
      />
      {/* Shadow at the bottom hem, so the curtain feels heavy. */}
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']}
        style={styles.hem}
      />
    </View>
  );
}

export const CurtainTransition: React.FC<Props> = ({
  onComplete,
  duration = 3000,
  colors = { primary: '#8E1B2E', secondary: '#F4E7D8', accent: '#E8C84A' },
  title = 'StoryLoom',
  subtitle,
}) => {
  const { width, height } = useWindowDimensions();
  const titleIn = useRef(new Animated.Value(0)).current;
  const open = useRef(new Animated.Value(0)).current;
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onComplete();
  };

  useEffect(() => {
    const hold = Math.max(500, duration - 2100);
    const anim = Animated.sequence([
      Animated.timing(titleIn, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(hold),
      Animated.parallel([
        Animated.timing(titleIn, {
          toValue: 2,
          duration: 350,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(open, {
          toValue: 1,
          duration: 1700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]);
    anim.start(({ finished }) => finished && finish());
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skip = () => {
    titleIn.stopAnimation();
    open.stopAnimation();
    Animated.parallel([
      Animated.timing(titleIn, {
        toValue: 2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(open, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => finish());
  };

  const half = width / 2 + 2;
  // Each curtain slides off its side and bunches up a little as it goes.
  const leftX = open.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -half * 0.88],
  });
  const rightX = open.interpolate({
    inputRange: [0, 1],
    outputRange: [0, half * 0.88],
  });
  const gather = open.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.45],
  });
  const valanceY = open.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0, 0, -140],
  });
  const fadeAll = open.interpolate({
    inputRange: [0, 0.9, 1],
    outputRange: [1, 1, 0],
  });

  const titleOpacity = titleIn.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, 1, 0],
  });
  const titleScale = titleIn.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0.92, 1, 1.06],
  });
  const lineScale = titleIn.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, 1, 1],
  });

  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={skip}
      accessibilityRole="button"
      accessibilityLabel={`${title}${
        subtitle ? `. ${subtitle}` : ''
      }. Tap to start.`}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: fadeAll }]}
        pointerEvents="none"
      >
        <Animated.View
          style={[
            styles.side,
            {
              left: 0,
              width: half,
              transform: [
                { translateX: leftX },
                { translateX: -half / 2 },
                { scaleX: gather },
                { translateX: half / 2 },
              ],
            },
          ]}
        >
          <Curtain side="left" color={colors.primary} width={half} />
        </Animated.View>
        <Animated.View
          style={[
            styles.side,
            {
              right: 0,
              width: half,
              transform: [
                { translateX: rightX },
                { translateX: half / 2 },
                { scaleX: gather },
                { translateX: -half / 2 },
              ],
            },
          ]}
        >
          <Curtain side="right" color={colors.primary} width={half} />
        </Animated.View>

        {/* Valance: a gathered band across the top with a gold fringe. */}
        <Animated.View
          style={[
            styles.valance,
            { width, transform: [{ translateY: valanceY }] },
          ]}
        >
          <LinearGradient
            colors={[shade(colors.primary, 0.75), shade(colors.primary, 0.35)]}
            style={styles.valanceBand}
          />
          <View style={styles.scallops}>
            {Array.from({ length: Math.ceil(width / 44) + 1 }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.scallop,
                  {
                    backgroundColor: shade(colors.primary, 0.35),
                    borderColor: GOLD[1],
                  },
                ]}
              />
            ))}
          </View>
        </Animated.View>

        {/* Title between the curtains. */}
        <View style={[styles.center, { top: height * 0.36 }]}>
          <Animated.View
            style={{
              opacity: titleOpacity,
              transform: [{ scale: titleScale }],
              alignItems: 'center',
            }}
          >
            <Animated.View
              style={[styles.rule, { transform: [{ scaleX: lineScale }] }]}
            >
              <LinearGradient
                colors={['rgba(243,210,122,0)', GOLD[1], 'rgba(243,210,122,0)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
            <Text style={styles.title} numberOfLines={2} adjustsFontSizeToFit>
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            <Animated.View
              style={[styles.rule, { transform: [{ scaleX: lineScale }] }]}
            >
              <LinearGradient
                colors={['rgba(243,210,122,0)', GOLD[1], 'rgba(243,210,122,0)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </Animated.View>
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  side: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  curtain: { flex: 1, flexDirection: 'row' },
  fold: { flex: 1 },
  trim: { position: 'absolute', top: 0, bottom: 0, width: 6 },
  hem: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 140 },
  valance: { position: 'absolute', top: 0, left: 0 },
  valanceBand: { height: 92 },
  scallops: { flexDirection: 'row', marginTop: -22, overflow: 'hidden' },
  scallop: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderBottomWidth: 3,
    marginRight: 0,
  },
  center: { position: 'absolute', left: 28, right: 28, alignItems: 'center' },
  rule: { width: 180, height: 2, marginVertical: 14, overflow: 'hidden' },
  title: {
    color: '#FFF6E0',
    fontSize: 40,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: {
    color: '#F3D27A',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 8,
    textAlign: 'center',
  },
});
