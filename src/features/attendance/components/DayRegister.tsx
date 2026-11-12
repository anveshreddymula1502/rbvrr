import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Divider } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { parseDate } from '@/lib/dates';

import type { ClassInfo } from '../api';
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
export function DayRegister({ classInfo, date, onChangesChange }: Props) {
  const roster = useRoster(classInfo.id);
  const attendance = useClassAttendance(classInfo.id);
  const save = useSaveAttendance(classInfo.id);
  const saved = useMemo(() => savedOn(attendance.data ?? [], date), [attendance.data, date]);
  const students = useMemo(() => roster.data ?? [], [roster.data]);
  const draft = useAttendanceDraft(students, saved);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => onChangesChange(draft.hasChanges), [draft.hasChanges, onChangesChange]);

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

  const statuses = students.map((s) => ({ student: s, status: draft.statusOf(s.id) }));
  const counts = countStatuses(statuses.map((s) => s.status));
  const isMarked = Object.keys(saved).length > 0;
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
            status={draft.statusOf(item.id)}
            disabled={save.isPending}
            onTap={draft.tap}
            onLongPress={draft.markLeave}
          />
        )}
      />
      <AttendanceSummaryBar
        counts={counts}
        state={draft.hasChanges ? 'changed' : isMarked ? 'saved' : 'not-marked'}
        saving={save.isPending}
        failed={save.isError}
        // A day not marked yet can be saved as it is (everyone present).
        canSave={draft.hasChanges || !isMarked}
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
