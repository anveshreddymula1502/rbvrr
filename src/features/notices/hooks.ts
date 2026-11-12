import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useSession } from '@/features/auth/components/AuthProvider';
import { removeFile, saveWithAttachment, type AttachmentState } from '@/lib/upload';

import {
  fetchNotice,
  fetchNotices,
  NOTICES_PAGE_SIZE,
  type Notice,
  type NoticeFilter,
} from './api';
import {
  addReadId,
  EMPTY_READ_STATE,
  isNoticeRead,
  loadReadState,
  markAllReadAt,
  saveReadState,
  type ReadState,
} from './readState';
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

const READ_KEY = ['read-notices'];

export function useReadNotices() {
  const queryClient = useQueryClient();
  const { data: state = EMPTY_READ_STATE, isPending } = useQuery({
    queryKey: READ_KEY,
    queryFn: loadReadState,
    staleTime: Infinity,
  });

  const update = useCallback(
    (change: (current: ReadState) => ReadState) => {
      const current = queryClient.getQueryData<ReadState>(READ_KEY) ?? EMPTY_READ_STATE;
      const next = change(current);
      if (next === current) return;
      queryClient.setQueryData(READ_KEY, next);
      saveReadState(next);
    },
    [queryClient],
  );

  const markRead = useCallback((id: string) => update((s) => addReadId(s, id)), [update]);
  const markAllRead = useCallback(() => update((s) => markAllReadAt(s, new Date())), [update]);

  return {
    // Until the saved state loads we cannot tell read from unread.
    loaded: !isPending,
    isRead: (notice: { id: string; createdAt: string }) => isNoticeRead(state, notice),
    markRead,
    markAllRead,
  };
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
