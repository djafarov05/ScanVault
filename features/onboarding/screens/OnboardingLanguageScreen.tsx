import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Check, Search, X, Globe, ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/providers/app-provider';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/onboarding/screens/OnboardingLanguageScreen.styles';
import { ROUTES } from '@/shared/constants/Routes';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';

export default function OnboardingLanguageScreen() {
  const { mode } = useLocalSearchParams<{ mode: AppMode }>();
  const { languages, language, setLanguage, setAppMode, error, clearError } = useApp();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const filteredLanguages = useMemo(() => {
    if (!searchQuery.trim()) return languages;
    const query = searchQuery.toLowerCase();
    return languages.filter(
      (lang) =>
        t(lang.nameKey).toLowerCase().includes(query) || lang.code.toLowerCase().includes(query),
    );
  }, [languages, searchQuery, t]);

  const handleLanguageSelect = (newLanguage: (typeof languages)[0]) => {
    if (!newLanguage?.code?.trim()) return;
    setSelectedLanguage(newLanguage);
  };

  const handleContinue = async () => {
    await setLanguage(selectedLanguage);

    if (mode === APP_MODES.offline) {
      await setAppMode(APP_MODES.offline);
      router.replace(ROUTES.tabsQrManager);
      return;
    }

    if (mode === APP_MODES.online) {
      await setAppMode(APP_MODES.online, { completeOnboarding: false });
      router.push(`${ROUTES.signIn}?fromOnboarding=true`);
    }
  };

  return (
    <LinearGradient colors={theme.gradients.screenBackground} style={styles.container}>
      <View style={[styles.safeContent, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.colors.iconPrimary} />
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('onboarding.selectLanguage')}</Text>
            <Text style={styles.subtitle}>{t('onboarding.languageDescription')}</Text>

            <View style={styles.searchContainer}>
              <Search size={20} color={theme.colors.iconSecondary} style={styles.searchIcon} />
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
                <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                  <X size={16} color={theme.colors.iconSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.listContainer}>
            {filteredLanguages.length > 0 ? (
              <FlatList
                data={filteredLanguages}
                keyExtractor={(item) => item.code}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.languageItem,
                      selectedLanguage.code === item.code && styles.selectedItem,
                    ]}
                    onPress={() => handleLanguageSelect(item)}
                  >
                    <View style={styles.languageContent}>
                      <Text style={styles.flagEmoji}>{item.flag}</Text>
                      <View style={styles.languageText}>
                        <Text
                          style={[
                            styles.languageName,
                            selectedLanguage.code === item.code && styles.selectedText,
                          ]}
                        >
                          {t(item.nameKey)}
                        </Text>
                        <Text
                          style={[
                            styles.languageCode,
                            selectedLanguage.code === item.code && styles.selectedSubText,
                          ]}
                        >
                          {item.code.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    {selectedLanguage.code === item.code && (
                      <Check size={20} color={theme.colors.textOnPrimary} />
                    )}
                  </TouchableOpacity>
                )}
                showsVerticalScrollIndicator={false}
                style={styles.list}
              />
            ) : (
              <View style={styles.emptyState}>
                <Globe size={48} color={theme.colors.iconSecondary} />
                <Text style={styles.emptyStateTitle}>{t('languagePicker.emptyStateTitle')}</Text>
                <Text style={styles.emptyStateDescription}>
                  {t('languagePicker.emptyStateDescription')}
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueText}>{t('onboarding.getStarted')}</Text>
            <ArrowRight size={20} color={theme.colors.textOnPrimary} />
          </TouchableOpacity>
        </View>

        <ErrorToast message={error || ''} visible={!!error} onDismiss={clearError} />
      </View>
    </LinearGradient>
  );
}
