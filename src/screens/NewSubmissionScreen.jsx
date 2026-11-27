import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import TextField from '../components/TextField';
import Card from '../components/Card';
import Icon from '../components/Icon';
import SignatureView from '../components/SignatureView';
import { useTheme } from '../theme/useTheme';
import { clearSignature, resetDraft, selectDraft, updateDraft } from '../store/draftSlice';
import { useCreateSubmissionMutation } from '../services/api/submissionsApi';
import { getErrorMessage } from '../services/api/baseQuery';
import { formatDateTime } from '../utils/format';

function validate(d) {
  const e = {};
  if (d.customerName.trim().length < 2) e.customerName = 'Enter the customer name.';
  if (d.customerIdNo.trim().length < 3) e.customerIdNo = 'Enter the ID / IC number.';
  if (!/^[0-9+\-\s]{6,30}$/.test(d.customerPhone.trim())) e.customerPhone = 'Enter a valid phone number.';
  if (d.itemDescription.trim().length < 2) e.itemDescription = 'Describe the item.';
  const amount = d.amount.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) e.amount = 'Enter an amount like 250 or 250.50.';
  else if (Number(amount) > 99999999.99) e.amount = 'Amount is too large.';
  return e;
}

export default function NewSubmissionScreen({ navigation }) {
  const dispatch = useDispatch();
  const { colors, metrics } = useTheme();
  const draft = useSelector(selectDraft);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [createSubmission, { isLoading }] = useCreateSubmissionMutation();

  const signed = !!draft.signatureSvg;

  const setField = (field) => (value) => {
    dispatch(updateDraft({ [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const goSign = () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitError('');
    navigation.navigate('CustomerSignature');
  };

  const onSubmit = async () => {
    setSubmitError('');
    try {
      const result = await createSubmission({
        clientRequestId: draft.clientRequestId, // same id on retry => saved only once
        customerName: draft.customerName.trim(),
        customerIdNo: draft.customerIdNo.trim(),
        customerPhone: draft.customerPhone.trim(),
        itemDescription: draft.itemDescription.trim(),
        amount: Number(draft.amount),
        notes: draft.notes.trim() || null,
        signatureSvg: draft.signatureSvg,
        signedAtUtc: draft.signedAtUtc,
      }).unwrap();

      dispatch(resetDraft());
      navigation.replace('SubmissionDetail', { id: result.id, justSubmitted: true });
    } catch (e) {
      // The draft (and its request id) is kept, so the cashier can simply tap Submit again.
      setSubmitError(getErrorMessage(e, 'Could not submit. Please try again.'));
    }
  };

  const ro = signed || isLoading; // read-only once the customer has signed

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: metrics.spacing.lg, paddingBottom: 40 }}
        >
          <View style={styles.column}>
            {/* Step 1 */}
            <View style={styles.stepHead}>
              <View style={[styles.stepNo, { backgroundColor: colors.primary }]}>
                <AppText variant="captionMedium" color="onPrimary">
                  1
                </AppText>
              </View>
              <AppText variant="h3">Transaction details</AppText>
            </View>

            <Card>
              <TextField
                label="Customer name"
                icon="user"
                placeholder="As per ID"
                value={draft.customerName}
                onChangeText={setField('customerName')}
                error={errors.customerName}
                editable={!ro}
                autoCapitalize="words"
                returnKeyType="next"
              />
              <TextField
                style={styles.gap}
                label="ID / IC number"
                icon="id-card"
                placeholder="e.g. 900101-14-5678"
                value={draft.customerIdNo}
                onChangeText={setField('customerIdNo')}
                error={errors.customerIdNo}
                editable={!ro}
                autoCapitalize="characters"
              />
              <TextField
                style={styles.gap}
                label="Phone"
                icon="device"
                placeholder="e.g. 0123456789"
                keyboardType="phone-pad"
                value={draft.customerPhone}
                onChangeText={setField('customerPhone')}
                error={errors.customerPhone}
                editable={!ro}
              />
              <TextField
                style={styles.gap}
                label="Item description"
                icon="list"
                placeholder="e.g. Gold chain 916, 12.5g"
                value={draft.itemDescription}
                onChangeText={setField('itemDescription')}
                error={errors.itemDescription}
                editable={!ro}
              />
              <TextField
                style={styles.gap}
                label="Amount (RM)"
                icon="check-circle"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={draft.amount}
                onChangeText={setField('amount')}
                error={errors.amount}
                editable={!ro}
              />
              <TextField
                style={styles.gap}
                label="Notes (optional)"
                placeholder="Anything the customer should know"
                value={draft.notes}
                onChangeText={setField('notes')}
                editable={!ro}
                multiline
              />
            </Card>

            {/* Step 2 */}
            <View style={[styles.stepHead, styles.stepGap]}>
              <View style={[styles.stepNo, { backgroundColor: signed ? colors.success : colors.primary }]}>
                {signed ? (
                  <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} />
                ) : (
                  <AppText variant="captionMedium" color="onPrimary">
                    2
                  </AppText>
                )}
              </View>
              <AppText variant="h3">Customer signature</AppText>
            </View>

            <Card>
              {signed ? (
                <>
                  <SignatureView svg={draft.signatureSvg} height={150} />
                  <AppText variant="caption" color="textSecondary" style={styles.signedAt}>
                    Signed {formatDateTime(draft.signedAtUtc)}
                  </AppText>
                  <View style={styles.row}>
                    <AppButton
                      style={styles.flex}
                      variant="ghost"
                      icon="pen"
                      title="Re-sign"
                      disabled={isLoading}
                      onPress={() => navigation.navigate('CustomerSignature')}
                    />
                    <AppButton
                      style={styles.flex}
                      variant="ghost"
                      icon="undo"
                      title="Edit details"
                      disabled={isLoading}
                      onPress={() => dispatch(clearSignature())}
                    />
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.hand}>
                    <Icon name="pen" size={28} color={colors.primary} />
                    <AppText variant="body" color="textSecondary" style={styles.handText}>
                      Check the details, then hand this device to the customer. They will review and sign on the
                      screen.
                    </AppText>
                  </View>
                  <AppButton title="Hand to customer to sign" icon="pen" onPress={goSign} />
                </>
              )}
            </Card>

            {submitError ? (
              <View style={[styles.errorBox, { backgroundColor: colors.dangerSoft, borderRadius: metrics.radius.md }]}>
                <Icon name="alert" size={18} color={colors.danger} />
                <AppText variant="caption" color="danger" style={styles.errorText}>
                  {submitError}
                </AppText>
              </View>
            ) : null}

            <AppButton
              style={styles.submit}
              title="Submit with signature"
              icon="check"
              disabled={!signed}
              loading={isLoading}
              onPress={onSubmit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  stepHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  stepGap: { marginTop: 24 },
  stepNo: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  gap: { marginTop: 14 },
  row: { flexDirection: 'row', gap: 10, marginTop: 14 },
  signedAt: { marginTop: 10 },
  hand: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  handText: { flex: 1, marginLeft: 12 },
  errorBox: { flexDirection: 'row', alignItems: 'center', padding: 12, marginTop: 16 },
  errorText: { marginLeft: 8, flex: 1 },
  submit: { marginTop: 20 },
});
