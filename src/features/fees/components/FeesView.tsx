import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { DateBadge } from '@/components/DateBadge';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { ListCard } from '@/components/ListCard';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { today } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS, PAYMENT_MODE_LABELS } from '../api';
import { useFees } from '../hooks';
import { buildStatement } from '../statement';
import { FeeSummary } from './FeeSummary';
import { TermCard } from './TermCard';

// The selected child's fees for the year: summary, items by term, and payments made.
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
          {statement.terms.map((t) => (
            <TermCard key={t.term} term={t.term} lines={t.lines} />
          ))}

          <SectionHeader title="Payments" />
          {fees.data.payments.length === 0 ? (
            <EmptyState icon="receipt" message="No payments recorded yet." />
          ) : (
            fees.data.payments.map((p) => (
              <ListCard
                key={p.id}
                title={formatRupees(p.amount)}
                subtitle={`${p.term} · ${FEE_TYPE_LABELS[p.type]}`}
                meta={`${p.receiptNo} · ${PAYMENT_MODE_LABELS[p.mode]}`}
                left={<DateBadge date={p.paidOn} />}
                right={<Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />}
                onPress={() => router.push(`/parent/receipt/${p.id}`)}
              />
            ))
          )}

          <Text variant="bodySmall" style={[styles.note, { color: colors.onSurfaceVariant }]}>
            To pay fees, please visit the school office. Payments appear here once recorded.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { textAlign: 'center', marginTop: 8 },
});
