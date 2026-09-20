// src/screens/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { User, Gem, BookOpen } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import TopBar from '../components/TopBar';
import BottomBar, { TabKey } from '../components/Bottombar';
import UserDataService from '../services/UserDataService';

type Props = {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  onGemPress: () => void;
  onSettingsPress: () => void;
};

export default function ProfileScreen({ activeTab, onTabPress, onGemPress, onSettingsPress }: Props) {
  const { theme } = useTheme();
  const [gemBalance, setGemBalance] = useState(0);

  useEffect(() => {
    const userData = UserDataService.getUserData();
    setGemBalance(userData?.gems || 0);
  }, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBar gemBalance={gemBalance} onGemPress={onGemPress} onSettingsPress={onSettingsPress} />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.avatarWrap}>
          <View style={[styles.avatar, { 
            backgroundColor: theme.accentSoft,
            borderColor: theme.border,
          }]}>
            <User size={32} color={theme.accent} strokeWidth={2} />
          </View>
          <Text style={[styles.name, { color: theme.textPrimary }]}>Reader</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { 
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }]}>
            <Gem size={18} color={theme.premium} strokeWidth={2.2} />
            <Text style={[styles.statValue, { color: theme.textPrimary }]}>{gemBalance}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Gems</Text>
          </View>
          <View style={[styles.statCard, { 
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }]}>
            <BookOpen size={18} color={theme.free} strokeWidth={2.2} />
            <Text style={[styles.statValue, { color: theme.textPrimary }]}>—</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Stories Read</Text>
          </View>
        </View>
      </ScrollView>

      <BottomBar activeTab={activeTab} onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, alignItems: 'center' },
  avatarWrap: { alignItems: 'center', marginTop: 20, marginBottom: 28 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  name: { fontSize: 18, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12, width: '100%' },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  statValue: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 11 },
});