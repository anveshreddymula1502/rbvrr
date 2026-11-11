import { StyleSheet } from 'react-native';
import { Card, Icon, Text, useTheme } from 'react-native-paper';

import type { HomeSummary } from '../api';

// Today's attendance for the selected child, as one coloured line.
export function AttendanceToday({ status }: { status: HomeSummary['attendance'] }) {
  const { colors } = useTheme();
  const look = {
    present: { icon: 'check-circle', color: colors.primary, label: 'Present today' },
    absent: { icon: 'close-circle', color: colors.error, label: 'Absent today' },
    leave: { icon: 'calendar-remove', color: colors.secondary, label: 'On leave today' },
    none: {
      icon: 'clock-outline',
      color: colors.onSurfaceVariant,
      label: 'Attendance not marked yet',
    },
  }[status ?? 'none'];

  return (
    <Card mode="contained">
      <Card.Content style={styles.row}>
        <Icon source={look.icon} size={28} color={look.color} />
        <Text variant="titleMedium" style={{ color: look.color }}>
          {look.label}
        </Text>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
