// src/components/ChoiceList.tsx
import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Choice, StatRequirement } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { Gem, AlertCircle } from 'lucide-react-native';

interface ChoiceListProps {
  choices: Choice[];
  onChoose: (id: string) => void;
  gemBalance?: number;
  stats?: Record<string, number>;
  showGemCosts?: boolean;
  onGemPurchasePress?: () => void;
}

export default function ChoiceList({
  choices,
  onChoose,
  gemBalance = 0,
  stats = {},
  showGemCosts = true,
  onGemPurchasePress,
}: ChoiceListProps) {
  const { theme } = useTheme();

  const isChoiceAffordable = (choice: Choice): boolean => {
    if (!choice.premium || !choice.gemCost) return true;
    return gemBalance >= choice.gemCost;
  };

  const isChoiceAvailable = (choice: Choice): boolean => {
    if (!choice.statRequirement) return true;
    const currentValue = stats[choice.statRequirement.stat] || 0;
    return currentValue >= choice.statRequirement.minValue;
  };

  const getStatRequirementStatus = (choice: Choice): {
    met: boolean;
    current: number;
    required: number;
    alternativeCost?: number;
  } => {
    if (!choice.statRequirement) {
      return { met: true, current: 0, required: 0 };
    }
    const current = stats[choice.statRequirement.stat] || 0;
    return {
      met: current >= choice.statRequirement.minValue,
      current,
      required: choice.statRequirement.minValue,
      alternativeCost: choice.statRequirement.alternativeCost,
    };
  };

  const canTakeChoice = (choice: Choice): boolean => {
    if (!choice.statRequirement) return isChoiceAffordable(choice);
    
    const status = getStatRequirementStatus(choice);
    if (status.met) return true;
    
    if (status.alternativeCost !== undefined) {
      return gemBalance >= status.alternativeCost;
    }
    
    return false;
  };

  const getDisabledReason = (choice: Choice): string | null => {
    if (!choice.statRequirement) {
      if (choice.premium && choice.gemCost && gemBalance < choice.gemCost) {
        return `Need ${choice.gemCost - gemBalance} more gems`;
      }
      return null;
    }
    
    const status = getStatRequirementStatus(choice);
    if (!status.met) {
      const statLabel = choice.statRequirement.stat
        .replace(/([A-Z])/g, ' $1')
        .trim()
        .toLowerCase()
        .replace(/^\w/, c => c.toUpperCase());
      
      if (status.alternativeCost !== undefined) {
        return `${statLabel}: ${status.current}/${status.required} (or ${status.alternativeCost} gems)`;
      }
      return `${statLabel}: ${status.current}/${status.required}`;
    }
    
    if (choice.premium && choice.gemCost && gemBalance < choice.gemCost) {
      return `Need ${choice.gemCost - gemBalance} more gems`;
    }
    
    return null;
  };

  const handleGemPurchasePress = () => {
    console.log('🔶 handleGemPurchasePress called');
    console.log('🔶 onGemPurchasePress exists?', !!onGemPurchasePress);
    
    if (onGemPurchasePress) {
      console.log('🔶 Calling onGemPurchasePress...');
      onGemPurchasePress();
    } else {
      console.warn('⚠️ onGemPurchasePress is not defined');
    }
  };

  return (
    <View style={[styles.container, { gap: 10 }]}>
      {choices.map((choice, index) => {
        const isPremium = choice.premium || false;
        const gemCost = choice.gemCost || 0;
        const affordable = isChoiceAffordable(choice);
        const available = isChoiceAvailable(choice);
        const canTake = canTakeChoice(choice);
        const disabledReason = getDisabledReason(choice);
        const isStatLocked = choice.statRequirement && !available;
        const isGemLocked = isPremium && !affordable;
        
        // Debug log for premium choices
        if (isPremium) {
          console.log(`🔶 Premium choice: "${choice.text}"`, {
            gemCost,
            gemBalance,
            affordable,
            isGemLocked,
            isPremium,
            hasGemPurchaseHandler: !!onGemPurchasePress
          });
        }

        const scaleAnim = useRef(new Animated.Value(1)).current;

        const handlePressIn = () => {
          if (!canTake) return;
          Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
            speed: 50,
          }).start();
        };

        const handlePressOut = () => {
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 50,
          }).start();
        };

        const handlePress = () => {
          if (!canTake) return;
          onChoose(choice.id);
        };

        const status = getStatRequirementStatus(choice);

        return (
          <Animated.View
            key={choice.id}
            style={[
              styles.choiceWrapper,
              {
                transform: [{ scale: scaleAnim }],
                opacity: canTake ? 1 : 0.9,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.choiceButton,
                { 
                  backgroundColor: theme.surface + 'E6',
                  borderColor: theme.border,
                  shadowColor: theme.accent,
                },
                isPremium && [
                  styles.premiumButton, 
                  { 
                    borderColor: theme.accent, 
                    backgroundColor: theme.accent + '20',
                    shadowColor: theme.accent,
                  }
                ],
                !canTake && [
                  styles.disabledButton, 
                  { 
                    borderColor: theme.borderStrong, 
                    backgroundColor: theme.surface + 'CC',
                  }
                ],
                isStatLocked && [
                  styles.statLockedButton, 
                  { 
                    borderColor: '#4A90D9' + '70',
                    backgroundColor: '#4A90D9' + '20'
                  }
                ],
              ]}
              onPress={handlePress}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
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
                  <Text style={[
                    styles.choiceText,
                    { color: theme.textPrimary },
                    isPremium && [styles.premiumText, { color: theme.accent }],
                    !canTake && [styles.disabledText, { color: theme.textSecondary }],
                  ]}>
                    {choice.text}
                  </Text>
                  
                  {choice.statRequirement && (
                    <View style={[
                      styles.requirementBadge,
                      status.met ? [styles.requirementMet, { backgroundColor: theme.free + '30' }] : [styles.requirementNotMet, { backgroundColor: theme.live + '30' }],
                    ]}>
                      <Text style={styles.requirementIcon}>📊</Text>
                      <Text style={[
                        styles.requirementText,
                        status.met ? [styles.requirementTextMet, { color: theme.free }] : [styles.requirementTextNotMet, { color: theme.live }],
                      ]}>
                        {status.current}/{status.required}
                      </Text>
                    </View>
                  )}
                </View>
                
                {isPremium && showGemCosts && (
                  <View style={[
                    styles.gemBadge,
                    affordable ? [styles.gemBadgeAffordable, { backgroundColor: theme.accent + '30', borderColor: theme.accent + '60' }] : [styles.gemBadgeExpensive, { backgroundColor: theme.live + '30', borderColor: theme.live + '60' }],
                  ]}>
                    <Gem size={14} color={affordable ? theme.accent : theme.live} strokeWidth={2.2} />
                    <Text style={[
                      styles.gemCostText,
                      affordable ? [styles.gemCostAffordable, { color: theme.accent }] : [styles.gemCostExpensive, { color: theme.live }],
                    ]}>
                      {gemCost}
                    </Text>
                  </View>
                )}
              </View>
              
              {choice.statRequirement && !status.met && status.alternativeCost !== undefined && (
                <View style={[styles.alternativeBadge, { backgroundColor: theme.accent + '25' }]}>
                  <Text style={[styles.alternativeText, { color: theme.accent }]}>
                    or {status.alternativeCost} gems
                  </Text>
                </View>
              )}
              
              {!canTake && disabledReason && (
                <Text style={[styles.disabledReasonText, { color: theme.textSecondary }]}>{disabledReason}</Text>
              )}
              
              {isPremium && (
                <View style={[styles.premiumGlow, { backgroundColor: theme.accent + '10' }]} />
              )}
            </TouchableOpacity>

            {/* Show "Tap to get more" for gem-locked choices */}
            {isGemLocked && showGemCosts && (
              <TouchableOpacity 
                style={[styles.insufficientContainer, { marginTop: 4, paddingVertical: 4, paddingHorizontal: 8, alignSelf: 'flex-end' }]}
                onPress={handleGemPurchasePress}
                activeOpacity={0.7}
              >
                <Text style={[styles.insufficientText, { color: theme.live, fontSize: 12, fontWeight: '500', textDecorationLine: 'underline' }]}>
                  Need {gemCost - gemBalance} more gems • Tap to get more
                </Text>
              </TouchableOpacity>
            )}

            {/* Also show for stat-locked choices with alternative cost */}
            {choice.statRequirement && !status.met && status.alternativeCost !== undefined && gemBalance < status.alternativeCost && (
              <TouchableOpacity 
                style={[styles.insufficientContainer, { marginTop: 4, paddingVertical: 4, paddingHorizontal: 8, alignSelf: 'flex-end' }]}
                onPress={handleGemPurchasePress}
                activeOpacity={0.7}
              >
                <Text style={[styles.insufficientText, { color: theme.live, fontSize: 12, fontWeight: '500', textDecorationLine: 'underline' }]}>
                  Need {status.alternativeCost - gemBalance} more gems • Tap to get more
                </Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  choiceWrapper: {
    width: '100%',
  },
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
    position: 'relative',
    overflow: 'hidden',
  },
  premiumButton: {
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  statLockedButton: {},
  disabledButton: {},
  choiceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  choiceTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceText: {
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.3,
    flex: 1,
  },
  premiumText: {
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  disabledText: {},
  requirementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  requirementMet: {},
  requirementNotMet: {},
  requirementIcon: {
    fontSize: 10,
  },
  requirementText: {
    fontSize: 10,
    fontWeight: '600',
  },
  requirementTextMet: {},
  requirementTextNotMet: {},
  gemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
    gap: 4,
  },
  gemBadgeAffordable: {
    borderWidth: 0.5,
  },
  gemBadgeExpensive: {
    borderWidth: 0.5,
  },
  gemCostText: {
    fontSize: 12,
    fontWeight: '600',
  },
  gemCostAffordable: {},
  gemCostExpensive: {},
  alternativeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  alternativeText: {
    fontSize: 10,
    fontWeight: '500',
  },
  disabledReasonText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
  },
  insufficientContainer: {
    marginTop: 4,
  },
  insufficientText: {},
  premiumGlow: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    pointerEvents: 'none',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 2,
  },
  premiumBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});