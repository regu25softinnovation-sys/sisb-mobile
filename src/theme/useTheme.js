import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { lightColors, darkColors } from './colors';
import { typography } from './typography';
import { metrics } from './metrics';
import { selectThemeMode } from '../store/uiSlice';

/**
 * Resolves the active theme from redux (light | dark | system).
 * Usage: const { colors, typography, metrics, isDark } = useTheme();
 */
export function useTheme() {
  const mode = useSelector(selectThemeMode);
  const system = useColorScheme();

  return useMemo(() => {
    const resolved = mode === 'system' ? system || 'light' : mode;
    const isDark = resolved === 'dark';
    return {
      mode,
      resolved,
      isDark,
      colors: isDark ? darkColors : lightColors,
      typography,
      metrics,
    };
  }, [mode, system]);
}
