import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { switchChild } from '@/test/switchChild';
import { lightTheme } from '@/theme';

import type { Notice } from '../api';
import { NoticeList } from '../components/NoticeList';
import { useNotices, useReadNotices } from '../hooks';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
const arjun = { id: 's1', fullName: 'Arjun', rollNo: 1, classId: 'c5', className: 'Class 5-A' };
const divya = { id: 's2', fullName: 'Divya', rollNo: 1, classId: 'c10', className: 'Class 10-A' };
const mockSelect = jest.fn();
jest.mock('@/features/children/components/ChildProvider', () => ({
  useSelectedChild: () => ({ children: [arjun, divya], selected: arjun, select: mockSelect }),
}));
jest.mock('../hooks', () => ({ useNotices: jest.fn(), useReadNotices: jest.fn() }));

const notice = (id: string, title: string): Notice => ({
  id,
  title,
  body: 'Details',
  createdAt: new Date().toISOString(),
  attachmentPath: null,
  audienceLabel: 'Whole school',
  author: null,
});

beforeEach(() => {
  jest.clearAllMocks();
  (useNotices as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    data: { pages: [[notice('n1', 'Holiday tomorrow'), notice('n2', 'Sports day')]] },
  });
  (useReadNotices as jest.Mock).mockReturnValue({ isRead: (id: string) => id === 'n2' });
});

async function renderList() {
  await render(
    <PaperProvider theme={lightTheme}>
      <NoticeList />
    </PaperProvider>,
  );
}

test('shows notices with an unread dot only on unopened ones', async () => {
  await renderList();
  expect(screen.getByText('Holiday tomorrow')).toBeTruthy();
  expect(screen.getByText('Sports day')).toBeTruthy();
  expect(screen.getAllByLabelText('Unread')).toHaveLength(1);
});

test('the class filter chip is named after the child’s class and changes the query', async () => {
  await renderList();
  expect(useNotices).toHaveBeenLastCalledWith('c5', 'all');
  await fireEvent.press(screen.getByText('Class 5-A'));
  expect(useNotices).toHaveBeenLastCalledWith('c5', 'class');
});

test('tapping a notice opens it', async () => {
  await renderList();
  await fireEvent.press(screen.getByText('Holiday tomorrow'));
  expect(router.push).toHaveBeenCalledWith('/parent/notice/n1');
});

test('the child can be switched on the notices screen', async () => {
  await renderList();
  await switchChild('Divya, Class 10-A');
  expect(mockSelect).toHaveBeenCalledWith('s2');
});
