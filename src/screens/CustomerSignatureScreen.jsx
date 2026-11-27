import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Icon from '../components/Icon';
import SignaturePad from '../components/SignaturePad';
import { useTheme } from '../theme/useTheme';
import { selectDraft, setSignature } from '../store/draftSlice';
import { formatMoney } from '../utils/format';

/**
 * Shown to the CUSTOMER: a read-only summary and a signature pad.
 * Confirming stores the signature in the draft and returns to the cashier.
 */
export default function CustomerSignatureScreen({ navigation }) {
  const dispatch = useDispatch();
  const { colors, metrics } = useTheme();
  const { width: winW, height: winH } = useWindowDimensions();
  const draft = useSelector(selectDraft);

  const padRef = useRef(null);
  const [valid, setValid] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const gutter = metrics.spacing.lg;
  const padWidth = Math.min(winW - gutter * 2, 760);
  const padHeight = Math.max(180, Math.min(winH * 0.32, 320));

  const onConfirm = () => {
    const svg = padRef.current?.toSvg();
    if (!svg) return;
    dispatch(setSignature({ svg, signedAtUtc: new Date().toISOString() }));
    navigation.goBack();
  };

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
              <AppText variant="h2">Customer signature</AppText>
              <AppText variant="caption" color="textSecondary">
                Please review the details and sign below.
              </AppText>
            </View>
          </View>

          <Card style={styles.summary}>
            <AppText variant="overline" color="textMuted">
              CUSTOMER
            </AppText>
            <AppText variant="h3">{draft.customerName}</AppText>
            <AppText variant="caption" color="textSecondary">
              {draft.customerIdNo} · {draft.customerPhone}
            </AppText>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <AppText variant="overline" color="textMuted">
              ITEM
            </AppText>
            <AppText variant="bodyMedium">{draft.itemDescription}</AppText>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <AppText variant="overline" color="textMuted">
              AMOUNT
            </AppText>
            <AppText variant="display" color="primary">
              {formatMoney(draft.amount)}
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
            <AppButton
              style={styles.flex}
              variant="ghost"
              icon="eraser"
              title="Clear"
              onPress={() => padRef.current?.clear()}
            />
            <AppButton
              style={styles.flex}
              variant="ghost"
              icon="undo"
              title="Undo"
              onPress={() => padRef.current?.undo()}
            />
          </View>

          <AppButton style={styles.confirm} title="Confirm signature" icon="check" disabled={!valid} onPress={onConfirm} />
          <AppButton style={styles.cancel} variant="ghost" title="Cancel" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  badge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  summary: { marginBottom: 14 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 12 },
  consent: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  confirm: { marginTop: 16 },
  cancel: { marginTop: 10 },
});
