// src/components/ChoiceList.tsx
//
// The choices for the current scene. Free choices are plain cards; premium
// choices show their gem price on the right, never on top of the text. A
// choice you can't take yet says why underneath it.
// Each choice is its own component so its press animation has its own hook.

import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Gem, Lock } from 'lucide-react-native';
import { Text } from './ui/Text';
import { Choice, StatDef } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/tokens';

interface ChoiceListProps {
  choices: Choice[];
  onChoose: (id: string) => void;
  gemBalance?: number;
  stats?: Record<string, number>;
  statDefs?: StatDef[];
  onGemPurchasePress?: () => void;
  disabled?: boolean;
}

function requirementStatus(choice: Choice, stats: Record<string, number>) {
  if (!choice.statRequirement) return { met: true, current: 0, required: 0 };
  const current = stats[choice.statRequirement.stat] ?? 0;
  return { met: current >= choice.statRequirement.minValue, current, required: choice.statRequirement.minValue };
}

function ChoiceItem({
  choice,
  onChoose,
  gemBalance,
  stats,
  statLabel,
  onGemPurchasePress,
  disabled,
}: {
  choice: Choice;
  onChoose: (id: string) => void;
  gemBalance: number;
  stats: Record<string, number>;
  statLabel?: string;
  onGemPurchasePress?: () => void;
  disabled?: boolean;
}) {
  const { theme, isDarkMode } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const isPremium = choice.premium === true && (choice.gemCost ?? 0) > 0;
  const gemCost = choice.gemCost ?? 0;
  const affordable = !isPremium || gemBalance >= gemCost;
  const req = requirementStatus(choice, stats);
  const canTake = affordable && req.met && !disabled;
  const locked = !req.met;

  const animate = (toValue: number) => Animated.spring(scale, { toValue, useNativeDriver: true, speed: 50 }).start();

  const cardBg = isDarkMode ? 'rgba(20, 26, 33, 0.94)' : 'rgba(255, 255, 255, 0.97)';
  const borderColor = isPremium ? theme.premium : theme.borderStrong;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canTake }}
        accessibilityLabel={`${choice.text}${isPremium ? `. Costs ${gemCost} gems` : ''}`}
        style={[styles.card, { backgroundColor: cardBg, borderColor }, isPremium && { backgroundColor: isDarkMode ? 'rgba(18, 38, 52, 0.95)' : '#EEF7FD' }, !canTake && styles.dim]}
        onPress={() => canTake && onChoose(choice.id)}
        onPressIn={() => canTake && animate(0.97)}
        onPressOut={() => animate(1)}
        disabled={!canTake}
      >
        <View style={styles.row}>
          {locked && <Lock size={16} color={theme.textMuted} strokeWidth={2.2} />}
          <Text style={[styles.text, { color: canTake ? theme.textPrimary : theme.textSecondary }]}>{choice.text}</Text>
          {isPremium && (
            <View style={[styles.price, { backgroundColor: theme.premium }]}>
              <Gem size={13} color={theme.background} strokeWidth={2.6} />
              <Text style={[styles.priceText, { color: theme.background }]}>{gemCost}</Text>
            </View>
          )}
        </View>

        {choice.statRequirement && (
          <Text style={[styles.note, { color: req.met ? theme.success : theme.textMuted }]}>
            {req.met ? '✓ ' : ''}
            {statLabel ?? choice.statRequirement.stat} {req.current}/{req.required}
            {req.met ? '' : ' needed'}
          </Text>
        )}
      </Pressable>

      {isPremium && !affordable && onGemPurchasePress && (
        <Pressable accessibilityRole="button" onPress={onGemPurchasePress} style={styles.getMore}>
          <Text style={[styles.getMoreText, { color: theme.premium }]}>You need {gemCost - gemBalance} more gems · Get gems</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

export default function ChoiceList({
  choices,
  onChoose,
  gemBalance = 0,
  stats = {},
  statDefs = [],
  onGemPurchasePress,
  disabled,
}: ChoiceListProps) {
  const labels = Object.fromEntries(statDefs.map((d) => [d.id, d.label]));
  return (
    <View style={styles.container}>
      {choices.map((choice) => (
        <ChoiceItem
          key={choice.id}
          choice={choice}
          onChoose={onChoose}
          gemBalance={gemBalance}
          stats={stats}
          statLabel={choice.statRequirement ? labels[choice.statRequirement.stat] : undefined}
          onGemPurchasePress={onGemPurchasePress}
          disabled={disabled}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 14, paddingBottom: 16, gap: 10 },
  card: {
    borderWidth: 1.5,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 18,
    minHeight: 54,
    justifyContent: 'center',
  },
  dim: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flex: 1, fontSize: 16, lineHeight: 22, fontWeight: '600' },
  price: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  priceText: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  note: { fontSize: 12, fontWeight: '600', marginTop: 6 },
  getMore: { paddingVertical: 6, paddingHorizontal: 6, alignSelf: 'flex-end' },
  getMoreText: { fontSize: 13, fontWeight: '700' },
});
