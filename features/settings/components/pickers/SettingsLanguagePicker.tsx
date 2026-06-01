import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Search, X, Globe } from 'lucide-react-native';
import { useI18n } from '@/shared/hooks/useI18n';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { PlatformModal as Modal } from '@/shared/components/PlatformModal';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/settings/components/pickers/SettingsLanguagePicker.styles';
import type { Language, LanguagePickerProps } from '@/features/settings/types/Settings';
import {
  androidOptimizedModalAnimationType,
  androidOptimizedModalWindowProps,
  isAndroid,
} from '@/shared/utils/Platform';
import { capitalizeFirst } from '@/features/settings/utils/SettingsDisplay';

export function LanguagePicker({
  languages,
  selectedLanguage,
  onSelectLanguage,
  visible = false,
  onClose,
}: LanguagePickerProps) {
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLanguages = useMemo(() => {
    if (!searchQuery.trim()) return languages;
    const query = searchQuery.toLowerCase();
    return languages.filter(
      (language) =>
        t(language.nameKey).toLowerCase().includes(query) ||
        language.code.toLowerCase().includes(query),
    );
  }, [languages, searchQuery, t]);

  const handleSelect = (language: Language) => {
    if (!language?.code?.trim()) return;
    onSelectLanguage(language);
    if (onClose) {
      onClose();
    }
  };

  if (visible && onClose) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType={androidOptimizedModalAnimationType}
        {...androidOptimizedModalWindowProps}
        onRequestClose={onClose}
      >
        <View style={styles.modalRoot}>
          <GlassOverlay style={styles.blur} visible={visible} />
          <TouchableOpacity
            style={[
              styles.modalOverlay,
              {
                paddingTop: isAndroid ? 0 : insets.top,
                paddingBottom: isAndroid ? 0 : insets.bottom,
              },
            ]}
            activeOpacity={1}
            onPress={onClose}
          >
            <View style={styles.modalContentWrapper} onStartShouldSetResponder={() => true}>
              <ModalEntrance>
                <GlassSurface style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{t('languagePicker.selectLanguage')}</Text>

                    <View style={styles.searchContainer}>
                      <Search
                        size={20}
                        color={theme.colors.iconSecondary}
                        style={[styles.searchIcon, styles.modalIcon]}
                      />
                      <TextInput
                        style={styles.searchInput}
                        placeholder={t('languagePicker.selectLanguage')}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      {searchQuery.length > 0 && (
                        <TouchableOpacity
                          onPress={() => setSearchQuery('')}
                          style={styles.clearButton}
                        >
                          <X
                            size={16}
                            color={theme.colors.iconSecondary}
                            style={styles.modalIcon}
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  {filteredLanguages.length > 0 ? (
                    <FlatList
                      data={filteredLanguages}
                      keyExtractor={(item) => item.code}
                      renderItem={({ item }) => (
                        <TouchableOpacity style={styles.option} onPress={() => handleSelect(item)}>
                          <Text style={styles.flagEmoji}>{item.flag}</Text>
                          <View style={styles.optionContent}>
                            <Text style={styles.optionName}>
                              {capitalizeFirst(t(item.nameKey))}
                            </Text>
                            <Text style={styles.optionCode}>{item.code.toUpperCase()}</Text>
                          </View>
                          {selectedLanguage.code === item.code && (
                            <Check
                              size={20}
                              color={theme.colors.primary}
                              style={styles.modalIcon}
                            />
                          )}
                        </TouchableOpacity>
                      )}
                      style={styles.optionsList}
                    />
                  ) : (
                    <View style={styles.emptyState}>
                      <Globe
                        size={48}
                        color={theme.colors.iconSecondary}
                        style={styles.modalIcon}
                      />
                      <Text style={styles.emptyStateTitle}>
                        {t('languagePicker.noResultsFound')}
                      </Text>
                      <Text style={styles.emptyStateDescription}>
                        {t('languagePicker.noResultsDescription')}
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                    <Text style={styles.cancelText}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                </GlassSurface>
              </ModalEntrance>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <TouchableOpacity style={styles.picker}>
      <View style={styles.selectedItem}>
        <Text style={styles.flagEmoji}>{selectedLanguage.flag}</Text>
        <Text style={styles.selectedText}>{capitalizeFirst(t(selectedLanguage.nameKey))}</Text>
      </View>
    </TouchableOpacity>
  );
}
