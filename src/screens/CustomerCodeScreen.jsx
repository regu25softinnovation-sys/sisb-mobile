import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import TextField from '../components/TextField';
import Icon from '../components/Icon';
import { useTheme } from '../theme/useTheme';
import { useLookupSigningCodeMutation } from '../services/api/customerSignApi';
import { getErrorMessage } from '../services/api/baseQuery';

// "k7m2-9qxd" / "K7M2 9QXD" -> "K7M29QXD"
const normalize = (v) => v.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

/** Customer enters the code the cashier's screen is showing. No login needed. */
export default function CustomerCodeScreen({ navigation }) {
  const { colors, metrics } = useTheme();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [lookup, { isLoading }] = useLookupSigningCodeMutation();

  const onContinue = async () => {
    const code = normalize(value);
    if (code.length !== 8) return setError('The code has 8 letters/numbers.');
    setError('');
    try {
      const info = await lookup(code).unwrap();
      navigation.navigate('CustomerSign', { code, info });
    } catch (e) {
      setError(getErrorMessage(e, 'Code not found. Check it and try again.'));
    }
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { padding: metrics.spacing.xl }]}
        >
          <View style={styles.column}>
            <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
              <Icon name="pen" size={30} color={colors.primary} />
            </View>
            <AppText variant="h1" style={styles.center}>
              Customer signing
            </AppText>
            <AppText variant="body" color="textSecondary" style={[styles.center, styles.sub]}>
              Enter the code shown on the cashier's screen.
            </AppText>

            <TextField
              label="Signing code"
              icon="key"
              placeholder="e.g. K7M2 9QXD"
              value={value}
              onChangeText={(t) => {
                setValue(t.toUpperCase());
                if (error) setError('');
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={12}
              returnKeyType="go"
              onSubmitEditing={onContinue}
              autoFocus
            />

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.dangerSoft, borderRadius: metrics.radius.md }]}>
                <Icon name="alert" size={18} color={colors.danger} />
                <AppText variant="caption" color="danger" style={styles.errorText}>
                  {error}
                </AppText>
              </View>
            ) : null}

            <AppButton style={styles.cta} title="Continue" onPress={onContinue} loading={isLoading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center' },
  column: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  badge: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 16 },
  center: { textAlign: 'center' },
  sub: { marginTop: 6, marginBottom: 24 },
  errorBox: { flexDirection: 'row', alignItems: 'center', padding: 12, marginTop: 16 },
  errorText: { marginLeft: 8, flex: 1 },
  cta: { marginTop: 24 },
});
