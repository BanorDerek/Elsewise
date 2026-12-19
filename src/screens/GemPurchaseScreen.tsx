// src/screens/GemPurchaseScreen.tsx
// Real gem packs from the App Store / Google Play, verified by our server
// before the gems are added. See src/services/PurchaseService.ts.
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { Gem, X, Sparkles } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import PurchaseService, { GemPack } from '../services/PurchaseService';
import UserDataService from '../services/UserDataService';

type Props = {
  onClose: () => void;
};

export default function GemPurchaseScreen({ onClose }: Props) {
  const { theme } = useTheme();
  const [balance, setBalance] = useState(UserDataService.getGems());
  const [packs, setPacks] = useState<GemPack[] | null>(null);
  const [buying, setBuying] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    PurchaseService.getPacks().then((p) => alive && setPacks(p));
    const unsubscribe = UserDataService.subscribe((u) => setBalance(u.gems));
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const buy = async (pack: GemPack) => {
    if (buying) return;
    setBuying(pack.productId);
    const outcome = await PurchaseService.buy(pack.productId);
    setBuying(null);
    switch (outcome.status) {
      case 'success':
        Alert.alert('Gems added', `+${outcome.gemsAdded} gems. Your balance is now ${outcome.balance}.`);
        break;
      case 'pending':
        Alert.alert('Payment pending', 'Your gems will be added as soon as the payment goes through.');
        break;
      case 'error':
        Alert.alert('Purchase not completed', outcome.message);
        break;
      case 'cancelled':
        break;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Gem size={22} color={theme.premium} strokeWidth={2.2} />
          <Text style={[styles.title, { color: theme.textPrimary }]}>Get More Gems</Text>
        </View>
        <TouchableOpacity accessibilityLabel="Close" onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.surface }]}>
          <X size={18} color={theme.textSecondary} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <View style={[styles.balanceContainer, { backgroundColor: theme.premiumSoft, borderColor: theme.border }]}>
        <Text style={[styles.balanceLabel, { color: theme.textMuted }]}>Your Balance</Text>
        <View style={styles.balanceRow}>
          <Gem size={26} color={theme.premium} strokeWidth={2} />
          <Text style={[styles.balanceValue, { color: theme.premium }]}>{balance}</Text>
        </View>
      </View>

      {!packs ? (
        <ActivityIndicator color={theme.premium} style={{ marginTop: 24 }} />
      ) : (
        <View style={styles.packagesContainer}>
          {packs.map((pkg) => (
            <TouchableOpacity
              key={pkg.productId}
              accessibilityRole="button"
              accessibilityLabel={`${pkg.gems + pkg.bonus} gems for ${pkg.displayPrice}`}
              disabled={!pkg.available || !!buying}
              style={[styles.packageCard, { backgroundColor: theme.surface, borderColor: theme.border, opacity: pkg.available ? 1 : 0.5 }]}
              onPress={() => buy(pkg)}
              activeOpacity={0.85}
            >
              <View style={styles.packageLeft}>
                <View style={[styles.packageIconWrap, { backgroundColor: theme.premiumSoft }]}>
                  <Gem size={18} color={theme.premium} strokeWidth={2} />
                </View>
                <View>
                  <Text style={[styles.packageGems, { color: theme.textPrimary }]}>{pkg.gems} gems</Text>
                  {pkg.bonus > 0 && (
                    <View style={styles.bonusRow}>
                      <Sparkles size={11} color={theme.free} strokeWidth={2.2} />
                      <Text style={[styles.packageBonus, { color: theme.free }]}>+{pkg.bonus} bonus</Text>
                    </View>
                  )}
                </View>
              </View>
              {buying === pkg.productId ? (
                <ActivityIndicator color={theme.premium} />
              ) : (
                <Text style={[styles.packagePrice, { color: theme.premium }]}>{pkg.displayPrice}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {packs && packs.every((p) => !p.available) && (
        <Text style={[styles.footerText, { color: theme.textMuted }]}>
          The store isn't available right now. Check your connection and try again.
        </Text>
      )}
      <Text style={[styles.footerText, { color: theme.textMuted }]}>Gems are non-refundable and never expire.</Text>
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