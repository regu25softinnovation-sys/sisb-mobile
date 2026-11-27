import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Icon from '../components/Icon';
import SignatureView from '../components/SignatureView';
import { useTheme } from '../theme/useTheme';
import { useGetSubmissionQuery } from '../services/api/submissionsApi';
import { getErrorMessage } from '../services/api/baseQuery';
import { formatDateTime, formatMoney } from '../utils/format';

function Row({ label, value, last }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
      <AppText variant="bodyMedium" style={styles.value}>
        {value || '—'}
      </AppText>
    </View>
  );
}

export default function SubmissionDetailScreen({ route, navigation }) {
  const { id, justSubmitted } = route.params;
  const { colors, metrics } = useTheme();
  const { data, isLoading, error, refetch } = useGetSubmissionQuery(id);

  if (isLoading) {
    return (
      <Screen edges={['left', 'right']}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (error || !data) {
    return (
      <Screen edges={['left', 'right']}>
        <View style={styles.center}>
          <AppText variant="body" color="danger" style={styles.msg}>
            {getErrorMessage(error)}
          </AppText>
          <AppButton title="Try again" variant="secondary" onPress={refetch} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: metrics.spacing.lg, paddingBottom: 40 }}>
        <View style={styles.column}>
          {justSubmitted ? (
            <View style={[styles.banner, { backgroundColor: colors.primarySoft, borderRadius: metrics.radius.md }]}>
              <Icon name="check-circle" size={22} color={colors.success} />
              <View style={styles.bannerText}>
                <AppText variant="bodyStrong">Submitted successfully</AppText>
                <AppText variant="caption" color="textSecondary">
                  Reference {data.reference}
                </AppText>
              </View>
            </View>
          ) : null}

          <Card style={styles.amountCard}>
            <AppText variant="overline" color="textMuted">
              AMOUNT
            </AppText>
            <AppText variant="display" color="primary">
              {formatMoney(data.amount)}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {data.reference}
            </AppText>
          </Card>

          <Card padded={false} style={styles.card}>
            <View style={styles.cardPad}>
              <Row label="Customer" value={data.customerName} />
              <Row label="ID / IC number" value={data.customerIdNo} />
              <Row label="Phone" value={data.customerPhone} />
              <Row label="Item" value={data.itemDescription} />
              <Row label="Notes" value={data.notes} />
              <Row label="Cashier" value={`${data.cashierName} · ${data.outletName}`} />
              <Row label="Submitted" value={formatDateTime(data.submittedAtUtc)} last />
            </View>
          </Card>

          <Card style={styles.card}>
            <AppText variant="h3" style={styles.sigTitle}>
              Customer signature
            </AppText>
            <SignatureView svg={data.signatureSvg} height={150} />
            <AppText variant="caption" color="textSecondary" style={styles.sigTime}>
              Signed {formatDateTime(data.signedAtUtc)}
            </AppText>
          </Card>

          <AppButton
            style={styles.done}
            title={justSubmitted ? 'Done' : 'Back'}
            variant={justSubmitted ? 'primary' : 'ghost'}
            onPress={() => (navigation.canGoBack() ? navigation.popToTop() : navigation.navigate('MainTabs'))}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  msg: { textAlign: 'center', marginBottom: 12 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 14 },
  bannerText: { marginLeft: 12 },
  amountCard: { alignItems: 'center' },
  card: { marginTop: 14 },
  cardPad: { paddingHorizontal: 16 },
  row: { paddingVertical: 12 },
  value: { marginTop: 2 },
  sigTitle: { marginBottom: 10 },
  sigTime: { marginTop: 10 },
  done: { marginTop: 20 },
});
