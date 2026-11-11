import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { parseDate } from '@/lib/dates';

// A small calendar-style date ("14 / NOV") in the school gold. Strings are 'yyyy-MM-dd'.
export function DateBadge({ date }: { date: Date | string }) {
  const { colors } = useTheme();
  const value = typeof date === 'string' ? parseDate(date) : date;
  return (
    <View
      style={[styles.badge, { backgroundColor: colors.secondaryContainer }]}
      accessible
      accessibilityLabel={format(value, 'd MMMM yyyy')}
    >
      <Text variant="titleMedium" style={{ color: colors.onSecondaryContainer }}>
        {format(value, 'd')}
      </Text>
      <Text variant="labelSmall" style={{ color: colors.onSecondaryContainer }}>
        {format(value, 'MMM').toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 48, paddingVertical: 4, borderRadius: 8, alignItems: 'center' },
});
