import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Wifi, WifiOff, ArrowRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { useI18n } from '@/shared/hooks/useI18n';
import { useApp } from '@/providers/app-provider';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/onboarding/screens/OnboardingScreen.styles';
import { isNative } from '@/shared/utils/Platform';
import { ROUTES } from '@/shared/constants/Routes';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';

export default function OnboardingScreen() {
  const [selectedMode, setSelectedMode] = useState<AppMode | null>(null);
  const { error, clearError } = useApp();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = React.useMemo(() => createStyles(theme), [theme]);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const insets = useSafeAreaInsets();

  const handleModeSelect = (mode: AppMode) => {
    setSelectedMode(mode);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: isNative,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: isNative,
      }),
    ]).start();
  };

  const handleContinue = () => {
    if (!selectedMode) return;
    router.push(`${ROUTES.onboardingLanguage}?mode=${selectedMode}`);
  };

  return (
    <LinearGradient colors={theme.gradients.screenBackground} style={styles.container}>
      <View style={[styles.safeContent, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{t('onboarding.title1')}</Text>
              <Text style={styles.title}>{t('onboarding.title2')}</Text>
              <Text style={styles.title}>{t('onboarding.title3')}</Text>
            </View>
            <Text style={styles.subtitle}>{t('onboarding.subtitle')}</Text>
          </View>

          <View style={styles.modesContainer}>
            <Animated.View style={[styles.animatedCard, { transform: [{ scale: scaleAnim }] }]}>
              <TouchableOpacity
                style={[styles.modeCard, selectedMode === APP_MODES.offline && styles.selectedCard]}
                onPress={() => handleModeSelect(APP_MODES.offline)}
              >
                <WifiOff
                  size={32}
                  color={
                    selectedMode === APP_MODES.offline
                      ? theme.colors.textOnPrimary
                      : theme.colors.primary
                  }
                />
                <Text
                  style={[
                    styles.modeTitle,
                    selectedMode === APP_MODES.offline && styles.selectedText,
                  ]}
                >
                  {t('onboarding.offlineMode')}
                </Text>
                <Text
                  style={[
                    styles.modeDescription,
                    selectedMode === APP_MODES.offline && styles.selectedDescription,
                  ]}
                >
                  {t('onboarding.offlineDescription')}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View style={[styles.animatedCard, { transform: [{ scale: scaleAnim }] }]}>
              <TouchableOpacity
                style={[styles.modeCard, selectedMode === APP_MODES.online && styles.selectedCard]}
                onPress={() => handleModeSelect(APP_MODES.online)}
              >
                <Wifi
                  size={32}
                  color={
                    selectedMode === APP_MODES.online
                      ? theme.colors.textOnPrimary
                      : theme.colors.primary
                  }
                />
                <Text
                  style={[
                    styles.modeTitle,
                    selectedMode === APP_MODES.online && styles.selectedText,
                  ]}
                >
                  {t('onboarding.onlineMode')}
                </Text>
                <Text
                  style={[
                    styles.modeDescription,
                    selectedMode === APP_MODES.online && styles.selectedDescription,
                  ]}
                >
                  {t('onboarding.onlineDescription')}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {selectedMode && (
            <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
              <Text style={styles.continueText}>{t('onboarding.continue')}</Text>
              <ArrowRight size={20} color={theme.colors.textOnPrimary} />
            </TouchableOpacity>
          )}
        </View>

        <ErrorToast message={error || ''} visible={!!error} onDismiss={clearError} />
      </View>
    </LinearGradient>
  );
}
