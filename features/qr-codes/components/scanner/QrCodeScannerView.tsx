import React from 'react';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { QrCodeScannerCameraPanel } from '@/features/qr-codes/components/scanner/QrCodeScannerCameraPanel';
import { QrCodeScannerHeader } from '@/features/qr-codes/components/scanner/QrCodeScannerHeader';
import { QrCodeScannerModeSelector } from '@/features/qr-codes/components/scanner/QrCodeScannerModeSelector';
import {
  QrCodeScannerPermissionLoading,
  QrCodeScannerPermissionRequest,
} from '@/features/qr-codes/components/scanner/QrCodeScannerPermissionState';
import { QrCodeScannerSavePanel } from '@/features/qr-codes/components/scanner/QrCodeScannerSavePanel';
import type { QrCodeScannerViewProps } from '@/features/qr-codes/types/QrCodeScannerUi';

export function QrCodeScannerView(props: QrCodeScannerViewProps) {
  const {
    clearError,
    error,
    isImportMode,
    localError,
    needsCameraView,
    permission,
    requestPermission,
    scanned,
    scannerExitAnim,
    setLocalError,
    styles,
    t,
  } = props;

  if (needsCameraView && !permission) {
    return <QrCodeScannerPermissionLoading styles={styles} t={t} />;
  }

  if (needsCameraView && !permission?.granted) {
    return <QrCodeScannerPermissionRequest {...props} requestPermission={requestPermission} />;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: scannerExitAnim,
          transform: [
            {
              scale: scannerExitAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.985, 1],
              }),
            },
          ],
        },
      ]}
    >
      <SafeAreaView style={styles.safeArea}>
        <QrCodeScannerHeader {...props} />

        {!scanned && <QrCodeScannerModeSelector {...props} />}

        {isImportMode || !scanned ? (
          <QrCodeScannerCameraPanel {...props} />
        ) : (
          <QrCodeScannerSavePanel {...props} />
        )}

        <ErrorToast
          message={localError || error || ''}
          visible={!!(localError || error)}
          onDismiss={() => {
            setLocalError(null);
            clearError();
          }}
        />
      </SafeAreaView>
    </Animated.View>
  );
}
