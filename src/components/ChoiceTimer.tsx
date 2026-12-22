// src/components/ChoiceTimer.tsx
//
// The countdown bar above a timed choice. It shrinks from full to empty and
// turns red near the end. It pauses while the app is in the background.
// When it runs out, onTimeout fires once.

import React, { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { Timer } from 'lucide-react-native';
import { Text } from './ui/Text';

const TICK_MS = 100;

export default function ChoiceTimer({
  seconds,
  onTimeout,
  stopped,
}: {
  seconds: number;
  onTimeout: () => void;
  /** Stop counting (e.g. the reader already chose, or opened the gem store). */
  stopped?: boolean;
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

  const fraction = left / total;
  const urgent = left <= 3000;
  const color = urgent ? '#FF5A5A' : '#FFB547';

  return (
    <View
      style={styles.wrap}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.label}>
        <Timer size={14} color={color} strokeWidth={2.6} />
        <Text style={[styles.labelText, { color }]}>
          {Math.ceil(left / 1000)}s · choose quickly
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${fraction * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 18, paddingTop: 6, gap: 6 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  labelText: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  fill: { height: 6, borderRadius: 3 },
});
