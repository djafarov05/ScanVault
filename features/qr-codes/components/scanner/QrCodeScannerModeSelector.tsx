import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Camera, ScanText, Sparkles } from 'lucide-react-native';
import type { QrCodeScannerMode } from '@/features/qr-codes/types/QrCodeScanner';
import type { QrCodeScannerModeSelectorProps } from '@/features/qr-codes/types/QrCodeScannerUi';

export function QrCodeScannerModeSelector({
  batchItems,
  canUseScanMode,
  handleModeChange,
  handleSaveBatchCodes,
  isOnlineOnlyScanMode,
  isSavingBatch,
  pendingBatchCount,
  scanMode,
  scanned,
  styles,
  t,
  theme,
}: QrCodeScannerModeSelectorProps) {
  const getModeIconColor = (mode: QrCodeScannerMode) => {
    if (!canUseScanMode(mode)) {
      return theme.colors.textMuted;
    }
    return scanMode === mode ? theme.colors.textOnPrimary : theme.colors.primary;
  };

  const getModeLabel = (mode: QrCodeScannerMode) => {
    return mode === 'single'
      ? t('scanner.singleScan')
      : mode === 'batch'
        ? t('scanner.multipleScanAI')
        : `${t('scanner.scanAndImport')} ${t('scanner.aiSuffix')}`;
  };

  const renderModeIcon = (mode: QrCodeScannerMode) => {
    const color = getModeIconColor(mode);
    if (mode === 'single') {
      return <Camera size={15} color={color} style={styles.modeIcon} />;
    }
    if (mode === 'batch') {
      return <Sparkles size={15} color={color} style={styles.modeIcon} />;
    }
    return <ScanText size={15} color={color} style={styles.modeIcon} />;
  };

  const renderScanModeButton = (mode: QrCodeScannerMode) => {
    const isActive = scanMode === mode;
    const isDisabled = !canUseScanMode(mode);
    const showOnlineOnlyTag = isDisabled && isOnlineOnlyScanMode(mode);
    return (
      <TouchableOpacity
        style={[
          styles.scanModeButton,
          isActive && styles.scanModeButtonActive,
          isDisabled && styles.scanModeButtonDisabled,
        ]}
        onPress={() => handleModeChange(mode)}
        disabled={isDisabled}
        activeOpacity={0.85}
      >
        <View
          style={[styles.modeButtonContent, showOnlineOnlyTag && styles.modeButtonContentDisabled]}
        >
          {renderModeIcon(mode)}
          <Text
            style={[
              styles.scanModeText,
              isActive && styles.scanModeTextActive,
              isDisabled && styles.scanModeTextDisabled,
            ]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {getModeLabel(mode)}
          </Text>
          {showOnlineOnlyTag ? (
            <View style={styles.onlineOnlyTag}>
              <Text style={styles.onlineOnlyTagText}>{t('common.onlineOnly')}</Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <>
      {!scanned && (
        <View style={styles.scanModeContainer}>
          {renderScanModeButton('single')}
          {renderScanModeButton('batch')}
          {renderScanModeButton('import')}
        </View>
      )}

      {!scanned && scanMode === 'batch' && (
        <View style={styles.batchStatusRow}>
          <Text style={styles.batchStatusText}>
            {t('scanner.queued', { count: pendingBatchCount })}
          </Text>
          {isSavingBatch ? (
            <View style={styles.batchSavingRow}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={styles.batchSavingText}>{t('scanner.savingWithAI')}</Text>
            </View>
          ) : batchItems.length > 0 && !scanned ? (
            <TouchableOpacity style={styles.batchQuickSaveButton} onPress={handleSaveBatchCodes}>
              <Text style={styles.batchQuickSaveText}>{t('scanner.saveAll')}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </>
  );
}
