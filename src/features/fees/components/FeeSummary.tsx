import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS } from '../api';
import type { FeeStatement } from '../statement';

// The year at a glance: what is still to pay, how much is paid, and what comes next.
export function FeeSummary({ statement }: { statement: FeeStatement }) {
  const { colors } = useTheme();
  const { total, paid, outstanding, overdue, nextDue } = statement;
  const share = total > 0 ? Math.min(paid / total, 1) : 0; // how much of the year is paid

  if (total > 0 && outstanding === 0) {
    return (
      <Panel style={styles.allPaid}>
        <Icon source="check-circle" size={28} color={colors.primary} />
        <View>
          <Text variant="titleMedium" style={styles.bold}>
            All fees paid
          </Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {formatRupees(paid)} paid this year
          </Text>
        </View>
      </Panel>
    );
  }

  return (
    <Panel style={styles.panel}>
      <Text variant="labelMedium" style={{ color: colors.onSurfaceVariant }}>
        OUTSTANDING
      </Text>
      <Text
        variant="headlineMedium"
        style={[styles.bold, { color: overdue > 0 ? colors.error : colors.onSurface }]}
      >
        {formatRupees(outstanding)}
      </Text>
      <View
        style={[styles.bar, { backgroundColor: colors.surfaceVariant }]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }}
      >
        <View
          style={[styles.fill, { width: `${share * 100}%`, backgroundColor: colors.primary }]}
        />
      </View>
      <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
        {formatRupees(paid)} paid of {formatRupees(total)}
      </Text>
      {overdue > 0 ? (
        <Text variant="bodyMedium" style={[styles.next, { color: colors.error }]}>
          {formatRupees(overdue)} is overdue
        </Text>
      ) : nextDue ? (
        <Text variant="bodyMedium" style={styles.next}>
          Next due: {formatRupees(nextDue.balance)} · {nextDue.term}{' '}
          {FEE_TYPE_LABELS[nextDue.type].toLowerCase()} by{' '}
          {format(parseDate(nextDue.dueDate), 'd MMM')}
        </Text>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 6 },
  allPaid: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bold: { fontWeight: '700' },
  bar: { height: 6, borderRadius: 3, marginTop: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  next: { marginTop: 4 },
});
