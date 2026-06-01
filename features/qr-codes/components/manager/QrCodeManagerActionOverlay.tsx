import React from 'react';
import { ActivityIndicator, Animated, Text, TouchableOpacity, View } from 'react-native';
import { ImagePlus, Plus } from 'lucide-react-native';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ThemedActionButton } from '@/shared/components/ThemedActionButton';
import type { QrCodeManagerActionOverlayProps } from '@/features/qr-codes/types/QrCodeManagerUi';

export function QrCodeManagerActionOverlay({
  isImportingCodeFromGallery,
  isImportingFromGallery,
  galleryImportAnim,
  onImportFromGallery,
  onScanCode,
  t,
  theme,
  styles,
}: QrCodeManagerActionOverlayProps) {
  return (
    <>
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.galleryFab, isImportingCodeFromGallery && styles.loadingFab]}
          onPress={onImportFromGallery}
          disabled={isImportingFromGallery}
        >
          {isImportingCodeFromGallery ? (
            <ActivityIndicator size="small" color={theme.colors.textOnPrimary} />
          ) : (
            <ImagePlus size={20} color={theme.colors.textOnPrimary} />
          )}
        </TouchableOpacity>
        <ThemedActionButton
          style={[styles.fab, isImportingFromGallery && styles.loadingFab]}
          onPress={onScanCode}
          disabled={isImportingFromGallery}
          gradientEnabled={!isImportingFromGallery}
        >
          <Plus size={24} color={theme.colors.textOnPrimary} />
        </ThemedActionButton>
      </View>

      {isImportingFromGallery && (
        <Animated.View
          style={[
            styles.galleryLoadingOverlay,
            {
              opacity: galleryImportAnim,
              transform: [
                {
                  scale: galleryImportAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.98, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <GlassOverlay visible />
          <GlassSurface style={styles.galleryLoadingContent}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.galleryLoadingText}>{t('qrManager.galleryAnalyzingImage')}</Text>
          </GlassSurface>
        </Animated.View>
      )}
    </>
  );
}
