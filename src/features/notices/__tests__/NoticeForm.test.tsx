import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { NoticeForm } from '../components/NoticeForm';
import { createNotice, updateNotice, type TeacherNotice } from '../teacherApi';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 't1' } } }),
}));
jest.mock('../teacherApi', () => ({ createNotice: jest.fn(), updateNotice: jest.fn() }));

const classes = [
  { id: 'c5', name: 'Class 5-A' },
  { id: 'c10', name: 'Class 10-A' },
];

beforeEach(() => {
  jest.clearAllMocks();
  (createNotice as jest.Mock).mockResolvedValue(undefined);
  (updateNotice as jest.Mock).mockResolvedValue(undefined);
});

async function renderForm(props: Partial<Parameters<typeof NoticeForm>[0]> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <NoticeForm classes={classes} {...props} />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('asks for the class and a title', async () => {
  await renderForm();
  await fireEvent.press(screen.getByText('Post notice'));
  expect(await screen.findByText('Choose the class')).toBeTruthy();
  expect(screen.getByText('Give the notice a title')).toBeTruthy();
  expect(createNotice).not.toHaveBeenCalled();
});

test('posts to the class chosen (pre-chosen when opened from a class)', async () => {
  await renderForm({ presetClassId: 'c10' });
  await fireEvent.changeText(screen.getByLabelText('Title'), 'Extra classes');
  await fireEvent.changeText(screen.getByLabelText('Message'), '4 to 5 pm from Monday');
  await fireEvent.press(screen.getByText('Post notice'));
  await waitFor(() =>
    expect(createNotice).toHaveBeenCalledWith(
      {
        classId: 'c10',
        title: 'Extra classes',
        body: '4 to 5 pm from Monday',
        attachmentPath: null,
      },
      't1',
    ),
  );
  expect(router.back).toHaveBeenCalled();
});

test('editing saves changes to the same notice', async () => {
  const existing = {
    id: 'n1',
    title: 'Science project',
    body: 'Bring a model',
    createdAt: '2026-11-11T04:30:00Z',
    attachmentPath: null,
    audienceLabel: 'Class 5-A',
    author: 'K. Lakshmi',
    classId: 'c5',
    createdBy: 't1',
  } satisfies TeacherNotice;
  await renderForm({ existing });
  expect(screen.getByDisplayValue('Science project')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Message'), 'Bring a model by Friday');
  await fireEvent.press(screen.getByText('Save changes'));
  await waitFor(() =>
    expect(updateNotice).toHaveBeenCalledWith('n1', {
      classId: 'c5',
      title: 'Science project',
      body: 'Bring a model by Friday',
      attachmentPath: null,
    }),
  );
});
