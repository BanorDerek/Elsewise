// src/components/transitions/VortexTransition.tsx
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions, Easing } from 'react-native';
import Svg, { Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { APP_NAME } from '../../brand';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  onComplete: () => void;
  duration?: number;
  colors?: { primary: string; secondary: string; accent: string };
  title?: string;
  subtitle?: string;
};

const VortexParticle: React.FC<{
  index: number;
  total: number;
  progress: Animated.Value;
  radius: number;
  color: string;
}> = ({ index, total, progress, radius, color }) => {
  const angle = (index / total) * Math.PI * 2;
  const startRadius = radius * 0.15;
  const offsetX = (index % 7 - 3) * 4;
  const offsetY = (index % 11 - 5) * 3;

  const x = progress.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [
      SCREEN_WIDTH / 2 + Math.cos(angle) * startRadius + offsetX,
      SCREEN_WIDTH / 2 + Math.cos(angle + 0.5) * (radius * 0.4) + offsetX,
      SCREEN_WIDTH / 2 + Math.cos(angle + 1) * (radius * 0.7) + offsetX,
      SCREEN_WIDTH / 2 + Math.cos(angle * 3 + 2) * radius * 1.3 + offsetX,
    ],
  });

  const y = progress.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [
      SCREEN_HEIGHT / 2 + Math.sin(angle) * startRadius + offsetY,
      SCREEN_HEIGHT / 2 + Math.sin(angle + 0.5) * (radius * 0.4) + offsetY,
      SCREEN_HEIGHT / 2 + Math.sin(angle + 1) * (radius * 0.7) + offsetY,
      SCREEN_HEIGHT / 2 + Math.sin(angle * 3 + 2) * radius * 1.3 + offsetY,
    ],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [1, 0.9, 0.4, 0],
  });

  const scale = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.1],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          transform: [{ translateX: x }, { translateY: y }, { scale }],
          opacity,
          backgroundColor: color,
        },
      ]}
    />
  );
};

export const VortexTransition: React.FC<Props> = ({
  onComplete,
  duration = 2200,
  colors = { primary: '#C9A66B', secondary: '#F4E7D8', accent: '#E8C84A' },
  title = APP_NAME,
  subtitle = 'A New Chapter Begins',
}) => {
  const progress = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const PARTICLE_COUNT = 60;
  const radius = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) * 0.7;

  useEffect(() => {
    const anim = Animated.parallel([
      Animated.timing(progress, {
        toValue: 1,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
    ]);
    anim.start(({ finished }) => {
      if (finished) onComplete();
    });
    // Stop cleanly if the screen closes mid-transition.
    return () => anim.stop();
  }, [duration]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  const scale = scaleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.5, 2],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 1, 0],
  });

  const swirlOpacity = progress.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0.6, 1, 0],
  });

  return (
    <Animated.View style={[styles.container, { opacity, backgroundColor: '#0F0B14' }]}>
      <View style={styles.particleContainer}>
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
          <VortexParticle
            key={i}
            index={i}
            total={PARTICLE_COUNT}
            progress={progress}
            radius={radius}
            color={i % 3 === 0 ? colors.primary : i % 3 === 1 ? colors.accent : colors.secondary}
          />
        ))}
      </View>

      <Animated.View
        style={[
          styles.textContainer,
          { transform: [{ rotate: rotation }, { scale }], opacity: swirlOpacity },
        ]}
      >
        <Svg width={280} height={280} viewBox="0 0 300 300">
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.25" />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="150" cy="150" r="120" fill="url(#glow)" />
          <Circle cx="150" cy="150" r="8" fill={colors.primary} />
          <Path
            d="M150 30 C180 30, 200 50, 210 80 C220 110, 215 140, 200 170 C185 200, 160 220, 140 240 C120 260, 100 270, 90 260 C80 250, 85 220, 100 190 C115 160, 140 140, 160 120 C180 100, 190 80, 180 60 C170 40, 150 30, 150 30Z"
            stroke={colors.primary}
            strokeWidth="2"
            fill="none"
            opacity="0.6"
          />
          <Path
            d="M150 50 C170 50, 185 65, 190 90 C195 115, 185 140, 170 160 C155 180, 135 190, 120 200 C105 210, 95 215, 90 210 C85 205, 90 185, 105 165 C120 145, 145 130, 165 115 C185 100, 185 80, 170 65 C155 50, 150 50, 150 50Z"
            stroke={colors.accent}
            strokeWidth="1.5"
            fill={`${colors.primary}10`}
            opacity="0.4"
          />
          <Path
            d="M220 70 C230 90, 235 120, 220 150 C205 180, 180 190, 160 180 C170 170, 185 145, 185 120 C185 95, 195 80, 220 70Z"
            fill={colors.primary}
            opacity="0.2"
          />
        </Svg>
      </Animated.View>

      <Animated.Text style={[styles.titleText, { opacity: swirlOpacity, transform: [{ scale }] }]}>
        {title}
      </Animated.Text>
      <Animated.Text
        style={[
          styles.subtitleText,
          {
            opacity: swirlOpacity.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 0.8, 0],
            }),
          },
        ]}
      >
        {subtitle}
      </Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  particleContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  textContainer: { justifyContent: 'center', alignItems: 'center', width: 300, height: 300 },
  titleText: {
    position: 'absolute',
    color: '#F4E7D8',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(201, 166, 107, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginTop: 320,
  },
  subtitleText: {
    position: 'absolute',
    color: '#C9A66B',
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 4,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 365,
  },
});