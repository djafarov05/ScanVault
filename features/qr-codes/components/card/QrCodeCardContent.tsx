import { useMemo } from 'react';
import { Animated, Text, View, type GestureResponderEvent } from 'react-native';
import { CreditCard, QrCode, Receipt, Ticket } from 'lucide-react-native';
import type { QRCodeCardProps } from '@/features/qr-codes/types/QrCodeUi';
import {
  getQrCodeCategoryLabel,
  toQrCodeCategoryKey,
} from '@/features/qr-codes/utils/format/QrCodeCategories';
import { QrCodeCardActions } from './QrCodeCardActions';
import type { QrCodeCardStyles, QrCodeCardTheme, QrCodeCardTranslate } from './QrCodeCardTypes';

type QrCodeCardContentProps = Pick<QRCodeCardProps, 'code' | 'languageCode' | 'isDeleting'> & {
  styles: QrCodeCardStyles;
  theme: QrCodeCardTheme;
  t: QrCodeCardTranslate;
  onEditCode?: () => void;
  onDelete: (event?: GestureResponderEvent) => void;
  onView: () => void;
  onViewButtonPress: (event?: GestureResponderEvent) => void;
  quickActionOpacity: Animated.Value;
  shouldUseSwipeInteractions: boolean;
};

export function QrCodeCardContent({
  code,
  languageCode,
  isDeleting = false,
  styles,
  theme,
  t,
  onEditCode,
  onDelete,
  onView,
  onViewButtonPress,
  quickActionOpacity,
  shouldUseSwipeInteractions,
}: QrCodeCardContentProps) {
  const categoryIconByKey = useMemo(
    () => ({
      'codeCategories.receipts': <Receipt size={20} color={theme.colors.primary} />,
      'codeCategories.loyaltyCards': <CreditCard size={20} color={theme.colors.primary} />,
      'codeCategories.tickets': <Ticket size={20} color={theme.colors.primary} />,
    }),
    [theme.colors.primary],
  );

  const category = toQrCodeCategoryKey(code.category);
  const categoryIcon = categoryIconByKey[category as keyof typeof categoryIconByKey] ?? (
    <QrCode size={20} color={theme.colors.primary} />
  );
  const formattedDate = useMemo(() => {
    const date = new Date(code.dateScanned);
    return date.toLocaleDateString(languageCode || 'en', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [code.dateScanned, languageCode]);

  return (
    <View style={styles.content}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>{categoryIcon}</View>
        <View style={styles.info}>
          <Text style={styles.label} numberOfLines={1}>
            {code.label}
          </Text>
          <Text style={styles.category}>{getQrCodeCategoryLabel(code.category, t)}</Text>
        </View>
        <Text style={styles.type}>{code.type.toUpperCase()}</Text>
      </View>
      <View style={styles.footer}>
        <View style={styles.dateMeta}>
          <Text style={styles.date}>{formattedDate}</Text>
          {code.createdByAi && (
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>AI</Text>
            </View>
          )}
        </View>
        <QrCodeCardActions
          styles={styles}
          theme={theme}
          isDeleting={isDeleting}
          onEditCode={onEditCode}
          onDelete={onDelete}
          onView={onView}
          onViewButtonPress={onViewButtonPress}
          quickActionOpacity={quickActionOpacity}
          shouldUseSwipeInteractions={shouldUseSwipeInteractions}
        />
      </View>
    </View>
  );
}
