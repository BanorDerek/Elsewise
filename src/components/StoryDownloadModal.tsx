// src/components/StoryDownloadModal.tsx
//
// Modal for downloading or purchasing stories

import React from 'react';
import { View, TouchableOpacity, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { Text } from './ui/Text';
import { X, Gem, Download, Crown, AlertTriangle, Check } from 'lucide-react-native';
import { StoryMetadata } from '../engine/types';
import { StoryAccessStatus } from '../utils/StoryAccessChecker';
import { useTheme } from '../context/ThemeContext';

interface StoryDownloadModalProps {
  visible: boolean;
  metadata: StoryMetadata | null;
  accessStatus: StoryAccessStatus;
  gemBalance: number;
  isDownloading: boolean;
  isPurchasing: boolean;
  onDownload: () => void;
  onPurchase: () => void;
  onCancel: () => void;
}

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0KB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)}KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export default function StoryDownloadModal({
  visible,
  metadata,
  accessStatus,
  gemBalance,
  isDownloading,
  isPurchasing,
  onDownload,
  onPurchase,
  onCancel,
}: StoryDownloadModalProps) {
  const { theme } = useTheme();

  if (!metadata) return null;

  const needsPurchase = accessStatus === 'needs_purchase';
  const needsDownload = accessStatus === 'needs_download';
  const needsSubscription = accessStatus === 'needs_subscription';
  const canAfford = gemBalance >= (metadata.price || 0);

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>{metadata.title}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close" onPress={onCancel} style={[styles.closeButton, { backgroundColor: theme.surfaceElevated }]}>
              <X size={16} color={theme.textSecondary} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <Text style={[styles.modalTagline, { color: theme.textSecondary }]}>{metadata.tagline}</Text>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Genre</Text>
              <Text style={[styles.infoValue, { color: theme.textPrimary }]}>{metadata.genre.join(', ')}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Chapters</Text>
              <Text style={[styles.infoValue, { color: theme.textPrimary }]}>{metadata.chapters}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Play Time</Text>
              <Text style={[styles.infoValue, { color: theme.textPrimary }]}>{metadata.estimatedPlayTime} min</Text>
            </View>

            {metadata.matureContent && (
              <View style={[styles.matureBadge, { backgroundColor: theme.liveSoft, borderColor: theme.border }]}>
                <AlertTriangle size={12} color={theme.live} strokeWidth={2.2} />
                <Text style={[styles.matureText, { color: theme.live }]}>Mature Content</Text>
              </View>
            )}

            <View style={styles.statusContainer}>
              {needsPurchase && (
                <>
                  <Gem size={15} color={theme.premium} strokeWidth={2.2} />
                  <Text style={[styles.statusValue, { color: theme.premium }]}>
                    Purchase for {metadata.price} gems
                  </Text>
                </>
              )}
              {needsDownload && (
                <>
                  <Download size={15} color={theme.accent} strokeWidth={2.2} />
                  <Text style={[styles.statusValue, { color: theme.accent }]}>
                    Download ({formatSize(metadata.downloadSize)})
                  </Text>
                </>
              )}
              {needsSubscription && (
                <>
                  <Crown size={15} color={theme.subscription} strokeWidth={2.2} />
                  <Text style={[styles.statusValue, { color: theme.subscription }]}>
                    Requires {metadata.subscriptionTier} subscription
                  </Text>
                </>
              )}
            </View>

            {needsPurchase && (
              <View style={styles.balanceRow}>
                <Gem size={13} color={theme.textSecondary} strokeWidth={2} />
                <Text
                  style={[
                    styles.balanceText,
                    canAfford ? { color: theme.free } : { color: theme.live },
                  ]}
                >
                  Balance: {gemBalance}{' '}
                  {canAfford ? '· Ready to purchase' : `· Need ${metadata.price - gemBalance} more`}
                </Text>
              </View>
            )}

            {needsDownload && (
              <Text style={[styles.downloadInfo, { color: theme.textMuted }]}>
                This story will be available offline after download.
              </Text>
            )}

            {needsSubscription && (
              <Text style={[styles.subscriptionInfo, { color: theme.subscription }]}>
                Upgrade to {metadata.subscriptionTier} tier to access this story.
              </Text>
            )}
          </View>

          <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
            <TouchableOpacity accessibilityRole="button" style={[styles.cancelButton, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]} onPress={onCancel}>
              <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>

            {needsPurchase && (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.purchaseButton,
                  { backgroundColor: theme.premium },
                  (!canAfford || isPurchasing) && styles.actionButtonDisabled,
                ]}
                onPress={onPurchase}
                disabled={!canAfford || isPurchasing}
                accessibilityRole="button"
                accessibilityLabel={`Buy this story for ${metadata.price} gems`}
                accessibilityState={{ disabled: !canAfford || isPurchasing, busy: isPurchasing }}
              >
                {isPurchasing ? (
                  <ActivityIndicator color={theme.background} />
                ) : (
                  <View style={styles.actionButtonContent}>
                    <Gem size={14} color={theme.background} strokeWidth={2.4} />
                    <Text style={[styles.actionButtonText, { color: theme.background }]}>Purchase ({metadata.price})</Text>
                  </View>
                )}
              </TouchableOpacity>
            )}

            {needsDownload && (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.downloadButton,
                  { backgroundColor: theme.accent },
                  isDownloading && styles.actionButtonDisabled,
                ]}
                onPress={onDownload}
                disabled={isDownloading}
                accessibilityRole="button"
                accessibilityLabel={`Download, ${formatSize(metadata.downloadSize)}`}
                accessibilityState={{ disabled: isDownloading, busy: isDownloading }}
              >
                {isDownloading ? (
                  <ActivityIndicator color={theme.background} />
                ) : (
                  <View style={styles.actionButtonContent}>
                    <Download size={14} color={theme.background} strokeWidth={2.4} />
                    <Text style={[styles.actionButtonText, { color: theme.background }]}>Download ({formatSize(metadata.downloadSize)})</Text>
                  </View>
                )}
              </TouchableOpacity>
            )}

            {needsSubscription && (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.subscriptionButton,
                  { backgroundColor: theme.subscription },
                ]}
                accessibilityRole="button"
              >
                <View style={styles.actionButtonContent}>
                  <Crown size={14} color={theme.background} strokeWidth={2.4} />
                  <Text style={[styles.actionButtonText, { color: theme.background }]}>Upgrade Now</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 22,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', flex: 1 },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: { padding: 16, gap: 10 },
  modalTagline: { fontSize: 14, lineHeight: 20 },
  infoRow: { flexDirection: 'row', gap: 8 },
  infoLabel: { fontSize: 13, width: 80 },
  infoValue: { fontSize: 13, flex: 1 },
  matureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 0.5,
    alignSelf: 'flex-start',
  },
  matureText: { fontSize: 11, fontWeight: '600' },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 4,
  },
  statusValue: { fontSize: 13, fontWeight: '600' },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', paddingVertical: 4 },
  balanceText: { fontSize: 13 },
  downloadInfo: { fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
  subscriptionInfo: { fontSize: 13, textAlign: 'center' },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: { fontSize: 14, fontWeight: '500' },
  actionButton: { flex: 2, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  actionButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  actionButtonDisabled: { opacity: 0.5 },
  purchaseButton: {},
  downloadButton: {},
  subscriptionButton: {},
  actionButtonText: { fontSize: 14, fontWeight: '700' },
});