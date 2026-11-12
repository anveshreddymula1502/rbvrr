import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { fetchTeachingClasses } from '@/features/teacher-home/api';
import { lightTheme } from '@/theme';

import { decideLeave, fetchClassLeaves } from '../api';
import { LeaveReviewView } from '../components/LeaveReviewView';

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
jest.mock('@/features/teacher-home/api', () => ({ fetchTeachingClasses: jest.fn() }));
jest.mock('../api', () => ({ fetchClassLeaves: jest.fn(), decideLeave: jest.fn() }));

const kiran = {
  id: 'l1',
  studentId: 's2',
  studentName: 'Kiran',
  rollNo: 2,
  classId: 'c5',
  className: 'Class 5-A',
  fromDate: '2026-11-16',
  toDate: '2026-11-17',
  reason: 'Family function',
  status: 'pending',
  createdAt: '2026-11-12T09:00:00Z',
  decisionNote: null,
  cancelledDates: [],
};
const class5 = {
  id: 'c5',
  name: 'Class 5-A',
  isClassTeacher: true,
  classTeacher: 'K. Lakshmi',
  subjects: [],
};
const class10 = {
  id: 'c10',
  name: 'Class 10-A',
  isClassTeacher: false,
  classTeacher: 'P. Ramesh',
  subjects: [],
};

beforeEach(() => {
  jest.clearAllMocks();
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([class5, class10]);
  (fetchClassLeaves as jest.Mock).mockResolvedValue([
    kiran,
    { ...kiran, id: 'l0', studentName: 'Rahul', status: 'approved', reason: 'Trip' },
  ]);
  (decideLeave as jest.Mock).mockResolvedValue(undefined);
});

async function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <LeaveReviewView />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('only the class teacher own classes are asked for; pending first', async () => {
  await renderView();
  expect(await screen.findByText('WAITING FOR YOU (1)')).toBeTruthy();
  expect(screen.getByText('Kiran · Class 5-A · Roll 2')).toBeTruthy();
  expect(screen.getByText('DECIDED')).toBeTruthy();
  expect(screen.getByText('Approved')).toBeTruthy();
  expect(fetchClassLeaves).toHaveBeenCalledWith(['c5'], '2026-10-13');
});

test('approve with a note', async () => {
  await renderView();
  await fireEvent.press(await screen.findByText('Approve'));
  expect(screen.getByText('Approve leave?')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Note for the parent'), 'OK, take care');
  await fireEvent.press(screen.getAllByText('Approve').at(-1)!);
  await waitFor(() => expect(decideLeave).toHaveBeenCalledWith('l1', true, 'OK, take care'));
});

test('reject', async () => {
  await renderView();
  await fireEvent.press(await screen.findByText('Reject'));
  expect(screen.getByText('Reject leave?')).toBeTruthy();
  await fireEvent.press(screen.getAllByText('Reject').at(-1)!);
  await waitFor(() => expect(decideLeave).toHaveBeenCalledWith('l1', false, ''));
});

test('teachers who are not class teachers are told who decides', async () => {
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([class10]);
  await renderView();
  expect(await screen.findByText(/Leave requests go to the class teacher/)).toBeTruthy();
  expect(fetchClassLeaves).not.toHaveBeenCalled();
});
