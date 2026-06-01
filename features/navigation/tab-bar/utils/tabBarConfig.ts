import { QrCode, Settings } from 'lucide-react-native';
import onlineBobrIcon from '@/assets/images/online_bobr.png';
import privateBobrIcon from '@/assets/images/private_bobr.png';
import { TAB_ROUTE_NAMES } from '@/shared/constants/Routes';

export const TAB_BAR_BLUR_INTENSITY = 64;
export const TAB_BAR_ANDROID_BLUR_INTENSITY = 38;
export const CENTER_ACTION_SIZE = 88;
export const CENTER_ICON_MAX_OPACITY = 0.72;
export const MIN_ASSISTANT_LOADING_MS = 700;
export const SEGMENT_INNER_VERTICAL_PADDING = 10;
export const SEGMENT_INNER_HORIZONTAL_PADDING = 4;
export const TAB_INDICATOR_BRIDGE_OFFSET = 16;
export const TAB_INDICATOR_CROSSFADE_MIDPOINT = 1.5;

export const TAB_ROUTE_ORDER = [TAB_ROUTE_NAMES.qrManager, TAB_ROUTE_NAMES.settings] as const;

export const LEFT_SEGMENT_ROUTES = [TAB_ROUTE_NAMES.qrManager] as const;
export const RIGHT_SEGMENT_ROUTES = [TAB_ROUTE_NAMES.settings] as const;

export const TAB_ICON_BY_ROUTE = {
  [TAB_ROUTE_NAMES.qrManager]: QrCode,
  [TAB_ROUTE_NAMES.settings]: Settings,
} as const;

export const TAB_SCREENS = [
  {
    name: TAB_ROUTE_NAMES.qrManager,
    titleKey: 'tabs.qrManager',
    Icon: QrCode,
  },
  {
    name: TAB_ROUTE_NAMES.settings,
    titleKey: 'tabs.settings',
    Icon: Settings,
  },
] as const;

export const ONLINE_BOBR_ICON = onlineBobrIcon;
export const PRIVATE_BOBR_ICON = privateBobrIcon;

export const getTabOrderIndex = (routeName: string): number => {
  const resolvedIndex = TAB_ROUTE_ORDER.findIndex((candidate) => candidate === routeName);
  return resolvedIndex >= 0 ? resolvedIndex : 0;
};
