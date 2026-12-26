// App.tsx
//
// Navigation is deliberately tiny: three tabs, a full-screen story player on
// top, and the gem store / settings as modals so an open story stays exactly
// where the player left it. Android's back button closes the top layer.

import React, { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Modal, SafeAreaView, View } from 'react-native';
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
import AccountService from './src/services/AccountService';
import ContinuePlayingService from './src/services/ContinuePlayingService';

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
    void AccountService.initialize();
    // Starting the store connection early lets it hand back any purchase
    // that was paid for but not yet credited (e.g. the app was closed mid-purchase).
    void PurchaseService.start();
    return () => {
      void PurchaseService.stop();
    };
  }, []);

  // A different player loaded on this phone (signed in on a new phone, or
  // the account was deleted): refresh what they own and their progress.
  useEffect(() => {
    let playerId = AccountService.getAccount()?.id ?? null;
    return AccountService.subscribe((account) => {
      const next = account?.id ?? null;
      if (next === playerId) return;
      playerId = next;
      void StoryStorageService.refresh();
      void ContinuePlayingService.refresh();
    });
  }, []);

  // Now and then (after a chapter or a gem purchase) suggest linking an account.
  useEffect(
    () =>
      AccountService.onNudge((reason) =>
        Alert.alert(
          'Keep your progress safe',
          reason === 'purchase'
            ? "You're reading as a guest. Link Apple, Google or Game Center so your gems are never lost, even on a new phone."
            : "You're reading as a guest. Link Apple, Google or Game Center so your stories are never lost, even on a new phone.",
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Link account', onPress: () => setModal('settings') },
          ],
        ),
      ),
    [],
  );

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
