// src/components/ChoiceTimer.tsx
//
// The countdown for a timed choice: a round clock on its own solid badge,
// so it reads on any picture. The gold ring empties as time runs out and
// turns red in the last 3 seconds, with the seconds left in the middle.
// It pauses while the app is in the background. When it runs out,
// onTimeout fires once.

import React, { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from './ui/Text';

const TICK_MS = 100;
const FULL = 64;
const SMALL = 46;
const STROKE = 6;

const GOLD = '#FFB547';
const RED = '#FF5A5A';

export default function ChoiceTimer({
  seconds,
  onTimeout,
  stopped,
  small,
}: {
  seconds: number;
  onTimeout: () => void;
  /** Stop counting (e.g. the reader already chose, or opened the gem store). */
  stopped?: boolean;
  /** A smaller clock, when the screen is short on room. */
  small?: boolean;
}) {
  const total = seconds * 1000;
  const [left, setLeft] = useState(total);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const fired = useRef(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', s =>
      setActive(s === 'active'),
    );
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (stopped || !active || fired.current) return;
    const id = setInterval(
      () => setLeft(l => Math.max(0, l - TICK_MS)),
      TICK_MS,
    );
    return () => clearInterval(id);
  }, [stopped, active]);

  useEffect(() => {
    if (left <= 0 && !fired.current && !stopped) {
      fired.current = true;
      onTimeout();
    }
  }, [left, stopped, onTimeout]);

  const SIZE = small ? SMALL : FULL;
  const RADIUS = (SIZE - STROKE) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const fraction = left / total;
  const color = left <= 3000 ? RED : GOLD;

  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View
        style={[
          styles.badge,
          {
            width: SIZE + 12,
            height: SIZE + 12,
            borderRadius: (SIZE + 12) / 2,
            borderColor: color,
          },
        ]}
      >
        <Svg width={SIZE} height={SIZE} style={styles.ring}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="rgba(255,255,255,0.15)"
            strokeWidth={STROKE}
            fill="none"
          />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </Svg>
        <Text style={[styles.seconds, small && styles.secondsSmall, { color }]}>
          {Math.ceil(left / 1000)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', paddingBottom: 2 },
  // A solid badge of its own, so the clock reads on any background.
  badge: {
    backgroundColor: '#0B0F14',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  ring: { position: 'absolute', top: 4, left: 4 },
  seconds: { fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
  secondsSmall: { fontSize: 20 },
});
