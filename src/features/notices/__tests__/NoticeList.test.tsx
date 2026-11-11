import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import type { Notice } from '../api';
import { NoticeList } from '../components/NoticeList';
import { useNotices, useReadNotices } from '../hooks';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/children/components/ChildProvider', () => {
  const arjun = { id: 's1', fullName: 'Arjun', classId: 'c5', className: 'Class 5-A' };
  return { useSelectedChild: () => ({ children: [arjun], selected: arjun }) };
});
jest.mock('../hooks', () => ({
  useNotices: jest.fn(),
  useReadNotices: jest.fn(),
  // The sheet shows the notice it was given.
  useNotice: (_id: string, initial: unknown) => ({
    isPending: false,
    isError: false,
    data: initial,
  }),
}));

const notice = (id: string, title: string): Notice => ({
  id,
  title,
  body: 'Details',
  createdAt: new Date().toISOString(),
  attachmentPath: null,
  audienceLabel: 'General',
  author: null,
});

const markAllRead = jest.fn();
const fetchNextPage = jest.fn();

function mockNotices(pages: Notice[][], readIds: string[], hasNextPage = false) {
  (useNotices as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    isRefetching: false,
    isFetchingNextPage: false,
    hasNextPage,
    fetchNextPage,
    data: { pages },
  });
  (useReadNotices as jest.Mock).mockReturnValue({
    loaded: true,
    isRead: (n: { id: string }) => readIds.includes(n.id),
    markAllRead,
    markRead: jest.fn(),
  });
}

beforeEach(() => jest.clearAllMocks());

async function renderList() {
  await render(
    <PaperProvider theme={lightTheme}>
      <NoticeList />
    </PaperProvider>,
  );
}

const twoNotices = [[notice('n1', 'Holiday tomorrow'), notice('n2', 'Sports day')]];

test('opens on Unread, showing only notices not opened yet', async () => {
  mockNotices(twoNotices, ['n2']);
  await renderList();
  expect(useNotices).toHaveBeenLastCalledWith('c5', 'all');
  expect(screen.getByText('Holiday tomorrow')).toBeTruthy();
  expect(screen.queryByText('Sports day')).toBeNull();
});

test('All shows everything, with a dot only on unread notices', async () => {
  mockNotices(twoNotices, ['n2']);
  await renderList();
  await fireEvent.press(screen.getByText('All'));
  expect(screen.getByText('Sports day')).toBeTruthy();
  expect(screen.getAllByLabelText('Unread')).toHaveLength(1);
});

test.each([
  ['General', 'school'],
  ['Class', 'class'],
])('the %s filter asks for %s notices', async (label, filter) => {
  mockNotices(twoNotices, []);
  await renderList();
  await fireEvent.press(screen.getByText(label));
  expect(useNotices).toHaveBeenLastCalledWith('c5', filter);
});

test('Mark all as read marks every notice as read', async () => {
  mockNotices(twoNotices, []);
  await renderList();
  await fireEvent.press(screen.getByText('Mark all as read'));
  expect(markAllRead).toHaveBeenCalled();
});

test('with nothing unread, says so and offers all notices', async () => {
  mockNotices(twoNotices, ['n1', 'n2']);
  await renderList();
  expect(screen.getByText("You're all caught up.")).toBeTruthy();
  await fireEvent.press(screen.getByText('See all notices'));
  expect(screen.getByText('Holiday tomorrow')).toBeTruthy();
});

test('keeps loading older pages while there are few unread notices', async () => {
  mockNotices(twoNotices, ['n1', 'n2'], true);
  await renderList();
  expect(fetchNextPage).toHaveBeenCalled();
});

test('tapping a notice opens it in a sheet, without leaving the tab', async () => {
  mockNotices(twoNotices, []);
  await renderList();
  await fireEvent.press(screen.getByText('Holiday tomorrow'));
  expect(await screen.findByLabelText('Drag down to close')).toBeTruthy();
  expect(screen.getAllByText('Holiday tomorrow')).toHaveLength(2); // list + sheet
  expect(router.push).not.toHaveBeenCalled();
});
