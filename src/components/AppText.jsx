import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../theme/useTheme';

/** Themed text. variant = any key from typography; color = any key from colors. */
export default function AppText({ variant = 'body', color = 'text', style, children, ...rest }) {
  const { typography, colors } = useTheme();
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.3}
      style={[typography[variant], { color: colors[color] ?? color }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}
