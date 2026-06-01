import type { TextStyle } from 'react-native';

export type AppThemeEffects = {
  totalCardAccent: {
    labelOpacity: number;
    labelFontWeight: TextStyle['fontWeight'];
    amountLetterSpacing: number;
    amountFontWeight: TextStyle['fontWeight'];
    amountShadowColor: string;
    amountShadowOffset: {
      width: number;
      height: number;
    };
    amountShadowRadius: number;
  };
  glass: {
    surfaceIntensity: {
      android: number;
      default: number;
    };
    surfaceScrimOpacity: {
      android: number;
      default: number;
    };
    accentGradientColors: readonly [string, string];
    accentGradientOpacity: number;
    accentSheenColors: readonly [string, string];
    accentSheenOpacity: number;
    depthColors: readonly [string, string];
    depthOpacity: number;
    edgeBorderWidth: number;
    edgeBorderColor: string;
    edgeBackgroundColor: string;
  };
};
