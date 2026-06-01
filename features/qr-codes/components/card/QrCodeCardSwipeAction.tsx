import { Animated, Text, TouchableOpacity } from 'react-native';
import { Edit3, Trash2 } from 'lucide-react-native';
import type { QrCodeCardStyles, QrCodeCardTheme, QrCodeCardTranslate } from './QrCodeCardTypes';

type QrCodeCardSwipeActionProps = {
  progress: Animated.AnimatedInterpolation<number>;
  direction: 'edit' | 'delete';
  styles: QrCodeCardStyles;
  theme: QrCodeCardTheme;
  t: QrCodeCardTranslate;
  isDeleting: boolean;
  translateX: Animated.Value;
  onPress: () => void;
};

export function QrCodeCardSwipeAction({
  progress,
  direction,
  styles,
  theme,
  t,
  isDeleting,
  translateX,
  onPress,
}: QrCodeCardSwipeActionProps) {
  const isDeleteAction = direction === 'delete';
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
    extrapolate: 'clamp',
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0.76, 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        styles.swipeActionContainer,
        isDeleteAction ? styles.swipeDeleteActionContainer : styles.swipeEditActionContainer,
        { opacity, transform: [{ scale }, { translateX }] },
      ]}
    >
      <TouchableOpacity
        style={[styles.swipeActionButton, isDeleting && styles.disabledAction]}
        onPress={onPress}
        disabled={isDeleting}
      >
        {isDeleteAction ? (
          <Trash2 size={20} color={theme.colors.danger} />
        ) : (
          <Edit3 size={20} color={theme.colors.primary} />
        )}
        <Text style={[styles.swipeActionLabel, isDeleteAction && styles.swipeDeleteActionLabel]}>
          {t(isDeleteAction ? 'common.delete' : 'common.edit')}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
