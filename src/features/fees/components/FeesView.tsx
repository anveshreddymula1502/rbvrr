import { router } from 'expo-router';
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
import { ClaimNotices } from './ClaimNotices';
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
  const pendingTerms = (fees.data?.claims ?? [])
    .filter((c) => c.status === 'pending')
    .map((c) => c.term);
  // Online payment needs the school's UPI ID, and nothing already waiting for those terms.
  const canPayOnline =
    !!fees.school?.upi_id &&
    !!statement?.toPay &&
    !statement.toPay.terms.some((t) => pendingTerms.includes(t));

  return (
    <Screen refreshing={fees.isRefetching} onRefresh={() => fees.refetch()}>
      <ChildSwitcher />
      {fees.isError ? (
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
          <ClaimNotices claims={fees.data.claims} />
          <FeeSummary
            statement={statement}
            onPay={
              canPayOnline
                ? () =>
                    router.push({
                      pathname: '/parent/pay',
                      params: { term: statement.toPay!.terms[0] },
                    })
                : undefined
            }
          />

          <SectionHeader title={fees.academicYear ?? 'This year'} />
          <TermList terms={statement.terms} pendingTerms={pendingTerms} />

          {fees.data.payments.length > 0 ? (
            <>
              <SectionHeader title="Receipts" />
              <ReceiptList payments={fees.data.payments} />
            </>
          ) : null}

          <Text variant="bodySmall" style={[styles.note, { color: colors.onSurfaceVariant }]}>
            {canPayOnline || pendingTerms.length
              ? 'You can also pay at the school office.'
              : 'Pay at the school office.'}
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { textAlign: 'center', marginTop: 8 },
});
