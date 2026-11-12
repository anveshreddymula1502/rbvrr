import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { attendanceColors } from '@/theme';

const ITEMS = [
  { kind: 'present', label: 'Present' },
  { kind: 'absent', label: 'Absent' },
  { kind: 'leave', label: 'Leave' },
  { kind: 'holiday', label: 'Holiday' },
] as const;

// What the day colours on the attendance calendar mean.
export function AttendanceLegend() {
  const { colors } = useTheme();
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel="Colours: green present, red absent, yellow leave, grey holiday"
    >
      {ITEMS.map((item) => (
        <View key={item.kind} style={styles.item}>
          <View
            style={[
              styles.swatch,
              {
                backgroundColor: attendanceColors[item.kind].fill,
                borderColor: attendanceColors[item.kind].text,
              },
            ]}
          />
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
});
