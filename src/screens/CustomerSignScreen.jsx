import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Icon from '../components/Icon';
import SignaturePad from '../components/SignaturePad';
import { useTheme } from '../theme/useTheme';
import { useSubmitCustomerSignatureMutation } from '../services/api/customerSignApi';
import { getErrorMessage } from '../services/api/baseQuery';
import { formatMoney } from '../utils/format';

/**
 * Customer reviews what the cashier entered, signs live, and the signature is attached to the
 * cashier's request on the server. The cashier's web screen then shows "Signed" and submits.
 */
export default function CustomerSignScreen({ navigation, route }) {
  const { code, info } = route.params;
  const { colors, metrics } = useTheme();
  const { width: winW, height: winH } = useWindowDimensions();

  const padRef = useRef(null);
  const [valid, setValid] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submit, { isLoading }] = useSubmitCustomerSignatureMutation();

  const gutter = metrics.spacing.lg;
  const padWidth = Math.min(winW - gutter * 2, 760);
  const padHeight = Math.max(180, Math.min(winH * 0.32, 320));

  const onConfirm = async () => {
    const svg = padRef.current?.toSvg();
    if (!svg) return;
    setError('');
    try {
      await submit({ code, signatureSvg: svg }).unwrap();
      setDone(true);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not send your signature. Please try again.'));
    }
  };

  if (done) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.doneWrap}>
          <View style={[styles.doneBadge, { backgroundColor: colors.primarySoft }]}>
            <Icon name="check-circle" size={44} color={colors.primary} />
          </View>
          <AppText variant="h1" style={styles.center}>
            Thank you
          </AppText>
          <AppText variant="body" color="textSecondary" style={[styles.center, styles.doneText]}>
            Your signature was sent. Please hand the device back — the cashier will complete the transaction.
          </AppText>
          <AppButton title="Done" onPress={() => navigation.popToTop()} style={styles.doneBtn} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView
        scrollEnabled={scrollEnabled}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: gutter, alignItems: 'center' }}
      >
        <View style={{ width: padWidth }}>
          <View style={styles.titleRow}>
            <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
              <Icon name="pen" size={20} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="h2">Please review & sign</AppText>
              <AppText variant="caption" color="textSecondary">
                {info.businessName}
              </AppText>
            </View>
          </View>

          <Card style={styles.summary}>
            <AppText variant="overline" color="textMuted">
              CUSTOMER
            </AppText>
            <AppText variant="h3">{info.customerName}</AppText>
            <AppText variant="caption" color="textSecondary">
              {info.customerIdNo} · {info.customerPhone}
            </AppText>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <AppText variant="overline" color="textMuted">
              ITEM
            </AppText>
            <AppText variant="bodyMedium">{info.itemDescription}</AppText>
            {info.notes ? (
              <AppText variant="caption" color="textSecondary" style={styles.notes}>
                {info.notes}
              </AppText>
            ) : null}

            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <AppText variant="overline" color="textMuted">
              AMOUNT
            </AppText>
            <AppText variant="display" color="primary">
              {formatMoney(info.amount)}
            </AppText>
          </Card>

          <AppText variant="caption" color="textSecondary" style={styles.consent}>
            By signing, I confirm that the details above are correct and I agree to this transaction.
          </AppText>

          <SignaturePad
            ref={padRef}
            width={padWidth}
            height={padHeight}
            onChange={setValid}
            onBegin={() => setScrollEnabled(false)}
            onEnd={() => setScrollEnabled(true)}
          />

          <View style={styles.row}>
            <AppButton style={styles.flex} variant="ghost" icon="eraser" title="Clear" onPress={() => padRef.current?.clear()} />
            <AppButton style={styles.flex} variant="ghost" icon="undo" title="Undo" onPress={() => padRef.current?.undo()} />
          </View>

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: colors.dangerSoft, borderRadius: metrics.radius.md }]}>
              <Icon name="alert" size={18} color={colors.danger} />
              <AppText variant="caption" color="danger" style={styles.errorText}>
                {error}
              </AppText>
            </View>
          ) : null}

          <AppButton
            style={styles.confirm}
            title="Confirm signature"
            icon="check"
            disabled={!valid}
            loading={isLoading}
            onPress={onConfirm}
          />
          <AppButton style={styles.cancel} variant="ghost" title="Cancel" disabled={isLoading} onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  badge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  summary: { marginBottom: 14 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 12 },
  notes: { marginTop: 4 },
  consent: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  errorBox: { flexDirection: 'row', alignItems: 'center', padding: 12, marginTop: 14 },
  errorText: { marginLeft: 8, flex: 1 },
  confirm: { marginTop: 16 },
  cancel: { marginTop: 10 },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  doneBadge: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  doneText: { marginTop: 8, maxWidth: 360 },
  doneBtn: { marginTop: 28, alignSelf: 'stretch', maxWidth: 360 },
});
