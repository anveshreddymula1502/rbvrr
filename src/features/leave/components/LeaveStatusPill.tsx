import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { attendanceColors } from '@/theme';

import type { LeaveStatus } from '../api';

export const LEAVE_STATUS_LABELS: Record<LeaveStatus, string> = {
  pending: 'Waiting for approval',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

export function LeaveStatusPill({ status }: { status: LeaveStatus }) {
  const { colors } = useTheme();
  const look = {
    pending: { fill: colors.primaryContainer, text: colors.primary },
    approved: attendanceColors.present,
    rejected: { fill: colors.errorContainer, text: colors.error },
    withdrawn: { fill: colors.surfaceVariant, text: colors.onSurfaceVariant },
  }[status];
  return (
    <View style={[styles.pill, { backgroundColor: look.fill }]}>
      <Text variant="labelMedium" style={[styles.text, { color: look.text }]}>
        {LEAVE_STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  text: { fontWeight: '600' },
});
