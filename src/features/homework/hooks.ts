import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { startOfDay, subDays } from 'date-fns';

import { useSession } from '@/features/auth/components/AuthProvider';
import { useReadState } from '@/lib/readState';
import { removeFile, saveWithAttachment, type AttachmentState } from '@/lib/upload';

import { parseDate, today } from '@/lib/dates';

import { fetchHomework, fetchHomeworkItem, type Homework } from './api';
import { oldestShownMoment } from './grouping';
import {
  createHomework,
  deleteHomework,
  fetchMyHomework,
  fetchMySubjects,
  fetchTeacherHomework,
  updateHomework,
  type HomeworkInput,
  type TeacherHomework,
} from './teacherApi';

// Homework given to the class over the last week.
export function useHomework(classId: string) {
  const since = oldestShownMoment(today());
  return useQuery({
    queryKey: ['homework', classId, since],
    queryFn: () => fetchHomework(classId, since),
  });
}

export function useHomeworkItem(id: string, initial?: Homework) {
  return useQuery({
    queryKey: ['homework-item', id],
    queryFn: () => fetchHomeworkItem(id),
    initialData: initial,
  });
}

// Which homework this phone has opened (see src/lib/readState.ts).
export function useReadHomework() {
  return useReadState('homework');
}

// --- Teacher side ------------------------------------------------------------

// The teacher's own homework list goes back this far.
export const TEACHER_DAYS_SHOWN = 30;

export function useMySubjects() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['my-subjects', teacherId],
    queryFn: () => fetchMySubjects(teacherId!),
    enabled: !!teacherId,
  });
}

export function useMyHomework() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  const since = startOfDay(subDays(parseDate(today()), TEACHER_DAYS_SHOWN)).toISOString();
  return useQuery({
    queryKey: ['my-homework', teacherId, since],
    queryFn: () => fetchMyHomework(teacherId!, since),
    enabled: !!teacherId,
  });
}

export function useTeacherHomework(id: string | undefined) {
  return useQuery({
    queryKey: ['teacher-homework', id],
    queryFn: () => fetchTeacherHomework(id!),
    enabled: !!id,
  });
}

// Every list that shows homework, refreshed after a change.
function useRefreshHomework() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      ['my-homework', 'teacher-homework', 'homework-posted', 'homework', 'homework-item'].map(
        (key) => queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
}

export type SaveHomework = {
  id?: string; // editing
  input: Omit<HomeworkInput, 'attachmentPath'>;
  attachment: AttachmentState;
};

export function useSaveHomework() {
  const { session } = useSession();
  const refresh = useRefreshHomework();
  return useMutation({
    mutationFn: ({ id, input, attachment }: SaveHomework) =>
      saveWithAttachment('homework', input.classId, attachment, (attachmentPath) =>
        id
          ? updateHomework(id, { ...input, attachmentPath })
          : createHomework({ ...input, attachmentPath }, session!.user.id),
      ),
    onSuccess: refresh,
  });
}

export function useDeleteHomework() {
  const refresh = useRefreshHomework();
  return useMutation({
    mutationFn: async (homework: TeacherHomework) => {
      await deleteHomework(homework.id);
      if (homework.attachmentPath) await removeFile('homework', homework.attachmentPath);
    },
    onSuccess: refresh,
  });
}
