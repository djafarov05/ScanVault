import { Animated, TouchableOpacity, View, type GestureResponderEvent } from 'react-native';
import { Edit3, Eye, Trash2 } from 'lucide-react-native';
import type { QrCodeCardStyles, QrCodeCardTheme } from './QrCodeCardTypes';

type QrCodeCardActionsProps = {
  styles: QrCodeCardStyles;
  theme: QrCodeCardTheme;
  isDeleting: boolean;
  onEditCode?: () => void;
  onDelete: (event?: GestureResponderEvent) => void;
  onView: () => void;
  onViewButtonPress: (event?: GestureResponderEvent) => void;
  quickActionOpacity: Animated.Value;
  shouldUseSwipeInteractions: boolean;
};

export function QrCodeCardActions({
  styles,
  theme,
  isDeleting,
  onEditCode,
  onDelete,
  onView,
  onViewButtonPress,
  quickActionOpacity,
  shouldUseSwipeInteractions,
}: QrCodeCardActionsProps) {
  if (shouldUseSwipeInteractions) {
    return (
      <Animated.View
        style={[
          styles.quickActionRow,
          {
            opacity: quickActionOpacity,
            transform: [
              {
                scale: quickActionOpacity.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.quickViewAction, isDeleting && styles.disabledAction]}
          onPress={onViewButtonPress}
          disabled={isDeleting}
        >
          <Eye size={18} color={theme.colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickDeleteAction, isDeleting && styles.disabledAction]}
          onPress={onDelete}
          disabled={isDeleting}
        >
          <Trash2 size={18} color={theme.colors.danger} />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <View style={styles.actions}>
      <TouchableOpacity style={styles.actionButton} onPress={onView} disabled={isDeleting}>
        <Eye size={16} color={theme.colors.primary} />
      </TouchableOpacity>
      {onEditCode && (
        <TouchableOpacity style={styles.actionButton} onPress={onEditCode} disabled={isDeleting}>
          <Edit3 size={16} color={theme.colors.primary} />
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={[styles.actionButton, styles.deleteAction, isDeleting && styles.disabledAction]}
        onPress={onDelete}
        disabled={isDeleting}
      >
        <Trash2 size={16} color={theme.colors.danger} />
      </TouchableOpacity>
    </View>
  );
}
