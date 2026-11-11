import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { ListCard } from '@/components/ListCard';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useSelectedChild } from '@/features/children/components/ChildProvider';

import { defaultDay, formatTime, SCHOOL_DAYS } from '../days';
import { useTimetable } from '../hooks';
import { TimetableImage } from './TimetableImage';

// The selected child's weekly timetable, one weekday at a time.
export function TimetableView() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const timetable = useTimetable(selected.classId);
  const [day, setDay] = useState(() => defaultDay(new Date()));

  if (timetable.isPending) return <LoadingView />;
  if (timetable.isError) {
    return (
      <ErrorView message="Could not load the timetable." onRetry={() => timetable.refetch()} />
    );
  }

  const { periods, imagePath } = timetable.data;
  if (periods.length === 0) {
    return imagePath ? (
      <TimetableImage path={imagePath} className={selected.className} />
    ) : (
      <EmptyState
        icon="timetable"
        message={`The timetable for ${selected.className} has not been added yet.`}
      />
    );
  }

  const dayPeriods = periods.filter((p) => p.dayOfWeek === day);
  const dayName = SCHOOL_DAYS.find((d) => d.value === day)!.long;

  return (
    <Screen refreshing={timetable.isRefetching} onRefresh={() => timetable.refetch()}>
      <Text variant="titleMedium">{selected.className}</Text>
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  dayButton: { minWidth: 56 },
  time: { width: 72, alignItems: 'center' },
});
