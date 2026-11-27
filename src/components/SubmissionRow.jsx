import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import Icon from './Icon';
import { useTheme } from '../theme/useTheme';
import { formatDateTime, formatMoney } from '../utils/format';

export default function SubmissionRow({ item, onPress }) {
  const { colors, metrics } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
          borderColor: colors.border,
          borderRadius: metrics.radius.lg,
        },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
        <Icon name="pen" size={18} color={colors.primary} />
      </View>
      <View style={styles.main}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {item.customerName}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {item.itemDescription}
        </AppText>
        <AppText variant="caption" color="textMuted" style={styles.meta}>
          {item.reference} · {formatDateTime(item.submittedAtUtc)}
        </AppText>
      </View>
      <View style={styles.right}>
        <AppText variant="bodyStrong" color="primary">
          {formatMoney(item.amount)}
        </AppText>
        <Icon name="chevron-right" size={18} color={colors.textMuted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderWidth: StyleSheet.hairlineWidth },
  badge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, marginHorizontal: 12 },
  meta: { marginTop: 2 },
  right: { alignItems: 'flex-end' },
});
