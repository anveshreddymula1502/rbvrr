import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { AttendanceStatus, RosterStudent } from '../api';

type Props = {
  student: RosterStudent;
  status: AttendanceStatus;
  disabled: boolean;
  onMark: (id: string, status: AttendanceStatus) => void;
};

// One student in the register: roll number, name, and P / A buttons (the chosen one is
// filled). A day saved earlier with Leave shows "On leave" until P or A is chosen.
export function RosterRow({ student, status, disabled, onMark }: Props) {
  const { colors } = useTheme();
  const options = [
    { value: 'present', letter: 'P', word: 'Present', color: colors.primary, on: colors.onPrimary },
    { value: 'absent', letter: 'A', word: 'Absent', color: colors.error, on: colors.onError },
  ] as const;

  return (
    <View style={[styles.row, status === 'absent' && { backgroundColor: colors.errorContainer }]}>
      <Text variant="labelLarge" style={[styles.roll, { color: colors.onSurfaceVariant }]}>
        {student.rollNo ?? '–'}
      </Text>
      <View style={styles.name}>
        <Text variant="bodyLarge" numberOfLines={1}>
          {student.fullName}
        </Text>
        {status === 'leave' ? (
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
            On leave
          </Text>
        ) : null}
      </View>
      {options.map((option) => {
        const chosen = status === option.value;
        // When locked, the choice that was not made fades out.
        const idle = disabled && !chosen ? colors.outlineVariant : null;
        return (
          <Pressable
            key={option.value}
            onPress={() => onMark(student.id, option.value)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen, disabled }}
            accessibilityLabel={`${option.word}, ${student.fullName}`}
            hitSlop={4}
            style={[
              styles.button,
              { borderColor: chosen ? option.color : (idle ?? colors.outline) },
              chosen && { backgroundColor: option.color },
            ]}
          >
            <Text
              variant="titleMedium"
              style={[
                styles.letter,
                { color: chosen ? option.on : (idle ?? colors.onSurfaceVariant) },
              ]}
            >
              {option.letter}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  roll: { width: 28, textAlign: 'right' },
  name: { flex: 1 },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: { fontWeight: '700' },
});
