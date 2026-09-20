// src/screens/GemPurchaseScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Gem, X, Sparkles } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

interface GemPackage {
  id: string;
  gems: number;
  price: number;
  bonus?: number;
}

const GEM_PACKAGES: GemPackage[] = [
  { id: 'small', gems: 50, price: 4.99 },
  { id: 'medium', gems: 120, price: 9.99, bonus: 20 },
  { id: 'large', gems: 300, price: 19.99, bonus: 50 },
  { id: 'mega', gems: 800, price: 49.99, bonus: 150 },
];

type Props = {
  onClose: () => void;
  onPurchase: (packageId: string) => void;
  currentBalance?: number;
};

export default function GemPurchaseScreen({ onClose, onPurchase, currentBalance = 0 }: Props) {
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Gem size={22} color={theme.premium} strokeWidth={2.2} />
          <Text style={[styles.title, { color: theme.textPrimary }]}>Get More Gems</Text>
        </View>
        <TouchableOpacity 
          onPress={onClose} 
          style={[styles.closeButton, { backgroundColor: theme.surface }]}
        >
          <X size={18} color={theme.textSecondary} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <View style={[
        styles.balanceContainer, 
        { 
          backgroundColor: theme.premiumSoft, 
          borderColor: theme.border 
        }
      ]}>
        <Text style={[styles.balanceLabel, { color: theme.textMuted }]}>Your Balance</Text>
        <View style={styles.balanceRow}>
          <Gem size={26} color={theme.premium} strokeWidth={2} />
          <Text style={[styles.balanceValue, { color: theme.premium }]}>{currentBalance}</Text>
        </View>
      </View>

      <View style={styles.packagesContainer}>
        {GEM_PACKAGES.map((pkg) => (
          <TouchableOpacity
            key={pkg.id}
            style={[
              styles.packageCard, 
              { 
                backgroundColor: theme.surface, 
                borderColor: theme.border 
              }
            ]}
            onPress={() => onPurchase(pkg.id)}
            activeOpacity={0.85}
          >
            <View style={styles.packageLeft}>
              <View style={[styles.packageIconWrap, { backgroundColor: theme.premiumSoft }]}>
                <Gem size={18} color={theme.premium} strokeWidth={2} />
              </View>
              <View>
                <Text style={[styles.packageGems, { color: theme.textPrimary }]}>
                  {pkg.gems} gems
                </Text>
                {pkg.bonus && (
                  <View style={styles.bonusRow}>
                    <Sparkles size={11} color={theme.free} strokeWidth={2.2} />
                    <Text style={[styles.packageBonus, { color: theme.free }]}>
                      +{pkg.bonus} bonus
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <Text style={[styles.packagePrice, { color: theme.premium }]}>
              ${pkg.price.toFixed(2)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.footerText, { color: theme.textMuted }]}>
        Gems are non-refundable and never expire.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerLeft: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8 
  },
  title: { 
    fontSize: 22, 
    fontWeight: '700' 
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceContainer: {
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
  },
  balanceLabel: { 
    fontSize: 13, 
    marginBottom: 6 
  },
  balanceRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8 
  },
  balanceValue: { 
    fontSize: 32, 
    fontWeight: '700' 
  },
  packagesContainer: { 
    gap: 12 
  },
  packageCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  },
  packageLeft: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12 
  },
  packageIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  packageGems: { 
    fontSize: 16, 
    fontWeight: '600' 
  },
  bonusRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4, 
    marginTop: 2 
  },
  packageBonus: { 
    fontSize: 11, 
    fontWeight: '500' 
  },
  packagePrice: { 
    fontSize: 16, 
    fontWeight: '700' 
  },
  footerText: { 
    fontSize: 12, 
    textAlign: 'center', 
    marginTop: 24 
  },
});