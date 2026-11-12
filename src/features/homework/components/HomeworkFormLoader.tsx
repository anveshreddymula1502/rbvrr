import { Stack } from 'expo-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';

import { useMySubjects, useTeacherHomework } from '../hooks';
import { HomeworkForm } from './HomeworkForm';

type Props = {
  id?: string; // editing this homework
  classId?: string; // opened from a class tile or sheet
  subjectName?: string;
};

// Loads the teacher's subjects (and the homework, when editing) before showing the form.
export function HomeworkFormLoader({ id, classId, subjectName }: Props) {
  const subjects = useMySubjects();
  const existing = useTeacherHomework(id);
  const title = id ? 'Edit homework' : 'Post homework';

  let body;
  if (subjects.isPending || (id && existing.isPending)) body = <LoadingView />;
  else if (subjects.isError || existing.isError) {
    body = (
      <ErrorView
        message="Could not load the form."
        onRetry={() => (subjects.isError ? subjects.refetch() : existing.refetch())}
      />
    );
  } else if (id && !existing.data) {
    body = <EmptyState icon="book-off-outline" message="This homework is no longer available." />;
  } else {
    body = (
      <HomeworkForm
        subjects={subjects.data}
        existing={existing.data ?? undefined}
        preset={{ classId, subjectName }}
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title }} />
      {body}
    </>
  );
}
