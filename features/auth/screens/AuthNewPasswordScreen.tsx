import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/auth-provider';
import { useApp } from '@/providers/app-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/screens/AuthNewPasswordScreen.styles';
import { ROUTES } from '@/shared/constants/Routes';
import {
  isPasswordConfirmationMatching,
  isPasswordLongEnough,
} from '@/features/auth/utils/AuthValidation';

export default function NewPasswordScreen() {
  const { setNewPassword, passwordRecoveryVerified, loading: authLoading } = useAuth();
  const { updateAuthState } = useApp();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();

  const [newPassword, setNewPasswordValue] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !passwordRecoveryVerified) {
      router.replace(ROUTES.forgotPassword);
    }
  }, [authLoading, passwordRecoveryVerified]);

  const passwordsMatch = useMemo(() => {
    if (!newPassword || !confirmPassword) {
      return true;
    }
    return isPasswordConfirmationMatching(newPassword, confirmPassword);
  }, [newPassword, confirmPassword]);

  const isFormValid = useMemo(() => {
    return (
      isPasswordLongEnough(newPassword) && isPasswordLongEnough(confirmPassword) && passwordsMatch
    );
  }, [newPassword, confirmPassword, passwordsMatch]);

  const handleSubmit = useCallback(async () => {
    if (!newPassword || !confirmPassword) {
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
      const result = await setNewPassword(newPassword);
      if (result.error) {
        setLocalError(result.error.message);
        setIsSubmitting(false);
        return;
      }

      setSuccessToast(t('auth.success.passwordUpdated'));

      setTimeout(() => {
        void (async () => {
          await updateAuthState(true);
          router.replace(ROUTES.tabsQrManager);
        })();
      }, 1000);
    } catch {
      setLocalError(t('auth.unexpectedAuthError'));
      setIsSubmitting(false);
    }
  }, [newPassword, confirmPassword, setNewPassword, updateAuthState, t]);

  return (
    <LinearGradient colors={theme.gradients.screenBackground} style={styles.container}>
      <View
        style={[
          styles.safeArea,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.content}>
          <Text style={styles.heading}>{t('auth.setNewPassword')}</Text>
          <Text style={styles.subtitle}>{t('auth.setNewPasswordSubtitle')}</Text>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <TextInput
                style={[
                  styles.input,
                  !passwordsMatch && confirmPassword.length > 0 && styles.inputError,
                ]}
                placeholder={t('auth.newPasswordPlaceholder')}
                placeholderTextColor={theme.colors.inputPlaceholder}
                value={newPassword}
                onChangeText={(text) => {
                  setNewPasswordValue(text);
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
              style={[styles.submitButton, (!isFormValid || isSubmitting) && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={!isFormValid || isSubmitting}
              testID="new-password-submit-button"
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? t('auth.pleaseWait') : t('auth.saveNewPassword')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {localError && (
          <ErrorToast message={localError} visible={true} onDismiss={() => setLocalError(null)} />
        )}

        {successToast && (
          <View style={styles.successToast}>
            <Text style={styles.successToastText}>{successToast}</Text>
          </View>
        )}
      </View>
    </LinearGradient>
  );
}
