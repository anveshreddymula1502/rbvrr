import { format } from 'date-fns';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';

import type { HomeSummary } from '../api';

// Today's attendance for the selected child, in the same icon-and-two-lines style as the
// other Home cards; the icon colour shows the status at a glance. Opens the full
// attendance calendar.
export function AttendanceToday({ status }: { status: HomeSummary['attendance'] }) {
  const { colors } = useTheme();
  const look = {
    present: {
      icon: 'calendar-check',
      color: colors.primary,
      soft: colors.primaryContainer,
      label: 'Present today',
    },
    absent: {
      icon: 'calendar-remove',
      color: colors.error,
      soft: colors.errorContainer,
      label: 'Absent today',
    },
    leave: {
      icon: 'calendar-minus',
      color: colors.secondary,
      soft: colors.surfaceVariant,
      label: 'On leave today',
    },
    none: {
      icon: 'calendar-clock',
      color: colors.onSurfaceVariant,
      soft: colors.surfaceVariant,
      label: 'Attendance not marked yet',
    },
  }[status ?? 'none'];

  return (
    <Panel
      style={styles.row}
      onPress={() => router.navigate('/parent/attendance')}
      accessibilityLabel={`${look.label}. See attendance`}
    >
      <View style={[styles.iconBox, { backgroundColor: look.soft }]}>
        <Icon source={look.icon} size={20} color={look.color} />
      </View>
      <View style={styles.text}>
        <Text variant="titleSmall" style={[styles.label, status && { color: look.color }]}>
          {look.label}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          Attendance · {format(new Date(), 'EEE, d MMM')}
        </Text>
      </View>
      <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  label: { fontWeight: '600' },
});
