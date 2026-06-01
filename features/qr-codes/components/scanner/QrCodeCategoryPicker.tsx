import React, { useMemo, useState } from 'react';
import { Text, TouchableOpacity, ScrollView, View } from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import { useI18n } from '@/shared/hooks/useI18n';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { PlatformModal as Modal } from '@/shared/components/PlatformModal';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from './QrCodeCategoryPicker.styles';
import {
  androidOptimizedModalAnimationType,
  androidOptimizedModalWindowProps,
  isAndroid,
} from '@/shared/utils/Platform';

type QrCodeCategoryPickerProps = {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  pickerStyle?: object;
  selectedTextStyle?: object;
  iconColor?: string;
};

export function QrCodeCategoryPicker({
  categories,
  selectedCategory,
  onSelectCategory,
  pickerStyle,
  selectedTextStyle,
  iconColor,
}: QrCodeCategoryPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const resolvedIconColor = iconColor ?? theme.colors.primary;

  const getCategoryDisplayName = (category: string): string => {
    const normalized = category.trim();
    if (!normalized) return '';
    const key = normalized.startsWith('codeCategories.')
      ? normalized
      : `codeCategories.${normalized}`;
    const translated = t(key);
    return translated !== key ? translated : normalized.replace(/^codeCategories\./, '');
  };

  const handleSelect = (category: string) => {
    if (!category || category.trim().length === 0 || category.length > 100) return;
    onSelectCategory(category.trim());
    setIsOpen(false);
  };

  return (
    <>
      <TouchableOpacity style={[styles.picker, pickerStyle]} onPress={() => setIsOpen(true)}>
        <Text style={[styles.selectedText, selectedTextStyle]}>
          {getCategoryDisplayName(selectedCategory)}
        </Text>
        <ChevronDown size={20} color={resolvedIconColor} />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType={androidOptimizedModalAnimationType}
        {...androidOptimizedModalWindowProps}
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalRoot}>
          <GlassOverlay style={styles.blur} visible={isOpen} />
          <TouchableOpacity
            style={styles.overlay}
            activeOpacity={1}
            onPress={() => setIsOpen(false)}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(event) => event.stopPropagation()}
              style={styles.modalContentWrapper}
            >
              <ModalEntrance>
                <GlassSurface style={styles.modal}>
                  <Text style={styles.modalTitle}>{t('categories.selectCategory')}</Text>
                  <ScrollView
                    style={styles.categoriesList}
                    contentContainerStyle={styles.categoriesListContent}
                    showsVerticalScrollIndicator={!isAndroid}
                  >
                    {categories.map((category) => {
                      if (!category || category.trim().length === 0 || category.length > 100)
                        return null;
                      return (
                        <TouchableOpacity
                          key={category}
                          style={styles.categoryItem}
                          onPress={() => handleSelect(category)}
                        >
                          <Text style={styles.categoryText}>
                            {getCategoryDisplayName(category)}
                          </Text>
                          {selectedCategory === category && (
                            <Check
                              size={20}
                              color={theme.colors.primary}
                              style={styles.modalIcon}
                            />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </GlassSurface>
              </ModalEntrance>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}
