import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Divider } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { parseDate } from '@/lib/dates';

import { AlreadyMarkedError, type ClassInfo } from '../api';
import { useAttendanceDraft, useClassAttendance, useRoster, useSaveAttendance } from '../hooks';
import { countStatuses, savedOn } from '../marking';
import { AttendanceSummaryBar } from './AttendanceSummaryBar';
import { ConfirmSaveSheet } from './ConfirmSaveSheet';
import { RosterRow } from './RosterRow';

type Props = {
  classInfo: ClassInfo;
  date: string;
  onChangesChange: (hasChanges: boolean) => void;
};

// The register for one class on one day. Unsaved changes live here, so they stay on
// screen if saving fails; the parent remounts this for another class or day.
// Once the day is saved it is locked: shown read-only, corrections only by the office.
export function DayRegister({ classInfo, date, onChangesChange }: Props) {
  const roster = useRoster(classInfo.id);
  const attendance = useClassAttendance(classInfo.id);
  const save = useSaveAttendance(classInfo.id);
  const saved = useMemo(() => savedOn(attendance.data ?? [], date), [attendance.data, date]);
  const students = useMemo(() => roster.data ?? [], [roster.data]);
  const draft = useAttendanceDraft(students, saved);
  const [confirming, setConfirming] = useState(false);
  const locked = Object.keys(saved).length > 0;
  const hasChanges = !locked && draft.hasChanges;

  useEffect(() => onChangesChange(hasChanges), [hasChanges, onChangesChange]);

  if (roster.isPending || attendance.isPending) return <LoadingView />;
  if (roster.isError || attendance.isError) {
    return (
      <ErrorView
        message="Could not load the class list."
        onRetry={() => {
          roster.refetch();
          attendance.refetch();
        }}
      />
    );
  }
  if (students.length === 0) {
    return <EmptyState icon="account-group-outline" message="No students in this class yet." />;
  }

  const statusOf = (id: string) => (locked ? (saved[id] ?? 'present') : draft.statusOf(id));
  const statuses = students.map((s) => ({ student: s, status: statusOf(s.id) }));
  const counts = countStatuses(statuses.map((s) => s.status));
  const namesWith = (status: string) =>
    statuses.filter((s) => s.status === status).map((s) => s.student.fullName);

  const confirm = () => {
    setConfirming(false);
    save.mutate(
      statuses.map(({ student, status }) => ({ studentId: student.id, date, status })),
      { onSuccess: () => draft.clear() },
    );
  };

  return (
    <>
      <FlatList
        data={students}
        // Rows show the draft, which FlatList cannot see in `data`.
        extraData={statuses}
        keyExtractor={(s) => s.id}
        ItemSeparatorComponent={Divider}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <RosterRow
            student={item}
            status={statusOf(item.id)}
            disabled={locked || save.isPending}
            onMark={draft.mark}
          />
        )}
      />
      <AttendanceSummaryBar
        counts={counts}
        state={locked ? 'locked' : hasChanges ? 'changed' : 'not-marked'}
        saving={save.isPending}
        failed={save.isError && !locked}
        savedByOther={save.error instanceof AlreadyMarkedError}
        onMarkAllPresent={draft.markAllPresent}
        onSave={() => setConfirming(true)}
      />
      <ConfirmSaveSheet
        visible={confirming}
        title={`${classInfo.name} · ${format(parseDate(date), 'EEE, d MMM')}`}
        counts={counts}
        absent={namesWith('absent')}
        onLeave={namesWith('leave')}
        onConfirm={confirm}
        onDismiss={() => setConfirming(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 4 },
});
