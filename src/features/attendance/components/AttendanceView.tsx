import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { WeekStrip } from '@/components/WeekStrip';
import { useTeachingClasses } from '@/features/teacher-home/hooks';
import { today as getToday } from '@/lib/dates';

import { useClassAttendance } from '../hooks';
import { markableDays, markedDayCounts } from '../marking';
import { ClassPicker } from './ClassPicker';
import { DayRegister } from './DayRegister';
import { DiscardDialog } from './DiscardDialog';

// The register for any class the teacher teaches: the class being marked (switchable)
// and a day from the last week, then P / A per student. Home opens it on a class and day with ?classId=…&date=…&opened=….
export function AttendanceView() {
  const classes = useTeachingClasses();
  const params = useLocalSearchParams<{ classId?: string; date?: string; opened?: string }>();
  const today = getToday();
  const days = markableDays(today);
  const [classId, setClassId] = useState<string | null>(null);
  const [date, setDate] = useState(today);
  const [hasChanges, setHasChanges] = useState(false);
  const [pending, setPending] = useState<(() => void) | null>(null);

  const list = classes.data ?? [];
  const current = list.find((c) => c.id === classId) ?? list[0] ?? null;
  // If the app stays open past midnight, fall back to the new today.
  const activeDate = days.includes(date) ? date : today;

  // Ask first when a switch would throw away unsaved changes.
  const guard = (action: () => void) => (hasChanges ? setPending(() => action) : action());
  const switchTo = (nextClass: string, nextDate: string) => {
    if (nextClass === current?.id && nextDate === activeDate) return;
    guard(() => {
      setClassId(nextClass);
      setDate(nextDate);
    });
  };

  // Opened from Home with a class and day: follow it once per new request.
  const request = params.classId ? `${params.classId}:${params.date}:${params.opened}` : null;
  const [handled, setHandled] = useState<string | null>(null);
  if (request !== handled) {
    setHandled(request);
    if (params.classId) switchTo(params.classId, params.date ?? today);
  }

  const attendance = useClassAttendance(current?.id ?? null);
  const counts = useMemo(() => markedDayCounts(attendance.data ?? []), [attendance.data]);

  if (classes.isPending) return <LoadingView />;
  if (classes.isError) {
    return <ErrorView message="Could not load your classes." onRetry={() => classes.refetch()} />;
  }
  if (!current) {
    return (
      <EmptyState
        icon="account-group-outline"
        message="No classes are assigned to you yet. The school office assigns classes and subjects."
      />
    );
  }

  return (
    <Screen scroll={false}>
      <View style={styles.picker}>
        <ClassPicker
          classes={list}
          selected={current}
          onSelect={(id) => switchTo(id, activeDate)}
        />
      </View>
      <View style={styles.strip}>
        <WeekStrip
          days={days}
          selected={activeDate}
          onSelect={(day) => switchTo(current.id, day)}
          today={today}
          counts={counts}
          countLabel={() => 'marked'}
        />
      </View>
      <DayRegister
        key={`${current.id}:${activeDate}`}
        classInfo={current}
        isClassTeacher={current.isClassTeacher}
        date={activeDate}
        onChangesChange={setHasChanges}
      />
      <DiscardDialog
        visible={pending !== null}
        onDismiss={() => setPending(null)}
        onDiscard={() => {
          pending?.();
          setPending(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  picker: { paddingHorizontal: 16, paddingTop: 12 },
  strip: { paddingHorizontal: 8, paddingTop: 8, paddingBottom: 4 },
});
