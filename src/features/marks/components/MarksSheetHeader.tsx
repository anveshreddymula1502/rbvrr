import { StyleSheet, View } from 'react-native';
import { HelperText, Icon, Text, TextInput, useTheme } from 'react-native-paper';

import type { MarksSheet } from '../sheetApi';
import { MarksStatusPill } from './MarksStatusPill';

type Props = {
  sheet: MarksSheet;
  remarksMode: boolean;
  editable: boolean;
  maxText: string;
  maxValid: boolean;
  onMaxChange: (text: string) => void;
};

// Above the students: exam, class and subject, where the marks stand, the class
// teacher's note when sent back, and the "Out of" box.
export function MarksSheetHeader({
  sheet,
  remarksMode,
  editable,
  maxText,
  maxValid,
  onMaxChange,
}: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.header}>
      <View style={styles.top}>
        <View style={styles.grow}>
          <Text variant="titleMedium" style={styles.bold}>
            {sheet.subjectName} · {sheet.className}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            {sheet.examName}
          </Text>
        </View>
        <MarksStatusPill status={sheet.status} />
      </View>

      {sheet.status === 'returned' && sheet.note ? (
        <View style={[styles.note, { backgroundColor: colors.errorContainer }]}>
          <Icon source="message-alert-outline" size={18} color={colors.error} />
          <Text variant="bodyMedium" style={[styles.grow, { color: colors.onErrorContainer }]}>
            Sent back by the class teacher: {sheet.note}
          </Text>
        </View>
      ) : null}

      {remarksMode ? (
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          Write a short remark for each child instead of marks.
        </Text>
      ) : (
        <View>
          <View style={styles.top}>
            <Text variant="bodyMedium" style={styles.grow}>
              Out of
            </Text>
            <TextInput
              mode="outlined"
              dense
              value={maxText}
              onChangeText={onMaxChange}
              keyboardType="number-pad"
              maxLength={3}
              editable={editable}
              error={!maxValid}
              accessibilityLabel="Out of (maximum marks)"
              style={styles.max}
              contentStyle={styles.center}
            />
          </View>
          {!maxValid ? (
            <HelperText type="error" padding="none">
              Enter the maximum marks (1 to 999)
            </HelperText>
          ) : null}
          {editable ? (
            <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
              Tap AB for a student who missed the exam.
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, gap: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flex: 1 },
  bold: { fontWeight: '700' },
  note: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12 },
  max: { width: 72 },
  center: { textAlign: 'center' },
});
