import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, Text, TextInput, TouchableRipple, useTheme } from 'react-native-paper';

import type { RosterStudent } from '@/features/attendance/api';

import type { ParsedEntry } from '../entry';

type Props = {
  student: RosterStudent;
  text: string;
  entry: ParsedEntry;
  remarksMode: boolean; // Nursery to UKG: remarks instead of marks
  readOnly: boolean;
  onChange: (studentId: string, text: string) => void;
};

// One student on the marks sheet: roll number, name, the marks box and an AB (absent)
// button; or a remarks box for Nursery to UKG.
export const MarkRow = memo(function MarkRow({
  student,
  text,
  entry,
  remarksMode,
  readOnly,
  onChange,
}: Props) {
  const { colors } = useTheme();
  const absent = entry.kind === 'absent';
  const invalid = entry.kind === 'invalid';

  return (
    <View style={[styles.row, absent && { backgroundColor: colors.surfaceVariant }]}>
      <View style={styles.line}>
        <Text variant="labelLarge" style={[styles.roll, { color: colors.onSurfaceVariant }]}>
          {student.rollNo ?? '–'}
        </Text>
        <Text variant="bodyLarge" numberOfLines={1} style={styles.name}>
          {student.fullName}
        </Text>
        {remarksMode ? null : (
          <>
            <TextInput
              mode="outlined"
              dense
              value={absent ? 'AB' : text}
              onChangeText={(value) => onChange(student.id, value)}
              keyboardType="decimal-pad"
              maxLength={5}
              editable={!readOnly && !absent}
              error={invalid}
              accessibilityLabel={`Marks for ${student.fullName}`}
              style={styles.marks}
              contentStyle={styles.marksText}
            />
            <TouchableRipple
              onPress={() => onChange(student.id, absent ? '' : 'AB')}
              disabled={readOnly}
              accessibilityRole="button"
              accessibilityState={{ selected: absent, disabled: readOnly }}
              accessibilityLabel={`Absent, ${student.fullName}`}
              borderless
              style={[
                styles.ab,
                {
                  borderColor: absent ? colors.error : colors.outline,
                  backgroundColor: absent ? colors.error : 'transparent',
                  opacity: readOnly && !absent ? 0.4 : 1,
                },
              ]}
            >
              <Text
                variant="labelLarge"
                style={[
                  styles.abText,
                  { color: absent ? colors.onError : colors.onSurfaceVariant },
                ]}
              >
                AB
              </Text>
            </TouchableRipple>
          </>
        )}
      </View>
      {remarksMode ? (
        <TextInput
          mode="outlined"
          dense
          multiline
          value={text}
          onChangeText={(value) => onChange(student.id, value)}
          editable={!readOnly}
          error={invalid}
          placeholder="How is the child doing?"
          accessibilityLabel={`Remarks for ${student.fullName}`}
          maxLength={500}
        />
      ) : null}
      {invalid ? (
        <HelperText type="error" padding="none" style={styles.error}>
          {entry.message}
        </HelperText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, paddingVertical: 8, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  roll: { width: 24, textAlign: 'right' },
  name: { flex: 1 },
  marks: { width: 72 },
  marksText: { textAlign: 'center' },
  ab: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abText: { fontWeight: '700' },
  error: { textAlign: 'right' },
});
