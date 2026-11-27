import { Dimensions, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');
const [shortDim, longDim] = width < height ? [width, height] : [height, width];

// Design baseline: 375 x 812 (iPhone X/11 Pro)
const BASE_W = 375;
const BASE_H = 812;

export const scale = (size) => (shortDim / BASE_W) * size;
export const verticalScale = (size) => (longDim / BASE_H) * size;
// Gentle scaling: only 40% of the difference is applied.
export const moderateScale = (size, factor = 0.4) =>
  Math.round(PixelRatio.roundToNearestPixel(size + (scale(size) - size) * factor));

export const metrics = {
  screenWidth: width,
  screenHeight: height,
  isSmallDevice: shortDim < 360,
  spacing: {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 999,
  },
  control: {
    inputHeight: 54,
    buttonHeight: 54,
    iconButton: 44,
    tabBarHeight: 62,
  },
  hitSlop: { top: 10, bottom: 10, left: 10, right: 10 },
};
