import { format, startOfMonth } from 'date-fns';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { MonthCalendar } from '@/components/MonthCalendar';
import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { eventsByDay } from '@/features/calendar/eventDays';
import { useMonthEvents } from '@/features/calendar/hooks';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { approvedLeaveOn } from '@/features/leave/days';
import { useStudentLeaves } from '@/features/leave/hooks';
import { useSchool } from '@/features/school/hooks';
import { parseDate, today as getToday } from '@/lib/dates';
import { attendanceColors } from '@/theme';

import { useStudentAttendance } from '../hooks';
import {
  dayKinds,
  inMonth,
  percentage,
  schoolYearStart,
  shortDate,
  type DayKind,
} from '../history';
import { AttendanceLegend } from './AttendanceLegend';
import { AttendancePercentCard } from './AttendancePercentCard';

const KIND_LABELS: Record<DayKind, string> = {
  present: 'Present',
  absent: 'Absent',
  leave: 'Leave',
  holiday: 'Holiday',
};

// The selected child's attendance: percentages, a month calendar coloured by status
// (holidays from the school calendar), and the days absent that month.
export function ParentAttendanceView() {
  const { colors } = useTheme();
  const { selected: child } = useSelectedChild();
  const school = useSchool();
  const today = getToday();
  const yearStart = schoolYearStart(school.data?.academic_year, today);
  const attendance = useStudentAttendance(child.id, yearStart, today);
  const leaves = useStudentLeaves(child.id);
  const [month, setMonth] = useState(() => startOfMonth(parseDate(today)));
  const [selectedDate, setSelectedDate] = useState(today);
  const events = useMonthEvents(month);

  const holidays = useMemo(() => {
    const byDay = eventsByDay((events.data ?? []).filter((e) => e.type === 'holiday'));
    return Object.fromEntries(Object.entries(byDay).map(([day, list]) => [day, list[0].title]));
  }, [events.data]);
  const records = useMemo(() => attendance.data ?? [], [attendance.data]);
  const monthRecords = useMemo(() => inMonth(records, month), [records, month]);
  const kinds = useMemo(
    () => dayKinds(monthRecords, Object.keys(holidays)),
    [monthRecords, holidays],
  );

  if (school.isPending || attendance.isPending) return <LoadingView />;
  if (attendance.isError) {
    return <ErrorView message="Could not load attendance." onRetry={() => attendance.refetch()} />;
  }
  if (records.length === 0) {
    return (
      <EmptyState
        icon="calendar-blank-outline"
        message={`No attendance has been taken for ${child.fullName} this school year yet.`}
      />
    );
  }

  const dayColors = Object.fromEntries(
    Object.entries(kinds).map(([day, kind]) => [day, attendanceColors[kind]]),
  );
  const absences = monthRecords.filter((r) => r.status === 'absent');
  const selectedKind = kinds[selectedDate];
  const onLeave = !!approvedLeaveOn(leaves.data ?? [], child.id, selectedDate);
  const selectedText = selectedKind
    ? selectedKind === 'holiday'
      ? `Holiday · ${holidays[selectedDate]}`
      : `${KIND_LABELS[selectedKind]}${onLeave ? ' (approved leave)' : ''}`
    : onLeave
      ? 'Approved leave'
      : selectedDate > today
        ? 'Not yet'
        : 'Not marked';

  return (
    <Screen refreshing={attendance.isRefetching} onRefresh={() => attendance.refetch()}>
      <AttendancePercentCard
        month={percentage(monthRecords)}
        monthLabel={format(month, 'MMMM')}
        year={percentage(records)}
      />

      <Panel>
        <MonthCalendar
          month={month}
          onMonthChange={(m) => setMonth(startOfMonth(m))}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          today={today}
          dayColors={dayColors}
          describeDay={(day) => (kinds[day] ? KIND_LABELS[kinds[day]] : undefined)}
          minMonth={parseDate(yearStart)}
          maxMonth={parseDate(today)}
        />
        <AttendanceLegend />
      </Panel>

      <Text variant="bodyMedium" style={styles.center} accessibilityLiveRegion="polite">
        {shortDate(selectedDate)} · {selectedText}
      </Text>

      <SectionHeader title={`Absent in ${format(month, 'MMMM')}`} />
      {absences.length === 0 ? (
        <Text variant="bodyMedium" style={[styles.center, { color: colors.onSurfaceVariant }]}>
          No absences this month.
        </Text>
      ) : (
        <Panel style={styles.list}>
          {absences.map((r) => (
            <Text key={r.date} variant="bodyMedium" style={styles.absence}>
              {shortDate(r.date)}
            </Text>
          ))}
        </Panel>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  list: { paddingVertical: 4 },
  absence: { paddingVertical: 6 },
});
