// src/components/ChoiceList.tsx
//
// Each choice is its own component so its press animation has its own hook.
// (The old version called useRef inside .map(), which crashes React as soon as
// two scenes in a row have a different number of choices.)

import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Gem } from 'lucide-react-native';
import { Choice, StatDef } from '../engine/types';
import { useTheme } from '../context/ThemeContext';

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
  const { theme } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const isPremium = choice.premium === true && (choice.gemCost ?? 0) > 0;
  const gemCost = choice.gemCost ?? 0;
  const affordable = !isPremium || gemBalance >= gemCost;
  const req = requirementStatus(choice, stats);
  const canTake = affordable && req.met && !disabled;

  const animate = (toValue: number) =>
    Animated.spring(scale, { toValue, useNativeDriver: true, speed: 50 }).start();

  const reason = !req.met
    ? `${statLabel ?? choice.statRequirement?.stat}: ${req.current}/${req.required}`
    : !affordable
      ? `Need ${gemCost - gemBalance} more gems`
      : null;

  return (
    <Animated.View style={[styles.choiceWrapper, { transform: [{ scale }], opacity: canTake ? 1 : 0.9 }]}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ disabled: !canTake }}
        accessibilityHint={isPremium ? `Premium choice, costs ${gemCost} gems` : undefined}
        style={[
          styles.choiceButton,
          { backgroundColor: theme.surface + 'E6', borderColor: theme.border, shadowColor: theme.accent },
          isPremium && [styles.premiumButton, { borderColor: theme.accent, backgroundColor: theme.accent + '20' }],
          !req.met && { borderColor: '#4A90D970', backgroundColor: '#4A90D920' },
          !canTake && { borderColor: theme.borderStrong },
        ]}
        onPress={() => canTake && onChoose(choice.id)}
        onPressIn={() => canTake && animate(0.96)}
        onPressOut={() => animate(1)}
        activeOpacity={0.7}
        disabled={!canTake}
      >
        {isPremium && (
          <View style={[styles.premiumBadge, { backgroundColor: theme.accent + '40' }]}>
            <Text style={[styles.premiumBadgeText, { color: theme.accent }]}>✦ PREMIUM</Text>
          </View>
        )}
        <View style={styles.choiceContent}>
          <View style={styles.choiceTextContainer}>
            <Text
              style={[
                styles.choiceText,
                { color: theme.textPrimary },
                isPremium && [styles.premiumText, { color: theme.accent }],
                !canTake && { color: theme.textSecondary },
              ]}
            >
              {choice.text}
            </Text>
            {choice.statRequirement && (
              <View style={[styles.requirementBadge, { backgroundColor: (req.met ? theme.free : theme.live) + '30' }]}>
                <Text style={[styles.requirementText, { color: req.met ? theme.free : theme.live }]}>
                  {statLabel ?? choice.statRequirement.stat} {req.current}/{req.required}
                </Text>
              </View>
            )}
          </View>
          {isPremium && (
            <View
              style={[
                styles.gemBadge,
                {
                  backgroundColor: (affordable ? theme.accent : theme.live) + '30',
                  borderColor: (affordable ? theme.accent : theme.live) + '60',
                },
              ]}
            >
              <Gem size={14} color={affordable ? theme.accent : theme.live} strokeWidth={2.2} />
              <Text style={[styles.gemCostText, { color: affordable ? theme.accent : theme.live }]}>{gemCost}</Text>
            </View>
          )}
        </View>
        {!canTake && reason && (
          <Text style={[styles.disabledReasonText, { color: theme.textSecondary }]}>{reason}</Text>
        )}
      </TouchableOpacity>

      {isPremium && !affordable && onGemPurchasePress && (
        <TouchableOpacity style={styles.getMore} onPress={onGemPurchasePress} activeOpacity={0.7}>
          <Text style={[styles.getMoreText, { color: theme.live }]}>
            Need {gemCost - gemBalance} more gems • Tap to get more
          </Text>
        </TouchableOpacity>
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
  container: { paddingHorizontal: 16, paddingBottom: 20, gap: 10 },
  choiceWrapper: { width: '100%' },
  choiceButton: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    minHeight: 54,
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  premiumButton: { borderWidth: 2, shadowOpacity: 0.2, shadowRadius: 12, elevation: 5 },
  choiceContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  choiceTextContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  choiceText: { fontSize: 15, fontWeight: '500', letterSpacing: 0.3, flexShrink: 1 },
  premiumText: { fontWeight: '600', letterSpacing: 0.5, paddingRight: 56 },
  requirementBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  requirementText: { fontSize: 10, fontWeight: '600' },
  gemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
    gap: 4,
    borderWidth: 0.5,
  },
  gemCostText: { fontSize: 12, fontWeight: '600' },
  disabledReasonText: { fontSize: 10, marginTop: 4, textAlign: 'right' },
  getMore: { marginTop: 4, paddingVertical: 4, paddingHorizontal: 8, alignSelf: 'flex-end' },
  getMoreText: { fontSize: 12, fontWeight: '500', textDecorationLine: 'underline' },
  premiumBadge: { position: 'absolute', top: 8, right: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, zIndex: 2 },
  premiumBadgeText: { fontSize: 8, fontWeight: '700', letterSpacing: 0.5 },
});
