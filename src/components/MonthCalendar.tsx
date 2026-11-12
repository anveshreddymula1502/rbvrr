import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import { toDateString } from '@/lib/dates';

const WEEK = { weekStartsOn: 1 } as const; // Monday first: the school week reads Mon-Sat

type Props = {
  month: Date; // any day in the month to show
  onMonthChange: (month: Date) => void;
  selectedDate: string; // yyyy-MM-dd
  onSelectDate: (date: string) => void;
  today: string; // yyyy-MM-dd
  // Coloured dots under a day (at most 3 shown), e.g. one per event.
  dots?: Record<string, string[]>;
  // Extra words for screen readers, e.g. "2 events".
  describeDay?: (date: string) => string | undefined;
  // A filled background for some days, e.g. attendance status.
  dayColors?: Record<string, { fill: string; text: string }>;
  // Days that cannot be picked (shown faded), e.g. past days when applying for leave.
  isDisabled?: (date: string) => boolean;
  // Months before or after these cannot be reached with the arrows.
  minMonth?: Date;
  maxMonth?: Date;
};

// A plain month grid. Days of other months are left blank.
export function MonthCalendar({
  month,
  onMonthChange,
  selectedDate,
  onSelectDate,
  today,
  dots = {},
  describeDay,
  dayColors = {},
  isDisabled,
  minMonth,
  maxMonth,
}: Props) {
  const { colors } = useTheme();
  const first = startOfWeek(startOfMonth(month), WEEK);
  const last = endOfWeek(endOfMonth(month), WEEK);
  const days: Date[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) days.push(d);
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));

  return (
    <View>
      <View style={styles.header}>
        <IconButton
          icon="chevron-left"
          onPress={() => onMonthChange(addMonths(month, -1))}
          disabled={minMonth !== undefined && isSameMonth(month, minMonth)}
          accessibilityLabel="Previous month"
        />
        <Text variant="titleMedium" accessibilityRole="header">
          {format(month, 'MMMM yyyy')}
        </Text>
        <IconButton
          icon="chevron-right"
          onPress={() => onMonthChange(addMonths(month, 1))}
          disabled={maxMonth !== undefined && isSameMonth(month, maxMonth)}
          accessibilityLabel="Next month"
        />
      </View>

      <View style={styles.row}>
        {weeks[0].map((d) => (
          <Text
            key={d.toISOString()}
            variant="labelSmall"
            style={[styles.cell, styles.weekday, { color: colors.onSurfaceVariant }]}
          >
            {format(d, 'EEEEE')}
          </Text>
        ))}
      </View>

      {weeks.map((week) => (
        <View key={week[0].toISOString()} style={styles.row}>
          {week.map((d) => {
            const date = toDateString(d);
            if (!isSameMonth(d, month)) return <View key={date} style={styles.cell} />;
            const selected = date === selectedDate;
            const dayDots = dots[date] ?? [];
            const extra = describeDay?.(date);
            const colored = dayColors[date];
            const disabled = isDisabled?.(date) ?? false;
            return (
              <Pressable
                key={date}
                onPress={() => onSelectDate(date)}
                disabled={disabled}
                style={styles.cell}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled }}
                accessibilityLabel={[format(d, 'd MMMM yyyy'), extra].filter(Boolean).join(', ')}
              >
                <View
                  style={[
                    styles.day,
                    colored && { backgroundColor: colored.fill },
                    // A coloured day keeps its colour when selected and gets a ring instead.
                    selected && !colored && { backgroundColor: colors.primary },
                    selected && colored && { borderColor: colors.primary, borderWidth: 2 },
                    !selected && date === today && { borderColor: colors.primary, borderWidth: 1 },
                  ]}
                >
                  <Text
                    style={{
                      color: colored
                        ? colored.text
                        : selected
                          ? colors.onPrimary
                          : disabled
                            ? colors.outline
                            : colors.onSurface,
                      fontWeight: colored ? '600' : '400',
                    }}
                  >
                    {format(d, 'd')}
                  </Text>
                </View>
                <View style={styles.dots}>
                  {dayDots.slice(0, 3).map((color, i) => (
                    <View key={i} style={[styles.dot, { backgroundColor: color }]} />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 2, minHeight: 48 },
  weekday: { textAlign: 'center', minHeight: 20 },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 2, height: 6, marginTop: 2 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
