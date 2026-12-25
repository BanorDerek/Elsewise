// src/components/StorySheet.tsx
//
// Opens when the reader taps a story that isn't on the phone yet. It shows
// what the story is and the one next step: download it, unlock it (gems or
// the store), update the app, or get online. After unlocking, the download
// starts by itself; when it finishes, "Read now".

import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  AlertTriangle,
  Download,
  Gem,
  Play,
  ShoppingBag,
  WifiOff,
  X,
} from 'lucide-react-native';
import { Text } from './ui/Text';
import Button from './ui/Button';
import StoryCover from './ui/StoryCover';
import { useTheme } from '../context/ThemeContext';
import { radius } from '../theme/tokens';
import StoryStorageService, {
  DownloadState,
  LibraryAction,
} from '../services/StoryStorageService';
import UserDataService from '../services/UserDataService';
import PurchaseService from '../services/PurchaseService';

type Props = {
  storyId: string | null;
  onClose: () => void;
  onPlay: (storyId: string) => void;
  onGetGems: () => void;
};

export function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function StorySheet({
  storyId,
  onClose,
  onPlay,
  onGetGems,
}: Props) {
  const { theme } = useTheme();
  const [action, setAction] = useState<LibraryAction | null>(null);
  const [download, setDownload] = useState<DownloadState | null>(null);
  const [busy, setBusy] = useState<'gems' | 'store' | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [storePrice, setStorePrice] = useState<string | null>(null);
  const [gems, setGems] = useState(UserDataService.getUserData?.().gems ?? 0);
  const [, setTick] = useState(0);
  const meta = storyId ? StoryStorageService.getMetadata(storyId) : undefined;

  const refresh = useCallback(async () => {
    if (!storyId) return;
    setAction(await StoryStorageService.action(storyId));
    setDownload(StoryStorageService.downloadState(storyId));
    setTick(n => n + 1);
  }, [storyId]);

  useEffect(() => {
    setMessage(null);
    setStorePrice(null);
    void refresh();
    const offLibrary = StoryStorageService.subscribe(() => void refresh());
    const offUser = UserDataService.subscribe(u => setGems(u.gems));
    return () => {
      offLibrary();
      offUser();
    };
  }, [refresh]);

  useEffect(() => {
    if (action?.kind === 'unlock' && action.productId) {
      void PurchaseService.storyPrice(action.productId).then(setStorePrice);
    }
  }, [action]);

  const startDownload = useCallback(async () => {
    if (!storyId) return;
    setMessage(null);
    const result = await StoryStorageService.download(storyId, setDownload);
    setDownload(null);
    if (!result.ok) setMessage(result.message);
    await refresh();
  }, [storyId, refresh]);

  const unlockWithGems = async () => {
    if (!storyId) return;
    setBusy('gems');
    setMessage(null);
    const result = await StoryStorageService.unlockWithGems(storyId);
    setBusy(null);
    if (!result.ok) return setMessage(result.message);
    await startDownload();
  };

  const buyInStore = async () => {
    if (!storyId || action?.kind !== 'unlock' || !action.productId) return;
    setBusy('store');
    setMessage(null);
    const outcome = await PurchaseService.buy(action.productId);
    setBusy(null);
    if (outcome.status === 'unlocked') return startDownload();
    if (outcome.status === 'pending')
      return setMessage(
        "Your payment is pending. The story unlocks as soon as it's confirmed.",
      );
    if (outcome.status === 'error') setMessage(outcome.message);
  };

  if (!storyId || !meta) return null;
  const downloading = !!download;
  const percent = Math.round((download?.progress ?? 0) * 100);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim }]}
        onPress={downloading ? undefined : onClose}
        accessibilityLabel="Close"
      />
      <View
        style={[
          styles.sheet,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
        accessibilityViewIsModal
      >
        <View style={styles.handle} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={[styles.close, { backgroundColor: theme.surfaceElevated }]}
          hitSlop={10}
        >
          <X size={16} color={theme.textSecondary} strokeWidth={2.4} />
        </Pressable>

        <ScrollView contentContainerStyle={styles.body} bounces={false}>
          <View style={styles.top}>
            <StoryCover story={meta} radius={radius.md} style={styles.cover} />
            <View style={styles.topText}>
              <Text
                style={[styles.title, { color: theme.textPrimary }]}
                accessibilityRole="header"
              >
                {meta.title}
              </Text>
              {!!meta.tagline && (
                <Text style={[styles.tagline, { color: theme.textSecondary }]}>
                  {meta.tagline}
                </Text>
              )}
              <Text style={[styles.meta, { color: theme.textMuted }]}>
                {meta.chapters} chapters · {meta.estimatedPlayTime} min
                {meta.downloadSize ? ` · ${formatSize(meta.downloadSize)}` : ''}
              </Text>
              {meta.matureContent && (
                <View
                  style={[styles.mature, { backgroundColor: theme.liveSoft }]}
                >
                  <AlertTriangle
                    size={12}
                    color={theme.live}
                    strokeWidth={2.4}
                  />
                  <Text style={[styles.matureText, { color: theme.live }]}>
                    Mature content
                  </Text>
                </View>
              )}
            </View>
          </View>

          {!!meta.synopsis && (
            <Text style={[styles.synopsis, { color: theme.textSecondary }]}>
              {meta.synopsis}
            </Text>
          )}

          {downloading && (
            <View
              style={styles.progressWrap}
              accessible
              accessibilityLabel={`Downloading, ${percent} percent`}
            >
              <View
                style={[
                  styles.track,
                  { backgroundColor: theme.surfaceElevated },
                ]}
              >
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${Math.max(4, percent)}%`,
                      backgroundColor: theme.accent,
                    },
                  ]}
                />
              </View>
              <Text
                style={[styles.progressText, { color: theme.textSecondary }]}
              >
                {download?.stage === 'story'
                  ? 'Downloading the story…'
                  : `Downloading pictures and music… ${percent}%`}
              </Text>
            </View>
          )}

          {!!message && (
            <Text style={[styles.message, { color: theme.danger }]}>
              {message}
            </Text>
          )}

          {!downloading && action && (
            <View style={styles.actions}>
              {action.kind === 'play' && (
                <Button
                  label="Read now"
                  icon={Play}
                  size="lg"
                  onPress={() => onPlay(storyId)}
                />
              )}

              {action.kind === 'download' && (
                <Button
                  label={
                    meta.group === 'paid'
                      ? 'Download your story'
                      : 'Download for free'
                  }
                  icon={Download}
                  size="lg"
                  onPress={startDownload}
                />
              )}

              {action.kind === 'unlock' && (
                <>
                  {action.gemPrice !== null && (
                    <>
                      <Button
                        label={`Unlock for ${action.gemPrice} gems`}
                        icon={Gem}
                        size="lg"
                        loading={busy === 'gems'}
                        disabled={!!busy || gems < action.gemPrice}
                        tint={{ bg: theme.premium, fg: '#1A1206' }}
                        onPress={unlockWithGems}
                      />
                      <Text
                        style={[styles.balance, { color: theme.textMuted }]}
                      >
                        You have {gems} gems
                        {gems < action.gemPrice
                          ? ` · ${action.gemPrice - gems} more needed`
                          : ''}
                      </Text>
                      {gems < action.gemPrice && (
                        <Button
                          label="Get gems"
                          variant="ghost"
                          onPress={onGetGems}
                        />
                      )}
                    </>
                  )}
                  {action.productId && (
                    <Button
                      label={
                        storePrice
                          ? `Buy for ${storePrice}`
                          : 'Buy in the store'
                      }
                      icon={ShoppingBag}
                      variant={
                        action.gemPrice !== null ? 'secondary' : 'primary'
                      }
                      size="lg"
                      loading={busy === 'store'}
                      disabled={!!busy || !storePrice}
                      onPress={buyInStore}
                    />
                  )}
                </>
              )}

              {action.kind === 'update-app' && (
                <Text style={[styles.note, { color: theme.textSecondary }]}>
                  This story needs a newer version of Elsewise. Update the app
                  to read it.
                </Text>
              )}

              {action.kind === 'offline' && (
                <View style={styles.offline}>
                  <WifiOff
                    size={16}
                    color={theme.textMuted}
                    strokeWidth={2.2}
                  />
                  <Text style={[styles.note, { color: theme.textSecondary }]}>
                    Connect to the internet to download this story. Once it's
                    downloaded, it plays offline.
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '88%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingBottom: 28,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(127,127,127,0.4)',
    marginTop: 10,
  },
  close: {
    position: 'absolute',
    top: 14,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  body: { padding: 20, paddingTop: 18, gap: 16 },
  top: { flexDirection: 'row', gap: 16, paddingRight: 36 },
  cover: { width: 96, height: 140 },
  topText: { flex: 1, gap: 6 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  tagline: { fontSize: 15, lineHeight: 20 },
  meta: { fontSize: 13 },
  mature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  matureText: { fontSize: 12, fontWeight: '700' },
  synopsis: { fontSize: 15, lineHeight: 22 },
  progressWrap: { gap: 8 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  progressText: { fontSize: 14, textAlign: 'center' },
  message: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  actions: { gap: 10 },
  balance: { fontSize: 13, textAlign: 'center' },
  note: { fontSize: 15, lineHeight: 21, flex: 1 },
  offline: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
});
