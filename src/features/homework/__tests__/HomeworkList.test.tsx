import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { switchChild } from '@/test/switchChild';
import { lightTheme } from '@/theme';

import type { Homework } from '../api';
import { HomeworkList } from '../components/HomeworkList';
import { useHomework } from '../hooks';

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
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-11',
}));
jest.mock('../hooks', () => ({ useHomework: jest.fn() }));

const hw = (id: string, subject: string, dueDate: string): Homework => ({
  id,
  title: `${subject} homework`,
  details: '',
  dueDate,
  subject,
  attachmentPath: null,
  author: null,
  createdAt: '2026-11-01T00:00:00Z',
});

beforeEach(() => {
  jest.clearAllMocks();
  (useHomework as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    data: [hw('h1', 'Telugu', '2026-11-11'), hw('h2', 'Mathematics', '2026-11-12')],
  });
});

async function renderList() {
  await render(
    <PaperProvider theme={lightTheme}>
      <HomeworkList />
    </PaperProvider>,
  );
}

test('shows homework under Today and Tomorrow', async () => {
  await renderList();
  expect(screen.getByText('TODAY')).toBeTruthy();
  expect(screen.getByText('TOMORROW')).toBeTruthy();
  expect(screen.getByText('Telugu homework')).toBeTruthy();
  expect(screen.getByText('Due tomorrow')).toBeTruthy();
});

test('filters by subject', async () => {
  await renderList();
  // The chip comes first; the card below also shows the subject name.
  await fireEvent.press(screen.getAllByText('Mathematics')[0]);
  expect(screen.queryByText('Telugu homework')).toBeNull();
  expect(screen.getByText('Mathematics homework')).toBeTruthy();
  await fireEvent.press(screen.getByText('All subjects'));
  expect(screen.getByText('Telugu homework')).toBeTruthy();
});

test('tapping homework opens its details', async () => {
  await renderList();
  await fireEvent.press(screen.getByText('Mathematics homework'));
  expect(router.push).toHaveBeenCalledWith('/parent/homework/h2');
});

test('the child can be switched on the homework screen, even while loading', async () => {
  (useHomework as jest.Mock).mockReturnValue({ isPending: true, isError: false });
  await renderList();
  await switchChild('Divya, Class 10-A');
  expect(mockSelect).toHaveBeenCalledWith('s2');
});
