import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { supabase } from '@/lib/supabase';
import { lightTheme } from '@/theme';

import { fetchHomeworkItem } from '../api';
import { TeacherHomeworkList } from '../components/TeacherHomeworkList';
import { deleteHomework, fetchMyHomework } from '../teacherApi';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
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
jest.mock('../teacherApi', () => ({ fetchMyHomework: jest.fn(), deleteHomework: jest.fn() }));
jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  fetchHomeworkItem: jest.fn(),
}));

// Given at 10 am local time on `day` (November 2026).
const item = (id: string, title: string, day: number, over = {}) => ({
  id,
  title,
  details: '',
  dueDate: '2026-11-14',
  subject: 'Mathematics',
  attachmentPath: null,
  author: 'K. Lakshmi',
  createdAt: new Date(2026, 10, day, 10).toISOString(),
  classId: 'c5',
  className: 'Class 5-A',
  subjectId: 'm5',
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  (fetchMyHomework as jest.Mock).mockResolvedValue([
    item('h2', 'Fractions', 12, { attachmentPath: 'c5/f.pdf' }),
    item('h1', 'Times tables', 10, { className: 'Class 10-A' }),
  ]);
  (fetchHomeworkItem as jest.Mock).mockImplementation(async (id: string) =>
    id === 'h2' ? item('h2', 'Fractions', 12) : null,
  );
  (deleteHomework as jest.Mock).mockResolvedValue(undefined);
  (supabase.storage.from as jest.Mock).mockReturnValue({
    remove: jest.fn().mockResolvedValue({ error: null }),
  });
});

async function renderList() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <TeacherHomeworkList />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('lists what the teacher posted by the day it was given', async () => {
  await renderList();
  expect(await screen.findByText('GIVEN TODAY')).toBeTruthy();
  expect(screen.getByText('Class 5-A · Mathematics · Due Sat, 14 Nov')).toBeTruthy();
  expect(screen.getByText('GIVEN TUE, 10 NOV')).toBeTruthy();
  expect(screen.getByText('Class 10-A · Mathematics · Due Sat, 14 Nov')).toBeTruthy();
});

test('Post homework opens the form', async () => {
  await renderList();
  await fireEvent.press(await screen.findByText('Post homework'));
  expect(router.push).toHaveBeenCalledWith('/teacher/homework-form');
});

test('an item opens with Edit and Delete; delete asks first, then removes it and its file', async () => {
  await renderList();
  await fireEvent.press(await screen.findByText('Fractions'));
  await fireEvent.press(await screen.findByText('Edit'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/teacher/homework-form',
    params: { id: 'h2' },
  });

  await fireEvent.press(screen.getByText('Fractions'));
  await fireEvent.press(await screen.findByText('Delete'));
  expect(screen.getByText('Delete this homework?')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Yes, Delete'));
  await waitFor(() => expect(deleteHomework).toHaveBeenCalledWith('h2'));
  await waitFor(() => expect(supabase.storage.from).toHaveBeenCalledWith('homework'));
});

test('nothing posted yet', async () => {
  (fetchMyHomework as jest.Mock).mockResolvedValue([]);
  await renderList();
  expect(await screen.findByText('You have not posted homework in the last 30 days.')).toBeTruthy();
});

test('an error offers a retry', async () => {
  (fetchMyHomework as jest.Mock).mockRejectedValue(new Error('offline'));
  await renderList();
  expect(await screen.findByText('Could not load your homework.')).toBeTruthy();
});
