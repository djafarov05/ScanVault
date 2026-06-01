import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/auth-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { useApp } from '@/providers/app-provider';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/screens/AuthChangePasswordScreen.styles';
import { ROUTES } from '@/shared/constants/Routes';
import { TOAST_STATUSES } from '@/shared/constants/Toast';
import { GoogleLogoIcon } from '@/features/auth/components/AuthGoogleSignInButton';
import {
  getCurrentUserAuthProviders,
  hasPasswordLoginCapability,
  isGoogleOnlyAccount,
} from '@/shared/services/auth/AuthProviderCapability';
import {
  isPasswordConfirmationMatching,
  isPasswordLongEnough,
} from '@/features/auth/utils/AuthValidation';

type PasswordCapabilityState = 'loading' | 'password' | 'google-only' | 'unavailable';

export default function ChangePasswordScreen() {
  const { changePassword, user } = useAuth();
  const { t } = useI18n();
  const { showToast } = useApp();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();

  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [capabilityState, setCapabilityState] = useState<PasswordCapabilityState>('loading');

  useEffect(() => {
    let isActive = true;

    const resolveCapability = async () => {
      const authProviders = await getCurrentUserAuthProviders(user);
      if (!isActive) {
        return;
      }

      if (hasPasswordLoginCapability(authProviders)) {
        setCapabilityState('password');
        return;
      }

      setCapabilityState(isGoogleOnlyAccount(authProviders) ? 'google-only' : 'unavailable');
    };

    void resolveCapability();

    return () => {
      isActive = false;
    };
  }, [user]);

  const passwordsMatch = isPasswordConfirmationMatching(newPassword, confirmPassword, {
    allowEmptyConfirmation: true,
  });
  const isFormValid =
    currentPassword.length > 0 &&
    isPasswordLongEnough(newPassword) &&
    isPasswordLongEnough(confirmPassword) &&
    passwordsMatch;

  const handleSubmit = useCallback(async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setLocalError(t('auth.fillAllFields'));
      return;
    }

    if (!isPasswordLongEnough(newPassword)) {
      setLocalError(t('auth.passwordLength'));
      return;
    }

    if (!isPasswordConfirmationMatching(newPassword, confirmPassword)) {
      setLocalError(t('auth.errors.passwordsDontMatch'));
      return;
    }

    try {
      setIsSubmitting(true);
      setLocalError(null);
      const result = await changePassword(currentPassword, newPassword);
      if (result.error) {
        setLocalError(result.error.message);
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
      showToast(t('auth.success.passwordChanged'), TOAST_STATUSES.success);
      setTimeout(() => {
        router.replace(ROUTES.tabsQrManager);
      }, 500);
    } catch {
      setLocalError(t('auth.unexpectedAuthError'));
      setIsSubmitting(false);
    }
  }, [currentPassword, newPassword, confirmPassword, changePassword, t, showToast]);

  const handleBack = useCallback(() => {
    router.back();
  }, []);

  const shouldShowPasswordForm = capabilityState === 'password';
  const shouldShowInfoCard = capabilityState === 'google-only' || capabilityState === 'unavailable';

  return (
    <LinearGradient colors={theme.gradients.screenBackground} style={styles.container}>
      <View
        style={[
          styles.safeArea,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          testID="change-password-back-button"
        >
          <ArrowLeft size={24} color={theme.colors.iconPrimary} />
        </TouchableOpacity>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>{t('auth.changePassword')}</Text>
          {shouldShowPasswordForm && (
            <Text style={styles.subtitle}>{t('auth.changePasswordSubtitle')}</Text>
          )}

          {capabilityState === 'loading' && (
            <Text style={styles.statusText}>{t('common.loading')}</Text>
          )}

          {shouldShowInfoCard && (
            <View style={styles.infoCard} testID="google-only-password-info-card">
              <View style={styles.infoTitleRow}>
                <Text style={styles.infoTitle}>
                  {capabilityState === 'google-only'
                    ? t('auth.googleOnlyPassword.title')
                    : t('auth.passwordChangeUnavailable.title')}
                </Text>
                {capabilityState === 'google-only' && (
                  <View style={styles.googleLogoBadge} testID="google-only-password-logo">
                    <GoogleLogoIcon size={22} />
                  </View>
                )}
              </View>
              <Text style={styles.infoMessage}>
                {capabilityState === 'google-only'
                  ? t('auth.googleOnlyPassword.message')
                  : t('auth.passwordChangeUnavailable.message')}
              </Text>
            </View>
          )}

          {shouldShowPasswordForm && (
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder={t('auth.currentPasswordPlaceholder')}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={currentPassword}
                  onChangeText={(text) => {
                    setCurrentPassword(text);
                    if (localError) setLocalError(null);
                  }}
                  secureTextEntry={!showCurrentPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="password"
                  testID="current-password-input"
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  testID="toggle-current-password-visibility"
                >
                  {showCurrentPassword ? (
                    <EyeOff size={20} color={theme.colors.iconSecondary} />
                  ) : (
                    <Eye size={20} color={theme.colors.iconSecondary} />
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder={t('auth.newPasswordPlaceholder')}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    if (localError) setLocalError(null);
                  }}
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  testID="new-password-input"
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  testID="toggle-new-password-visibility"
                >
                  {showNewPassword ? (
                    <EyeOff size={20} color={theme.colors.iconSecondary} />
                  ) : (
                    <Eye size={20} color={theme.colors.iconSecondary} />
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                {!passwordsMatch && confirmPassword.length > 0 && (
                  <Text style={styles.errorText}>{t('auth.errors.passwordsDontMatch')}</Text>
                )}
                <TextInput
                  style={[
                    styles.input,
                    !passwordsMatch && confirmPassword.length > 0 && styles.inputError,
                  ]}
                  placeholder={t('auth.confirmPasswordPlaceholder')}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (localError) setLocalError(null);
                  }}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  testID="confirm-password-input"
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  testID="toggle-confirm-password-visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color={theme.colors.iconSecondary} />
                  ) : (
                    <Eye size={20} color={theme.colors.iconSecondary} />
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (!isFormValid || isSubmitting) && styles.disabledButton,
                ]}
                onPress={handleSubmit}
                disabled={!isFormValid || isSubmitting}
                testID="change-password-submit-button"
              >
                <Text style={styles.submitButtonText}>
                  {isSubmitting ? t('auth.pleaseWait') : t('auth.updatePassword')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {localError && (
          <View style={styles.localErrorContainer}>
            <Text style={styles.localErrorText}>{localError}</Text>
          </View>
        )}
      </View>
    </LinearGradient>
  );
}
