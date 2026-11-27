import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '../theme/useTheme';

/** Read-only display of a captured signature (SVG text). */
export default function SignatureView({ svg, height = 140 }) {
  const { colors, metrics } = useTheme();
  return (
    <View
      style={[
        styles.box,
        { height, borderRadius: metrics.radius.md, borderColor: colors.border },
      ]}
    >
      {svg ? <SvgXml xml={svg} width="100%" height="100%" /> : null}
    </View>
  );
}

// White in both themes: the ink is black.
const styles = StyleSheet.create({
  box: { backgroundColor: '#FFFFFF', borderWidth: 1, padding: 6, overflow: 'hidden' },
});
