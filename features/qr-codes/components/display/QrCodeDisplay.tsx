import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { SvgXml } from 'react-native-svg';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/qr-codes/components/display/QrCodeDisplay.styles';
import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';
import type { QRCodeDisplayProps } from '@/features/qr-codes/types/QrCodeUi';
import {
  type CodePreviewGenerationResult,
  generateCodePreviewSvg,
} from '@/features/qr-codes/utils/preview/barcodePreviewGenerator';

const SQUARE_CODE_FORMATS = new Set<CodeFormat>(['qr', 'aztec', 'datamatrix']);

export function QRCodeDisplay({
  data,
  size,
  type,
  codeFormat,
  displayWidth,
  displayHeight,
  isRotatedLinearBarcode = false,
  showDataText = true,
}: QRCodeDisplayProps) {
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const resolvedWidth = displayWidth ?? size;
  const resolvedHeight = displayHeight ?? size;
  const shouldShowDataText = showDataText && !isRotatedLinearBarcode;
  const textReservedHeight = shouldShowDataText ? 76 : 0;
  const previewCardHeight = Math.max(140, resolvedHeight - textReservedHeight);
  const previewCardWidth = resolvedWidth;
  const maxCodeSizeByHeight = previewCardHeight - theme.spacing.md * 2;
  const codeSize = Math.max(
    120,
    Math.min(Math.min(previewCardWidth, previewCardHeight) * 0.9, maxCodeSizeByHeight),
  );
  const rotatedBarcodeLongSide = Math.max(160, resolvedHeight * 0.92);
  const rotatedBarcodeShortSide = Math.max(96, resolvedWidth * 0.66);
  const normalizedData = String(data ?? '');

  const [preview, setPreview] = useState<CodePreviewGenerationResult>({
    svg: null,
    finalFormat: codeFormat || (type === 'qr' ? 'qr' : null),
    requestedFormat: codeFormat || (type === 'qr' ? 'qr' : null),
    fallbackUsed: true,
    fallbackReason: 'initializing_preview',
    errorMessage: null,
    normalizedData,
    bcid: null,
  });
  const [copyFeedbackVisible, setCopyFeedbackVisible] = useState(false);

  useEffect(() => {
    let isActive = true;

    generateCodePreviewSvg({ data: normalizedData, codeFormat, type })
      .then((result) => {
        if (isActive) {
          setPreview(result);
        }
      })
      .catch(() => {
        if (isActive) {
          setPreview({
            svg: null,
            finalFormat: codeFormat || (type === 'qr' ? 'qr' : null),
            requestedFormat: codeFormat || (type === 'qr' ? 'qr' : null),
            fallbackUsed: true,
            fallbackReason: 'preview_generation_exception',
            errorMessage: 'preview_generation_exception',
            normalizedData,
            bcid: null,
          });
        }
      });

    return () => {
      isActive = false;
    };
  }, [codeFormat, normalizedData, type]);

  const handleCopyRawValue = async () => {
    try {
      await Clipboard.setStringAsync(String(normalizedData ?? ''));
      setCopyFeedbackVisible(true);
      setTimeout(() => setCopyFeedbackVisible(false), 1200);
    } catch {}
  };

  if (isRotatedLinearBarcode) {
    return (
      <View
        style={[
          styles.previewCard,
          styles.rotatedContainer,
          { width: previewCardWidth, height: previewCardHeight },
        ]}
      >
        <View
          style={[
            styles.rotatedBarcodeViewport,
            { width: previewCardWidth, height: previewCardHeight },
          ]}
        >
          {preview.svg ? (
            <View
              style={[
                styles.barcodeContainer,
                styles.rotatedBarcodeSurface,
                {
                  width: rotatedBarcodeLongSide,
                  height: rotatedBarcodeShortSide,
                },
              ]}
            >
              <View style={styles.barcodeSvgWrap}>
                <SvgXml xml={preview.svg} width="100%" height="100%" />
              </View>
            </View>
          ) : (
            <View style={[styles.barcodeInvalidWrap, styles.rotatedInvalidWrap]}>
              <Text style={styles.barcodeInvalidText}>
                {t('qrCodeDisplay.unableToRebuildBarcode')}
              </Text>
              <TouchableOpacity style={styles.copyValueButton} onPress={handleCopyRawValue}>
                <Text style={styles.copyValueButtonText}>
                  {copyFeedbackVisible
                    ? t('qrCodeDisplay.valueCopied')
                    : t('qrCodeDisplay.copyRawValue')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.outerContainer, { width: resolvedWidth, height: resolvedHeight }]}>
      <View style={[styles.previewCard, { width: previewCardWidth, height: previewCardHeight }]}>
        <View style={styles.codeArea}>
          <View
            style={[
              styles.barcodeContainer,
              {
                width: codeSize,
                height:
                  preview.finalFormat && SQUARE_CODE_FORMATS.has(preview.finalFormat)
                    ? codeSize
                    : codeSize * 0.52,
              },
            ]}
          >
            {preview.svg ? (
              <View style={styles.barcodeSvgWrap}>
                <SvgXml xml={preview.svg} width="100%" height="100%" />
              </View>
            ) : (
              <View style={styles.barcodeInvalidWrap}>
                <Text style={styles.barcodeInvalidText}>
                  {t('qrCodeDisplay.unableToRebuildBarcode')}
                </Text>
                <TouchableOpacity style={styles.copyValueButton} onPress={handleCopyRawValue}>
                  <Text style={styles.copyValueButtonText}>
                    {copyFeedbackVisible
                      ? t('qrCodeDisplay.valueCopied')
                      : t('qrCodeDisplay.copyRawValue')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
      {shouldShowDataText ? (
        <View style={styles.textContainer}>
          <Text style={styles.dataText} numberOfLines={4} ellipsizeMode="tail">
            {normalizedData}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
