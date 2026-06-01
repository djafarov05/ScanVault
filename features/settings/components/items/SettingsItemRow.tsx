import React, { useEffect, useRef } from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import type { SettingsItemRowProps } from '@/features/settings/components/layout/SettingsView.types';

type AnimatedToggleProps = Pick<SettingsItemRowProps, 'styles' | 'theme'> & {
  value: boolean;
};

function AnimatedToggle({ styles, theme, value }: AnimatedToggleProps) {
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    const animation = Animated.spring(progress, {
      toValue: value ? 1 : 0,
      damping: 18,
      stiffness: 210,
      mass: 0.9,
      useNativeDriver: false,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [progress, value]);

  const backgroundColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.colors.switchTrackOff, theme.colors.primary],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 22],
  });

  return (
    <Animated.View style={[styles.toggleContainer, { backgroundColor }]}>
      <Animated.View
        style={[
          styles.toggleCircle,
          { backgroundColor: theme.colors.switchThumb, transform: [{ translateX }] },
        ]}
      />
    </Animated.View>
  );
}

export function SettingsItemRow({ inModal = false, item, styles, theme }: SettingsItemRowProps) {
  return (
    <TouchableOpacity
      style={[
        styles.settingItem,
        inModal && styles.modalSettingItem,
        item.destructive === true && styles.destructiveSettingItem,
        item.disabled === true && styles.disabledSettingItem,
      ]}
      onPress={item.onPress}
      disabled={item.disabled === true}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.iconContainer, item.destructive === true && styles.destructiveIcon]}>
          <item.icon
            size={20}
            color={item.destructive === true ? theme.colors.danger : theme.colors.primary}
          />
        </View>
        <View style={styles.settingText}>
          <Text
            style={[
              styles.settingTitle,
              item.destructive === true && styles.destructiveText,
              item.disabled === true && styles.disabledSettingTitle,
            ]}
          >
            {item.title}
          </Text>
          {item.subtitle.length > 0 ? (
            <Text
              style={[
                styles.settingSubtitle,
                item.disabled === true && styles.disabledSettingSubtitle,
              ]}
            >
              {item.subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {item.toggle === true ? (
        <AnimatedToggle styles={styles} theme={theme} value={item.toggleValue === true} />
      ) : null}
    </TouchableOpacity>
  );
}
