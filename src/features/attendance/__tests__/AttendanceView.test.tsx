import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { cancelLeaveDay, fetchClassLeaves } from '@/features/leave/api';
import { fetchTeachingClasses } from '@/features/teacher-home/api';
import { lightTheme } from '@/theme';

import {
  AlreadyMarkedError,
  fetchClassAttendance,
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
jest.mock('@/features/teacher-home/api', () => ({ fetchTeachingClasses: jest.fn() }));
jest.mock('@/features/leave/api', () => ({
  fetchClassLeaves: jest.fn(),
  cancelLeaveDay: jest.fn(),
}));
jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  fetchRoster: jest.fn(),
  fetchClassAttendance: jest.fn(),
  saveAttendance: jest.fn(),
}));

const class5 = { id: 'c5', name: 'Class 5-A', isClassTeacher: true, subjects: ['Mathematics'] };
const class10 = { id: 'c10', name: 'Class 10-A', isClassTeacher: false, subjects: ['Mathematics'] };
const rosters: Record<string, { id: string; fullName: string; rollNo: number }[]> = {
  c5: [
    { id: 's1', fullName: 'Arjun', rollNo: 1 },
    { id: 's2', fullName: 'Kiran', rollNo: 2 },
    { id: 's3', fullName: 'Rahul', rollNo: 3 },
  ],
  c10: [{ id: 's4', fullName: 'Divya', rollNo: 1 }],
};
// In 5-A yesterday is marked (Rahul absent, Kiran on leave); today is not.
const saved: AttendanceRecord[] = [
  { studentId: 's1', date: '2026-11-11', status: 'present' },
  { studentId: 's2', date: '2026-11-11', status: 'leave' },
  { studentId: 's3', date: '2026-11-11', status: 'absent' },
];

beforeEach(() => {
  jest.clearAllMocks();
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([class5, class10]);
  (fetchRoster as jest.Mock).mockImplementation(async (classId: string) => rosters[classId]);
  (fetchClassAttendance as jest.Mock).mockImplementation(async (classId: string) =>
    classId === 'c5' ? saved : [],
  );
  (saveAttendance as jest.Mock).mockResolvedValue(undefined);
  (fetchClassLeaves as jest.Mock).mockResolvedValue([]);
  (cancelLeaveDay as jest.Mock).mockResolvedValue(undefined);
});

// Kiran (5-A) on approved leave today.
const kiranLeave = {
  id: 'l1',
  studentId: 's2',
  studentName: 'Kiran',
  rollNo: 2,
  classId: 'c5',
  className: 'Class 5-A',
  fromDate: '2026-11-12',
  toDate: '2026-11-13',
  reason: 'Family function',
  status: 'approved',
  createdAt: '2026-11-10T09:00:00Z',
  decisionNote: null,
  cancelledDates: [],
};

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

const button = (word: 'Present' | 'Absent', name: string) =>
  screen.getByLabelText(`${word}, ${name}`);
const isChosen = (word: 'Present' | 'Absent', name: string) =>
  button(word, name).props.accessibilityState.checked;
// The bar's Save, or the confirm sheet's Save once it is open (shown last).
const saveButtons = () => screen.getAllByText('Save');

test('shows the class being marked; a new day starts with everyone present', async () => {
  await renderView();
  expect(screen.getByText('Marking attendance for')).toBeTruthy();
  expect(screen.getByText('Class 5-A')).toBeTruthy();
  expect(isChosen('Present', 'Arjun')).toBe(true);
  expect(isChosen('Absent', 'Arjun')).toBe(false);
  expect(screen.getByText('3 present, 0 absent')).toBeTruthy();
  expect(screen.getByText('Not saved yet')).toBeTruthy();
});

test('P and A mark each student; All present resets', async () => {
  await renderView();
  await fireEvent.press(button('Absent', 'Kiran'));
  expect(isChosen('Absent', 'Kiran')).toBe(true);
  expect(isChosen('Present', 'Kiran')).toBe(false);
  expect(screen.getByText('2 present, 1 absent')).toBeTruthy();

  await fireEvent.press(button('Present', 'Kiran'));
  expect(screen.getByText('3 present, 0 absent')).toBeTruthy();

  await fireEvent.press(button('Absent', 'Rahul'));
  await fireEvent.press(screen.getByText('All present'));
  expect(screen.getByText('3 present, 0 absent')).toBeTruthy();
});

test('save asks for confirmation, then saves the whole class for the day', async () => {
  await renderView();
  await fireEvent.press(button('Absent', 'Kiran'));
  await fireEvent.press(saveButtons()[0]);
  expect(screen.getByText('Save attendance?')).toBeTruthy();
  expect(screen.getByText('Absent: Kiran')).toBeTruthy();
  expect(screen.getByText('Once saved, this attendance cannot be changed.')).toBeTruthy();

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
  await fireEvent.press(button('Absent', 'Kiran'));
  await fireEvent.press(saveButtons()[0]);
  await fireEvent.press(saveButtons().at(-1)!);

  expect(await screen.findByText(/Could not save/)).toBeTruthy();
  expect(isChosen('Absent', 'Kiran')).toBe(true);
  expect(screen.getByText('Try again')).toBeTruthy();
});

