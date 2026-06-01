import React, { useCallback, useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { QRCodeCard } from '@/features/qr-codes/components/card/QrCodeCard';
import type { QrCodeManagerAnimatedListItemProps } from '@/features/qr-codes/types/QrCodeManagerUi';
import { LIST_ROW_DELETE_DURATION_MS } from '@/shared/constants/listMotion';
import { isNative } from '@/shared/utils/Platform';

function AnimatedQrCodeListItemComponent({
  code,
  languageCode,
  onEditCode,
  onDeleteCode,
  swipeInteractionsEnabled,
  isPrepared,
  isDeleting,
  shouldAnimate,
  animationIndex,
  onAnimationComplete,
  onDeleteAnimationComplete,
}: QrCodeManagerAnimatedListItemProps) {
  const isHidden = isPrepared || shouldAnimate;
  const opacity = useRef(new Animated.Value(isHidden ? 0 : 1)).current;
  const translateY = useRef(new Animated.Value(isHidden ? 12 : 0)).current;
  const hasAnimatedRef = useRef(false);
  const hasDeleteAnimatedRef = useRef(false);
  const hasDeleteCompletedRef = useRef(false);
  const entryAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const deleteAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const previousCodeIdRef = useRef(code.id);

  const resetVisualState = useCallback(
    (hidden: boolean) => {
      opacity.setValue(hidden ? 0 : 1);
      translateY.setValue(hidden ? 12 : 0);
    },
    [opacity, translateY],
  );

  useEffect(() => {
    if (previousCodeIdRef.current === code.id) {
      return;
    }
    previousCodeIdRef.current = code.id;
    entryAnimationRef.current?.stop();
    entryAnimationRef.current = null;
    deleteAnimationRef.current?.stop();
    deleteAnimationRef.current = null;
    hasAnimatedRef.current = false;
    hasDeleteAnimatedRef.current = false;
    hasDeleteCompletedRef.current = false;
    resetVisualState(isPrepared || shouldAnimate);
  }, [code.id, isPrepared, resetVisualState, shouldAnimate]);

  useEffect(() => {
    return () => {
      entryAnimationRef.current?.stop();
      entryAnimationRef.current = null;
      deleteAnimationRef.current?.stop();
      deleteAnimationRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (isPrepared && !shouldAnimate) {
      entryAnimationRef.current?.stop();
      entryAnimationRef.current = null;
      if (!isDeleting) {
        resetVisualState(true);
      }
      return;
    }

    if (!shouldAnimate || hasAnimatedRef.current) {
      if (!isPrepared && !isDeleting) {
        resetVisualState(false);
      }
      return;
    }

    entryAnimationRef.current?.stop();
    deleteAnimationRef.current?.stop();
    deleteAnimationRef.current = null;
    resetVisualState(true);

    const animation = Animated.sequence([
      Animated.delay(Math.min(animationIndex, 4) * 36),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: isNative,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 220,
          useNativeDriver: isNative,
        }),
      ]),
    ]);
    entryAnimationRef.current = animation;

    animation.start(({ finished }) => {
      if (entryAnimationRef.current === animation) {
        entryAnimationRef.current = null;
      }
      if (!finished) {
        return;
      }

      hasAnimatedRef.current = true;
      onAnimationComplete(code.id);
    });

    return () => {
      animation.stop();
      if (entryAnimationRef.current === animation) {
        entryAnimationRef.current = null;
      }
    };
  }, [
    animationIndex,
    code.id,
    isDeleting,
    isPrepared,
    onAnimationComplete,
    opacity,
    resetVisualState,
    shouldAnimate,
    translateY,
  ]);

  useEffect(() => {
    if (!isDeleting) {
      hasDeleteAnimatedRef.current = false;
      deleteAnimationRef.current?.stop();
      deleteAnimationRef.current = null;
      // Only reset to visible if the delete animation never fully completed.
      // After completion the item should stay hidden until unmounted.
      if (!isPrepared && !shouldAnimate && !hasDeleteCompletedRef.current) {
        resetVisualState(false);
      }
      return;
    }

    if (!isDeleting || hasDeleteAnimatedRef.current) {
      return;
    }

    hasDeleteAnimatedRef.current = true;
    entryAnimationRef.current?.stop();
    entryAnimationRef.current = null;
    deleteAnimationRef.current?.stop();
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: LIST_ROW_DELETE_DURATION_MS,
        useNativeDriver: isNative,
      }),
      Animated.timing(translateY, {
        toValue: -12,
        duration: LIST_ROW_DELETE_DURATION_MS,
        useNativeDriver: isNative,
      }),
    ]);
    deleteAnimationRef.current = animation;

    animation.start(({ finished }) => {
      if (deleteAnimationRef.current === animation) {
        deleteAnimationRef.current = null;
      }
      if (finished) {
        hasDeleteCompletedRef.current = true;
        onDeleteAnimationComplete(code.id);
      }
    });

    return () => {
      animation.stop();
      if (deleteAnimationRef.current === animation) {
        deleteAnimationRef.current = null;
      }
    };
  }, [
    code.id,
    isDeleting,
    isPrepared,
    onDeleteAnimationComplete,
    opacity,
    resetVisualState,
    shouldAnimate,
    translateY,
  ]);

  return (
    <Animated.View
      style={[
        { backfaceVisibility: 'hidden' },
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <QRCodeCard
        code={code}
        languageCode={languageCode}
        onEditCode={onEditCode}
        onDeleteCode={onDeleteCode}
        swipeInteractionsEnabled={swipeInteractionsEnabled}
        isDeleting={isDeleting}
      />
    </Animated.View>
  );
}

const areAnimatedQrCodeListItemPropsEqual = (
  previous: QrCodeManagerAnimatedListItemProps,
  next: QrCodeManagerAnimatedListItemProps,
) =>
  previous.languageCode === next.languageCode &&
  previous.onEditCode === next.onEditCode &&
  previous.onDeleteCode === next.onDeleteCode &&
  previous.swipeInteractionsEnabled === next.swipeInteractionsEnabled &&
  previous.isPrepared === next.isPrepared &&
  previous.isDeleting === next.isDeleting &&
  previous.shouldAnimate === next.shouldAnimate &&
  previous.animationIndex === next.animationIndex &&
  previous.onAnimationComplete === next.onAnimationComplete &&
  previous.onDeleteAnimationComplete === next.onDeleteAnimationComplete &&
  previous.code.id === next.code.id &&
  previous.code.data === next.code.data &&
  previous.code.label === next.code.label &&
  previous.code.category === next.code.category &&
  previous.code.type === next.code.type &&
  previous.code.dateScanned === next.code.dateScanned &&
  previous.code.createdByAi === next.code.createdByAi;

export const AnimatedQrCodeListItem = React.memo(
  AnimatedQrCodeListItemComponent,
  areAnimatedQrCodeListItemPropsEqual,
);
