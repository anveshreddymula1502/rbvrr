import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { fetchClassAttendance } from '@/features/attendance/api';
import { lightTheme } from '@/theme';

import { countHomeworkPostedSince, fetchTeachingClasses } from '../api';
import { TeacherHomeView } from '../components/TeacherHomeView';

jest.mock('expo-router', () => ({ router: { navigate: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 't1' } } }),
}));
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-12',
}));
jest.mock('../api', () => ({
  fetchTeachingClasses: jest.fn(),
  countHomeworkPostedSince: jest.fn(),
}));
jest.mock('@/features/attendance/api', () => ({ fetchClassAttendance: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([
    { id: 'c5', name: 'Class 5-A', isClassTeacher: true, subjects: ['Mathematics', 'Telugu'] },
    { id: 'c10', name: 'Class 10-A', isClassTeacher: false, subjects: ['Mathematics'] },
  ]);
  (countHomeworkPostedSince as jest.Mock).mockResolvedValue(2);
  (fetchClassAttendance as jest.Mock).mockResolvedValue([]);
});

async function renderHome() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <TeacherHomeView />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('shows attendance still to mark, homework posted today and every class', async () => {
  await renderHome();
  expect(await screen.findByText('Mark attendance for Class 5-A')).toBeTruthy();
  expect(await screen.findByText('2 homework items')).toBeTruthy();
  expect(screen.getByText('Class teacher · Mathematics, Telugu')).toBeTruthy();
  expect(screen.getByText('Mathematics')).toBeTruthy();
  // Only the class teacher's own class has an attendance task.
  expect(screen.queryByText(/attendance for Class 10-A/)).toBeNull();
});

test('tapping the task opens the register on that class and today', async () => {
  await renderHome();
  await fireEvent.press(await screen.findByText('Mark attendance for Class 5-A'));
  expect(router.navigate).toHaveBeenCalledWith({
    pathname: '/teacher/attendance',
    params: expect.objectContaining({ classId: 'c5', date: '2026-11-12' }),
  });
});

test('once marked, the task shows today’s totals', async () => {
  (fetchClassAttendance as jest.Mock).mockResolvedValue([
    { studentId: 's1', date: '2026-11-12', status: 'present' },
    { studentId: 's2', date: '2026-11-12', status: 'absent' },
    { studentId: 's1', date: '2026-11-11', status: 'absent' },
  ]);
  await renderHome();
  expect(await screen.findByText('Class 5-A attendance marked')).toBeTruthy();
  expect(screen.getByText('1 present, 1 absent')).toBeTruthy();
});

test('a teacher with no classes is told the office assigns them', async () => {
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([]);
  await renderHome();
  expect(await screen.findByText(/No classes are assigned to you yet/)).toBeTruthy();
});

test('an error offers a retry', async () => {
  (fetchTeachingClasses as jest.Mock).mockRejectedValue(new Error('offline'));
  await renderHome();
  expect(await screen.findByText('Could not load your classes.')).toBeTruthy();
});
