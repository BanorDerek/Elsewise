// src/components/transitions/CurtainTransition.tsx
//
// The story opens like a stage. A real velvet curtain picture
// (assets/app/ui/curtain.png) fills the screen with the title on it; then the
// picture splits down the middle and the two halves draw apart onto the
// first scene. Without the picture, the title shows on black and fades out
// like a film opening. Tap anywhere to skip.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from '../ui/Text';
import { getUiImage } from '../../assets';
import { APP_NAME } from '../../brand';

type Props = {
  onComplete: () => void;
  duration?: number;
  colors?: { primary: string; secondary: string; accent: string };
  title?: string;
  subtitle?: string;
};

const GOLD = '#F3D27A';

export const CurtainTransition: React.FC<Props> = ({ onComplete, duration = 3200, title = APP_NAME, subtitle }) => {
  const { width, height } = useWindowDimensions();
  const curtain = getUiImage('curtain');
  const titleIn = useRef(new Animated.Value(0)).current;
  const open = useRef(new Animated.Value(0)).current;
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onComplete();
  };

  const openDuration = curtain ? 1800 : 900;

  // The curtain picture can take a moment to decode. Until it has, a solid
  // stage-black cover hides the scene, so the chapter never shows early.
  // The curtain only starts moving once the picture is on screen (or after
  // a second, if it never loads).
  const [ready, setReady] = useState(!curtain);
  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => setReady(true), 1000);
    return () => clearTimeout(t);
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const hold = Math.max(500, duration - 700 - openDuration);
    const anim = Animated.sequence([
      Animated.timing(titleIn, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(hold),
      Animated.parallel([
        Animated.timing(titleIn, { toValue: 2, duration: 400, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(open, { toValue: 1, duration: openDuration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ]);
    anim.start(({ finished }) => finished && finish());
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const skip = () => {
    titleIn.stopAnimation();
    open.stopAnimation();
    Animated.parallel([
      Animated.timing(titleIn, { toValue: 2, duration: 200, useNativeDriver: true }),
      Animated.timing(open, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start(() => finish());
  };

  const half = Math.ceil(width / 2);
  const titleOpacity = titleIn.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] });
  const titleScale = titleIn.interpolate({ inputRange: [0, 1, 2], outputRange: [0.94, 1, 1.04] });
  const lineScale = titleIn.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 1] });

  const rule = (
    <Animated.View style={[styles.rule, { transform: [{ scaleX: lineScale }] }]}>
      <LinearGradient
        colors={['rgba(243,210,122,0)', GOLD, 'rgba(243,210,122,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );

  const titleBlock = (
    <View style={[styles.center, { top: height * 0.36 }]} pointerEvents="none">
      <Animated.View style={{ opacity: titleOpacity, transform: [{ scale: titleScale }], alignItems: 'center' }}>
        {rule}
        <Text style={styles.title} numberOfLines={2} adjustsFontSizeToFit>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {rule}
      </Animated.View>
    </View>
  );

  let stage: React.ReactNode;
  if (curtain) {
    // Each half slides off its own side and bunches up a little as it goes.
    const leftX = open.interpolate({ inputRange: [0, 1], outputRange: [0, -half * 0.98] });
    const rightX = open.interpolate({ inputRange: [0, 1], outputRange: [0, half * 0.98] });
    const gather = open.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] });
    const fadeEnd = open.interpolate({ inputRange: [0, 0.92, 1], outputRange: [1, 1, 0] });
    const picture = (offset: number) => (
      <Image
        source={curtain}
        resizeMode="cover"
        fadeDuration={0}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        style={{ position: 'absolute', top: 0, left: offset, width, height }}
      />
    );
    // The solid cover vanishes the instant the curtain starts to part.
    const coverOpacity = open.interpolate({ inputRange: [0, 0.02], outputRange: [1, 0], extrapolate: 'clamp' });
    stage = (
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeEnd }]} pointerEvents="none">
        <Animated.View style={[StyleSheet.absoluteFill, styles.black, { opacity: coverOpacity }]} />
        <Animated.View
          style={[
            styles.half,
            {
              left: 0,
              width: half,
              transform: [{ translateX: leftX }, { translateX: -half / 2 }, { scaleX: gather }, { translateX: half / 2 }],
            },
          ]}
        >
          {picture(0)}
          {/* A soft shadow along the opening edge gives the fabric depth as it parts. */}
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.45)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.edgeRight}
          />
        </Animated.View>
        <Animated.View
          style={[
            styles.half,
            {
              right: 0,
              width: half,
              transform: [{ translateX: rightX }, { translateX: half / 2 }, { scaleX: gather }, { translateX: -half / 2 }],
            },
          ]}
        >
          {picture(-(width - half))}
          <LinearGradient
            colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.edgeLeft}
          />
        </Animated.View>
        {titleBlock}
      </Animated.View>
    );
  } else {
    // No curtain picture yet: the title on black, then the black fades away.
    const fade = open.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
    stage = (
      <Animated.View style={[StyleSheet.absoluteFill, styles.black, { opacity: fade }]} pointerEvents="none">
        {titleBlock}
      </Animated.View>
    );
  }

  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={skip}
      accessibilityRole="button"
      accessibilityLabel={`${title}${subtitle ? `. ${subtitle}` : ''}. Tap to start.`}
    >
      {stage}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  half: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  edgeRight: { position: 'absolute', top: 0, bottom: 0, right: 0, width: 36 },
  edgeLeft: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 36 },
  black: { backgroundColor: '#07090C' },
  center: { position: 'absolute', left: 28, right: 28, alignItems: 'center' },
  rule: { width: 180, height: 2, marginVertical: 14, overflow: 'hidden' },
  title: {
    color: '#FFF6E0',
    fontSize: 40,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  subtitle: {
    color: GOLD,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
});
