import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '@/providers/app-provider';
import { useAuth } from '@/providers/auth-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { ROUTES } from '@/shared/constants/Routes';
import { THEME_IDS } from '@/shared/constants/Themes';
import {
  AUTH_CALLBACK_REDIRECT_URL,
  completeOAuthSessionFromRedirectUrl,
  isPasswordRecoveryRedirectUrl,
} from '@/features/auth/services/AuthOAuthService';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/screens/AuthOAuthCallbackScreen.styles';
import { isWeb } from '@/shared/utils/Platform';

export default function AuthOAuthCallbackScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { updateAuthState } = useApp();
  const { markPasswordRecoveryVerified } = useAuth();
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const screenGradientColors =
    theme.id === THEME_IDS.horizon
      ? theme.gradients.screenBackground
      : theme.gradients.screenBackgroundSubtle;
  const [message, setMessage] = useState<string>(t('common.loading'));

  useEffect(() => {
    let isActive = true;

    const finalizeOAuth = async () => {
      const callbackUrlFromWeb =
        isWeb && typeof window !== 'undefined' && typeof window.location?.href === 'string'
          ? window.location.href
          : null;
      const initialUrl = await Linking.getInitialURL();
      const callbackUrl =
        callbackUrlFromWeb ??
        (typeof code === 'string' && code.length > 0
          ? `${AUTH_CALLBACK_REDIRECT_URL}?code=${encodeURIComponent(code)}`
          : (initialUrl ?? AUTH_CALLBACK_REDIRECT_URL));
      const isPasswordRecovery = isPasswordRecoveryRedirectUrl(callbackUrl);

      const result = await completeOAuthSessionFromRedirectUrl(callbackUrl);
      if (!isActive) {
        return;
      }

      if (result.error || !result.session) {
        setMessage(t('auth.unexpectedAuthState'));
        router.replace(ROUTES.signIn);
        return;
      }

      await updateAuthState(true);
      if (isPasswordRecovery) {
        markPasswordRecoveryVerified();
        router.replace(ROUTES.newPassword);
        return;
      }

      router.replace(ROUTES.tabsQrManager);
    };

    void finalizeOAuth();
    return () => {
      isActive = false;
    };
  }, [code, markPasswordRecoveryVerified, t, updateAuthState]);

  return (
    <LinearGradient colors={screenGradientColors} style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={styles.message}>{message}</Text>
      </View>
    </LinearGradient>
  );
}
