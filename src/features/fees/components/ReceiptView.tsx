import { format } from 'date-fns';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { InfoRow } from '@/components/InfoRow';
import { LoadingView } from '@/components/LoadingView';
import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';
import { useSchool } from '@/features/school/hooks';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS, PAYMENT_MODE_LABELS } from '../api';
import { useReceipt } from '../hooks';

// A digital copy of one fee receipt.
export function ReceiptView({ id }: { id: string }) {
  const { colors } = useTheme();
  const receipt = useReceipt(id);
  const { data: school } = useSchool();

  if (receipt.isPending) return <LoadingView />;
  if (receipt.isError) {
    return <ErrorView message="Could not load this receipt." onRetry={() => receipt.refetch()} />;
  }
  if (!receipt.data) {
    return <EmptyState icon="receipt" message="This receipt is no longer available." />;
  }

  const r = receipt.data;
  const rows = [
    { label: 'Receipt no.', value: r.receiptNo },
    { label: 'Student', value: r.studentName },
    { label: 'Admission no.', value: r.admissionNo },
    { label: 'Class', value: r.className },
    { label: 'For', value: `${r.term} · ${FEE_TYPE_LABELS[r.type]} (${r.academicYear})` },
    { label: 'Paid by', value: PAYMENT_MODE_LABELS[r.mode] },
    ...(r.receivedBy ? [{ label: 'Received by', value: r.receivedBy }] : []),
    ...(r.note ? [{ label: 'Note', value: r.note }] : []),
  ];

  return (
    <Screen>
      <Panel style={styles.panel}>
        <View style={styles.top}>
          <Icon source="check-decagram" size={36} color={colors.primary} />
          <Text variant="labelMedium" style={[styles.overline, { color: colors.onSurfaceVariant }]}>
            FEE RECEIPT
          </Text>
          {school ? (
            <Text variant="bodySmall" style={[styles.center, { color: colors.onSurfaceVariant }]}>
              {school.name}
            </Text>
          ) : null}
          <Text variant="headlineMedium" style={styles.amount}>
            {formatRupees(r.amount)}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            Paid on {format(parseDate(r.paidOn), 'd MMMM yyyy')}
          </Text>
        </View>
        {rows.map((row) => (
          <Fragment key={row.label}>
            <Divider />
            <InfoRow label={row.label} value={row.value} />
          </Fragment>
        ))}
      </Panel>
      <Text variant="bodySmall" style={[styles.center, { color: colors.onSurfaceVariant }]}>
        Digital copy of the receipt issued by the school office.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 8 },
  top: { alignItems: 'center', gap: 4, paddingVertical: 12 },
  overline: { letterSpacing: 0.8, fontWeight: '600', marginTop: 4 },
  center: { textAlign: 'center' },
  amount: { fontWeight: '700', marginTop: 8 },
});
