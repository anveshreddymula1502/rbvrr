import { renderHook } from '@testing-library/react-native';

import { useHomework, useReadHomework } from '@/features/homework/hooks';
import { useNotices, useReadNotices } from '@/features/notices/hooks';

import { useUnreadCounts } from '../hooks';

jest.mock('@/features/children/components/ChildProvider', () => ({
  useSelectedChild: () => ({ selected: { id: 's1', classId: 'c5' } }),
}));
jest.mock('@/features/homework/hooks', () => ({
  useHomework: jest.fn(),
  useReadHomework: jest.fn(),
}));
jest.mock('@/features/notices/hooks', () => ({
  useNotices: jest.fn(),
  useReadNotices: jest.fn(),
}));

const item = (id: string) => ({ id, createdAt: '2026-11-12T08:00:00Z' });
const readOnly = (ids: string[], loaded = true) => ({
  loaded,
  isRead: (i: { id: string }) => ids.includes(i.id),
});

beforeEach(() => {
  (useNotices as jest.Mock).mockReturnValue({
    data: { pages: [[item('n1'), item('n2'), item('n3')], [item('n4')]] },
  });
  (useHomework as jest.Mock).mockReturnValue({ data: [item('h1'), item('h2')] });
  (useReadNotices as jest.Mock).mockReturnValue(readOnly(['n2']));
  (useReadHomework as jest.Mock).mockReturnValue(readOnly(['h1', 'h2']));
});

test("counts the selected child's notices and homework not opened yet", async () => {
  const { result } = await renderHook(() => useUnreadCounts());
  expect(useNotices).toHaveBeenCalledWith('c5', 'all');
  expect(useHomework).toHaveBeenCalledWith('c5');
  // Only the newest page of notices counts.
  expect(result.current).toEqual({ notices: 2, homework: 0 });
});

test('nothing counts as unread until the read state has loaded', async () => {
  (useReadNotices as jest.Mock).mockReturnValue(readOnly([], false));
  const { result } = await renderHook(() => useUnreadCounts());
  expect(result.current.notices).toBe(0);
});

test('nothing counts while the lists are still loading', async () => {
  (useNotices as jest.Mock).mockReturnValue({ data: undefined });
  (useHomework as jest.Mock).mockReturnValue({ data: undefined });
  const { result } = await renderHook(() => useUnreadCounts());
  expect(result.current).toEqual({ notices: 0, homework: 0 });
});
