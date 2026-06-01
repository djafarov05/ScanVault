import React, { type ReactNode } from 'react';
import { type StyleProp, TouchableOpacity, View, type ViewStyle } from 'react-native';
import { GlassOverlay } from '@/shared/components/GlassOverlay';
import { PlatformModal as Modal } from '@/shared/components/PlatformModal';
import {
  androidOptimizedModalAnimationType,
  androidOptimizedModalWindowProps,
  isAndroid,
} from '@/shared/utils/Platform';
import type { SettingsModalProps } from '@/features/settings/components/layout/SettingsView.types';

type SettingsModalFrameProps = Pick<SettingsModalProps, 'insets' | 'styles'> & {
  backdropDisabled?: boolean;
  blurStyle: StyleProp<ViewStyle>;
  children: ReactNode;
  onBackdropPress: () => void;
  onRequestClose?: () => void;
  overlayStyle: StyleProp<ViewStyle>;
  visible: boolean;
};

export function SettingsModalFrame({
  backdropDisabled = false,
  blurStyle,
  children,
  insets,
  onBackdropPress,
  onRequestClose = onBackdropPress,
  overlayStyle,
  styles,
  visible,
}: SettingsModalFrameProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType={androidOptimizedModalAnimationType}
      {...androidOptimizedModalWindowProps}
      onRequestClose={onRequestClose}
    >
      <View style={styles.modalRoot}>
        <GlassOverlay style={blurStyle} visible={visible} />
        <TouchableOpacity
          style={[
            overlayStyle,
            {
              paddingTop: isAndroid ? 0 : insets.top,
              paddingBottom: isAndroid ? 0 : insets.bottom,
            },
          ]}
          activeOpacity={1}
          onPress={backdropDisabled ? undefined : onBackdropPress}
          disabled={backdropDisabled}
        >
          <View style={styles.modalContentWrapper} onStartShouldSetResponder={() => true}>
            {children}
          </View>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
