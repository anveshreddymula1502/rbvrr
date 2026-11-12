import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';

import type { TeachingClass } from '../api';
import { classDetails } from '../classText';
import { useHomeworkPostedToday, useTeachingClasses } from '../hooks';
import { AttendanceTask } from './AttendanceTask';
import { ClassSheet } from './ClassSheet';
import { LeaveTask } from './LeaveTask';
import { TaskCard } from './TaskCard';

// The teacher's Home: today's tasks first (attendance for their own class, homework
// posted today), then every class they teach; tapping a class opens its actions.
export function TeacherHomeView() {
  const queryClient = useQueryClient();
  const classes = useTeachingClasses();
  const homework = useHomeworkPostedToday();
  const [openClass, setOpenClass] = useState<TeachingClass | null>(null);

  if (classes.isPending) return <LoadingView />;
  if (classes.isError) {
    return <ErrorView message="Could not load your classes." onRetry={() => classes.refetch()} />;
  }
  if (classes.data.length === 0) {
    return (
      <EmptyState
        icon="google-classroom"
        message="No classes are assigned to you yet. The school office assigns classes and subjects."
      />
    );
  }

  const ownClasses = classes.data.filter((c) => c.isClassTeacher);
  const posted = homework.data ?? 0;
  const refresh = () => {
    classes.refetch();
    homework.refetch();
    queryClient.invalidateQueries({ queryKey: ['class-attendance'] });
  };

  return (
    <Screen refreshing={classes.isRefetching} onRefresh={refresh}>
      <SectionHeader title="Today" />
      {ownClasses.map((c) => (
        <AttendanceTask key={c.id} classInfo={c} />
      ))}
      <LeaveTask classIds={ownClasses.map((c) => c.id)} />
      <TaskCard
        icon="book-open-variant"
        title="Homework posted today"
        detail={
          homework.isError
            ? 'Could not check homework.'
            : homework.isPending
              ? 'Loading…'
              : posted === 0
                ? 'None yet'
                : `${posted} homework ${posted === 1 ? 'item' : 'items'}`
        }
      />

      <SectionHeader title="My classes" />
      {classes.data.map((c) => (
        <TaskCard
          key={c.id}
          icon="google-classroom"
          title={c.name}
          detail={classDetails(c)}
          onPress={() => setOpenClass(c)}
        />
      ))}
      <ClassSheet classInfo={openClass} onDismiss={() => setOpenClass(null)} />
    </Screen>
  );
}
