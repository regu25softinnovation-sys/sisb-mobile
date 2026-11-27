import React, { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import AppText from './AppText';
import Icon from './Icon';
import { useTheme } from '../theme/useTheme';

const TextField = forwardRef(function TextField(
  { label, icon, error, secure = false, editable = true, multiline = false, style, ...rest },
  ref
) {
  const { colors, typography, metrics } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secure);

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={style}>
      {label ? (
        <AppText variant="label" color="textSecondary" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          multiline
            ? { minHeight: 96, alignItems: 'flex-start', paddingVertical: 12 }
            : { height: metrics.control.inputHeight },
          {
            borderRadius: metrics.radius.md,
            borderColor,
            backgroundColor: editable ? colors.inputBg : colors.surfaceAlt,
            borderWidth: focused || error ? 1.5 : 1,
          },
        ]}
      >
        {icon ? (
          <View style={[styles.leading, multiline && styles.leadingTop]}>
            <Icon name={icon} size={20} color={focused ? colors.primary : colors.textMuted} />
          </View>
        ) : null}
        <TextInput
          ref={ref}
          editable={editable}
          multiline={multiline}
          secureTextEntry={hidden}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            typography.body,
            { color: colors.text },
            multiline ? styles.inputMulti : styles.inputSingle,
          ]}
          {...rest}
        />
        {secure ? (
          <Pressable hitSlop={metrics.hitSlop} onPress={() => setHidden((h) => !h)}>
            <Icon name={hidden ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
});

export default TextField;

const styles = StyleSheet.create({
  label: { marginBottom: 6 },
  field: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  leading: { marginRight: 10 },
  leadingTop: { marginTop: 2 },
  input: { flex: 1, padding: 0 },
  inputSingle: { height: '100%' },
  inputMulti: { textAlignVertical: 'top', minHeight: 70 },
  error: { marginTop: 6 },
});
