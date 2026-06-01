import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { X } from 'lucide-react-native';
import type { QrCodeScannerHeaderProps } from '@/features/qr-codes/types/QrCodeScannerUi';

export function QrCodeScannerHeader({
  isImportMode,
  navigateToQrManager,
  scanned,
  styles,
  t,
  theme,
}: QrCodeScannerHeaderProps) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.closeButton} onPress={() => navigateToQrManager()}>
        <X size={24} color={theme.colors.iconPrimary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {isImportMode
          ? t('scanner.scanAndImport')
          : scanned
            ? t('scanner.saveCode')
            : t('common.scanQROrBarcode')}
      </Text>
    </View>
  );
}
