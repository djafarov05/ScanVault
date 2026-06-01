import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { X, ZoomOut, ZoomIn } from 'lucide-react-native';
import * as Brightness from 'expo-brightness';
import { useApp } from '@/providers/app-provider';
import { QRCodeDisplay } from '@/features/qr-codes/components/display/QrCodeDisplay';
import { inferSavedCodeType, resolveSavedCodeFormat } from '@/features/qr-codes/types/CodeFormat';
import {
  getQrCodeCategoryLabel,
  normalizeQrCodeCategory,
} from '@/features/qr-codes/utils/format/QrCodeCategories';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/qr-codes/screens/QrCodeDisplayScreen.styles';
import { isNative } from '@/shared/utils/Platform';

type CodeDisplayErrorBoundaryProps = {
  children: React.ReactNode;
  fallbackValue: string;
  fallbackTitle: string;
};

type CodeDisplayErrorBoundaryState = {
  hasError: boolean;
};

class CodeDisplayErrorBoundary extends React.Component<
  CodeDisplayErrorBoundaryProps,
  CodeDisplayErrorBoundaryState
> {
  state: CodeDisplayErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CodeDisplayErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {}

  render() {
    if (this.state.hasError) {
      const safeFallbackValue = String(this.props.fallbackValue ?? '');
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <Text style={{ textAlign: 'center', marginBottom: 12 }}>{this.props.fallbackTitle}</Text>
          <Text style={{ textAlign: 'center', opacity: 0.8 }}>{safeFallbackValue}</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

export default function CodeDisplayScreen() {
  const params = useLocalSearchParams<{ codeId?: string | string[] }>();
  const codeId = Array.isArray(params.codeId) ? params.codeId[0] : params.codeId;
  const normalizedCodeId = String(codeId ?? '').trim();
  const { savedCodes } = useApp();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [originalBrightness, setOriginalBrightness] = useState<number>(1);
  const [isZoomedIn, setIsZoomedIn] = useState(false);
  const { width, height } = useWindowDimensions();

  const code = savedCodes.find((c) => c.id === normalizedCodeId);
  const safeCodeData = String(code?.data ?? '');
  const safeCodeFormat = resolveSavedCodeFormat({
    codeFormat: code?.codeFormat,
    code_format: code?.code_format,
    format: code?.format,
    type: code?.type,
    data: safeCodeData,
  });
  const safeCodeType = safeCodeFormat
    ? inferSavedCodeType(safeCodeFormat)
    : code?.type === 'qr'
      ? 'qr'
      : 'barcode';
  const safeCodeCategory = normalizeQrCodeCategory(code?.category);
  const isLinearBarcode = safeCodeType === 'barcode';
  const isExpandedBarcode = isLinearBarcode && isZoomedIn;
  const previewSize = isZoomedIn ? width * 0.95 : width * 0.8;
  const normalPreviewHeight = previewSize * 1.18;
  const inlinePreviewHeight = isZoomedIn ? previewSize : normalPreviewHeight;
  const expandedBarcodeWidth = Math.min(width - 28, 420);
  const expandedBarcodeHeight = Math.max(300, Math.min(height * 0.66, height - 190));

  useEffect(() => {
    let isMounted = true;
    let currentBrightness = 1;

    const setupBrightness = async () => {
      if (isNative) {
        try {
          const current = await Brightness.getBrightnessAsync();
          if (isMounted) {
            currentBrightness = current;
            setOriginalBrightness(current);
            await Brightness.setBrightnessAsync(1);
          }
        } catch {}
      }
    };

    setupBrightness();

    return () => {
      isMounted = false;
      if (isNative && currentBrightness > 0) {
        Brightness.setBrightnessAsync(currentBrightness).catch(() => {});
      }
    };
  }, []);

  const handleZoomToggle = () => {
    setIsZoomedIn((current) => !current);
  };

  const handleClose = async () => {
    if (isNative && originalBrightness > 0) {
      try {
        await Brightness.setBrightnessAsync(originalBrightness);
      } catch {
        // Continue closing even if brightness restoration fails.
      }
    }
    router.back();
  };

  if (!code || !normalizedCodeId) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <Text style={styles.errorText}>{t('common.codeNotFound')}</Text>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
            <X size={24} color={theme.colors.iconPrimary} />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {String(code.label ?? '')}
            </Text>
            <Text style={styles.headerSubtitle}>{getQrCodeCategoryLabel(safeCodeCategory, t)}</Text>
          </View>

          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleZoomToggle}
            accessibilityRole="button"
            accessibilityLabel={isZoomedIn ? t('codeDisplay.zoomOut') : t('codeDisplay.zoomIn')}
          >
            {isZoomedIn ? (
              <ZoomOut size={24} color={theme.colors.iconPrimary} />
            ) : (
              <ZoomIn size={24} color={theme.colors.iconPrimary} />
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.codeContainer, isExpandedBarcode && styles.expandedBarcodeContainer]}>
          <View style={styles.codeWrapper}>
            <CodeDisplayErrorBoundary
              fallbackValue={safeCodeData}
              fallbackTitle={t('codeDisplay.previewOpenFailed')}
            >
              <QRCodeDisplay
                data={safeCodeData}
                size={previewSize}
                displayWidth={isExpandedBarcode ? expandedBarcodeWidth : previewSize}
                displayHeight={isExpandedBarcode ? expandedBarcodeHeight : inlinePreviewHeight}
                type={safeCodeType}
                codeFormat={safeCodeFormat}
                isRotatedLinearBarcode={isExpandedBarcode}
                showDataText={!isZoomedIn}
              />
            </CodeDisplayErrorBoundary>
          </View>
        </View>

        <View style={[styles.footer, isExpandedBarcode && styles.compactFooter]}>
          <Text style={styles.footerText}>{t('common.showCodeToCashier')}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
