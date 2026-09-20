// src/screens/SettingsScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { X, Moon, Bell, Download, Shield, HelpCircle, Sun } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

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
        <View style={[styles.settingIconWrap, { backgroundColor: theme.background }]}>
          <Icon size={18} color={theme.textSecondary} strokeWidth={2} />
        </View>
        <View>
          <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>{title}</Text>
          {subtitle && <Text style={[styles.settingSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>}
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
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={theme.textPrimary} />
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
                thumbColor={theme.background}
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
                thumbColor={theme.background}
              />
            }
            theme={theme}
          />

          <SettingItem
            icon={Download}
            title="Auto-Download"
            subtitle="Download new stories automatically"
            rightElement={
              <Switch
                value={autoDownload}
                onValueChange={handleAutoDownloadToggle}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor={theme.background}
              />
            }
            theme={theme}
          />
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Account</Text>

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
          <Text style={[styles.versionText, { color: theme.textMuted }]}>Story Loom v1.0.0</Text>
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
    fontSize: 22,
    fontWeight: '700',
  },
  closeButton: {
    padding: 4,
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
    marginBottom: 24,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
    borderTopWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '400',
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