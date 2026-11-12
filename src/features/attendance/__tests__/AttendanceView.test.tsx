import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import {
  fetchClassAttendance,
  fetchClassTeacherClasses,
  fetchRoster,
  saveAttendance,
  type AttendanceRecord,
} from '../api';
import { AttendanceView } from '../components/AttendanceView';

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({}) }));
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
  fetchClassTeacherClasses: jest.fn(),
  fetchRoster: jest.fn(),
  fetchClassAttendance: jest.fn(),
  saveAttendance: jest.fn(),
}));

const roster = [
  { id: 's1', fullName: 'Arjun', rollNo: 1 },
  { id: 's2', fullName: 'Kiran', rollNo: 2 },
  { id: 's3', fullName: 'Rahul', rollNo: 3 },
];
// Yesterday is marked (Rahul absent); today is not.
const saved: AttendanceRecord[] = [
  { studentId: 's1', date: '2026-11-11', status: 'present' },
  { studentId: 's2', date: '2026-11-11', status: 'present' },
  { studentId: 's3', date: '2026-11-11', status: 'absent' },
];

beforeEach(() => {
  jest.clearAllMocks();
  (fetchClassTeacherClasses as jest.Mock).mockResolvedValue([{ id: 'c5', name: 'Class 5-A' }]);
  (fetchRoster as jest.Mock).mockResolvedValue(roster);
  (fetchClassAttendance as jest.Mock).mockResolvedValue(saved);
  (saveAttendance as jest.Mock).mockResolvedValue(undefined);
});

// gcTime Infinity: no clean-up timers left running after a test.
async function renderView(waitForStudents = true) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <AttendanceView />
      </PaperProvider>
    </QueryClientProvider>,
  );
  if (waitForStudents) await screen.findByText('Arjun');
}

const row = (roll: number, name: string, status: string) =>
  screen.getByLabelText(`Roll ${roll}, ${name}, ${status}`);
// The bar's Save, or the confirm sheet's Save once it is open (shown last).
const saveButtons = () => screen.getAllByText('Save');

test('a day not marked yet starts with everyone present and can be saved as it is', async () => {
  await renderView();
  expect(row(1, 'Arjun', 'Present')).toBeTruthy();
  expect(row(3, 'Rahul', 'Present')).toBeTruthy();
  expect(screen.getByText('3 present, 0 absent')).toBeTruthy();
  expect(screen.getByText('Not marked yet')).toBeTruthy();
});

test('tap marks absent, long-press marks leave, all present resets', async () => {
  await renderView();
  await fireEvent.press(row(2, 'Kiran', 'Present'));
  expect(row(2, 'Kiran', 'Absent')).toBeTruthy();
  await fireEvent(row(3, 'Rahul', 'Present'), 'longPress');
  expect(screen.getByText('1 present, 1 absent, 1 on leave')).toBeTruthy();
  expect(screen.getByText('Unsaved changes')).toBeTruthy();

  await fireEvent.press(screen.getByText('All present'));
  expect(screen.getByText('3 present, 0 absent')).toBeTruthy();
});

test('save asks for confirmation, then saves the whole class for the day', async () => {
  await renderView();
  await fireEvent.press(row(2, 'Kiran', 'Present'));
  await fireEvent.press(saveButtons()[0]);
  expect(screen.getByText('Save attendance?')).toBeTruthy();
  expect(screen.getByText('Absent: Kiran')).toBeTruthy();

  await fireEvent.press(saveButtons().at(-1)!);
  await waitFor(() => expect(saveAttendance).toHaveBeenCalled());
  expect((saveAttendance as jest.Mock).mock.calls[0]).toEqual([
    [
      { studentId: 's1', date: '2026-11-12', status: 'present' },
      { studentId: 's2', date: '2026-11-12', status: 'absent' },
      { studentId: 's3', date: '2026-11-12', status: 'present' },
    ],
    't1',
  ]);
});

test('a failed save keeps the changes and offers to try again', async () => {
  (saveAttendance as jest.Mock).mockRejectedValue(new Error('offline'));
  await renderView();
  await fireEvent.press(row(2, 'Kiran', 'Present'));
  await fireEvent.press(saveButtons()[0]);
  await fireEvent.press(saveButtons().at(-1)!);

  expect(await screen.findByText(/Could not save/)).toBeTruthy();
  expect(row(2, 'Kiran', 'Absent')).toBeTruthy();
  expect(screen.getByText('Try again')).toBeTruthy();
});

test('a marked day shows what was saved; switching day with changes asks first', async () => {
  await renderView();
  await fireEvent.press(screen.getByLabelText(/^Wednesday, 11 November/));
  expect(row(3, 'Rahul', 'Absent')).toBeTruthy();
  expect(screen.getByText('Saved')).toBeTruthy();

  await fireEvent.press(row(3, 'Rahul', 'Absent'));
  await fireEvent.press(screen.getByLabelText(/^Today/));
  expect(screen.getByText('Discard changes?')).toBeTruthy();
  await fireEvent.press(screen.getByText('Keep editing'));
  expect(row(3, 'Rahul', 'Present')).toBeTruthy();
});

test('teachers who are not a class teacher are told who marks attendance', async () => {
  (fetchClassTeacherClasses as jest.Mock).mockResolvedValue([]);
  await renderView(false);
  expect(await screen.findByText(/marked by class teachers/)).toBeTruthy();
});
