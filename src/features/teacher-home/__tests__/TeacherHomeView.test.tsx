import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { fetchClassAttendance, fetchRoster } from '@/features/attendance/api';
import { fetchClassLeaves } from '@/features/leave/api';
import { fetchMarksApprovals } from '@/features/marks/api';
import { lightTheme } from '@/theme';

import { countHomeworkPostedSince, fetchTeachingClasses } from '../api';
import { TeacherHomeView } from '../components/TeacherHomeView';

jest.mock('expo-router', () => ({ router: { navigate: jest.fn(), push: jest.fn() } }));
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
jest.mock('@/features/leave/api', () => ({ fetchClassLeaves: jest.fn() }));
jest.mock('@/features/marks/api', () => ({ fetchMarksApprovals: jest.fn() }));
jest.mock('@/features/attendance/api', () => ({
  fetchClassAttendance: jest.fn(),
  fetchRoster: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([
    {
      id: 'c5',
      name: 'Class 5-A',
      isClassTeacher: true,
      classTeacher: 'K. Lakshmi',
      subjects: ['Mathematics', 'Telugu'],
    },
    {
      id: 'c10',
      name: 'Class 10-A',
      isClassTeacher: false,
      classTeacher: 'P. Ramesh',
      subjects: ['Mathematics'],
    },
  ]);
  (fetchRoster as jest.Mock).mockResolvedValue([
    { id: 's1', fullName: 'Divya', rollNo: 1 },
    { id: 's2', fullName: 'Sneha', rollNo: 2 },
  ]);
  (countHomeworkPostedSince as jest.Mock).mockResolvedValue(2);
  (fetchClassAttendance as jest.Mock).mockResolvedValue([]);
  (fetchClassLeaves as jest.Mock).mockResolvedValue([]);
  (fetchMarksApprovals as jest.Mock).mockResolvedValue([]);
});

async function renderHome() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <TeacherHomeView />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('today checklist: attendance to mark, leave, homework, with progress', async () => {
  (fetchClassLeaves as jest.Mock).mockResolvedValue([
    { id: 'l1', status: 'pending' },
    { id: 'l2', status: 'approved' },
  ]);
  await renderHome();
  expect(await screen.findByLabelText('To do: Mark attendance · Class 5-A')).toBeTruthy();
  expect(await screen.findByLabelText('To do: 1 leave request to review')).toBeTruthy();
  expect(await screen.findByLabelText('Done: Homework posted · 2 items')).toBeTruthy();
  expect(screen.getByText('0 of 2 done')).toBeTruthy();
  // Leave is asked for only the classes this teacher is class teacher of.
  expect(fetchClassLeaves).toHaveBeenCalledWith(['c5'], '2026-11-12');
});

test('checklist rows open the register and the leave requests', async () => {
  (fetchClassLeaves as jest.Mock).mockResolvedValue([{ id: 'l1', status: 'pending' }]);
  await renderHome();
  await fireEvent.press(await screen.findByLabelText('To do: Mark attendance · Class 5-A'));
  expect(router.navigate).toHaveBeenCalledWith({
    pathname: '/teacher/attendance',
    params: expect.objectContaining({ classId: 'c5', date: '2026-11-12' }),
  });
  await fireEvent.press(await screen.findByLabelText('To do: 1 leave request to review'));
  expect(router.navigate).toHaveBeenCalledWith('/teacher/leave');
});

test('marked attendance and no waiting leave tick off: all done', async () => {
  (fetchClassAttendance as jest.Mock).mockResolvedValue([
    { studentId: 's1', date: '2026-11-12', status: 'present' },
    { studentId: 's2', date: '2026-11-12', status: 'absent' },
  ]);
  await renderHome();
  expect(
    await screen.findByLabelText('Done: Attendance marked · Class 5-A, 1 present, 1 absent'),
  ).toBeTruthy();
  expect(await screen.findByLabelText('Done: No leave requests waiting')).toBeTruthy();
  expect(await screen.findByText('All done')).toBeTruthy();
});

test('marks waiting for approval are a task that opens the Marks tab', async () => {
  (fetchMarksApprovals as jest.Mock).mockResolvedValue([
    { examId: 'e1', subjectId: 'm1' },
    { examId: 'e1', subjectId: 'm2' },
  ]);
  await renderHome();
  await fireEvent.press(await screen.findByLabelText('To do: Marks to approve · 2 subjects'));
  expect(router.navigate).toHaveBeenCalledWith('/teacher/marks');
  expect(screen.getByText('1 of 3 done')).toBeTruthy(); // no leave waiting
});

test('class tiles show role, size and today’s attendance', async () => {
  (fetchClassAttendance as jest.Mock).mockImplementation(async (classId: string) =>
    classId === 'c10'
      ? [
          { studentId: 's1', date: '2026-11-12', status: 'present' },
          { studentId: 's2', date: '2026-11-12', status: 'absent' },
        ]
      : [],
  );
  await renderHome();
  expect(await screen.findByText('Class teacher')).toBeTruthy();
  expect(screen.getByText('Mathematics')).toBeTruthy();
  expect((await screen.findAllByText('2 students')).length).toBe(2);
  expect(await screen.findByText('Not marked')).toBeTruthy();
  expect(await screen.findByText('Marked · 1/2')).toBeTruthy();
});

test('tile actions open the register and the homework and notice forms for that class', async () => {
  await renderHome();
  await fireEvent.press(await screen.findByLabelText('Attendance, Class 10-A'));
  expect(router.navigate).toHaveBeenCalledWith({
    pathname: '/teacher/attendance',
    params: expect.objectContaining({ classId: 'c10' }),
  });
  await fireEvent.press(screen.getByLabelText('Post homework, Class 10-A'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/teacher/homework-form',
    params: { classId: 'c10' },
  });
  await fireEvent.press(screen.getByLabelText('Add notice, Class 5-A'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/teacher/notice-form',
    params: { classId: 'c5' },
  });
});

test('the class sheet posts homework for one subject', async () => {
  await renderHome();
  await fireEvent.press(await screen.findByLabelText(/^Class 5-A, class teacher, attendance/));
  await fireEvent.press(await screen.findByText('Post Telugu homework'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/teacher/homework-form',
    params: { classId: 'c5', subjectName: 'Telugu' },
  });
});

test('tapping a tile opens the class sheet', async () => {
  await renderHome();
  await fireEvent.press(await screen.findByLabelText(/^Class 10-A, Mathematics, attendance/));
  expect(await screen.findByText('Class teacher: P. Ramesh · 2 students')).toBeTruthy();
  expect(screen.getByText('Mark attendance for Class 10-A')).toBeTruthy();
  expect(screen.getByText('Post Mathematics homework')).toBeTruthy();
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
