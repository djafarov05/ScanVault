import { Stack, useGlobalSearchParams, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useMemo, useRef } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { Animated } from 'react-native';
import { AppProvider, useApp } from '../providers/app-provider';
import { AuthProvider, useAuth } from '../providers/auth-provider';
import { ThemeProvider } from '../providers/theme-provider';
import '../i18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/router-styles/RootLayout.styles';
import { isNative } from '@/shared/utils/Platform';
import { STACK_ROUTE_NAMES } from '@/shared/constants/Routes';
import { LIGHT_SURFACE_THEME_IDS } from '@/shared/constants/Themes';
import { useRouteGuard } from '@/shared/navigation/useRouteGuard';

if (isNative) {
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);
}

function RootLayoutNav({ hideContent = false }: { hideContent?: boolean }) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerBackTitle: 'Back',
        contentStyle: hideContent
          ? [styles.stackContent, styles.hiddenStackContent]
          : styles.stackContent,
      }}
    >
      <Stack.Screen name={STACK_ROUTE_NAMES.onboarding} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.onboardingLanguage} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.signIn} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.emailOtp} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.forgotPassword} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.newPassword} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.changePassword} options={{ headerShown: false }} />
      <Stack.Screen name={STACK_ROUTE_NAMES.authCallback} options={{ headerShown: false }} />
      <Stack.Screen
        name={STACK_ROUTE_NAMES.tabs}
        options={{
          headerShown: false,
          contentStyle: styles.stackContent,
          animation: 'none',
        }}
      />
      <Stack.Screen
        name={STACK_ROUTE_NAMES.scanner}
        options={{
          headerShown: false,
          contentStyle: styles.stackContent,
          animation: 'none',
        }}
      />
      <Stack.Screen
        name={STACK_ROUTE_NAMES.codeDisplay}
        options={{
          headerShown: false,
          presentation: 'modal',
          contentStyle: styles.stackContent,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}

function RootLayoutContent() {
  const { theme, themeId } = useAppTheme();
  const prefersDarkStatusBar = LIGHT_SURFACE_THEME_IDS.includes(theme.id);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const themeTransitionOpacity = useRef(new Animated.Value(1)).current;
  const hasThemeTransitionInitializedRef = useRef(false);

  useEffect(() => {
    if (!isNative) {
      return;
    }
    void SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!hasThemeTransitionInitializedRef.current) {
      hasThemeTransitionInitializedRef.current = true;
      return;
    }

    themeTransitionOpacity.stopAnimation();
    themeTransitionOpacity.setValue(0.82);
    Animated.timing(themeTransitionOpacity, {
      toValue: 1,
      duration: 260,
      useNativeDriver: isNative,
    }).start();
  }, [themeId, themeTransitionOpacity]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <Animated.View style={{ flex: 1, opacity: themeTransitionOpacity }}>
        <AuthProvider>
          <AppProvider>
            <GuardedRootLayoutNav />
            <StatusBar style={prefersDarkStatusBar ? 'dark' : 'light'} />
          </AppProvider>
        </AuthProvider>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

function GuardedRootLayoutNav() {
  const segments = useSegments();
  const globalParams = useGlobalSearchParams<{ mode?: string }>();
  const { onboardingComplete, isLoading: appLoading, appMode } = useApp();
  const {
    loading: authLoading,
    pendingEmailForConfirmation,
    pendingOtpFlow,
    isAuthenticated,
    passwordRecoveryVerified,
  } = useAuth();
  const otpModeParam = typeof globalParams.mode === 'string' ? globalParams.mode : undefined;

  const guardDecision = useRouteGuard({
    appLoading,
    authLoading,
    onboardingComplete,
    appMode,
    isAuthenticated,
    segments,
    otpModeParam,
    pendingEmailForConfirmation,
    pendingOtpFlow,
    passwordRecoveryVerified,
  });

  const hideContent = guardDecision.action !== 'allow';

  return <RootLayoutNav hideContent={hideContent} />;
}
