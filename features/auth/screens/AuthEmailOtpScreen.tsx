import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { ROUTES } from '@/shared/constants/Routes';
import { ArrowLeft, Repeat } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/auth-provider';
import { useApp } from '@/providers/app-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/screens/AuthEmailOtpScreen.styles';
import { isNative } from '@/shared/utils/Platform';

const CODE_LENGTH = 8;
const BASE_SLOT_WIDTH = 44;
const BASE_SLOT_HEIGHT = 54;
const BASE_SLOT_GAP = 8;
const CODE_ROW_SIDE_PADDING = 12;
const BASE_ROW_WIDTH = CODE_LENGTH * BASE_SLOT_WIDTH + (CODE_LENGTH - 1) * BASE_SLOT_GAP;
export default function EmailOtpScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = (
    params.mode === 'recovery' ? 'recovery' : params.mode === 'signin' ? 'signin' : 'signup'
  ) as 'signup' | 'signin' | 'recovery';

  const {
    pendingEmailForConfirmation,
    verifyEmailOtp,
    verifyRecoveryOtp,
    resendConfirmationCode,
    resendCooldown,
    pendingOtpFlow,
    clearPendingEmail,
  } = useAuth();
  const { updateAuthState } = useApp();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  const horizontalPadding = 48 + insets.left + insets.right + CODE_ROW_SIDE_PADDING * 2;
  const availableWidth = Math.max(0, windowWidth - horizontalPadding);
  const codeScale = availableWidth > 0 ? Math.min(1, availableWidth / BASE_ROW_WIDTH) : 1;
  const slotWidth = BASE_SLOT_WIDTH * codeScale;
  const slotHeight = Math.max(46, BASE_SLOT_HEIGHT * Math.max(codeScale, 0.85));
  const slotGap = BASE_SLOT_GAP * codeScale;

  const codeWrapperDynamicStyle = useMemo(
    () => ({
      gap: slotGap,
      paddingHorizontal: CODE_ROW_SIDE_PADDING,
    }),
    [slotGap],
  );

  const codeSlotDynamicStyle = useMemo(
    () => ({
      width: slotWidth,
      height: slotHeight,
    }),
    [slotWidth, slotHeight],
  );

  const codeTextDynamicStyle = useMemo(
    () => ({
      fontSize: Math.max(16, Math.min(24, slotWidth * 0.55)),
    }),
    [slotWidth],
  );
  const styles = useMemo(
    () =>
      createStyles(theme, {
        baseRowWidth: BASE_ROW_WIDTH,
        codeRowSidePadding: CODE_ROW_SIDE_PADDING,
      }),
    [theme],
  );

  const [code, setCode] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const hiddenInputRef = useRef<TextInput>(null);
  const lastSubmittedCodeRef = useRef<string>('');

  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  useEffect(() => {
    if (isNavigating) {
      return;
    }

    const hasPendingOtpContext = Boolean(pendingEmailForConfirmation) && pendingOtpFlow !== null;
    if (!hasPendingOtpContext) {
      router.replace(ROUTES.signIn);
      return;
    }

    const isRecoveryRoute = mode === 'recovery';
    const isRecoveryFlow = pendingOtpFlow === 'recovery';
    if (isRecoveryRoute !== isRecoveryFlow) {
      router.replace(isRecoveryFlow ? `${ROUTES.emailOtp}?mode=recovery` : ROUTES.emailOtp);
    }
  }, [isNavigating, mode, pendingEmailForConfirmation, pendingOtpFlow]);

  useEffect(() => {
    if (isNative) {
      hiddenInputRef.current?.focus();
    }
  }, []);

  const digits = useMemo(() => {
    const normalized = code.slice(0, CODE_LENGTH);
    const entries = normalized.split('');
    return Array.from({ length: CODE_LENGTH }).map((_, index) => entries[index] ?? '');
  }, [code]);

  const handleCodeChange = useCallback((value: string) => {
    const sanitized = value.replace(/\D+/g, '').slice(0, CODE_LENGTH);
    setCode(sanitized);
    if (sanitized.length === CODE_LENGTH) {
      setLocalError(null);
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!pendingEmailForConfirmation || !pendingOtpFlow) {
      return;
    }
    if (code.length !== CODE_LENGTH) {
      setLocalError(t('auth.otpLengthError8'));
      return;
    }
    lastSubmittedCodeRef.current = code;
    try {
      setIsSubmitting(true);
      setLocalError(null);

      const result =
        mode === 'recovery'
          ? await verifyRecoveryOtp(pendingEmailForConfirmation, code)
          : await verifyEmailOtp(pendingEmailForConfirmation, code);

      if (result.error) {
        setCode('');
        setTimeout(() => {
          hiddenInputRef.current?.focus();
        }, 0);
        setLocalError(result.error.message);
        return;
      }

      setIsNavigating(true);
      if (mode === 'recovery') {
        router.replace(ROUTES.newPassword);
      } else {
        await updateAuthState(true);
        router.replace(ROUTES.tabsQrManager);
      }
    } catch {
      setCode('');
      setTimeout(() => {
        hiddenInputRef.current?.focus();
      }, 0);
      setLocalError(t('auth.unexpectedOtpError'));
    } finally {
      setIsSubmitting(false);
    }
  }, [
    pendingOtpFlow,
    pendingEmailForConfirmation,
    code,
    verifyEmailOtp,
    verifyRecoveryOtp,
    updateAuthState,
    t,
    mode,
  ]);

  const handleResend = useCallback(async () => {
    if (resendCooldown > 0) {
      setLocalError(t('auth.errors.cooldownActive'));
      return;
    }
    if (isResending) {
      return;
    }
    try {
      setIsResending(true);
      const result = await resendConfirmationCode();
      if (result.error) {
        setLocalError(
          mode === 'recovery' ? t('auth.errors.passwordResetUnavailable') : result.error.message,
        );
        return;
      }
      setLocalError(null);
    } catch {
      setLocalError(t('auth.unexpectedResendError'));
    } finally {
      setIsResending(false);
    }
  }, [resendConfirmationCode, resendCooldown, isResending, t]);

  const handleChangeEmail = useCallback(() => {
    clearPendingEmail();
    setCode('');
    router.replace(ROUTES.signIn);
  }, [clearPendingEmail]);

  const handleBackToSignIn = useCallback(() => {
    router.replace(ROUTES.signIn);
  }, []);

  const formattedCooldown = useMemo(() => {
    if (resendCooldown <= 0) return null;
    if (resendCooldown < 60) return `${resendCooldown}s`;
    const minutes = Math.floor(resendCooldown / 60);
    const secs = resendCooldown % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }, [resendCooldown]);

  useEffect(() => {
    if (code.length === CODE_LENGTH && !isSubmitting && lastSubmittedCodeRef.current !== code) {
      void handleSubmit();
    }
    if (code.length === 0 && lastSubmittedCodeRef.current !== '') {
      lastSubmittedCodeRef.current = '';
    }
  }, [code, isSubmitting, handleSubmit]);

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
          testID="otp-back-button"
        >
          <ArrowLeft size={24} color={theme.colors.iconPrimary} />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.heading}>
            {mode === 'recovery' ? t('auth.resetYourPassword') : t('auth.confirmYourEmail')}
          </Text>
          <Text style={styles.subtitle}>
            {t(mode === 'recovery' ? 'auth.recoveryOtpSubtitle8' : 'auth.otpSubtitle8', {
              email: pendingEmailForConfirmation ?? t('auth.yourEmail'),
            })}
          </Text>

          <TouchableOpacity
            activeOpacity={1}
            onPress={() => hiddenInputRef.current?.focus()}
            style={[styles.codeWrapper, codeWrapperDynamicStyle]}
            testID="otp-input-wrapper"
          >
            {digits.map((digit, index) => (
              <View
                key={`digit-${index}`}
                style={[
                  styles.codeSlot,
                  codeSlotDynamicStyle,
                  digit ? styles.codeSlotFilled : undefined,
                ]}
                testID={`otp-slot-${index}`}
              >
                <Text style={[styles.codeText, codeTextDynamicStyle]}>{digit}</Text>
              </View>
            ))}
          </TouchableOpacity>

          {isSubmitting && <Text style={styles.statusText}>{t('auth.confirming')}</Text>}

          <TextInput
            ref={hiddenInputRef}
            value={code}
            onChangeText={handleCodeChange}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            maxLength={CODE_LENGTH}
            style={styles.hiddenInput}
            autoFocus={isNative}
            importantForAutofill="yes"
            autoCorrect={false}
            autoCapitalize="none"
            testID="otp-hidden-input"
          />

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[
                styles.resendButton,
                (resendCooldown > 0 || isResending) && styles.disabledButton,
              ]}
              onPress={handleResend}
              disabled={resendCooldown > 0 || isResending}
              testID="otp-resend-button"
            >
              <Repeat size={18} color={theme.colors.primary} />
              <Text style={styles.resendText}>
                {resendCooldown > 0
                  ? `${t('auth.resendCode')} (${formattedCooldown})`
                  : t('auth.resendCode')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.changeEmailButton}
              onPress={handleChangeEmail}
              testID="otp-change-email-button"
            >
              <Text style={styles.changeEmailText}>{t('auth.changeEmail')}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.secondaryLink}
            onPress={handleBackToSignIn}
            testID="otp-back-to-signin-button"
          >
            <Text style={styles.secondaryLinkText}>{t('auth.backToSignIn')}</Text>
          </TouchableOpacity>
        </View>

        {mode !== 'recovery' && (
          <View style={styles.footerBanner}>
            <Text style={styles.footerBannerText}>{t('auth.emailNotConfirmedBanner')}</Text>
          </View>
        )}

        <ErrorToast
          message={localError ?? ''}
          visible={!!localError}
          onDismiss={() => setLocalError(null)}
        />
      </View>
    </LinearGradient>
  );
}
