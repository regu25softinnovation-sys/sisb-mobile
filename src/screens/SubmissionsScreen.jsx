import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useDispatch } from 'react-redux';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import SubmissionRow from '../components/SubmissionRow';
import { useTheme } from '../theme/useTheme';
import { resetDraft } from '../store/draftSlice';
import { useGetSubmissionsQuery } from '../services/api/submissionsApi';
import { getErrorMessage } from '../services/api/baseQuery';

export default function SubmissionsScreen({ navigation }) {
  const dispatch = useDispatch();
  const { colors, metrics } = useTheme();
  const { data, isLoading, isFetching, error, refetch } = useGetSubmissionsQuery({ page: 1, pageSize: 50 });

  const startNew = () => {
    dispatch(resetDraft());
    navigation.navigate('NewSubmission');
  };

  return (
    <Screen>
      <View style={[styles.header, { paddingHorizontal: metrics.spacing.lg }]}>
        <View>
          <AppText variant="h1">Submissions</AppText>
          <AppText variant="caption" color="textSecondary">
            {data ? `${data.totalCount} total · showing latest ${data.items.length}` : ' '}
          </AppText>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : error && !data ? (
        <View style={styles.center}>
          <AppText variant="body" color="danger" style={styles.msg}>
            {getErrorMessage(error)}
          </AppText>
          <AppButton title="Try again" variant="secondary" onPress={refetch} />
        </View>
      ) : (
        <FlatList
          data={data?.items ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: metrics.spacing.lg, paddingTop: 8, flexGrow: 1 }}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.primary} />}
          renderItem={({ item }) => (
            <SubmissionRow item={item} onPress={() => navigation.navigate('SubmissionDetail', { id: item.id })} />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <AppText variant="h3" style={styles.msg}>
                No submissions yet
              </AppText>
              <AppText variant="body" color="textSecondary" style={styles.msg}>
                Signed transactions will appear here.
              </AppText>
              <AppButton title="New submission" icon="plus" onPress={startNew} />
            </View>
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 12, paddingBottom: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  msg: { textAlign: 'center', marginBottom: 12 },
  sep: { height: 10 },
});
