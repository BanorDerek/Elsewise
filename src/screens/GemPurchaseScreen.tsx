// src/screens/GemPurchaseScreen.tsx
// Real gem packs from the App Store / Google Play, verified by our server
// before the gems are added. See src/services/PurchaseService.ts.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { Gem, Sparkles, X } from 'lucide-react-native';
import { Text } from '../components/ui/Text';
import { useTheme } from '../context/ThemeContext';
import PurchaseService, { GemPack } from '../services/PurchaseService';
import UserDataService from '../services/UserDataService';
import { radius } from '../theme/tokens';
import WatchAdCard from '../components/WatchAdCard';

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

  const best = packs?.length ? packs.reduce((a, b) => ((b.gems + b.bonus) / Math.max(b.gems, 1) > (a.gems + a.bonus) / Math.max(a.gems, 1) ? b : a)) : null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      {/* SafeAreaView overrides padding on iOS, so spacing lives on inner views. */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Gems</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={[styles.close, { backgroundColor: theme.surfaceElevated }]}
        >
          <X size={20} color={theme.textSecondary} strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.balance, { backgroundColor: theme.premiumSoft, borderColor: theme.border }]}>
          <Text style={[styles.balanceLabel, { color: theme.textSecondary }]}>Your balance</Text>
          <View style={styles.balanceRow}>
            <Gem size={28} color={theme.premium} strokeWidth={2.2} />
            <Text style={[styles.balanceValue, { color: theme.textPrimary }]}>{balance}</Text>
          </View>
          <Text style={[styles.balanceHint, { color: theme.textSecondary }]}>Use gems for premium choices in any story.</Text>
        </View>

        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>FREE GEMS</Text>
        <WatchAdCard />

        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>GEM PACKS</Text>
        {!packs ? (
          <ActivityIndicator color={theme.premium} style={styles.loading} />
        ) : (
          <View style={styles.packs}>
            {packs.map((pkg) => (
              <Pressable
                key={pkg.productId}
                accessibilityRole="button"
                accessibilityLabel={`${pkg.gems + pkg.bonus} gems for ${pkg.displayPrice}`}
                disabled={!pkg.available || !!buying}
                onPress={() => buy(pkg)}
                style={({ pressed }) => [
                  styles.pack,
                  { backgroundColor: theme.surface, borderColor: best?.productId === pkg.productId ? theme.premium : theme.border },
                  { opacity: pkg.available ? (pressed ? 0.85 : 1) : 0.5 },
                ]}
              >
                <View style={[styles.packIcon, { backgroundColor: theme.premiumSoft }]}>
                  <Gem size={20} color={theme.premium} strokeWidth={2.2} />
                </View>
                <View style={styles.packBody}>
                  <Text style={[styles.packGems, { color: theme.textPrimary }]} numberOfLines={1}>
                    {pkg.gems + pkg.bonus} gems
                  </Text>
                  {pkg.bonus > 0 ? (
                    <View style={styles.bonusRow}>
                      <Sparkles size={12} color={theme.free} strokeWidth={2.4} />
                      <Text style={[styles.bonus, { color: theme.free }]} numberOfLines={1}>
                        includes {pkg.bonus} bonus
                      </Text>
                    </View>
                  ) : null}
                </View>
                {buying === pkg.productId ? (
                  <ActivityIndicator color={theme.premium} />
                ) : (
                  <View style={[styles.price, { backgroundColor: theme.premium }]}>
                    <Text style={[styles.priceText, { color: theme.background }]} numberOfLines={1}>
                      {pkg.displayPrice}
                    </Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        )}

        {packs && packs.every((p) => !p.available) && (
          <Text style={[styles.footer, { color: theme.textSecondary }]}>
            The store isn't available right now. Check your connection and try again.
          </Text>
        )}
        <Text style={[styles.footer, { color: theme.textMuted }]}>Gems are non-refundable and never expire.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.4 },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  balance: { borderRadius: radius.xl, borderWidth: 1, padding: 20, alignItems: 'center', gap: 6, marginBottom: 20 },
  balanceLabel: { fontSize: 14, fontWeight: '600' },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  balanceValue: { fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  balanceHint: { fontSize: 13, textAlign: 'center' },
  sectionLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 10 },
  loading: { marginTop: 24 },
  packs: { gap: 12 },
  pack: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.lg, borderWidth: 1.5 },
  packIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  packBody: { flex: 1, gap: 2 },
  packGems: { fontSize: 17, fontWeight: '800' },
  bonusRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bonus: { fontSize: 13, fontWeight: '600', flexShrink: 1 },
  price: { minWidth: 76, paddingHorizontal: 12, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  priceText: { fontSize: 15, fontWeight: '800' },
  footer: { fontSize: 13, textAlign: 'center', marginTop: 20, lineHeight: 18 },
});
