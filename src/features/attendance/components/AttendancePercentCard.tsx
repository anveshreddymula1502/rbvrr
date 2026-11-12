import { StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';

import type { Percentage } from '../history';

type Props = { month: Percentage; monthLabel: string; year: Percentage };

// "This month 94% · 16 of 17 days" and the same for the school year so far.
export function AttendancePercentCard({ month, monthLabel, year }: Props) {
  return (
    <Panel style={styles.panel}>
      <Row label={monthLabel} value={month} />
      <Divider />
      <Row label="This school year" value={year} />
    </Panel>
  );
}

function Row({ label, value }: { label: string; value: Percentage }) {
  const { colors } = useTheme();
  const days = value.counted
    ? `${value.present} of ${value.counted} days present`
    : 'No attendance taken yet';
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${label}: ${value.percent === null ? '' : `${value.percent} percent, `}${days}`}
    >
      <View style={styles.text}>
        <Text variant="titleSmall" style={styles.bold}>
          {label}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          {days}
        </Text>
      </View>
      <Text variant="headlineSmall" style={[styles.bold, { color: colors.primary }]}>
        {value.percent === null ? '–' : `${value.percent}%`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  text: { flex: 1, gap: 2 },
  bold: { fontWeight: '600' },
});
