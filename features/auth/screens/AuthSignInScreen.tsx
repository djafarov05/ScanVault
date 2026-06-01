import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, Keyboard } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Check, ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/providers/app-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { ValidatedTextInput } from '@/shared/components/FieldValidation';
import { useI18n } from '@/shared/hooks/useI18n';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { AuthGoogleSignInButton } from '@/features/auth/components/AuthGoogleSignInButton';
import { signInWithGoogleOAuth } from '@/features/auth/services/AuthOAuthService';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/screens/AuthSignInScreen.styles';
import { ROUTES } from '@/shared/constants/Routes';
import { APP_MODES } from '@/shared/constants/AppMode';
import { isPasswordLongEnough, isValidEmail } from '@/features/auth/utils/AuthValidation';

type SuccessState = {
  title: string;
  message: string;
};

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [successState, setSuccessState] = useState<SuccessState | null>(null);
  const { setAppMode, updateAuthState, error, clearError } = useApp();
  const { signIn: authSignIn, signUp: authSignUp, clearPendingEmail } = useAuth();
  const { fromOnboarding } = useLocalSearchParams<{ fromOnboarding?: string }>();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const isOnboardingAuthStep = fromOnboarding === 'true';

  const handleBackPress = async () => {
    if (isOnboardingAuthStep) {
      if (router.canGoBack()) {
        router.back();
      } else {
        await setAppMode(APP_MODES.online, { completeOnboarding: false });
        router.replace(`${ROUTES.onboardingLanguage}?mode=${APP_MODES.online}`);
      }
      return;
    }

    router.back();
  };

  const handleAuth = async () => {
    Keyboard.dismiss();
    setEmailError(null);
    setPasswordError(null);
    setSuccessState(null);
    clearError();

    let hasError = false;

    if (!email.trim()) {
      setEmailError(t('auth.emailRequired'));
      hasError = true;
    } else if (!isValidEmail(email)) {
      setEmailError(t('auth.validEmail'));
      hasError = true;
    }

    if (!password.trim()) {
      setPasswordError(t('auth.passwordRequired'));
      hasError = true;
    } else if (!isPasswordLongEnough(password)) {
      setPasswordError(t('auth.passwordLength'));
      hasError = true;
    }

    if (hasError) {
      return;
    }

    setLoading(true);

    try {
      const trimmedEmail = email.trim();
      const result = isSignUp
        ? await authSignUp(trimmedEmail, password)
        : await authSignIn(trimmedEmail, password);

      if (result.error) {
        if (isSignUp) {
          setEmailError(t('auth.errors.signUpNeutralFailure'));
        } else {
          setPasswordError(t('auth.errors.invalidCredentials'));
        }
        return;
      }

      if (result.needsEmailConfirmation) {
        router.push(ROUTES.emailOtp);
        return;
      }

      if (result.session) {
        await updateAuthState(true);
        setSuccessState({
          title: isSignUp ? t('auth.accountCreated') : t('auth.welcomeBack'),
          message: isSignUp ? t('auth.accountCreatedMessage') : t('auth.welcomeBackMessage'),
        });
        setTimeout(() => {
          router.replace(ROUTES.tabsQrManager);
        }, 1500);
        return;
      }

      setEmailError(t('auth.unexpectedAuthState'));
    } catch {
      setEmailError(t('auth.unexpectedAuthError'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (loading || googleLoading) {
      return;
    }

    Keyboard.dismiss();
    setEmailError(null);
    setPasswordError(null);
    setSuccessState(null);
    clearError();
    setGoogleLoading(true);

    try {
      const result = await signInWithGoogleOAuth();

      if (result.cancelled) {
        return;
      }

      if (result.redirected) {
        return;
      }

      if (result.error) {
        setEmailError(result.error);
        return;
      }

      if (!result.session) {
        setEmailError(t('auth.unexpectedAuthState'));
        return;
      }

      await updateAuthState(true);
      setSuccessState({
        title: t('auth.welcomeBack'),
        message: t('auth.welcomeBackMessage'),
      });
      setTimeout(() => {
        router.replace(ROUTES.tabsQrManager);
      }, 900);
    } catch {
      setEmailError(t('auth.unexpectedAuthError'));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <LinearGradient colors={theme.gradients.screenBackground} style={styles.container}>
      <View style={[styles.safeContent, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackPress}
          testID="auth-back-button"
        >
          <ArrowLeft size={24} color={theme.colors.iconPrimary} />
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {isSignUp ? t('auth.createAccount') : t('auth.welcomeBack')}
            </Text>
            <Text style={styles.subtitle}>
              {isSignUp ? t('auth.signUpSubtitle') : t('auth.signInSubtitle')}
            </Text>
          </View>

          <View style={styles.form}>
            <ValidatedTextInput
              placeholder={t('auth.emailPlaceholder')}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError(null);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={emailError || undefined}
              testID="auth-email-input"
            />

            <View style={styles.passwordFieldWrap}>
              <ValidatedTextInput
                placeholder={t('auth.passwordPlaceholder')}
                placeholderTextColor={theme.colors.inputPlaceholder}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(null);
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.passwordInput}
                error={passwordError || undefined}
                testID="auth-password-input"
              />
              <TouchableOpacity
                style={styles.passwordToggleButton}
                onPress={() => setShowPassword((current) => !current)}
                testID="toggle-auth-password-visibility"
              >
                {showPassword ? (
                  <EyeOff size={20} color={theme.colors.iconSecondary} />
                ) : (
                  <Eye size={20} color={theme.colors.iconSecondary} />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.authButton, (loading || googleLoading) && styles.disabledButton]}
              onPress={handleAuth}
              disabled={loading || googleLoading}
              testID="auth-submit-button"
            >
              <Text style={styles.authButtonText}>
                {loading
                  ? t('auth.pleaseWait')
                  : isSignUp
                    ? t('auth.createAccountButton')
                    : t('auth.signIn')}
              </Text>
              {!loading && <ArrowRight size={20} color={theme.colors.textOnPrimary} />}
            </TouchableOpacity>

            {!isSignUp && (
              <AuthGoogleSignInButton
                label={t('auth.continueWithGoogle')}
                loading={googleLoading}
                disabled={loading}
                onPress={handleGoogleAuth}
              />
            )}

            {!isSignUp && (
              <TouchableOpacity
                style={styles.forgotPasswordLink}
                onPress={() => router.push(ROUTES.forgotPassword)}
                testID="auth-forgot-password"
              >
                <Text style={styles.forgotPasswordText}>{t('auth.forgotPassword')}</Text>
              </TouchableOpacity>
            )}

            <View style={styles.switchContainer}>
              <Text style={styles.switchText}>
                {isSignUp ? t('auth.alreadyHaveAccount') : t('auth.dontHaveAccount')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setIsSignUp((current) => !current);
                  setSuccessState(null);
                  setEmailError(null);
                  setPasswordError(null);
                  clearError();
                  clearPendingEmail();
                }}
                testID="auth-mode-toggle"
              >
                <Text style={styles.switchLink}>
                  {isSignUp ? t('auth.signIn') : t('auth.signUp')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {successState && (
          <View style={styles.successOverlay}>
            <GlassOverlay visible={!!successState} />
            <GlassSurface style={styles.successContent}>
              <Check size={64} color={theme.colors.success} style={styles.modalIcon} />
              <Text style={styles.successTitle}>{successState.title}</Text>
              <Text style={styles.successMessage}>{successState.message}</Text>
            </GlassSurface>
          </View>
        )}

        <ErrorToast message={error || ''} visible={!!error} onDismiss={clearError} />
      </View>
    </LinearGradient>
  );
}
