import React, { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import BusinessLogo from '../components/BusinessLogo';
import Icon from '../components/Icon';
import SubmissionRow from '../components/SubmissionRow';
import { useTheme } from '../theme/useTheme';
import { selectBusiness, selectPostCheck, selectUser } from '../store/authSlice';
import { resetDraft } from '../store/draftSlice';
import { useGetSubmissionsQuery } from '../services/api/submissionsApi';
import { formatMoney, isToday } from '../utils/format';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

function Notice({ icon, text }) {
  const { colors, metrics } = useTheme();
  return (
    <View style={[styles.notice, { backgroundColor: colors.accentSoft, borderRadius: metrics.radius.md }]}>
      <Icon name={icon} size={20} color={colors.warning} />
      <AppText variant="bodyMedium" style={styles.noticeText}>
        {text}
      </AppText>
    </View>
  );
}

function Stat({ icon, label, value }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.half}>
      <Icon name={icon} size={22} color={colors.primary} />
      <AppText variant="overline" color="textMuted" style={styles.statLabel}>
        {label}
      </AppText>
      <AppText variant="h3" numberOfLines={1}>
        {value}
      </AppText>
    </Card>
  );
}

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { colors, metrics } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useSelector(selectUser);
  const business = useSelector(selectBusiness);
  const postCheck = useSelector(selectPostCheck);

  const { data, isFetching, refetch } = useGetSubmissionsQuery({ page: 1, pageSize: 100 });

  const today = useMemo(() => {
    const items = (data?.items ?? []).filter((s) => isToday(s.submittedAtUtc));
    return { count: items.length, total: items.reduce((sum, s) => sum + Number(s.amount), 0) };
  }, [data]);

  const startNew = () => {
    dispatch(resetDraft());
    navigation.navigate('NewSubmission');
  };

  return (
    <Screen edges={['left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.primary} />}
      >
        <View style={[styles.hero, { backgroundColor: colors.heroStart, paddingTop: insets.top + 20 }]}>
          <View style={styles.heroTop}>
            <View style={styles.flex}>
              <AppText variant="caption" color="#FFFFFFB3">
                {greeting()}
              </AppText>
              <AppText variant="h1" color="#FFFFFF" numberOfLines={2} style={styles.heroName}>
                {user?.name ?? 'Cashier'}
              </AppText>
              <View style={styles.rolePill}>
                <AppText variant="overline" color="#FFFFFF">
                  {user?.designation ?? '—'} · {user?.outletName ?? '—'}
                </AppText>
              </View>
            </View>
            <BusinessLogo base64={business?.businessLogo} size={64} />
          </View>
          <AppText variant="bodyMedium" color="#FFFFFFD9" numberOfLines={2} style={styles.heroBiz}>
            {business?.businessName}
          </AppText>
        </View>

        <View style={[styles.body, { padding: metrics.spacing.lg }]}>
          {postCheck?.changePassword ? <Notice icon="key" text="Your password must be changed." /> : null}
          {postCheck?.newFinancialYear ? <Notice icon="calendar" text="A new financial year has started." /> : null}

          <Card style={styles.cta}>
            <View style={styles.ctaHead}>
              <View style={[styles.ctaIcon, { backgroundColor: colors.primarySoft }]}>
                <Icon name="pen" size={22} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="h3">New signed transaction</AppText>
                <AppText variant="caption" color="textSecondary">
                  Enter the details, then let the customer sign on this device.
                </AppText>
              </View>
            </View>
            <AppButton title="Start" icon="plus" onPress={startNew} style={styles.ctaBtn} />
          </Card>

          <View style={styles.row}>
            <Stat icon="check-circle" label="SIGNED TODAY" value={String(today.count)} />
            <Stat icon="id-card" label="TOTAL TODAY" value={formatMoney(today.total)} />
          </View>

          <View style={styles.sectionHead}>
            <AppText variant="h3">Recent</AppText>
            <AppText variant="bodyMedium" color="primary" onPress={() => navigation.navigate('Submissions')}>
              See all
            </AppText>
          </View>

          {(data?.items ?? []).slice(0, 3).map((item) => (
            <View key={item.id} style={styles.rowGap}>
              <SubmissionRow item={item} onPress={() => navigation.navigate('SubmissionDetail', { id: item.id })} />
            </View>
          ))}
          {data && data.items.length === 0 ? (
            <AppText variant="body" color="textMuted" style={styles.empty}>
              No submissions yet.
            </AppText>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: 32 },
  hero: { paddingBottom: 28, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroName: { marginTop: 2 },
  rolePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroBiz: { marginTop: 16 },
  body: { marginTop: 4 },
  notice: { flexDirection: 'row', alignItems: 'center', padding: 14, marginTop: 8 },
  noticeText: { marginLeft: 10, flex: 1 },
  cta: { marginTop: 8 },
  ctaHead: { flexDirection: 'row', alignItems: 'center' },
  ctaIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  ctaBtn: { marginTop: 16 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  half: { flex: 1 },
  statLabel: { marginTop: 12, marginBottom: 2 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 8 },
  rowGap: { marginTop: 10 },
  empty: { marginTop: 8 },
});
