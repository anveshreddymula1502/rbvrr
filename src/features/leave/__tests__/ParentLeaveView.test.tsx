import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { applyLeave, fetchStudentLeaves, LeaveOverlapError, withdrawLeave } from '../api';
import { ParentLeaveView } from '../components/ParentLeaveView';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 'p1' } } }),
}));
const arjun = { id: 's1', fullName: 'Arjun', rollNo: 1, classId: 'c5', className: 'Class 5-A' };
jest.mock('@/features/children/components/ChildProvider', () => ({
  useSelectedChild: () => ({ children: [arjun], selected: arjun }),
}));
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-12',
}));
jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  fetchStudentLeaves: jest.fn(),
  applyLeave: jest.fn(),
  withdrawLeave: jest.fn(),
}));

const leave = (over: object) => ({
  id: 'l1',
  studentId: 's1',
  studentName: 'Arjun',
  rollNo: 1,
  classId: 'c5',
  className: 'Class 5-A',
  fromDate: '2026-11-16',
  toDate: '2026-11-17',
  reason: 'Wedding',
  status: 'pending',
  createdAt: '2026-11-12T09:00:00Z',
  decisionNote: null,
  cancelledDates: [],
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  (fetchStudentLeaves as jest.Mock).mockResolvedValue([
    leave({}),
    leave({
      id: 'l2',
      fromDate: '2026-11-02',
      toDate: '2026-11-02',
      reason: 'Fever',
      status: 'rejected',
      decisionNote: 'Exam day',
    }),
  ]);
  (applyLeave as jest.Mock).mockResolvedValue(undefined);
  (withdrawLeave as jest.Mock).mockResolvedValue(undefined);
});

// gcTime Infinity: no clean-up timers left running after a test.
async function renderView(waitForList = true) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <ParentLeaveView />
      </PaperProvider>
    </QueryClientProvider>,
  );
  if (waitForList) await screen.findByText('Mon, 16 Nov – Tue, 17 Nov (2 days)');
}

test('lists requests with their status and the teacher note', async () => {
  await renderView();
  expect(screen.getByText('Waiting for approval')).toBeTruthy();
  expect(screen.getByText('Rejected')).toBeTruthy();
  expect(screen.getByText('Class teacher: Exam day')).toBeTruthy();
});

test('a pending request can be withdrawn', async () => {
  await renderView();
  await fireEvent.press(screen.getByText('Withdraw'));
  await waitFor(() => expect(withdrawLeave).toHaveBeenCalled());
  expect((withdrawLeave as jest.Mock).mock.calls[0][0]).toBe('l1');
});

test('apply: pick the days, give a reason, send', async () => {
  await renderView();
  await fireEvent.press(screen.getByText('Apply for leave'));
  expect(screen.getByText('Apply for leave for Arjun')).toBeTruthy();
  expect(screen.getByText('No days chosen yet')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('20 November 2026'));
  await fireEvent.press(screen.getByLabelText('21 November 2026'));
  expect(screen.getByText('Fri, 20 Nov – Sat, 21 Nov (2 days)')).toBeTruthy();

  await fireEvent.press(screen.getByText('Send to class teacher'));
  expect(await screen.findByText('Write a short reason')).toBeTruthy();

  await fireEvent.changeText(screen.getByLabelText('Reason for leave'), 'Cousin wedding');
  await fireEvent.press(screen.getByText('Send to class teacher'));
  await waitFor(() =>
    expect(applyLeave).toHaveBeenCalledWith(
      { studentId: 's1', fromDate: '2026-11-20', toDate: '2026-11-21', reason: 'Cousin wedding' },
      'p1',
    ),
  );
});

test('past days cannot be picked', async () => {
  await renderView();
  await fireEvent.press(screen.getByText('Apply for leave'));
  expect(screen.getByLabelText('11 November 2026').props.accessibilityState.disabled).toBe(true);
  await fireEvent.press(screen.getByLabelText('11 November 2026'));
  expect(screen.getByText('No days chosen yet')).toBeTruthy();
});

test('overlapping days are explained', async () => {
  (applyLeave as jest.Mock).mockRejectedValue(new LeaveOverlapError());
  await renderView();
  await fireEvent.press(screen.getByText('Apply for leave'));
  await fireEvent.press(screen.getByLabelText('16 November 2026'));
  await fireEvent.changeText(screen.getByLabelText('Reason for leave'), 'Trip');
  await fireEvent.press(screen.getByText('Send to class teacher'));
  expect(
    await screen.findByText('There is already a leave request for some of these days.'),
  ).toBeTruthy();
});

test('no requests yet', async () => {
  (fetchStudentLeaves as jest.Mock).mockResolvedValue([]);
  await renderView(false);
  expect(await screen.findByText('No leave requests for Arjun yet.')).toBeTruthy();
});
