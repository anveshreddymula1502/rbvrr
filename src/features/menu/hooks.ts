import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { useHomework, useReadHomework } from '@/features/homework/hooks';
import { useNotices, useReadNotices } from '@/features/notices/hooks';

export type UnreadCounts = { notices: number; homework: number };

// Notices and homework the selected child's parent has not opened on this phone, for
// the dots on the tab bar and the ☰ menu. Reuses the lists' own queries (the newest
// page of notices, the last week of homework), so no extra loading.
export function useUnreadCounts(): UnreadCounts {
  const { selected } = useSelectedChild();
  const notices = useNotices(selected.classId, 'all');
  const homework = useHomework(selected.classId);
  const readNotices = useReadNotices();
  const readHomework = useReadHomework();

  return {
    notices: readNotices.loaded
      ? (notices.data?.pages[0] ?? []).filter((n) => !readNotices.isRead(n)).length
      : 0,
    homework: readHomework.loaded
      ? (homework.data ?? []).filter((h) => !readHomework.isRead(h)).length
      : 0,
  };
}
