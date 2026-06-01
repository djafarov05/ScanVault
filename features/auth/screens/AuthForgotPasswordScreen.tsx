import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/auth-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { ValidatedTextInput } from '@/shared/components/FieldValidation';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/screens/AuthForgotPasswordScreen.styles';
import { ROUTES } from '@/shared/constants/Routes';
import { isValidEmail } from '@/features/auth/utils/AuthValidation';

export default function ForgotPasswordScreen() {
  const { requestPasswordReset } = useAuth();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetRequested, setResetRequested] = useState<boolean>(false);

  const handleSubmit = useCallback(async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setLocalError(t('auth.emailRequired'));
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setLocalError(t('auth.validEmail'));
      return;
    }

    try {
      setIsSubmitting(true);
      setLocalError(null);
      setResetRequested(false);

      const normalizedEmail = trimmedEmail.toLowerCase();
      const result = await requestPasswordReset(normalizedEmail);
      if (result.error) {
        setLocalError(t('auth.errors.passwordResetUnavailable'));
        return;
      }

      setResetRequested(true);
    } catch {
      setLocalError(t('auth.unexpectedAuthError'));
    } finally {
      setIsSubmitting(false);
    }
  }, [email, requestPasswordReset, t]);

  const handleEnterCode = useCallback(() => {
    router.push({ pathname: ROUTES.emailOtp, params: { mode: 'recovery' } });
  }, []);

  const handleBackToSignIn = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(ROUTES.signIn);
    }
  }, []);

  return (
    <LinearGradient colors={theme.gradients.screenBackground} style={styles.container}>
      <View
        style={[
          styles.safeArea,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <TouchableOpacity
          onPress={handleBackToSignIn}
          style={styles.backButton}
          testID="forgot-password-back-button"
        >
          <ArrowLeft size={24} color={theme.colors.iconPrimary} />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.heading}>{t('auth.forgotPassword')}</Text>
          <Text style={styles.subtitle}>{t('auth.forgotPasswordSubtitle')}</Text>

          {resetRequested && (
            <View style={styles.successCard} testID="forgot-password-neutral-success">
              <Check size={24} color={theme.colors.success} />
              <Text style={styles.successText}>{t('auth.forgotPasswordNeutralSuccess')}</Text>
            </View>
          )}

          <View style={styles.form}>
            <ValidatedTextInput
              placeholder={t('auth.forgot.emailPlaceholder')}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (localError) setLocalError(null);
                if (resetRequested) setResetRequested(false);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              error={localError || undefined}
              testID="forgot-password-email-input"
            />

            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              testID="forgot-password-submit-button"
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? t('auth.pleaseWait') : t('auth.sendResetCode')}
              </Text>
            </TouchableOpacity>

            {resetRequested && (
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleEnterCode}
                testID="forgot-password-enter-code-button"
              >
                <Text style={styles.secondaryButtonText}>{t('auth.enterResetCode')}</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.secondaryLink}
            onPress={handleBackToSignIn}
            testID="forgot-password-back-to-signin"
          >
            <Text style={styles.secondaryLinkText}>{t('auth.backToSignIn')}</Text>
          </TouchableOpacity>
        </View>

        <ErrorToast
          message={localError ?? ''}
          visible={!!localError}
          onDismiss={() => setLocalError(null)}
        />
      </View>
    </LinearGradient>
  );
}
