import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import TextField from '../components/TextField';
import BusinessLogo from '../components/BusinessLogo';
import Icon from '../components/Icon';
import { useTheme } from '../theme/useTheme';
import {
  useValidateAlphaCodeMutation,
  useValidateUsernameMutation,
  useLoginMutation,
} from '../services/api/authApi';
import { getErrorMessage } from '../services/api/baseQuery';

const STEPS = ['alpha', 'username', 'password'];

function StepDots({ index }) {
  const { colors } = useTheme();
  return (
    <View style={styles.dots}>
      {STEPS.map((s, i) => (
        <View
          key={s}
          style={[
            styles.dot,
            { backgroundColor: i <= index ? colors.primary : colors.border, width: i === index ? 28 : 8 },
          ]}
        />
      ))}
    </View>
  );
}

export default function LoginScreen({ navigation }) {
  const { colors, metrics } = useTheme();

  const [step, setStep] = useState('alpha');
  const [alphaCode, setAlphaCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [business, setBusiness] = useState(null);
  const [error, setError] = useState('');

  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  const [validateAlphaCode, { isLoading: checkingAlpha }] = useValidateAlphaCodeMutation();
  const [validateUsername, { isLoading: checkingUser }] = useValidateUsernameMutation();
  const [login, { isLoading: loggingIn }] = useLoginMutation();

  const stepIndex = STEPS.indexOf(step);

  const onAlpha = async () => {
    const code = alphaCode.trim();
    if (!code) return setError('Enter your alpha code.');
    setError('');
    try {
      const res = await validateAlphaCode(code).unwrap();
      setBusiness(res);
      setStep('username');
      setTimeout(() => usernameRef.current?.focus(), 250);
    } catch (e) {
      setError(getErrorMessage(e, 'Invalid alpha code.'));
    }
  };

  const onUsername = async () => {
    const name = username.trim();
    if (!name) return setError('Enter your username.');
    setError('');
    try {
      await validateUsername({ username: name, alphaCode: alphaCode.trim() }).unwrap();
      setStep('password');
      setTimeout(() => passwordRef.current?.focus(), 250);
    } catch (e) {
      setError(getErrorMessage(e, 'Username not found.'));
    }
  };

  const onLogin = async () => {
    if (!password) return setError('Enter your password.');
    setError('');
    try {
      await login({ alphacode: alphaCode.trim(), username: username.trim(), password }).unwrap();
      // Success: auth state flips and RootNavigator shows the Main tabs.
    } catch (e) {
      setError(getErrorMessage(e, 'Login failed.'));
    }
  };

  const goBack = () => {
    setError('');
    if (step === 'password') {
      setPassword('');
      setStep('username');
    } else if (step === 'username') {
      setUsername('');
      setBusiness(null);
      setStep('alpha');
    }
  };

  const primary = {
    alpha: { title: 'Continue', onPress: onAlpha, loading: checkingAlpha },
    username: { title: 'Continue', onPress: onUsername, loading: checkingUser },
    password: { title: 'Sign in', onPress: onLogin, loading: loggingIn },
  }[step];

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { padding: metrics.spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.column}>
            <View style={styles.header}>
              {business ? (
                <BusinessLogo base64={business.businessLogo} size={84} />
              ) : (
                <View style={[styles.brand, { backgroundColor: colors.primary, borderRadius: metrics.radius.xl }]}>
                  <Icon name="shield" size={38} color={colors.onPrimary} />
                </View>
              )}
              <AppText variant="h1" style={styles.title}>
                {business ? business.callingName : 'Welcome back'}
              </AppText>
              <AppText variant="body" color="textSecondary" style={styles.subtitle}>
                {business ? business.businessName : 'Cashier sign in'}
              </AppText>
            </View>

            <StepDots index={stepIndex} />

            {step === 'alpha' && (
              <TextField
                label="Alpha code"
                icon="key"
                placeholder="e.g. 1007"
                value={alphaCode}
                onChangeText={setAlphaCode}
                keyboardType="number-pad"
                returnKeyType="next"
                onSubmitEditing={onAlpha}
                autoFocus
              />
            )}

            {step !== 'alpha' && (
              <TextField
                ref={usernameRef}
                label="Username"
                icon="user"
                placeholder="Enter your username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                editable={step === 'username'}
                returnKeyType="next"
                onSubmitEditing={onUsername}
              />
            )}

            {step === 'password' && (
              <TextField
                ref={passwordRef}
                style={styles.gap}
                label="Password"
                icon="lock"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secure
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="go"
                onSubmitEditing={onLogin}
              />
            )}

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.dangerSoft, borderRadius: metrics.radius.md }]}>
                <Icon name="alert" size={18} color={colors.danger} />
                <AppText variant="caption" color="danger" style={styles.errorText}>
                  {error}
                </AppText>
              </View>
            ) : null}

            <AppButton style={styles.cta} title={primary.title} onPress={primary.onPress} loading={primary.loading} />

            {step !== 'alpha' && (
              <Pressable onPress={goBack} hitSlop={metrics.hitSlop} style={styles.back}>
                <Icon name="arrow-back" size={16} color={colors.textSecondary} />
                <AppText variant="bodyMedium" color="textSecondary" style={styles.backText}>
                  {step === 'username' ? 'Change company' : 'Change username'}
                </AppText>
              </Pressable>
            )}

            {step === 'alpha' && (
              <Pressable onPress={() => navigation.navigate('CustomerCode')} hitSlop={metrics.hitSlop} style={styles.back}>
                <Icon name="pen" size={16} color={colors.primary} />
                <AppText variant="bodyMedium" color="primary" style={styles.backText}>
                  I'm a customer – sign here
                </AppText>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center' },
  // Keeps the form a sensible width on tablets.
  column: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  header: { alignItems: 'center', marginBottom: 24 },
  brand: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 18, textAlign: 'center' },
  subtitle: { marginTop: 6, textAlign: 'center', paddingHorizontal: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 },
  gap: { marginTop: 16 },
  errorBox: { flexDirection: 'row', alignItems: 'center', padding: 12, marginTop: 16 },
  errorText: { marginLeft: 8, flex: 1 },
  cta: { marginTop: 24 },
  back: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  backText: { marginLeft: 6 },
});
