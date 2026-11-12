import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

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
const mockMarkRead = jest.fn();
jest.mock('../hooks', () => ({
  useHomework: jest.fn(),
  // h2 was opened before.
  useReadHomework: () => ({
    loaded: true,
    isRead: (h: { id: string }) => h.id === 'h2',
    markRead: mockMarkRead,
  }),
  // The sheet shows the homework it was given.
  useHomeworkItem: (_id: string, initial: unknown) => ({
    isPending: false,
    isError: false,
    data: initial,
  }),
}));

// Given at 10 am local time on `givenDay` (November 2026).
const hw = (id: string, subject: string, givenDay: number, dueDate: string): Homework => ({
  id,
  title: `${subject} homework`,
  details: '',
  dueDate,
  subject,
  attachmentPath: null,
  author: null,
  createdAt: new Date(2026, 10, givenDay, 10).toISOString(),
});

beforeEach(() => {
  jest.clearAllMocks();
  (useHomework as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    data: [
      hw('h1', 'Mathematics', 11, '2026-11-12'),
      hw('h2', 'Telugu', 10, '2026-11-11'),
      hw('h3', 'English', 9, '2026-11-23'),
    ],
  });
});

async function renderList() {
  await render(
    <PaperProvider theme={lightTheme}>
      <HomeworkList />
    </PaperProvider>,
  );
}

test('opens on today with only the homework given today', async () => {
  await renderList();
  expect(screen.getByText('GIVEN TODAY')).toBeTruthy();
  expect(screen.getByText('Mathematics homework')).toBeTruthy();
  expect(screen.getByText('Mathematics · Due tomorrow')).toBeTruthy();
  expect(screen.queryByText('Telugu homework')).toBeNull();
});

test('the week strip shows today and the six days before, nothing in the future', async () => {
  await renderList();
  expect(screen.getByLabelText('Today, Wednesday, 11 November, 1 homework')).toBeTruthy();
  expect(screen.getByLabelText('Monday, 9 November, 1 homework')).toBeTruthy();
  expect(screen.getByLabelText('Thursday, 5 November')).toBeTruthy();
  expect(screen.queryByLabelText(/12 November/)).toBeNull();
  expect(screen.queryByLabelText(/4 November/)).toBeNull();
});

test('picking a day shows the homework given that day', async () => {
  await renderList();
  await fireEvent.press(screen.getByLabelText(/^Tuesday, 10 November/));
  expect(screen.getByText('GIVEN TUE, 10 NOV')).toBeTruthy();
  expect(screen.getByText('Telugu homework')).toBeTruthy();
  expect(screen.queryByText('Mathematics homework')).toBeNull();
});

test('a day without homework says so', async () => {
  await renderList();
  await fireEvent.press(screen.getByLabelText('Sunday, 8 November'));
  expect(screen.getByText('No homework was given Sun, 8 Nov.')).toBeTruthy();
});

test('tapping homework opens it in a sheet, without leaving the tab', async () => {
  await renderList();
  await fireEvent.press(screen.getByText('Mathematics homework'));
  expect(await screen.findByLabelText('Drag down to close')).toBeTruthy();
  expect(screen.getByText('HOMEWORK · MATHEMATICS')).toBeTruthy();
  expect(router.push).not.toHaveBeenCalled();
});

test('homework not opened yet has an unread dot; opening it marks it read', async () => {
  await renderList();
  expect(screen.getByLabelText('Unread')).toBeTruthy(); // Mathematics, given today
  await fireEvent.press(screen.getByText('Mathematics homework'));
  expect(mockMarkRead).toHaveBeenCalledWith('h1');

  await fireEvent.press(screen.getByLabelText(/^Tuesday, 10 November/));
  expect(screen.getByText('Telugu homework')).toBeTruthy();
  expect(screen.queryByLabelText('Unread')).toBeNull();
});
