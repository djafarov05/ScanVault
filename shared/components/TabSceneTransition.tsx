import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { isNative } from '@/shared/utils/Platform';

const TAB_SCENE_TRANSITION_DURATION_MS = 150;
const TAB_SCENE_FADE_START_OPACITY = 0.985;

type TabSceneTransitionProps = {
  children: React.ReactNode;
};

export function TabSceneTransition({ children }: TabSceneTransitionProps) {
  const isFocused = useIsFocused();
  const progress = React.useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  React.useEffect(() => {
    if (!isFocused) {
      return;
    }

    progress.stopAnimation();
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: TAB_SCENE_TRANSITION_DURATION_MS,
      useNativeDriver: isNative,
    }).start();
  }, [isFocused, progress]);

  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [TAB_SCENE_FADE_START_OPACITY, 1],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
