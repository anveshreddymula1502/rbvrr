import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';

import type { HomeSummary } from '../api';

// Today's attendance for the selected child: an icon in a soft circle and one line of text.
export function AttendanceToday({ status }: { status: HomeSummary['attendance'] }) {
  const { colors } = useTheme();
  const look = {
    present: {
      icon: 'check',
      color: colors.primary,
      soft: colors.primaryContainer,
      label: 'Present today',
    },
    absent: {
      icon: 'close',
      color: colors.error,
      soft: colors.errorContainer,
      label: 'Absent today',
    },
    leave: {
      icon: 'calendar-remove-outline',
      color: colors.secondary,
      soft: colors.surfaceVariant,
      label: 'On leave today',
    },
    none: {
      icon: 'clock-outline',
      color: colors.onSurfaceVariant,
      soft: colors.surfaceVariant,
      label: 'Attendance not marked yet',
    },
  }[status ?? 'none'];

  return (
    <Panel style={styles.row}>
      <View style={[styles.circle, { backgroundColor: look.soft }]}>
        <Icon source={look.icon} size={20} color={look.color} />
      </View>
      <Text variant="titleSmall" style={styles.label}>
        {look.label}
      </Text>
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '600' },
});
