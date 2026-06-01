import React from 'react';
import { ActivityIndicator, Animated, Image, Text, TouchableOpacity, View } from 'react-native';
import { CameraView } from 'expo-camera';
import { AlertTriangle, Camera } from 'lucide-react-native';
import { isNative } from '@/shared/utils/Platform';
import type { QrCodeScannerCameraPanelProps } from '@/features/qr-codes/types/QrCodeScannerUi';

export function QrCodeScannerCameraPanel({
  barcodeScannerSettings,
  cameraLayout,
  cameraRef,
  capturedImportPreviewUri,
  frameWarningAnim,
  handleBarCodeScanned,
  handleCaptureImportDocument,
  hasImportedImagePrefill,
  importPreviewAnim,
  isFrameWarningVisible,
  isImportCapturing,
  isImportMode,
  isMultipleWarningVisible,
  multipleWarningAnim,
  scanFrameSize,
  scanMode,
  setCameraLayout,
  styles,
  t,
  theme,
}: QrCodeScannerCameraPanelProps) {
  return (
    <View
      style={styles.cameraContainer}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width !== cameraLayout.width || height !== cameraLayout.height) {
          setCameraLayout({ width, height });
        }
      }}
    >
      {isNative && !(isImportMode && hasImportedImagePrefill) ? (
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
          onBarcodeScanned={handleBarCodeScanned}
          enableTorch={false}
          barcodeScannerSettings={barcodeScannerSettings}
        />
      ) : isImportMode && hasImportedImagePrefill ? (
        <View style={styles.importStaticBackdrop} />
      ) : (
        <View style={styles.webFallback}>
          <Camera size={64} color={theme.colors.primary} />
          <Text style={styles.webFallbackText}>{t('common.cameraNotAvailableWeb')}</Text>
        </View>
      )}

      {isImportMode ? (
        <View style={styles.scanOverlay}>
          {capturedImportPreviewUri ? (
            <Animated.View
              style={[
                styles.importPreviewPanel,
                {
                  opacity: importPreviewAnim,
                  transform: [
                    {
                      scale: importPreviewAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.98, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={{ uri: capturedImportPreviewUri }}
                style={styles.importPreviewImage}
                resizeMode="cover"
              />
              <View style={styles.importStatusCard}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={styles.importStatusText}>{t('scanner.processingImport')}</Text>
              </View>
            </Animated.View>
          ) : (
            <View style={styles.importCaptureOverlay}>
              <View style={styles.importInstructionCard}>
                <Text style={styles.importInstructionText}>{t('scanner.importInstruction')}</Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.importCaptureButtonRound,
                  isImportCapturing && styles.buttonDisabled,
                ]}
                onPress={handleCaptureImportDocument}
                disabled={isImportCapturing}
              >
                {isImportCapturing ? (
                  <ActivityIndicator size="small" color={theme.colors.textOnPrimary} />
                ) : (
                  <Camera size={28} color={theme.colors.textOnPrimary} />
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.scanOverlay}>
          <View
            style={[styles.scanFrame, { width: scanFrameSize.width, height: scanFrameSize.height }]}
          />
          <Text style={styles.scanInstructions}>
            {scanMode === 'batch'
              ? t('scanner.scanOneCodeInstruction')
              : t('common.positionCodeInFrame')}
          </Text>
          <View style={[styles.scanWarningsContainer, styles.pointerEventsNone]}>
            {isFrameWarningVisible && (
              <Animated.View
                style={[
                  styles.scanWarningCard,
                  styles.frameWarningCard,
                  {
                    opacity: frameWarningAnim,
                    transform: [
                      {
                        translateY: frameWarningAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [12, 0],
                        }),
                      },
                      {
                        scale: frameWarningAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.97, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <AlertTriangle size={16} color={theme.colors.warning} style={styles.warningIcon} />
                <Text style={styles.warningText}>{t('scanner.moveCodeInsideFrame')}</Text>
              </Animated.View>
            )}
            {isMultipleWarningVisible && (
              <Animated.View
                style={[
                  styles.scanWarningCard,
                  styles.multipleWarningCard,
                  {
                    opacity: multipleWarningAnim,
                    transform: [
                      {
                        translateY: multipleWarningAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [12, 0],
                        }),
                      },
                      {
                        scale: multipleWarningAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.97, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <AlertTriangle size={16} color={theme.colors.danger} style={styles.warningIcon} />
                <Text style={styles.warningText}>{t('scanner.moreThanOneCodeDetected')}</Text>
              </Animated.View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}
