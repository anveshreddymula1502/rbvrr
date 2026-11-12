import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Button, HelperText } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';

import { useStudentLeaves, useWithdrawLeave } from '../hooks';
import { ApplyLeaveSheet } from './ApplyLeaveSheet';
import { LeaveCard } from './LeaveCard';

// Parent's Leave screen for the selected child: apply, and follow each request.
export function ParentLeaveView() {
  const { selected: child } = useSelectedChild();
  const leaves = useStudentLeaves(child.id);
  const withdraw = useWithdrawLeave(child.id);
  const [applying, setApplying] = useState(false);

  const body = leaves.isPending ? (
    <LoadingView />
  ) : leaves.isError ? (
    <ErrorView message="Could not load leave requests." onRetry={() => leaves.refetch()} />
  ) : leaves.data.length === 0 ? (
    <EmptyState
      icon="calendar-account-outline"
      message={`No leave requests for ${child.fullName} yet.`}
    />
  ) : (
    <>
      <SectionHeader title="Requests" />
      {leaves.data.map((leave) => (
        <LeaveCard key={leave.id} leave={leave}>
          {leave.status === 'pending' ? (
            <Button
              mode="outlined"
              compact
              style={styles.withdraw}
              onPress={() => withdraw.mutate(leave.id)}
              loading={withdraw.isPending && withdraw.variables === leave.id}
              disabled={withdraw.isPending}
            >
              Withdraw
            </Button>
          ) : null}
        </LeaveCard>
      ))}
      {withdraw.isError ? (
        <HelperText type="error">Could not withdraw. Please try again.</HelperText>
      ) : null}
    </>
  );

  return (
    <Screen refreshing={leaves.isRefetching} onRefresh={() => leaves.refetch()}>
      <Button mode="contained" icon="calendar-plus" onPress={() => setApplying(true)}>
        Apply for leave
      </Button>
      {body}
      <ApplyLeaveSheet
        visible={applying}
        studentId={child.id}
        childName={child.fullName}
        onDismiss={() => setApplying(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  withdraw: { alignSelf: 'flex-start', marginTop: 4 },
});
