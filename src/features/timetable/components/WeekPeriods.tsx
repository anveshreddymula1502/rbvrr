import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { FilterChips } from '@/components/FilterChips';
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
      <FilterChips
        inset={false}
        value={String(day)}
        onChange={(value) => setDay(Number(value))}
        options={SCHOOL_DAYS.map((d) => ({
          value: String(d.value),
          label: d.short,
          accessibilityLabel: d.long,
        }))}
      />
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
  time: { width: 72, alignItems: 'center' },
});
