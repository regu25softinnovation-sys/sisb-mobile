import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Tiny built-in icon set drawn with react-native-svg, so there are no icon
 * fonts to link on iOS/Android. 24x24 grid, stroke based.
 */
const ICONS = {
  home: () => (
    <>
      <Path d="M3 11l9-8 9 8" />
      <Path d="M5 10v10h14V10" />
      <Path d="M10 20v-6h4v6" />
    </>
  ),
  list: () => (
    <>
      <Path d="M8 6h13M8 12h13M8 18h13" />
      <Path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </>
  ),
  settings: () => (
    <>
      <Path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <Circle cx="16" cy="6" r="2" />
      <Circle cx="10" cy="12" r="2" />
      <Circle cx="18" cy="18" r="2" />
    </>
  ),
  plus: () => <Path d="M12 5v14M5 12h14" />,
  check: () => <Path d="M5 13l4 4L19 7" />,
  'check-circle': () => (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M8 12.5l3 3 5-6" />
    </>
  ),
  'x-circle': () => (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  alert: () => (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v6M12 16.5h.01" />
    </>
  ),
  'arrow-back': () => <Path d="M19 12H5M11 6l-6 6 6 6" />,
  'chevron-right': () => <Path d="M9 6l6 6-6 6" />,
  user: () => (
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  key: () => (
    <>
      <Circle cx="8" cy="15" r="4" />
      <Path d="M11 12.2L20 3M17 6l3 3M14 9l2 2" />
    </>
  ),
  lock: () => (
    <>
      <Rect x="5" y="11" width="14" height="10" rx="2" />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  eye: () => (
    <>
      <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  'eye-off': () => (
    <>
      <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <Circle cx="12" cy="12" r="3" />
      <Path d="M4 4l16 16" />
    </>
  ),
  shield: () => (
    <>
      <Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <Path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  store: () => (
    <>
      <Rect x="4" y="8" width="16" height="12" />
      <Path d="M3 8l2-4h14l2 4M10 20v-5h4v5" />
    </>
  ),
  'id-card': () => (
    <>
      <Rect x="3" y="5" width="18" height="14" rx="2" />
      <Circle cx="9" cy="11" r="2" />
      <Path d="M14 10h4M14 14h4M6 16c.5-1.5 1.5-2 3-2s2.5.5 3 2" />
    </>
  ),
  pen: () => (
    <>
      <Path d="M4 20l1-4L16 5l3 3L8 19z" />
      <Path d="M14 7l3 3" />
    </>
  ),
  sun: () => (
    <>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
    </>
  ),
  moon: () => <Path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  device: () => (
    <>
      <Rect x="7" y="2" width="10" height="20" rx="2" />
      <Path d="M11 18h2" />
    </>
  ),
  logout: () => <Path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />,
  eraser: () => (
    <>
      <Path d="M4 7h16M9 7V4h6v3" />
      <Path d="M6 7l1 13h10l1-13" />
    </>
  ),
  undo: () => <Path d="M9 14L4 9l5-5M4 9h9a6 6 0 0 1 0 12h-2" />,
  calendar: () => (
    <>
      <Rect x="4" y="5" width="16" height="15" rx="2" />
      <Path d="M4 10h16M8 3v4M16 3v4" />
    </>
  ),
};

export default function Icon({ name, size = 22, color = '#000', strokeWidth = 2 }) {
  const draw = ICONS[name];
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {draw ? draw() : null}
    </Svg>
  );
}
