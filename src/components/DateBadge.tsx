import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { parseDate } from '@/lib/dates';

// A small calendar-style date: the day in blue, the month in grey. Strings are 'yyyy-MM-dd'.
export function DateBadge({ date }: { date: Date | string }) {
  const { colors } = useTheme();
  const value = typeof date === 'string' ? parseDate(date) : date;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.background, borderColor: colors.outlineVariant },
      ]}
      accessible
      accessibilityLabel={format(value, 'd MMMM yyyy')}
    >
      <Text variant="titleMedium" style={[styles.day, { color: colors.primary }]}>
        {format(value, 'd')}
      </Text>
      <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
        {format(value, 'MMM').toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 44,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  day: { fontWeight: '700', lineHeight: 22 },
});
