// App.tsx
//
// Navigation is deliberately tiny: three tabs, a full-screen story player on
// top, and the gem store / settings as modals so an open story stays exactly
// where the player left it. Android's back button closes the top layer.

import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Modal, SafeAreaView, View } from 'react-native';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import HomeScreen from './src/screens/HomeScreen';
import StoryScreen from './src/screens/StoryScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import GemPurchaseScreen from './src/screens/GemPurchaseScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { TabKey } from './src/components/Bottombar';
import UserDataService from './src/services/UserDataService';
import PurchaseService from './src/services/PurchaseService';
import RemoteArtService from './src/services/RemoteArtService';
import SplashOverlay from './src/components/SplashOverlay';
import StorySheet from './src/components/StorySheet';
import StoryStorageService from './src/services/StoryStorageService';

type ModalKind = 'gems' | 'settings' | null;

function AppContent() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [storyId, setStoryId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalKind>(null);
  // A story that isn't on the phone yet: the sheet to download or unlock it.
  const [sheetStoryId, setSheetStoryId] = useState<string | null>(null);

  useEffect(() => {
    void UserDataService.initialize();
    void RemoteArtService.initialize();
    void StoryStorageService.initialize();
    // Starting the store connection early lets it hand back any purchase
    // that was paid for but not yet credited (e.g. the app was closed mid-purchase).
    void PurchaseService.start();
    return () => {
      void PurchaseService.stop();
    };
  }, []);

  const openGems = useCallback(() => setModal('gems'), []);
  const openSettings = useCallback(() => setModal('settings'), []);
  const closeModal = useCallback(() => setModal(null), []);
  const exitStory = useCallback(() => setStoryId(null), []);
  const openStory = useCallback((id: string) => {
    if (StoryStorageService.getLoadedStory(id)) setStoryId(id);
    else setSheetStoryId(id);
  }, []);
  const playFromSheet = useCallback((id: string) => {
    setSheetStoryId(null);
    setStoryId(id);
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (modal) {
        setModal(null);
        return true;
      }
      if (sheetStoryId) {
        setSheetStoryId(null);
        return true;
      }
      if (storyId) {
        setStoryId(null);
        return true;
      }
      if (activeTab !== 'home') {
        setActiveTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [modal, sheetStoryId, storyId, activeTab]);

  const tabProps = {
    activeTab,
    onTabPress: setActiveTab,
    onGemPress: openGems,
    onSettingsPress: openSettings,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {storyId ? (
        <StoryScreen storyId={storyId} onExit={exitStory} onGemPurchase={openGems} />
      ) : (
        <>
          {activeTab === 'home' && <HomeScreen onSelectStory={openStory} {...tabProps} />}
          {activeTab === 'shelf' && <DiscoverScreen onSelectStory={openStory} {...tabProps} />}
          {activeTab === 'profile' && <ProfileScreen {...tabProps} />}
        </>
      )}

      <StorySheet
        storyId={sheetStoryId}
        onClose={() => setSheetStoryId(null)}
        onPlay={playFromSheet}
        onGetGems={() => {
          setSheetStoryId(null);
          openGems();
        }}
      />
      <Modal visible={modal === 'gems'} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeModal}>
        <GemPurchaseScreen onClose={closeModal} />
      </Modal>
      <Modal visible={modal === 'settings'} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeModal}>
        <SettingsScreen onClose={closeModal} />
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <View style={{ flex: 1 }}>
        <AppContent />
        <SplashOverlay />
      </View>
    </ThemeProvider>
  );
}
