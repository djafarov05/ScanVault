import React, { useCallback, useMemo } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { router } from 'expo-router';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { ROUTES } from '@/shared/constants/Routes';
import { isNative } from '@/shared/utils/Platform';
import type { QRCodeCardProps } from '@/features/qr-codes/types/QrCodeUi';
import { createStyles } from './QrCodeCard.styles';
import { QrCodeCardContent } from './QrCodeCardContent';
import { QrCodeCardSwipe } from './QrCodeCardSwipe';
import { useQrCodeCardSwipe } from './useQrCodeCardSwipe';

export { closeActiveQrSwipeable } from './QrCodeCardSwipeState';

function QRCodeCardComponent({
  code,
  languageCode,
  onEditCode,
  onDeleteCode,
  swipeInteractionsEnabled = true,
  isDeleting = false,
}: QRCodeCardProps) {
  const { t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleView = useCallback(() => {
    router.push({
      pathname: ROUTES.codeDisplay,
      params: { codeId: code.id },
    });
  }, [code.id]);
  const handleEdit = useCallback(() => {
    if (!onEditCode) {
      return;
    }
    onEditCode(code);
  }, [code, onEditCode]);
  const handleDelete = useCallback(() => {
    onDeleteCode(code.id);
  }, [code.id, onDeleteCode]);
  const handleDeleteButtonPress = useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation();
      handleDelete();
    },
    [handleDelete],
  );
  const handleViewButtonPress = useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation();
      handleView();
    },
    [handleView],
  );

  const swipeController = useQrCodeCardSwipe({ handleEdit, handleDelete });
  const shouldUseSwipeInteractions = Boolean(swipeInteractionsEnabled && onEditCode && isNative);
  const content = (
    <QrCodeCardContent
      code={code}
      languageCode={languageCode}
      isDeleting={isDeleting}
      styles={styles}
      theme={theme}
      t={t}
      onEditCode={onEditCode ? handleEdit : undefined}
      onDelete={handleDeleteButtonPress}
      onView={handleView}
      onViewButtonPress={handleViewButtonPress}
      quickActionOpacity={swipeController.refs.quickActionOpacity}
      shouldUseSwipeInteractions={shouldUseSwipeInteractions}
    />
  );

  if (shouldUseSwipeInteractions) {
    return (
      <QrCodeCardSwipe
        controller={swipeController}
        styles={styles}
        theme={theme}
        t={t}
        isDeleting={isDeleting}
        onView={handleView}
      >
        {content}
      </QrCodeCardSwipe>
    );
  }

  return <View style={styles.card}>{content}</View>;
}

const areQrCodeCardPropsEqual = (previous: QRCodeCardProps, next: QRCodeCardProps) =>
  previous.languageCode === next.languageCode &&
  previous.onEditCode === next.onEditCode &&
  previous.onDeleteCode === next.onDeleteCode &&
  previous.swipeInteractionsEnabled === next.swipeInteractionsEnabled &&
  previous.isDeleting === next.isDeleting &&
  previous.code.id === next.code.id &&
  previous.code.data === next.code.data &&
  previous.code.label === next.code.label &&
  previous.code.category === next.code.category &&
  previous.code.type === next.code.type &&
  previous.code.dateScanned === next.code.dateScanned &&
  previous.code.createdByAi === next.code.createdByAi;

export const QRCodeCard = React.memo(QRCodeCardComponent, areQrCodeCardPropsEqual);
