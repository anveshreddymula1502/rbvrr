import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';

import type { LeaveRequest } from '../api';
import { rangeText } from '../days';
import { LeaveStatusPill } from './LeaveStatusPill';

type Props = {
  leave: LeaveRequest;
  // Who it is for, on the teacher side (parents see one child at a time).
  showStudent?: boolean;
  // Buttons under the details (Withdraw, Approve / Reject).
  children?: ReactNode;
};

// One leave request: dates, reason, status, the teacher's note and cancelled days.
export function LeaveCard({ leave, showStudent = false, children }: Props) {
  const { colors } = useTheme();
  const muted = { color: colors.onSurfaceVariant };
  return (
    <Panel style={styles.panel}>
      {showStudent ? (
        <Text variant="titleSmall" style={styles.bold}>
          {leave.studentName} · {leave.className}
          {leave.rollNo ? ` · Roll ${leave.rollNo}` : ''}
        </Text>
      ) : null}
      <Text variant={showStudent ? 'bodyMedium' : 'titleSmall'} style={!showStudent && styles.bold}>
        {rangeText(leave.fromDate, leave.toDate)}
      </Text>
      <Text variant="bodyMedium">{leave.reason}</Text>
      <View style={styles.row}>
        <LeaveStatusPill status={leave.status} />
      </View>
      {leave.decisionNote ? (
        <Text variant="bodySmall" style={muted}>
          Class teacher: {leave.decisionNote}
        </Text>
      ) : null}
      {leave.cancelledDates.length > 0 ? (
        <Text variant="bodySmall" style={muted}>
          Cancelled by the class teacher for{' '}
          {leave.cancelledDates.map((d) => rangeText(d, d)).join(', ')} (came to school)
        </Text>
      ) : null}
      {children}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 6 },
  bold: { fontWeight: '600' },
  row: { flexDirection: 'row' },
});
