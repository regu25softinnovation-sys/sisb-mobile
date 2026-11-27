import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import Icon from './Icon';
import { useTheme } from '../theme/useTheme';

/** variant: 'primary' | 'secondary' | 'ghost' | 'danger' */
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
}) {
  const { colors, metrics } = useTheme();
  const isDisabled = disabled || loading;

  const palette = {
    primary: { bg: colors.primary, pressed: colors.primaryPressed, fg: colors.onPrimary, border: 'transparent' },
    secondary: { bg: colors.primarySoft, pressed: colors.surfaceAlt, fg: colors.primary, border: 'transparent' },
    ghost: { bg: 'transparent', pressed: colors.surfaceAlt, fg: colors.textSecondary, border: colors.border },
    danger: { bg: colors.dangerSoft, pressed: colors.dangerSoft, fg: colors.danger, border: 'transparent' },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height: metrics.control.buttonHeight,
          borderRadius: metrics.radius.md,
          backgroundColor: pressed ? palette.pressed : palette.bg,
          borderColor: palette.border,
          opacity: isDisabled && !loading ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={20} color={palette.fg} /> : null}
          <AppText variant="button" color={palette.fg} style={icon ? styles.withIcon : null}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  withIcon: { marginLeft: 8 },
});
