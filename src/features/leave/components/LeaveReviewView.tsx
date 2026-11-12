import { addDays } from 'date-fns';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useTeachingClasses } from '@/features/teacher-home/hooks';
import { parseDate, toDateString, today } from '@/lib/dates';

import { useClassLeaves } from '../hooks';
import { DecideLeaveSheet, type Decision } from './DecideLeaveSheet';
import { LeaveCard } from './LeaveCard';

// Requests that ended more than this many days ago drop off the list.
const SHOW_DAYS_BACK = 30;

// The class teacher's leave requests: pending first (approve / reject), then decided.
export function LeaveReviewView() {
  const { colors } = useTheme();
  const classes = useTeachingClasses();
  const ownIds = (classes.data ?? []).filter((c) => c.isClassTeacher).map((c) => c.id);
  const since = toDateString(addDays(parseDate(today()), -SHOW_DAYS_BACK));
  const leaves = useClassLeaves(ownIds, since);
  const [decision, setDecision] = useState<Decision>(null);

  if (classes.isPending || (ownIds.length > 0 && leaves.isPending)) return <LoadingView />;
  if (classes.isError || leaves.isError) {
    return (
      <ErrorView
        message="Could not load leave requests."
        onRetry={() => (classes.isError ? classes.refetch() : leaves.refetch())}
      />
    );
  }
  if (ownIds.length === 0) {
    return (
      <EmptyState
        icon="calendar-account-outline"
        message="Leave requests go to the class teacher. You are not class teacher of any class."
      />
    );
  }

  const all = leaves.data ?? [];
  const pending = all
    .filter((l) => l.status === 'pending')
    .sort((a, b) => a.fromDate.localeCompare(b.fromDate));
  const decided = all.filter((l) => l.status !== 'pending');

  return (
    <Screen refreshing={leaves.isRefetching} onRefresh={() => leaves.refetch()}>
      <SectionHeader title={`Waiting for you (${pending.length})`} />
      {pending.length === 0 ? (
        <EmptyState icon="check-all" message="No leave requests waiting." />
      ) : (
        pending.map((leave) => (
          <LeaveCard key={leave.id} leave={leave} showStudent>
            <View style={styles.buttons}>
              <Button
                mode="outlined"
                textColor={colors.error}
                style={styles.grow}
                onPress={() => setDecision({ leave, approve: false })}
              >
                Reject
              </Button>
              <Button
                mode="contained"
                style={styles.grow}
                onPress={() => setDecision({ leave, approve: true })}
              >
                Approve
              </Button>
            </View>
          </LeaveCard>
        ))
      )}

      {decided.length > 0 ? (
        <>
          <SectionHeader title="Decided" />
          {decided.map((leave) => (
            <LeaveCard key={leave.id} leave={leave} showStudent />
          ))}
        </>
      ) : null}

      <DecideLeaveSheet decision={decision} onDismiss={() => setDecision(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: 12, marginTop: 4 },
  grow: { flex: 1 },
});
