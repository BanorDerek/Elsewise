// src/screens/SettingsScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Switch, ActivityIndicator } from 'react-native';
import { Text } from '../components/ui/Text';
import { X, Moon, Bell, Download, Shield, HelpCircle, Sun, SlidersHorizontal, HardDrive } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import RewardedAdService from '../services/RewardedAdService';
import RemoteArtService from '../services/RemoteArtService';

type Props = {
  onClose: () => void;
};

const SettingItem = ({ 
  icon: Icon, 
  title, 
  subtitle, 
  rightElement, 
  theme 
}: { 
  icon: any; 
  title: string; 
  subtitle?: string; 
  rightElement: React.ReactNode; 
  theme: any;
}) => {
  return (
    <View style={[styles.settingItem, { borderTopColor: theme.border }]}>
      <View style={styles.settingLeft}>
        <View style={[styles.settingIconWrap, { backgroundColor: theme.accentSoft }]}>
          <Icon size={18} color={theme.accent} strokeWidth={2.2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>{title}</Text>
          {subtitle && <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement}
    </View>
  );
};

export default function SettingsScreen({ onClose }: Props) {
  const { theme, isDarkMode, setDarkMode } = useTheme();
  
  const [notifications, setNotifications] = useState(true);
  const [autoDownload, setAutoDownload] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [adPrivacy, setAdPrivacy] = useState(false);
  const [artBytes, setArtBytes] = useState<number | null>(null);

  useEffect(() => {
    RemoteArtService.savedBytes().then(setArtBytes).catch(() => setArtBytes(0));
  }, []);

  const clearArt = async () => {
    await RemoteArtService.clearSaved();
    setArtBytes(0);
  };

  useEffect(() => {
    RewardedAdService.privacyOptionsRequired().then(setAdPrivacy).catch(() => {});
  }, []);

  // Load saved settings
  useEffect(() => {
    loadSavedSettings();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const savedNotifications = await AsyncStorage.getItem('@storyloom:notifications');
      if (savedNotifications !== null) {
        setNotifications(savedNotifications === 'true');
      }
      const savedAutoDownload = await AsyncStorage.getItem('@storyloom:autoDownload');
      if (savedAutoDownload !== null) {
        setAutoDownload(savedAutoDownload === 'true');
      }
    } catch (error) {
      console.warn('Failed to load settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotificationsToggle = async (value: boolean) => {
    setNotifications(value);
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('@storyloom:notifications', String(value));
    } catch (error) {
      console.warn('Failed to save notification preference:', error);
    }
  };

  const handleAutoDownloadToggle = async (value: boolean) => {
    setAutoDownload(value);
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('@storyloom:autoDownload', String(value));
    } catch (error) {
      console.warn('Failed to save auto-download preference:', error);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Settings</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Settings</Text>
        <TouchableOpacity accessibilityLabel="Close settings" onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.surfaceElevated }]}>
          <X size={20} color={theme.textSecondary} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Preferences</Text>

          <SettingItem
            icon={isDarkMode ? Moon : Sun}
            title="Dark Mode"
            subtitle={isDarkMode ? 'Currently dark' : 'Currently light'}
            rightElement={
              <Switch
                value={isDarkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            }
            theme={theme}
          />

          <SettingItem
            icon={Bell}
            title="Notifications"
            subtitle="Story updates and rewards"
            rightElement={
              <Switch
                value={notifications}
                onValueChange={handleNotificationsToggle}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            }
            theme={theme}
          />

          <SettingItem
            icon={Download}
            title="Auto-Download"
            subtitle="Save every story's art on Wi-Fi, for offline reading"
            rightElement={
              <Switch
                value={autoDownload}
                onValueChange={handleAutoDownloadToggle}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            }
            theme={theme}
          />

          <SettingItem
            icon={HardDrive}
            title="Saved story art"
            subtitle={artBytes === null ? 'Checking…' : `${(artBytes / 1024 / 1024).toFixed(1)} MB on this phone`}
            rightElement={
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Clear saved story art"
                disabled={!artBytes}
                onPress={clearArt}
                style={[styles.clearButton, { borderColor: theme.border, opacity: artBytes ? 1 : 0.4 }]}
              >
                <Text style={[styles.clearText, { color: theme.textPrimary }]}>Clear</Text>
              </TouchableOpacity>
            }
            theme={theme}
          />
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Account</Text>

          {adPrivacy && (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => RewardedAdService.showPrivacyOptions()}
              style={[styles.menuItem, { borderTopColor: theme.border }]}
            >
              <View style={styles.menuLeft}>
                <SlidersHorizontal size={18} color={theme.textSecondary} strokeWidth={2} />
                <Text style={[styles.menuText, { color: theme.textPrimary }]}>Ad privacy choices</Text>
              </View>
              <Text style={{ color: theme.textMuted }}>›</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.menuItem, { borderTopColor: theme.border }]}>
            <View style={styles.menuLeft}>
              <Shield size={18} color={theme.textSecondary} strokeWidth={2} />
              <Text style={[styles.menuText, { color: theme.textPrimary }]}>Privacy & Security</Text>
            </View>
            <Text style={[styles.menuArrow, { color: theme.textMuted }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuItem, { borderTopColor: theme.border }]}>
            <View style={styles.menuLeft}>
              <HelpCircle size={18} color={theme.textSecondary} strokeWidth={2} />
              <Text style={[styles.menuText, { color: theme.textPrimary }]}>Help & Support</Text>
            </View>
            <Text style={[styles.menuArrow, { color: theme.textMuted }]}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.versionContainer}>
          <Text style={[styles.versionText, { color: theme.textMuted }]}>StoryLoom v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButton: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 60,
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 56,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  menuLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
    flexShrink: 1,
  },
  menuArrow: {
    fontSize: 18,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  versionText: {
    fontSize: 12,
  },
});