import { Redirect } from 'expo-router';
import { useMemo } from 'react';
import { useApp } from '../providers/app-provider';
import { useAuth } from '../providers/auth-provider';
import { View, ActivityIndicator } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/router-styles/IndexScreen.styles';
import { ROUTES } from '@/shared/constants/Routes';
import { APP_MODES } from '@/shared/constants/AppMode';

export default function Index() {
  const { onboardingComplete, isLoading, appMode } = useApp();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (isLoading || authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          testID="root-loading-indicator"
        />
      </View>
    );
  }

  if (!onboardingComplete) {
    return <Redirect href={ROUTES.onboarding} />;
  }

  if (appMode === APP_MODES.online && !isAuthenticated) {
    return <Redirect href={ROUTES.signIn} />;
  }

  return <Redirect href={ROUTES.tabsQrManager} />;
}
