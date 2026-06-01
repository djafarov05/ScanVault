import React from 'react';
import { BackHandler, Modal, type ModalProps } from 'react-native';
import { isAndroid } from '@/shared/utils/Platform';

type PlatformModalProps = ModalProps;

export function PlatformModal({
  children,
  visible,
  onRequestClose,
  transparent,
  animationType,
  ...props
}: PlatformModalProps) {
  React.useEffect(() => {
    if (!isAndroid || !visible || !onRequestClose) {
      return;
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onRequestClose({} as never);
      return true;
    });

    return () => {
      subscription.remove();
    };
  }, [onRequestClose, visible]);

  return (
    <Modal
      visible={visible}
      transparent={transparent}
      animationType={isAndroid ? 'none' : animationType}
      onRequestClose={onRequestClose}
      statusBarTranslucent={isAndroid ? true : undefined}
      {...props}
    >
      {children}
    </Modal>
  );
}
