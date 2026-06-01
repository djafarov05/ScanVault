import { Dimensions } from 'react-native';
import type { Swipeable } from 'react-native-gesture-handler';

let activeQrSwipeableRef: Swipeable | null = null;

export const SWIPE_DOUBLE_ACTION_WINDOW_MS = 3600;
export const SWIPE_OPEN_PRESS_GUARD_MS = 140;
export const SWIPE_CLOSE_PRESS_GUARD_MS = 40;
export const SWIPE_ACTION_PRESS_GUARD_MS = 280;
export const SWIPE_CONFIRM_MIN_DISTANCE_PX = 24;
export const SWIPE_CONFIRM_HORIZONTAL_RATIO = 1.15;
export const SWIPE_FULL_ACTION_DISTANCE_PX = 128;
export const SWIPE_ACTION_COMPLETION_DURATION_MS = 140;
export const SWIPE_ACTION_COMPLETION_OFFSET_PX = Math.round(Dimensions.get('window').width * 0.92);

export const closeActiveQrSwipeable = () => {
  if (activeQrSwipeableRef) {
    activeQrSwipeableRef.close();
    activeQrSwipeableRef = null;
  }
};

export const closeOtherActiveQrSwipeable = (swipeableRef: Swipeable | null) => {
  if (activeQrSwipeableRef && activeQrSwipeableRef !== swipeableRef) {
    closeActiveQrSwipeable();
  }
};

export const setActiveQrSwipeable = (swipeableRef: Swipeable | null) => {
  activeQrSwipeableRef = swipeableRef;
};

export const clearActiveQrSwipeable = (swipeableRef: Swipeable | null) => {
  if (activeQrSwipeableRef === swipeableRef) {
    activeQrSwipeableRef = null;
  }
};
