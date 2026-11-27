import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Icon from '../components/Icon';
import ThemeSwitcher from '../components/ThemeSwitcher';
import BusinessLogo from '../components/BusinessLogo';
import { useTheme } from '../theme/useTheme';
import { logout, selectBusiness, selectUser } from '../store/authSlice';
import { api } from '../services/api/apiSlice';
import { ENV } from '../config/env';

export default function SettingsScreen() {
  const dispatch = useDispatch();
  const { colors, metrics } = useTheme();
  const user = useSelector(selectUser);
  const business = useSelector(selectBusiness);

  const onLogout = () => {
    dispatch(logout());
    dispatch(api.util.resetApiState()); // drop cached submissions of this cashier
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: metrics.spacing.lg }} showsVerticalScrollIndicator={false}>
        <View style={styles.column}>
          <AppText variant="h1" style={styles.title}>
            Settings
          </AppText>

          <Card style={styles.profile}>
            <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
              <Icon name="user" size={26} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="h3" numberOfLines={2}>
                {user?.name}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                @{user?.username} · {user?.designation} · {user?.outletName}
              </AppText>
            </View>
          </Card>

          <Card style={styles.section}>
            <AppText variant="h3">Appearance</AppText>
            <AppText variant="caption" color="textSecondary" style={styles.sub}>
              Choose light, dark, or follow your device.
            </AppText>
            <ThemeSwitcher />
          </Card>

          <Card style={styles.section}>
            <View style={styles.biz}>
              <BusinessLogo base64={business?.businessLogo} size={48} />
              <View style={[styles.flex, styles.bizText]}>
                <AppText variant="bodyStrong" numberOfLines={2}>
                  {business?.businessName}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {business?.callingName}
                </AppText>
              </View>
            </View>
            <AppText variant="caption" color="textMuted" style={styles.env}>
              {ENV.APP_ENV} · {ENV.API_URL}
            </AppText>
          </Card>

          <AppButton variant="danger" icon="logout" title="Sign out" onPress={onLogout} style={styles.section} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  title: { marginBottom: 16 },
  profile: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  section: { marginTop: 16 },
  sub: { marginTop: 2, marginBottom: 14 },
  biz: { flexDirection: 'row', alignItems: 'center' },
  bizText: { marginLeft: 12 },
  env: { marginTop: 12 },
});
