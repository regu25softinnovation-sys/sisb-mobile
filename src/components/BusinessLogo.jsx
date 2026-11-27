import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Icon from './Icon';
import { useTheme } from '../theme/useTheme';

const toUri = (b64) => {
  if (!b64) return null;
  if (b64.startsWith('data:')) return b64;
  const mime = b64.startsWith('/9j') ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,${b64}`;
};

/** Shows the business logo (base64 from the API) or a fallback icon. */
export default function BusinessLogo({ base64, size = 72 }) {
  const { colors, metrics } = useTheme();
  const uri = toUri(base64);
  return (
    <View
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: metrics.radius.lg,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: size - 12, height: size - 12 }} resizeMode="contain" />
      ) : (
        <Icon name="store" size={size * 0.45} color={colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
});
