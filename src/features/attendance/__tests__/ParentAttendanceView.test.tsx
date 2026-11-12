import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { fetchEventsBetween } from '@/features/calendar/api';
import { lightTheme } from '@/theme';

import { fetchStudentAttendance } from '../api';
import { ParentAttendanceView } from '../components/ParentAttendanceView';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
const arjun = { id: 's1', fullName: 'Arjun', rollNo: 1, classId: 'c5', className: 'Class 5-A' };
const divya = { id: 's2', fullName: 'Divya', rollNo: 1, classId: 'c10', className: 'Class 10-A' };
let mockSelected = arjun;
jest.mock('@/features/children/components/ChildProvider', () => ({
  useSelectedChild: () => ({ children: [arjun, divya], selected: mockSelected }),
}));
jest.mock('@/features/school/api', () => ({
  fetchSchool: jest.fn().mockResolvedValue({ academic_year: '2026-27' }),
}));
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-12',
}));
jest.mock('@/features/calendar/api', () => ({ fetchEventsBetween: jest.fn() }));
jest.mock('../api', () => ({ fetchStudentAttendance: jest.fn() }));
jest.mock('@/features/leave/api', () => ({
  fetchStudentLeaves: jest.fn().mockResolvedValue([
    {
      id: 'l1',
      studentId: 's1',
      status: 'approved',
      fromDate: '2026-11-11',
      toDate: '2026-11-11',
      cancelledDates: [],
    },
  ]),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockSelected = arjun;
  (fetchStudentAttendance as jest.Mock).mockImplementation(async (id: string) =>
    id === 's1'
      ? [
          { date: '2026-10-12', status: 'present' },
          { date: '2026-10-13', status: 'leave' },
          { date: '2026-10-24', status: 'absent' },
          { date: '2026-11-09', status: 'present' },
          { date: '2026-11-10', status: 'present' },
          { date: '2026-11-11', status: 'absent' },
        ]
      : [],
  );
  (fetchEventsBetween as jest.Mock).mockImplementation(async (from: string) =>
    from === '2026-10-01'
      ? [
          {
            id: 'e1',
            title: 'Dussehra holidays',
            description: '',
            startDate: '2026-10-05',
            endDate: '2026-10-07',
            type: 'holiday',
          },
        ]
      : [],
  );
});

async function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <ParentAttendanceView />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('shows this month and the school year so far, from 1 June', async () => {
  await renderView();
  expect(await screen.findByText('November')).toBeTruthy();
  expect(screen.getByText('2 of 3 days present')).toBeTruthy();
  expect(screen.getByText('67%')).toBeTruthy();
  // Year: 3 present of 5 (the leave is left out).
  expect(screen.getByText('3 of 5 days present')).toBeTruthy();
  expect(screen.getByText('60%')).toBeTruthy();
  expect(fetchStudentAttendance).toHaveBeenCalledWith('s1', '2026-06-01', '2026-11-12');
});

test('lists the days absent in the month and describes each day', async () => {
  await renderView();
  expect(await screen.findByText('Wed, 11 Nov')).toBeTruthy();
  expect(screen.getByLabelText('11 November 2026, Absent')).toBeTruthy();
  expect(screen.getByLabelText('10 November 2026, Present')).toBeTruthy();
  expect(screen.getByText('Thu, 12 Nov · Not marked')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('11 November 2026, Absent'));
  expect(await screen.findByText('Wed, 11 Nov · Absent (approved leave)')).toBeTruthy();
});

test('an earlier month shows its holidays, leave and absences; next month is the limit', async () => {
  await renderView();
  await screen.findByText('November 2026');
  expect(screen.getByLabelText('Next month').props.accessibilityState.disabled).toBe(true);

  await fireEvent.press(screen.getByLabelText('Previous month'));
  expect(await screen.findByLabelText('6 October 2026, Holiday')).toBeTruthy();
  expect(screen.getByLabelText('13 October 2026, Leave')).toBeTruthy();
  expect(screen.getByText('Sat, 24 Oct')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('6 October 2026, Holiday'));
  expect(screen.getByText('Tue, 6 Oct · Holiday · Dussehra holidays')).toBeTruthy();
});

test('a month with no absences says so', async () => {
  (fetchStudentAttendance as jest.Mock).mockResolvedValue([
    { date: '2026-11-10', status: 'present' },
  ]);
  await renderView();
  expect(await screen.findByText('No absences this month.')).toBeTruthy();
});

test('a child with nothing marked yet gets a friendly message', async () => {
  mockSelected = divya;
  await renderView();
  expect(
    await screen.findByText('No attendance has been taken for Divya this school year yet.'),
  ).toBeTruthy();
});

test('an error offers a retry', async () => {
  (fetchStudentAttendance as jest.Mock).mockRejectedValue(new Error('offline'));
  await renderView();
  expect(await screen.findByText('Could not load attendance.')).toBeTruthy();
});
