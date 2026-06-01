import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Calendar, Check, Tag, Trash2, Type, X } from 'lucide-react-native';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { PlatformModal as Modal } from '@/shared/components/PlatformModal';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { QrCodeManagerControlModalsProps } from '@/features/qr-codes/types/QrCodeManagerUi';
import {
  androidOptimizedModalAnimationType,
  androidOptimizedModalWindowProps,
} from '@/shared/utils/Platform';

const SORT_ICON_BY_FIELD: Record<SavedCodeSortField, typeof Calendar> = {
  date: Calendar,
  title: Type,
  category: Tag,
};

export function QrCodeManagerControlModals({
  showSortModal,
  showDeleteAllModal,
  showDeleteCodeModal,
  deleteCodeLabel,
  disableDeleteConfirmOnConfirm,
  sortBy,
  sortOrder,
  onSortSelect,
  onCloseSortModal,
  onCloseDeleteCodeModal,
  onToggleDisableDeleteConfirmOnConfirm,
  onConfirmDeleteCode,
  onCloseDeleteAllModal,
  onConfirmDeleteAll,
  t,
  theme,
  styles,
}: QrCodeManagerControlModalsProps) {
  const getSortIcon = (type: SavedCodeSortField) => {
    const Icon = SORT_ICON_BY_FIELD[type];
    const color = sortBy === type ? theme.colors.primary : theme.colors.iconSecondary;
    return <Icon size={20} color={color} style={styles.modalIcon} />;
  };

  return (
    <>
      <Modal
        visible={showSortModal}
        transparent={true}
        animationType={androidOptimizedModalAnimationType}
        {...androidOptimizedModalWindowProps}
        onRequestClose={onCloseSortModal}
      >
        <View style={styles.modalRoot}>
          <GlassOverlay style={styles.blur} visible={showSortModal} />
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={onCloseSortModal}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
              style={styles.modalContentWrapper}
            >
              <ModalEntrance>
                <GlassSurface style={styles.sortModalContent}>
                  <Text style={styles.modalTitle}>{t('qrManager.sortBy')}</Text>

                  <TouchableOpacity style={styles.sortOption} onPress={() => onSortSelect('date')}>
                    {getSortIcon('date')}
                    <Text
                      style={[styles.sortOptionText, sortBy === 'date' && styles.activeSortText]}
                    >
                      {t('qrManager.sortByDate')}
                    </Text>
                    {sortBy === 'date' && (
                      <Text style={styles.sortOrderText}>{sortOrder === 'desc' ? '↓' : '↑'}</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.sortOption} onPress={() => onSortSelect('title')}>
                    {getSortIcon('title')}
                    <Text
                      style={[styles.sortOptionText, sortBy === 'title' && styles.activeSortText]}
                    >
                      {t('qrManager.sortByTitle')}
                    </Text>
                    {sortBy === 'title' && (
                      <Text style={styles.sortOrderText}>{sortOrder === 'desc' ? '↓' : '↑'}</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.sortOption}
                    onPress={() => onSortSelect('category')}
                  >
                    {getSortIcon('category')}
                    <Text
                      style={[
                        styles.sortOptionText,
                        sortBy === 'category' && styles.activeSortText,
                      ]}
                    >
                      {t('qrManager.sortByCategory')}
                    </Text>
                    {sortBy === 'category' && (
                      <Text style={styles.sortOrderText}>{sortOrder === 'desc' ? '↓' : '↑'}</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.sortCancelButton} onPress={onCloseSortModal}>
                    <X size={20} color={theme.colors.iconSecondary} style={styles.modalIcon} />
                  </TouchableOpacity>
                </GlassSurface>
              </ModalEntrance>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal
        visible={showDeleteCodeModal}
        transparent={true}
        animationType={androidOptimizedModalAnimationType}
        {...androidOptimizedModalWindowProps}
        onRequestClose={onCloseDeleteCodeModal}
      >
        <View style={styles.modalRoot}>
          <GlassOverlay style={styles.blur} visible={showDeleteCodeModal} />
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={onCloseDeleteCodeModal}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
              style={styles.modalContentWrapper}
            >
              <ModalEntrance>
                <GlassSurface style={styles.confirmModalContent}>
                  <View style={styles.confirmIconWrapper}>
                    <Trash2 size={20} color={theme.colors.danger} />
                  </View>
                  <Text style={styles.modalTitle}>{t('qrCodeCard.deleteCode')}</Text>
                  <Text style={styles.confirmDescription}>
                    {t('qrCodeCard.deleteConfirmation', { label: deleteCodeLabel })}
                  </Text>

                  <TouchableOpacity
                    style={styles.confirmCheckboxRow}
                    activeOpacity={0.82}
                    onPress={onToggleDisableDeleteConfirmOnConfirm}
                  >
                    <View
                      style={[
                        styles.confirmCheckbox,
                        disableDeleteConfirmOnConfirm && styles.confirmCheckboxChecked,
                      ]}
                    >
                      {disableDeleteConfirmOnConfirm && (
                        <Check size={14} color={theme.colors.primary} />
                      )}
                    </View>
                    <Text style={styles.confirmCheckboxLabel}>
                      {t('settings.disableDeleteConfirmationFromDeleteConfirm')}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.confirmButtons}>
                    <TouchableOpacity
                      style={styles.confirmCancelButton}
                      onPress={onCloseDeleteCodeModal}
                    >
                      <Text style={styles.confirmCancelText}>{t('common.cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.confirmDeleteButton}
                      onPress={onConfirmDeleteCode}
                    >
                      <Text style={styles.confirmDeleteText}>{t('common.delete')}</Text>
                    </TouchableOpacity>
                  </View>
                </GlassSurface>
              </ModalEntrance>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal
        visible={showDeleteAllModal}
        transparent={true}
        animationType={androidOptimizedModalAnimationType}
        {...androidOptimizedModalWindowProps}
        onRequestClose={onCloseDeleteAllModal}
      >
        <View style={styles.modalRoot}>
          <GlassOverlay style={styles.blur} visible={showDeleteAllModal} />
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={onCloseDeleteAllModal}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
              style={styles.modalContentWrapper}
            >
              <ModalEntrance>
                <GlassSurface style={styles.confirmModalContent}>
                  <View style={styles.confirmIconWrapper}>
                    <Trash2 size={20} color={theme.colors.danger} />
                  </View>
                  <Text style={styles.modalTitle}>{t('qrManager.deleteAllCodesTitle')}</Text>
                  <Text style={styles.confirmDescription}>
                    {t('qrManager.deleteAllCodesConfirm')}
                  </Text>
                  <View style={styles.confirmButtons}>
                    <TouchableOpacity
                      style={styles.confirmCancelButton}
                      onPress={onCloseDeleteAllModal}
                    >
                      <Text style={styles.confirmCancelText}>{t('common.cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.confirmDeleteButton}
                      onPress={onConfirmDeleteAll}
                    >
                      <Text style={styles.confirmDeleteText}>{t('common.delete')}</Text>
                    </TouchableOpacity>
                  </View>
                </GlassSurface>
              </ModalEntrance>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}
