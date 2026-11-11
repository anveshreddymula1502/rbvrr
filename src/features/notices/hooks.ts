import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { fetchNotice, fetchNotices, NOTICES_PAGE_SIZE, type NoticeFilter } from './api';
import { addReadId, loadReadIds, saveReadIds } from './readState';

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

export function useNotice(id: string) {
  return useQuery({ queryKey: ['notice', id], queryFn: () => fetchNotice(id) });
}

const READ_KEY = ['read-notices'];

export function useReadNotices() {
  const queryClient = useQueryClient();
  const { data: readIds = [] } = useQuery({
    queryKey: READ_KEY,
    queryFn: loadReadIds,
    staleTime: Infinity,
  });

  const markRead = useCallback(
    (id: string) => {
      const current = queryClient.getQueryData<string[]>(READ_KEY) ?? [];
      const next = addReadId(current, id);
      if (next === current) return;
      queryClient.setQueryData(READ_KEY, next);
      saveReadIds(next);
    },
    [queryClient],
  );

  return { isRead: (id: string) => readIds.includes(id), markRead };
}
