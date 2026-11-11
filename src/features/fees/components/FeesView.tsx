import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { today } from '@/lib/dates';

import { useFees } from '../hooks';
import { buildStatement } from '../statement';
import { FeeSummary } from './FeeSummary';
import { ReceiptList } from './ReceiptList';
import { TermList } from './TermList';

// The selected child's fees: what to pay and by when, each term, and receipts.
export function FeesView() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const fees = useFees(selected);

  const statement = useMemo(
    () => (fees.data ? buildStatement(fees.data.items, fees.data.payments, today()) : null),
    [fees.data],
  );

  return (
    <Screen refreshing={fees.isRefetching} onRefresh={() => fees.refetch()}>
      <ChildSwitcher />
      {fees.isError || fees.schoolError ? (
        <ErrorView message="Could not load fees." onRetry={() => fees.refetch()} />
      ) : !statement || !fees.data ? (
        <LoadingView />
      ) : statement.total === 0 ? (
        <EmptyState
          icon="wallet-outline"
          message={`No fees have been added for ${selected.className} for ${fees.academicYear} yet.`}
        />
      ) : (
        <>
          <FeeSummary statement={statement} />

          <SectionHeader title={fees.academicYear ?? 'This year'} />
          <TermList terms={statement.terms} />

          {fees.data.payments.length > 0 ? (
            <>
              <SectionHeader title="Receipts" />
              <ReceiptList payments={fees.data.payments} />
            </>
          ) : null}

          <Text variant="bodySmall" style={[styles.note, { color: colors.onSurfaceVariant }]}>
            Pay at the school office.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { textAlign: 'center', marginTop: 8 },
});
