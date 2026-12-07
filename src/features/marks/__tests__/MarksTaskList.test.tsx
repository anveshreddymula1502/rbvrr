import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { fetchMarksApprovals, fetchMarksTasks, type MarksTask } from '../api';
import { MarksTaskList } from '../components/MarksTaskList';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 't1' } } }),
}));
jest.mock('../api', () => ({
  fetchMarksTasks: jest.fn(),
  fetchMarksApprovals: jest.fn(),
}));

const task = (subjectName: string, status: MarksTask['status'], extra = {}): MarksTask => ({
  examId: 'hy',
  examName: 'Half-yearly',
  examDate: '2026-11-10',
  classId: 'c5',
  className: 'Class 5-A',
  subjectId: subjectName,
  subjectName,
  status,
  note: null,
  entered: 12,
  students: 18,
  ...extra,
});

async function renderList() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <MarksTaskList />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  (fetchMarksApprovals as jest.Mock).mockResolvedValue([]);
});

test('lists each subject under its exam with progress and status', async () => {
  (fetchMarksTasks as jest.Mock).mockResolvedValue([
    task('Mathematics', 'draft'),
    task('Telugu', 'returned', { note: 'Check roll 2' }),
  ]);
  await renderList();
  expect(await screen.findByText('HALF-YEARLY · CLASS 5-A · 10 NOV')).toBeTruthy();
  expect(screen.getAllByText('12 of 18 entered')).toHaveLength(2);
  expect(screen.getByText('Draft')).toBeTruthy();
  expect(screen.getByText('Sent back')).toBeTruthy();
  expect(screen.getByText('Class teacher: Check roll 2')).toBeTruthy();
  await fireEvent.press(screen.getByText('Mathematics'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/teacher/marks-sheet',
    params: { examId: 'hy', subjectId: 'Mathematics' },
  });
});

test('a class teacher sees marks waiting for approval first', async () => {
  (fetchMarksTasks as jest.Mock).mockResolvedValue([task('Mathematics', 'approved')]);
  (fetchMarksApprovals as jest.Mock).mockResolvedValue([
    {
      examId: 'hy',
      examName: 'Half-yearly',
      className: 'Class 10-A',
      subjectId: 'm10',
      subjectName: 'Science',
      teacher: 'K. Lakshmi',
      submittedAt: '2026-11-12T06:00:00Z',
    },
  ]);
  await renderList();
  expect(await screen.findByText('TO APPROVE · 1')).toBeTruthy();
  await fireEvent.press(screen.getByText('Science · Class 10-A'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/teacher/marks-sheet',
    params: { examId: 'hy', subjectId: 'm10' },
  });
});

test('no exams yet says so', async () => {
  (fetchMarksTasks as jest.Mock).mockResolvedValue([]);
  await renderList();
  expect(await screen.findByText(/No exams yet/)).toBeTruthy();
});
