import React from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import type { StyleProp, TextStyle } from 'react-native';
import { isAndroid } from '@/shared/utils/Platform';

type ShimmerTitleTextProps = {
  text: string;
  style?: StyleProp<TextStyle>;
  baseColor: string;
  highlightColor: string;
  shimmerWidth?: number;
  durationMs?: number;
};

const AnimatedLinearGradient = Animated.createAnimatedComponent(SvgLinearGradient);

function normalizeFontWeight(fontWeight: TextStyle['fontWeight']): string | undefined {
  return fontWeight === undefined ? undefined : `${fontWeight}`;
}

// On Android the SVG gradient must be driven from the JS thread (no native driver support
// for SVG props). A looping JS-thread animation permanently occupies ~16ms per frame,
// blocking state updates and causing list jank. Render plain text on Android instead.
export function ShimmerTitleText({
  text,
  style,
  baseColor,
  shimmerWidth = 100,
  durationMs = 7600,
  highlightColor,
}: ShimmerTitleTextProps) {
  if (isAndroid) {
    return (
      <Text numberOfLines={1} style={[style, styles.androidText]}>
        {text}
      </Text>
    );
  }

  return (
    <ShimmerTitleTextIos
      text={text}
      style={style}
      baseColor={baseColor}
      highlightColor={highlightColor}
      shimmerWidth={shimmerWidth}
      durationMs={durationMs}
    />
  );
}

function ShimmerTitleTextIos({
  text,
  style,
  baseColor,
  highlightColor,
  shimmerWidth = 100,
  durationMs = 7600,
}: ShimmerTitleTextProps) {
  const [layoutWidth, setLayoutWidth] = React.useState(0);
  const [layoutHeight, setLayoutHeight] = React.useState(0);
  const progress = React.useRef(new Animated.Value(0)).current;
  const gradientId = React.useRef(
    `shiny-title-gradient-${Math.random().toString(36).slice(2, 10)}`,
  ).current;

  React.useEffect(() => {
    progress.setValue(0);

    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [durationMs, progress]);

  const flatStyle = StyleSheet.flatten(style) as TextStyle | undefined;
  const fontSize = typeof flatStyle?.fontSize === 'number' ? flatStyle.fontSize : 24;
  const lineHeight =
    typeof flatStyle?.lineHeight === 'number' ? flatStyle.lineHeight : Math.round(fontSize * 1.16);
  const measuredHeight = layoutHeight > 0 ? layoutHeight : lineHeight;
  const svgVerticalInset = 6;
  const svgHeight = measuredHeight + svgVerticalInset * 2;
  const baseline =
    svgVerticalInset + measuredHeight - Math.max(1, Math.round((measuredHeight - fontSize) * 0.45));
  const svgHorizontalInset = 8;
  const effectiveWidth = Math.max(1, layoutWidth + svgHorizontalInset * 2);
  const effectiveShimmerWidth = Math.max(48, shimmerWidth);
  const startX = -effectiveShimmerWidth;
  const endX = effectiveWidth;
  const gradientStartX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [startX, endX],
  });
  const gradientEndX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [startX + effectiveShimmerWidth, endX + effectiveShimmerWidth],
  });

  return (
    <View
      accessible
      accessibilityLabel={text}
      style={styles.container}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;

        if (Math.abs(layoutWidth - width) > 1) {
          setLayoutWidth(width);
        }
        if (Math.abs(layoutHeight - height) > 1) {
          setLayoutHeight(height);
        }
      }}
    >
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        numberOfLines={1}
        style={[style, styles.measureText]}
      >
        {text}
      </Text>

      {layoutWidth > 0 ? (
        <Svg
          pointerEvents="none"
          width={effectiveWidth}
          height={svgHeight}
          style={styles.shinyText}
        >
          <Defs>
            <AnimatedLinearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              x1={gradientStartX as unknown as number}
              y1={0}
              x2={gradientEndX as unknown as number}
              y2={0}
            >
              <Stop offset="0%" stopColor={baseColor} stopOpacity={0.5} />
              <Stop offset="50%" stopColor={highlightColor} stopOpacity={0.96} />
              <Stop offset="100%" stopColor={baseColor} stopOpacity={0.5} />
            </AnimatedLinearGradient>
          </Defs>

          <SvgText
            x={svgHorizontalInset}
            y={baseline}
            fill={`url(#${gradientId})`}
            fontSize={fontSize}
            fontWeight={normalizeFontWeight(flatStyle?.fontWeight)}
            fontFamily={flatStyle?.fontFamily}
            letterSpacing={flatStyle?.letterSpacing}
          >
            {text}
          </SvgText>
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  androidText: {
    alignSelf: 'center',
    maxWidth: '100%',
  },
  container: {
    alignSelf: 'center',
    maxWidth: '100%',
    position: 'relative',
  },
  measureText: {
    opacity: 0,
  },
  shinyText: {
    position: 'absolute',
    top: -6,
    left: -8,
  },
});
