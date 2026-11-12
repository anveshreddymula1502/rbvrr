import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth/components/AuthProvider';
import { useReadState } from '@/lib/readState';
import { removeFile, saveWithAttachment, type AttachmentState } from '@/lib/upload';

import {
  fetchNotice,
  fetchNotices,
  NOTICES_PAGE_SIZE,
  type Notice,
  type NoticeFilter,
} from './api';
import {
  createNotice,
  deleteNotice,
  fetchTeacherNotice,
  fetchTeacherNotices,
  updateNotice,
  type NoticeInput,
  type TeacherNotice,
} from './teacherApi';

export function useNotices(classId: string, filter: NoticeFilter) {
  return useInfiniteQuery({
    queryKey: ['notices', classId, filter],
    queryFn: ({ pageParam }) => fetchNotices({ classId, filter, page: pageParam }),
    initialPageParam: 0,
    // A full page means there may be more.
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === NOTICES_PAGE_SIZE ? pages.length : undefined,
  });
}

export function useNotice(id: string, initial?: Notice) {
  return useQuery({
    queryKey: ['notice', id],
    queryFn: () => fetchNotice(id),
    initialData: initial,
  });
}

// Which notices this phone has opened (see src/lib/readState.ts).
export function useReadNotices() {
  return useReadState('notices');
}

// --- Teacher side ------------------------------------------------------------

export function useTeacherNotices(filter: 'mine' | 'all') {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['teacher-notices', teacherId, filter],
    queryFn: () => fetchTeacherNotices(teacherId!, filter),
    enabled: !!teacherId,
  });
}

export function useTeacherNotice(id: string | undefined) {
  return useQuery({
    queryKey: ['teacher-notice', id],
    queryFn: () => fetchTeacherNotice(id!),
    enabled: !!id,
  });
}

function useRefreshNotices() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      ['teacher-notices', 'teacher-notice', 'notices', 'notice'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
}

export type SaveNotice = {
  id?: string; // editing
  input: Omit<NoticeInput, 'attachmentPath'>;
  attachment: AttachmentState;
};

export function useSaveNotice() {
  const { session } = useSession();
  const refresh = useRefreshNotices();
  return useMutation({
    mutationFn: ({ id, input, attachment }: SaveNotice) =>
      saveWithAttachment('notices', input.classId, attachment, (attachmentPath) =>
        id
          ? updateNotice(id, { ...input, attachmentPath })
          : createNotice({ ...input, attachmentPath }, session!.user.id),
      ),
    onSuccess: refresh,
  });
}

export function useDeleteNotice() {
  const refresh = useRefreshNotices();
  return useMutation({
    mutationFn: async (notice: TeacherNotice) => {
      await deleteNotice(notice.id);
      if (notice.attachmentPath) await removeFile('notices', notice.attachmentPath);
    },
    onSuccess: refresh,
  });
}
