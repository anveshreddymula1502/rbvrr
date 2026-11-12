import { Stack } from 'expo-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { useTeachingClasses } from '@/features/teacher-home/hooks';

import { useTeacherNotice } from '../hooks';
import { NoticeForm } from './NoticeForm';

type Props = {
  id?: string; // editing this notice
  classId?: string; // opened from a class tile or sheet
};

// Loads the teacher's classes (and the notice, when editing) before showing the form.
export function NoticeFormLoader({ id, classId }: Props) {
  const classes = useTeachingClasses();
  const existing = useTeacherNotice(id);
  const title = id ? 'Edit notice' : 'Post notice';

  let body;
  if (classes.isPending || (id && existing.isPending)) body = <LoadingView />;
  else if (classes.isError || existing.isError) {
    body = (
      <ErrorView
        message="Could not load the form."
        onRetry={() => (classes.isError ? classes.refetch() : existing.refetch())}
      />
    );
  } else if (id && !existing.data) {
    body = <EmptyState icon="bell-off-outline" message="This notice is no longer available." />;
  } else if (classes.data.length === 0) {
    body = (
      <EmptyState
        icon="google-classroom"
        message="No classes are assigned to you yet, so there is no one to send a notice to."
      />
    );
  } else {
    body = (
      <NoticeForm
        classes={classes.data}
        existing={existing.data ?? undefined}
        presetClassId={classId}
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
