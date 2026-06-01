import React from 'react';
import { ActivityIndicator, Animated, Text, TouchableOpacity, View } from 'react-native';
import { Check, RotateCcw } from 'lucide-react-native';
import { QrCodeCategoryPicker as CategoryPicker } from '@/features/qr-codes/components/scanner/QrCodeCategoryPicker';
import { ValidatedTextInput } from '@/shared/components/FieldValidation';
import { ThemedActionButton } from '@/shared/components/ThemedActionButton';
import type { QrCodeScannerSavePanelProps } from '@/features/qr-codes/types/QrCodeScannerUi';

export function QrCodeScannerSavePanel({
  codeCategories,
  handleAddAndScanNext,
  handleRescan,
  handleSaveBatchCodes,
  handleSaveCode,
  isSavingBatch,
  isSavingSingle,
  label,
  labelError,
  pendingBatchCount,
  saveFormAnim,
  scanMode,
  scannedData,
  selectedCategory,
  setLabel,
  setLabelError,
  setSelectedCategory,
  styles,
  suggestedLabel,
  t,
  theme,
}: QrCodeScannerSavePanelProps) {
  return (
    <Animated.View
      style={[
        styles.saveFormAnimated,
        {
          opacity: saveFormAnim,
          transform: [
            {
              translateY: saveFormAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
            {
              scale: saveFormAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.985, 1],
              }),
            },
          ],
        },
      ]}
    >
      {scanMode === 'batch' ? (
        <View style={styles.saveForm}>
          <View style={styles.batchCounterCard}>
            <Text style={styles.batchCounterValue}>{pendingBatchCount}</Text>
            <Text style={styles.batchCounterLabel}>{t('scanner.codesInBatch')}</Text>
          </View>

          <View style={styles.scannedDataContainer}>
            <Text style={styles.scannedDataLabel}>{t('common.scannedData')}</Text>
            <Text style={styles.scannedDataText} numberOfLines={4}>
              {scannedData}
            </Text>
          </View>

          <Text style={styles.batchHintText}>{t('scanner.batchHint')}</Text>

          <View style={styles.formButtons}>
            <TouchableOpacity
              style={styles.rescanButton}
              onPress={handleRescan}
              disabled={isSavingBatch}
            >
              <RotateCcw size={20} color={theme.colors.iconSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.batchAddButton, isSavingBatch && styles.buttonDisabled]}
              onPress={handleAddAndScanNext}
              disabled={isSavingBatch}
            >
              <Text style={styles.batchAddButtonText}>{t('scanner.addAndNext')}</Text>
            </TouchableOpacity>
          </View>

          <ThemedActionButton
            style={[styles.batchSaveAllButton, isSavingBatch && styles.buttonDisabled]}
            onPress={handleSaveBatchCodes}
            disabled={isSavingBatch}
            gradientEnabled={!isSavingBatch}
          >
            {isSavingBatch ? (
              <ActivityIndicator size="small" color={theme.colors.textOnPrimary} />
            ) : (
              <View style={styles.batchSaveAllContent}>
                <Check
                  size={20}
                  color={theme.colors.textOnPrimary}
                  style={styles.batchSaveAllIcon}
                />
                <Text style={styles.batchSaveAllText}>
                  {t('scanner.saveAllWithCount', { count: pendingBatchCount })}
                </Text>
              </View>
            )}
          </ThemedActionButton>
        </View>
      ) : (
        <View style={styles.saveForm}>
          <View style={styles.scannedDataContainer}>
            <Text style={styles.scannedDataLabel}>{t('common.scannedData')}</Text>
            <Text style={styles.scannedDataText} numberOfLines={3}>
              {scannedData}
            </Text>
          </View>

          <View style={styles.formGroup}>
            <ValidatedTextInput
              label={t('scanner.label')}
              containerStyle={styles.textInputContainer}
              style={styles.textInput}
              placeholder={suggestedLabel || t('common.labelPlaceholder')}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={label}
              onChangeText={(text) => {
                setLabel(text);
                if (labelError) setLabelError(null);
              }}
              error={labelError || undefined}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>{t('scanner.category')}</Text>
            <CategoryPicker
              categories={codeCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              pickerStyle={styles.categoryPickerField}
              selectedTextStyle={styles.modalFieldText}
              iconColor={theme.colors.iconPrimary}
            />
          </View>

          <View style={styles.formButtons}>
            <TouchableOpacity
              style={styles.rescanButton}
              onPress={handleRescan}
              disabled={isSavingSingle}
            >
              <RotateCcw size={20} color={theme.colors.iconSecondary} />
            </TouchableOpacity>
            <ThemedActionButton
              style={styles.saveButton}
              onPress={handleSaveCode}
              disabled={isSavingSingle}
              gradientEnabled={!isSavingSingle}
            >
              {isSavingSingle ? (
                <ActivityIndicator size="small" color={theme.colors.textOnPrimary} />
              ) : (
                <Check size={24} color={theme.colors.textOnPrimary} />
              )}
            </ThemedActionButton>
          </View>
        </View>
      )}
    </Animated.View>
  );
}
