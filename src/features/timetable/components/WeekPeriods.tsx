import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ListCard } from '@/components/ListCard';

import type { Period } from '../api';
import { defaultDay, formatTime, SCHOOL_DAYS } from '../days';

// Weekday tabs and that day's periods: time, subject and teacher.
export function WeekPeriods({ periods }: { periods: Period[] }) {
  const { colors } = useTheme();
  const [day, setDay] = useState(() => defaultDay(new Date()));
  const dayPeriods = periods.filter((p) => p.dayOfWeek === day);
  const dayName = SCHOOL_DAYS.find((d) => d.value === day)!.long;

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <SegmentedButtons
          value={String(day)}
          onValueChange={(value) => setDay(Number(value))}
          buttons={SCHOOL_DAYS.map((d) => ({
            value: String(d.value),
            label: d.short,
            accessibilityLabel: d.long,
            style: styles.dayButton,
          }))}
        />
      </ScrollView>
      {dayPeriods.length === 0 ? (
        <EmptyState icon="coffee-outline" message={`No classes on ${dayName}.`} />
      ) : (
        dayPeriods.map((p) => (
          <ListCard
            key={p.id}
            title={p.subject}
            subtitle={p.teacher ?? undefined}
            meta={`Period ${p.period}`}
            left={
              <View style={styles.time}>
                <Text variant="labelLarge" style={{ color: colors.primary }}>
                  {formatTime(p.startTime)}
                </Text>
                <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
                  {formatTime(p.endTime)}
                </Text>
              </View>
            }
          />
        ))
      )}
    </>
  );
}

const styles = StyleSheet.create({
  dayButton: { minWidth: 56 },
  time: { width: 72, alignItems: 'center' },
});
