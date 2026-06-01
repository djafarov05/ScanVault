import { Link, Stack } from 'expo-router';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertTriangle } from 'lucide-react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/router-styles/NotFoundScreen.styles';
import { useI18n } from '@/shared/hooks/useI18n';
import { ROUTES } from '@/shared/constants/Routes';

export default function NotFoundScreen() {
  const { theme } = useAppTheme();
  const { t } = useI18n();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Not Found',
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.textPrimary,
          headerShadowVisible: false,
        }}
      />
      <LinearGradient colors={theme.gradients.screenBackgroundSubtle} style={styles.container}>
        <View style={styles.content}>
          <View style={styles.card}>
            <View style={styles.iconBadge}>
              <AlertTriangle size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.title}>{t('notFound.title')}</Text>
            <Text style={styles.subtitle}>{t('notFound.description')}</Text>
            <Link href={ROUTES.root} style={styles.link}>
              <Text style={styles.linkText}>{t('notFound.goHome')}</Text>
            </Link>
          </View>
        </View>
      </LinearGradient>
    </>
  );
}
