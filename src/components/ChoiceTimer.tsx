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
  // A dark pill behind the timer so it reads on any background picture.
  wrap: {
    marginHorizontal: 2,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(11, 15, 20, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  label: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  labelText: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
  },
  fill: { height: 8, borderRadius: 4 },
});