test('a saved day is locked: shown read-only with no save', async () => {
  await renderView();
  await fireEvent.press(screen.getByLabelText(/^Wednesday, 11 November/));
  expect(isChosen('Absent', 'Rahul')).toBe(true);
  expect(screen.getByText('On leave')).toBeTruthy();
  expect(screen.getByText('Saved')).toBeTruthy();
  expect(screen.getByText(/cannot be changed/)).toBeTruthy();
  expect(button('Present', 'Rahul').props.accessibilityState.disabled).toBe(true);
  expect(screen.queryByText('Save')).toBeNull();
  expect(screen.queryByText('All present')).toBeNull();
});

test('after saving, the day locks', async () => {
  await renderView();
  await fireEvent.press(button('Absent', 'Kiran'));
  (fetchClassAttendance as jest.Mock).mockResolvedValue([
    ...saved,
    { studentId: 's1', date: '2026-11-12', status: 'present' },
    { studentId: 's2', date: '2026-11-12', status: 'absent' },
    { studentId: 's3', date: '2026-11-12', status: 'present' },
  ]);
  await fireEvent.press(saveButtons()[0]);
  await fireEvent.press(saveButtons().at(-1)!);

  expect(await screen.findByText('Saved')).toBeTruthy();
  expect(isChosen('Absent', 'Kiran')).toBe(true);
  expect(button('Present', 'Kiran').props.accessibilityState.disabled).toBe(true);
});

test('if another teacher saved first, their attendance is shown', async () => {
  (saveAttendance as jest.Mock).mockRejectedValue(new AlreadyMarkedError());
  await renderView();
  await fireEvent.press(button('Absent', 'Kiran'));
  (fetchClassAttendance as jest.Mock).mockResolvedValue([
    { studentId: 's1', date: '2026-11-12', status: 'present' },
    { studentId: 's2', date: '2026-11-12', status: 'present' },
    { studentId: 's3', date: '2026-11-12', status: 'absent' },
  ]);
  await fireEvent.press(saveButtons()[0]);
  await fireEvent.press(saveButtons().at(-1)!);

  expect(await screen.findByText(/Another teacher saved this day first/)).toBeTruthy();
  expect(isChosen('Absent', 'Rahul')).toBe(true);
  expect(isChosen('Present', 'Kiran')).toBe(true);
});

test('switching class shows that class; with unsaved changes it asks first', async () => {
  await renderView();
  await fireEvent.press(screen.getByLabelText('Marking attendance for Class 5-A. Change class'));
  await fireEvent.press(screen.getByLabelText('Class 10-A'));
  expect(await screen.findByText('Divya')).toBeTruthy();
  expect(screen.queryByText('Arjun')).toBeNull();

  await fireEvent.press(button('Absent', 'Divya'));
  await fireEvent.press(screen.getByLabelText('Marking attendance for Class 10-A. Change class'));
  await fireEvent.press(screen.getByLabelText('Class 5-A'));
  expect(screen.getByText('Discard changes?')).toBeTruthy();
  await fireEvent.press(screen.getByText('Keep editing'));
  expect(isChosen('Absent', 'Divya')).toBe(true);
});

test('a teacher with no classes is told the office assigns them', async () => {
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([]);
  await renderView(false);
  expect(await screen.findByText(/No classes are assigned to you yet/)).toBeTruthy();
});

test('a child on approved leave starts Absent and cannot be marked Present', async () => {
  (fetchClassLeaves as jest.Mock).mockResolvedValue([kiranLeave]);
  await renderView();
  expect(isChosen('Absent', 'Kiran')).toBe(true);
  expect(screen.getByText('On approved leave')).toBeTruthy();
  expect(button('Present', 'Kiran').props.accessibilityState.disabled).toBe(true);
  expect(screen.getByText('2 present, 1 absent')).toBeTruthy();

  // All present leaves the child on leave alone.
  await fireEvent.press(button('Absent', 'Rahul'));
  await fireEvent.press(screen.getByText('All present'));
  expect(isChosen('Absent', 'Kiran')).toBe(true);
});

test('the class teacher can cancel a leave day; the child can then be marked', async () => {
  (fetchClassLeaves as jest.Mock).mockResolvedValue([kiranLeave]);
  await renderView();
  await fireEvent.press(screen.getByLabelText('Cancel leave for this day, Kiran'));
  expect(screen.getByText('Cancel leave for this day?')).toBeTruthy();

  (fetchClassLeaves as jest.Mock).mockResolvedValue([
    { ...kiranLeave, cancelledDates: ['2026-11-12'] },
  ]);
  await fireEvent.press(screen.getAllByText('Cancel leave').at(-1)!);
  await waitFor(() => expect(cancelLeaveDay).toHaveBeenCalledWith('l1', '2026-11-12', ''));
  await waitFor(() => expect(isChosen('Present', 'Kiran')).toBe(true));
  expect(screen.queryByText('On approved leave')).toBeNull();
});

test('a subject teacher sees the leave but cannot cancel it', async () => {
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([{ ...class5, isClassTeacher: false }]);
  (fetchClassLeaves as jest.Mock).mockResolvedValue([kiranLeave]);
  await renderView();
  expect(screen.getByText('On approved leave')).toBeTruthy();
  expect(screen.queryByLabelText('Cancel leave for this day, Kiran')).toBeNull();
});
