import { useCallback, type ReactNode } from 'react';
import { Animated, TouchableOpacity } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import type { useQrCodeCardSwipe } from './useQrCodeCardSwipe';
import { QrCodeCardSwipeAction } from './QrCodeCardSwipeAction';
import type { QrCodeCardStyles, QrCodeCardTheme, QrCodeCardTranslate } from './QrCodeCardTypes';

type QrCodeCardSwipeProps = {
  children: ReactNode;
  controller: ReturnType<typeof useQrCodeCardSwipe>;
  styles: QrCodeCardStyles;
  theme: QrCodeCardTheme;
  t: QrCodeCardTranslate;
  isDeleting: boolean;
  onView: () => void;
};

export function QrCodeCardSwipe({
  children,
  controller,
  styles,
  theme,
  t,
  isDeleting,
  onView,
}: QrCodeCardSwipeProps) {
  const { refs } = controller;
  const renderLeftActions = useCallback(
    (progress: Animated.AnimatedInterpolation<number>) => (
      <QrCodeCardSwipeAction
        progress={progress}
        direction="edit"
        styles={styles}
        theme={theme}
        t={t}
        isDeleting={isDeleting}
        translateX={refs.swipeActionTranslateX}
        onPress={() => controller.handleEditFromSwipe()}
      />
    ),
    [controller, isDeleting, refs.swipeActionTranslateX, styles, t, theme],
  );
  const renderRightActions = useCallback(
    (progress: Animated.AnimatedInterpolation<number>) => (
      <QrCodeCardSwipeAction
        progress={progress}
        direction="delete"
        styles={styles}
        theme={theme}
        t={t}
        isDeleting={isDeleting}
        translateX={refs.swipeActionTranslateX}
        onPress={() => controller.handleDeleteFromSwipe()}
      />
    ),
    [controller, isDeleting, refs.swipeActionTranslateX, styles, t, theme],
  );

  return (
    <Swipeable
      ref={refs.swipeableRef}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      leftThreshold={24}
      rightThreshold={24}
      dragOffsetFromLeftEdge={22}
      dragOffsetFromRightEdge={22}
      onSwipeableWillOpen={controller.handleSwipeableWillOpen}
      onSwipeableOpen={controller.handleSwipeableOpen}
      onSwipeableWillClose={controller.handleSwipeableWillClose}
      onSwipeableClose={controller.handleSwipeableClose}
      friction={1.45}
      overshootLeft={false}
      overshootRight={false}
    >
      <TouchableOpacity
        style={styles.cardPressable}
        activeOpacity={0.92}
        onPress={controller.handleCardPress}
        onPressIn={controller.handleCardPressIn}
        onLongPress={onView}
        delayLongPress={240}
        pressRetentionOffset={{ top: 18, left: 18, right: 18, bottom: 18 }}
        disabled={isDeleting}
      >
        <Animated.View
          onTouchStart={controller.handleSwipeTouchStart}
          onTouchMove={controller.handleSwipeTouchMove}
          onTouchEnd={controller.handleSwipeTouchEnd}
          onTouchCancel={controller.handleSwipeTouchCancel}
          style={[
            styles.card,
            isDeleting && styles.disabledAction,
            { transform: [{ translateX: refs.swipeActionTranslateX }] },
          ]}
        >
          {children}
        </Animated.View>
      </TouchableOpacity>
    </Swipeable>
  );
}
