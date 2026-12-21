// src/components/StatPopup.tsx
//
// Floating stat change notification that appears and fades out.

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing, AccessibilityInfo } from 'react-native';
import { Text } from './ui/Text';
import { useTheme } from '../context/ThemeContext';
import { StatDef } from '../engine/types';
import StatIcon from './StatIcon';

export interface StatPopupData {
  def: StatDef;
  value: number;
}

interface StatPopupProps {
  data: StatPopupData | null;
  onComplete: () => void;
  displayDuration?: number;
  fadeDuration?: number;
}

export default function StatPopup({ 
  data, 
  onComplete, 
  displayDuration = 2500,
  fadeDuration = 600
}: StatPopupProps) {
  const { theme } = useTheme();
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (!data) return;

    // Screen readers hear the change too, e.g. "Composure up 1".
    AccessibilityInfo.announceForAccessibility(
      `${data.def.label} ${data.value >= 0 ? 'up' : 'down'} ${Math.abs(data.value)}`,
    );

    translateY.setValue(0);
    opacity.setValue(1);
    scale.setValue(0.5);

    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 6,
    }).start();

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -80,
        duration: displayDuration + fadeDuration,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: fadeDuration,
        delay: displayDuration,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start(() => {
      onComplete();
    });
  }, [data, displayDuration, fadeDuration]);

  if (!data) return null;

  const isPositive = data.value > 0;
  const statName = data.def.label;
  const color = data.def.color || theme.accent;
  const displayValue = `${isPositive ? '+' : ''}${data.value}`;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
      pointerEvents="none"
    >
      <View style={[styles.popup, { borderColor: color, backgroundColor: theme.surface + 'EB' }]}>
        <View style={styles.iconContainer}>
          <StatIcon name={data.def.icon} size={32} color={color} />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.statName, { color: theme.textSecondary }]}>{statName}</Text>
          <Text style={[styles.statValue, { color }]}>
            {displayValue}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: '38%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
    pointerEvents: 'none',
  },
  popup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  iconContainer: {
    marginRight: 14,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  statName: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});