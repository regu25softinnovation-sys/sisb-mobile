import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useDispatch } from 'react-redux';
import AppText from './AppText';
import Icon from './Icon';
import { useTheme } from '../theme/useTheme';
import { setThemeMode } from '../store/uiSlice';

const OPTIONS = [
  { key: 'light', label: 'Light', icon: 'sun' },
  { key: 'dark', label: 'Dark', icon: 'moon' },
  { key: 'system', label: 'Auto', icon: 'device' },
];

/** Segmented control: Light / Dark / Auto (follows the phone). */
export default function ThemeSwitcher() {
  const dispatch = useDispatch();
  const { mode, colors, metrics } = useTheme();

  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceAlt, borderRadius: metrics.radius.md }]}>
      {OPTIONS.map((o) => {
        const active = mode === o.key;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => dispatch(setThemeMode(o.key))}
            style={[
              styles.item,
              {
                borderRadius: metrics.radius.sm + 2,
                backgroundColor: active ? colors.surface : 'transparent',
                borderColor: active ? colors.border : 'transparent',
              },
            ]}
          >
            <Icon name={o.icon} size={16} color={active ? colors.primary : colors.textMuted} />
            <AppText variant="captionMedium" color={active ? 'text' : 'textMuted'} style={styles.text}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 4 },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: { marginLeft: 6 },
});
