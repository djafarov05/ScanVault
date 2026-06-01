import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera } from 'lucide-react-native';
import { ThemedActionButton } from '@/shared/components/ThemedActionButton';
import type {
  QrCodeScannerPermissionLoadingProps,
  QrCodeScannerPermissionStateProps,
} from '@/features/qr-codes/types/QrCodeScannerUi';

export function QrCodeScannerPermissionLoading({ styles, t }: QrCodeScannerPermissionLoadingProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{t('common.requestingPermission')}</Text>
    </View>
  );
}

export function QrCodeScannerPermissionRequest({
  requestPermission,
  styles,
  t,
  theme,
}: QrCodeScannerPermissionStateProps) {
  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.permissionContainer}>
          <Camera size={64} color={theme.colors.primary} />
          <Text style={styles.permissionTitle}>{t('scanner.permissionTitle')}</Text>
          <Text style={styles.permissionMessage}>{t('scanner.permissionMessage')}</Text>
          <ThemedActionButton style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>{t('scanner.grantPermission')}</Text>
          </ThemedActionButton>
        </View>
      </SafeAreaView>
    </View>
  );
}
