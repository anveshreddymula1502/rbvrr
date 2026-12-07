import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { attendanceColors } from '@/theme';

import type { MarksStatus } from '../api';

export const MARKS_STATUS_LABELS: Record<MarksStatus, string> = {
  draft: 'Draft',
  submitted: 'Waiting for approval',
  approved: 'Approved',
  returned: 'Sent back',
};

export function MarksStatusPill({ status }: { status: MarksStatus }) {
  const { colors } = useTheme();
  const look = {
    draft: { fill: colors.surfaceVariant, text: colors.onSurfaceVariant },
    submitted: { fill: colors.primaryContainer, text: colors.primary },
    approved: attendanceColors.present,
    returned: { fill: colors.errorContainer, text: colors.error },
  }[status];
  return (
    <View style={[styles.pill, { backgroundColor: look.fill }]}>
      {status === 'approved' ? <Icon source="lock" size={12} color={look.text} /> : null}
      <Text variant="labelMedium" style={[styles.text, { color: look.text }]}>
        {MARKS_STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  text: { fontWeight: '600' },
});
