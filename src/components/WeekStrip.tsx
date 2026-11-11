import { format } from 'date-fns';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { parseDate } from '@/lib/dates';

type Props = {
  days: string[]; // yyyy-MM-dd, shown left to right (oldest first)
  selected: string;
  onSelect: (day: string) => void;
  today: string;
  // How many things each day has (e.g. homework); days with any get a dot.
  counts?: Record<string, number>;
  countLabel?: (count: number) => string; // for screen readers, e.g. "2 homework"
};

// A row of days that always fits the screen: weekday above, date in a circle below.
export function WeekStrip({ days, selected, onSelect, today, counts = {}, countLabel }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {days.map((day) => {
        const date = parseDate(day);
        const isSelected = day === selected;
        const isToday = day === today;
        const count = counts[day] ?? 0;
        const spoken = [
          isToday ? 'Today' : null,
          format(date, 'EEEE, d MMMM'),
          count && countLabel ? countLabel(count) : null,
        ]
          .filter(Boolean)
          .join(', ');
        return (
          <Pressable
            key={day}
            onPress={() => onSelect(day)}
            style={styles.cell}
            accessibilityRole="button"
            accessibilityLabel={spoken}
            accessibilityState={{ selected: isSelected }}
          >
            {/* Always the short weekday: "Today" did not fit narrow phones. Today is
                shown by the blue ring and colour instead. */}
            <Text
              variant="labelSmall"
              numberOfLines={1}
              style={{
                color: isToday ? colors.primary : colors.onSurfaceVariant,
                fontWeight: isToday ? '700' : '400',
              }}
            >
              {format(date, 'EEE')}
            </Text>
            <View
              style={[
                styles.circle,
                isSelected && { backgroundColor: colors.primary },
                !isSelected && isToday && { borderColor: colors.primary, borderWidth: 1 },
              ]}
            >
              <Text
                variant="titleMedium"
                style={[
                  styles.number,
                  {
                    color: isSelected
                      ? colors.onPrimary
                      : isToday
                        ? colors.primary
                        : colors.onSurface,
                  },
                ]}
              >
                {format(date, 'd')}
              </Text>
            </View>
            <View
              style={[styles.dot, { backgroundColor: count ? colors.primary : 'transparent' }]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4 },
  circle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontWeight: '600' },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
});
