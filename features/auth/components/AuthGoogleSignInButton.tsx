import { useMemo } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/features/auth/components/AuthGoogleSignInButton.styles';

type AuthGoogleSignInButtonProps = {
  label: string;
  loading: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function AuthGoogleSignInButton({
  label,
  loading,
  disabled = false,
  onPress,
}: AuthGoogleSignInButtonProps) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <TouchableOpacity
      style={[styles.button, (disabled || loading) && styles.disabledButton]}
      onPress={onPress}
      disabled={disabled || loading}
      testID="auth-google-submit-button"
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.colors.codeForeground} />
      ) : (
        <View style={styles.content}>
          <View style={styles.badge}>
            <GoogleLogoIcon />
          </View>
          <Text style={styles.buttonText}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function GoogleLogoIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 533.5 544.3">
      <Path
        fill="#4285F4"
        d="M533.5 278.4c0-18.5-1.5-37.1-4.7-55.3H272v104.7h147.1c-6.3 33.7-25 63.5-53.2 83.4v68h85.9c50.2-46.2 81.7-114.7 81.7-200.8z"
      />
      <Path
        fill="#34A853"
        d="M272 544.3c73.4 0 135.4-24.2 180.8-66.1l-85.9-68c-23.9 16.3-54.4 25.5-94.9 25.5-72.9 0-134.6-49.2-156.7-115.5H26.6v71.2C72.9 483.9 167.3 544.3 272 544.3z"
      />
      <Path
        fill="#FBBC04"
        d="M115.3 320.2c-10.9-32.7-10.9-67.8 0-100.5V148.5H26.6c-38.6 76.9-38.6 167.9 0 244.8l88.7-73.1z"
      />
      <Path
        fill="#EA4335"
        d="M272 107.7c42.8-.7 84.2 15.5 115.8 45.3l86.4-86.4C404.7 24.1 340.6-.8 272 0 167.3 0 72.9 60.4 26.6 148.5l88.7 71.2C137.4 156.9 199.1 107.7 272 107.7z"
      />
    </Svg>
  );
}
