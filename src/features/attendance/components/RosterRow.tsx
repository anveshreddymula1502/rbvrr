import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme, type MD3Theme } from 'react-native-paper';

import type { AttendanceStatus, RosterStudent } from '../api';

export const STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: 'Present',
  absent: 'Absent',
  leave: 'Leave',
};

export function statusColors(status: AttendanceStatus, colors: MD3Theme['colors']) {
  return {
    present: { text: colors.primary, fill: colors.primaryContainer },
    absent: { text: colors.error, fill: colors.errorContainer },
    leave: { text: colors.secondary, fill: colors.surfaceVariant },
  }[status];
}

type Props = {
  student: RosterStudent;
  status: AttendanceStatus;
  disabled: boolean;
  onTap: (id: string) => void;
  onLongPress: (id: string) => void;
};

// One student in the register: roll number, name and a status pill.
// Tap switches Present/Absent, long-press marks Leave.
export function RosterRow({ student, status, disabled, onTap, onLongPress }: Props) {
  const { colors } = useTheme();
  const look = statusColors(status, colors);
  const absent = status === 'absent';

  return (
    <Pressable
      onPress={() => onTap(student.id)}
      onLongPress={() => onLongPress(student.id)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`Roll ${student.rollNo ?? 'none'}, ${student.fullName}, ${STATUS_LABELS[status]}`}
      accessibilityHint="Tap to switch between present and absent"
      accessibilityActions={[{ name: 'longpress', label: 'Mark on leave' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'longpress') onLongPress(student.id);
      }}
      style={({ pressed }) => [
        styles.row,
        absent && { backgroundColor: colors.errorContainer },
        pressed && { backgroundColor: colors.surfaceVariant },
      ]}
    >
      <Text variant="labelLarge" style={[styles.roll, { color: colors.onSurfaceVariant }]}>
        {student.rollNo ?? '–'}
      </Text>
      <Text variant="bodyLarge" style={styles.name} numberOfLines={1}>
        {student.fullName}
      </Text>
      <View style={[styles.pill, { backgroundColor: look.fill }]}>
        <Text variant="labelMedium" style={[styles.pillText, { color: look.text }]}>
          {STATUS_LABELS[status]}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  roll: { width: 28, textAlign: 'right' },
  name: { flex: 1 },
  pill: { minWidth: 72, alignItems: 'center', borderRadius: 14, paddingVertical: 4 },
  pillText: { fontWeight: '600' },
});
