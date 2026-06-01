import React from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { PlatformModal as Modal } from '@/shared/components/PlatformModal';
import { ValidatedTextInput } from '@/shared/components/FieldValidation';
import { ThemedActionButton } from '@/shared/components/ThemedActionButton';
import { getQrCodeCategoryLabel } from '@/features/qr-codes/utils/format/QrCodeCategories';
import type { QrCodeManagerEditModalProps } from '@/features/qr-codes/types/QrCodeManagerUi';

const QR_EDIT_MODAL_INITIAL_TRANSLATE_Y = 18;

export function QrCodeManagerEditModal({
  visible,
  slideAnim,
  scaleAnim,
  editLabel,
  labelError,
  editCategory,
  codeCategories,
  onClose,
  onSave,
  onEditLabelChange,
  onSelectCategory,
  t,
  theme,
  styles,
}: QrCodeManagerEditModalProps) {
  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <GlassOverlay style={styles.blur} visible={visible} progress={slideAnim} />
        <TouchableOpacity
          activeOpacity={1}
          onPress={(event) => event.stopPropagation()}
          style={styles.modalContentWrapper}
        >
          <Animated.View
            style={[
              styles.editModalContentAnimated,
              {
                transform: [
                  {
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [QR_EDIT_MODAL_INITIAL_TRANSLATE_Y, 0],
                      extrapolate: 'clamp',
                    }),
                  },
                  { scale: scaleAnim },
                ],
                opacity: slideAnim,
              },
            ]}
          >
            <GlassSurface style={styles.editModalContent}>
              <Text style={styles.modalTitle}>{t('qrManager.editCode')}</Text>

              <ValidatedTextInput
                containerStyle={styles.labelInputContainer}
                style={styles.labelInput}
                placeholder={t('common.labelRequired')}
                placeholderTextColor={theme.colors.inputPlaceholder}
                value={editLabel}
                onChangeText={onEditLabelChange}
                error={labelError || undefined}
              />

              <View style={styles.categoryContainer}>
                <Text style={styles.categoryLabel}>{t('scanner.category')}</Text>
                <View style={styles.categoryOptions}>
                  {codeCategories.map((category) => {
                    const isSelected = editCategory === category;
                    return (
                      <TouchableOpacity
                        key={category}
                        style={[styles.categoryOption, isSelected && styles.selectedCategoryOption]}
                        onPress={() => onSelectCategory(category)}
                      >
                        <Text
                          style={[
                            styles.categoryOptionText,
                            isSelected && styles.selectedCategoryOptionText,
                          ]}
                        >
                          {getQrCodeCategoryLabel(category, t)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.editFormButtons}>
                <TouchableOpacity style={styles.editCancelButton} onPress={onClose}>
                  <X size={20} color={theme.colors.textMuted} style={styles.modalIcon} />
                </TouchableOpacity>
                <ThemedActionButton style={styles.editSaveButton} onPress={onSave}>
                  <Check size={20} color={theme.colors.textOnPrimary} style={styles.modalIcon} />
                </ThemedActionButton>
              </View>
            </GlassSurface>
          </Animated.View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
