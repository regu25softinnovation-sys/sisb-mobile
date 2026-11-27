import { moderateScale } from './metrics';

// System font on both platforms (San Francisco / Roboto) - no font files to link.
// To use a custom font later, set `family` here once and every screen follows.
const family = undefined;

const make = (weight, size, lineHeight, letterSpacing = 0) => ({
  fontFamily: family,
  fontWeight: weight,
  fontSize: moderateScale(size),
  lineHeight: moderateScale(lineHeight),
  letterSpacing,
});

export const typography = {
  display: make('700', 32, 40, -0.5),
  h1: make('700', 26, 34, -0.3),
  h2: make('600', 20, 28, -0.2),
  h3: make('600', 17, 24),
  body: make('400', 15, 22),
  bodyMedium: make('500', 15, 22),
  bodyStrong: make('600', 15, 22),
  caption: make('400', 13, 18),
  captionMedium: make('500', 13, 18),
  label: make('500', 13, 18, 0.2),
  overline: make('600', 11, 14, 0.8),
  button: make('600', 16, 22, 0.2),
  tab: make('500', 11, 14),
};
