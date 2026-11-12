import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { HomeworkForm } from '../components/HomeworkForm';
import { createHomework, updateHomework, type TeacherHomework } from '../teacherApi';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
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
jest.mock('../teacherApi', () => ({ createHomework: jest.fn(), updateHomework: jest.fn() }));

const subjects = [
  { id: 'm5', name: 'Mathematics', classId: 'c5', className: 'Class 5-A' },
  { id: 't5', name: 'Telugu', classId: 'c5', className: 'Class 5-A' },
  { id: 'm10', name: 'Mathematics', classId: 'c10', className: 'Class 10-A' },
];

beforeEach(() => {
  jest.clearAllMocks();
  (createHomework as jest.Mock).mockResolvedValue(undefined);
  (updateHomework as jest.Mock).mockResolvedValue(undefined);
});

async function renderForm(props: Partial<Parameters<typeof HomeworkForm>[0]> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <HomeworkForm subjects={subjects} {...props} />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('asks for the subject and a title before posting', async () => {
  await renderForm();
  await fireEvent.press(screen.getByText('Post homework'));
  expect(await screen.findByText('Choose the class and subject')).toBeTruthy();
  expect(screen.getByText('Give the homework a title')).toBeTruthy();
  expect(createHomework).not.toHaveBeenCalled();
});

test('posts for the chosen subject, due tomorrow by default', async () => {
  await renderForm();
  await fireEvent.press(screen.getByText('Class 10-A · Mathematics'));
  await fireEvent.changeText(screen.getByLabelText('Title'), 'Chapter 1 questions');
  await fireEvent.changeText(screen.getByLabelText('Details'), 'Answer all in-text questions');
  expect(screen.getByText('Fri, 13 Nov 2026')).toBeTruthy();
  await fireEvent.press(screen.getByText('Post homework'));

  await waitFor(() =>
    expect(createHomework).toHaveBeenCalledWith(
      {
        classId: 'c10',
        subjectId: 'm10',
        title: 'Chapter 1 questions',
        details: 'Answer all in-text questions',
        dueDate: '2026-11-13',
        attachmentPath: null,
      },
      't1',
    ),
  );
  expect(router.back).toHaveBeenCalled();
});

test('opened from a class sheet, the class and subject are already chosen', async () => {
  await renderForm({ preset: { classId: 'c5', subjectName: 'Telugu' } });
  expect(screen.getByText('Class 5-A · Telugu').parent?.parent?.props.accessibilityState).toEqual(
    expect.objectContaining({ selected: true }),
  );
  await fireEvent.changeText(screen.getByLabelText('Title'), 'Poem');
  await fireEvent.press(screen.getByText('Post homework'));
  await waitFor(() =>
    expect(createHomework).toHaveBeenCalledWith(
      expect.objectContaining({ classId: 'c5', subjectId: 't5' }),
      't1',
    ),
  );
});

test('the due date is picked on the calendar', async () => {
  await renderForm({ preset: { classId: 'c10' } });
  await fireEvent.press(screen.getByLabelText(/^Due date:/));
  await fireEvent.press(screen.getByLabelText('20 November 2026'));
  expect(screen.getByText('Fri, 20 Nov 2026')).toBeTruthy();
});

test('editing fills the form and saves the changes', async () => {
  const existing: TeacherHomework = {
    id: 'h1',
    title: 'Fractions',
    details: 'Exercise 4.2',
    dueDate: '2026-11-14',
    subject: 'Mathematics',
    attachmentPath: 'c5/old.pdf',
    author: 'K. Lakshmi',
    createdAt: '2026-11-11T04:30:00Z',
    classId: 'c5',
    className: 'Class 5-A',
    subjectId: 'm5',
  };
  await renderForm({ existing });
  expect(screen.getByDisplayValue('Fractions')).toBeTruthy();
  expect(screen.getByText('Attached file')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Title'), 'Fractions (2)');
  await fireEvent.press(screen.getByText('Save changes'));
  await waitFor(() =>
    expect(updateHomework).toHaveBeenCalledWith('h1', {
      classId: 'c5',
      subjectId: 'm5',
      title: 'Fractions (2)',
      details: 'Exercise 4.2',
      dueDate: '2026-11-14',
      attachmentPath: 'c5/old.pdf',
    }),
  );
});

test('a failed save keeps what was typed and explains', async () => {
  (createHomework as jest.Mock).mockRejectedValue(new Error('offline'));
  await renderForm({ preset: { classId: 'c10' } });
  await fireEvent.changeText(screen.getByLabelText('Title'), 'Chapter 1');
  await fireEvent.press(screen.getByText('Post homework'));
  expect(await screen.findByText(/Could not save/)).toBeTruthy();
  expect(screen.getByDisplayValue('Chapter 1')).toBeTruthy();
  expect(router.back).not.toHaveBeenCalled();
});

test('a teacher without subjects is told why there is nothing to post', async () => {
  await renderForm({ subjects: [] });
  expect(screen.getByText(/do not teach any subject yet/)).toBeTruthy();
});
