import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { fetchRoster } from '@/features/attendance/api';
import { lightTheme } from '@/theme';

import { MarksSheetView } from '../components/MarksSheetView';
import { decideMarks, fetchMarksSheet, saveMarks, submitMarks, type MarksSheet } from '../sheetApi';

jest.mock('expo-router', () => ({ usePreventRemove: jest.fn() }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 't1' } } }),
}));
jest.mock('@/features/attendance/api', () => ({ fetchRoster: jest.fn() }));
jest.mock('../sheetApi', () => ({
  ...jest.requireActual('../sheetApi'),
  fetchMarksSheet: jest.fn(),
  saveMarks: jest.fn(),
  submitMarks: jest.fn(),
  decideMarks: jest.fn(),
}));

const sheet: MarksSheet = {
  examName: 'Half-yearly',
  published: false,
  classId: 'c5',
  className: 'Class 5-A',
  grade: 5,
  subjectName: 'Mathematics',
  isSubjectTeacher: true,
  isClassTeacher: false,
  status: 'draft',
  note: null,
  marks: [{ studentId: 's1', marks: 20, maxMarks: 25, remarks: null }],
};

beforeEach(() => {
  jest.clearAllMocks();
  (fetchRoster as jest.Mock).mockResolvedValue([
    { id: 's1', fullName: 'Arjun', rollNo: 1 },
    { id: 's2', fullName: 'Kiran', rollNo: 2 },
  ]);
  (fetchMarksSheet as jest.Mock).mockResolvedValue(sheet);
  (saveMarks as jest.Mock).mockResolvedValue(undefined);
  (submitMarks as jest.Mock).mockResolvedValue('submitted');
  (decideMarks as jest.Mock).mockResolvedValue(undefined);
});

async function renderSheet(overrides: Partial<MarksSheet> = {}) {
  (fetchMarksSheet as jest.Mock).mockResolvedValue({ ...sheet, ...overrides });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <MarksSheetView examId="hy" subjectId="m5" />
      </PaperProvider>
    </QueryClientProvider>,
  );
  await screen.findByText('Mathematics · Class 5-A');
}

test('shows saved marks, "Out of" and progress', async () => {
  await renderSheet();
  expect(screen.getByLabelText('Out of (maximum marks)').props.value).toBe('25');
  expect(screen.getByLabelText('Marks for Arjun').props.value).toBe('20');
  expect(screen.getByText('1 of 2 entered')).toBeTruthy();
  expect(
    screen.getByText('Every student needs marks or AB before you can send them.'),
  ).toBeTruthy();
});

test('marks above "Out of" are flagged and not saved', async () => {
  await renderSheet();
  await fireEvent.changeText(screen.getByLabelText('Marks for Kiran'), '30');
  expect(screen.getByText('At most 25')).toBeTruthy();
  await fireEvent.press(screen.getByText('Save draft'));
  expect(screen.getByText('Fix the boxes marked in red first.')).toBeTruthy();
  expect(saveMarks).not.toHaveBeenCalled();
});

test('AB marks a student absent; Save draft saves only what changed', async () => {
  await renderSheet();
  await fireEvent.press(screen.getByLabelText('Absent, Kiran'));
  expect(screen.getByText('2 of 2 entered · 1 absent')).toBeTruthy();
  await fireEvent.press(screen.getByText('Save draft'));
  await waitFor(() =>
    expect(saveMarks).toHaveBeenCalledWith(
      'hy',
      'm5',
      [{ studentId: 's2', marks: null, maxMarks: 25, remarks: 'Absent' }],
      [],
      't1',
    ),
  );
});

test('Send for approval saves, asks first, then sends', async () => {
  await renderSheet();
  await fireEvent.changeText(screen.getByLabelText('Marks for Kiran'), '22.5');
  await fireEvent.press(screen.getByText('Send for approval'));
  expect(screen.getByText(/You cannot change them while they wait/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Send'));
  await waitFor(() => expect(submitMarks).toHaveBeenCalledWith('hy', 'm5'));
  expect(saveMarks).toHaveBeenCalledWith(
    'hy',
    'm5',
    [{ studentId: 's2', marks: 22.5, maxMarks: 25, remarks: null }],
    [],
    't1',
  );
});

test('marks sent back show the class teacher’s note and can be edited', async () => {
  await renderSheet({ status: 'returned', note: 'Check roll 2' });
  expect(screen.getByText('Sent back by the class teacher: Check roll 2')).toBeTruthy();
  expect(screen.getByLabelText('Marks for Arjun').props.editable).toBe(true);
});

test('waiting marks are read-only for the subject teacher', async () => {
  await renderSheet({ status: 'submitted' });
  expect(screen.getByLabelText('Marks for Arjun').props.editable).toBe(false);
  expect(screen.getByText(/Waiting for the class teacher's approval/)).toBeTruthy();
  expect(screen.queryByText('Save draft')).toBeNull();
});

test('the class teacher approves waiting marks', async () => {
  await renderSheet({ status: 'submitted', isSubjectTeacher: false, isClassTeacher: true });
  await fireEvent.press(screen.getByText('Approve'));
  await waitFor(() => expect(decideMarks).toHaveBeenCalledWith('hy', 'm5', true, ''));
});

test('sending back needs a note', async () => {
  await renderSheet({ status: 'submitted', isSubjectTeacher: false, isClassTeacher: true });
  await fireEvent.press(screen.getByText('Send back'));
  expect(screen.getByText('Send Mathematics back?')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('What needs fixing'), ' Check roll 2 ');
  await fireEvent.press(screen.getAllByText('Send back')[1]);
  await waitFor(() => expect(decideMarks).toHaveBeenCalledWith('hy', 'm5', false, 'Check roll 2'));
});

test('approved marks are locked', async () => {
  await renderSheet({ status: 'approved' });
  expect(screen.getByText(/Approved and locked/)).toBeTruthy();
  expect(screen.getByLabelText('Absent, Arjun').props.accessibilityState.disabled).toBe(true);
});

test('Nursery to UKG write remarks instead of marks', async () => {
  await renderSheet({ grade: 0, marks: [] });
  expect(screen.queryByLabelText('Out of (maximum marks)')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('Remarks for Arjun'), 'Knows all letters');
  expect(screen.getByText('1 of 2 entered')).toBeTruthy();
});
