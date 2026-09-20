// App.tsx
import React, { useState } from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import HomeScreen from './src/screens/HomeScreen';
import StoryScreen from './src/screens/StoryScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import GemPurchaseScreen from './src/screens/GemPurchaseScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { TabKey } from './src/components/Bottombar';

type Screen = 'story' | 'gemPurchase' | 'settings';

// Main app content wrapped with theme
function AppContent() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeScreen, setActiveScreen] = useState<Screen | null>(null);
  const [returnToStory, setReturnToStory] = useState(false);

  const handleSelectStory = (storyId: string) => {
    setActiveStoryId(storyId);
    setReturnToStory(false);
  };

  const handleGemPress = () => {
    console.log('🔶 handleGemPress called, setting activeScreen to gemPurchase');
    setActiveScreen('gemPurchase');
  };

  const handleSettingsPress = () => {
    setActiveScreen('settings');
  };

  const handleTabPress = (tab: TabKey) => {
    setActiveTab(tab);
  };

  const handleGemPurchaseClose = () => {
    console.log('🔶 Closing gem purchase screen');
    setActiveScreen(null);
    // If we were in a story, we want to return to it
    if (activeStoryId) {
      setReturnToStory(true);
    }
  };

  const handlePurchaseComplete = (id: string) => {
    console.log('Purchased:', id);
    setActiveScreen(null);
    // If we were in a story, we want to return to it
    if (activeStoryId) {
      setReturnToStory(true);
    }
  };

  // FIRST: Check if we should render gem purchase screen
  // This must come BEFORE the story check
  if (activeScreen === 'gemPurchase') {
    return (
      <GemPurchaseScreen
        onClose={handleGemPurchaseClose}
        onPurchase={handlePurchaseComplete}
        currentBalance={100}
      />
    );
  }

  // SECOND: Check if we should render story screen
  if (activeStoryId) {
    return (
      <StoryScreen
        storyId={activeStoryId}
        onExit={() => {
          setActiveStoryId(null);
          setReturnToStory(false);
        }}
        onGemPurchase={handleGemPress}
      />
    );
  }

  // THIRD: Check if we should render settings screen
  if (activeScreen === 'settings') {
    return (
      <SettingsScreen
        onClose={() => setActiveScreen(null)}
      />
    );
  }

  // Render main app with tabs
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {activeTab === 'home' && (
        <HomeScreen
          onSelectStory={handleSelectStory}
          activeTab={activeTab}
          onTabPress={handleTabPress}
          onGemPress={handleGemPress}
          onSettingsPress={handleSettingsPress}
        />
      )}
      
      {activeTab === 'shelf' && (
        <DiscoverScreen
          onSelectStory={handleSelectStory}
          activeTab={activeTab}
          onTabPress={handleTabPress}
          onGemPress={handleGemPress}
          onSettingsPress={handleSettingsPress}
        />
      )}
      
      {activeTab === 'profile' && (
        <ProfileScreen
          activeTab={activeTab}
          onTabPress={handleTabPress}
          onGemPress={handleGemPress}
          onSettingsPress={handleSettingsPress}
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}