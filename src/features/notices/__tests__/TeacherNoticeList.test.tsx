import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { fetchNotice } from '../api';
import { TeacherNoticeList } from '../components/TeacherNoticeList';
import { deleteNotice, fetchTeacherNotices } from '../teacherApi';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 't1' } } }),
}));
jest.mock('../teacherApi', () => ({ fetchTeacherNotices: jest.fn(), deleteNotice: jest.fn() }));
jest.mock('../api', () => ({ ...jest.requireActual('../api'), fetchNotice: jest.fn() }));

const notice = (id: string, title: string, createdBy: string | null, over = {}) => ({
  id,
  title,
  body: '',
  createdAt: new Date().toISOString(),
  attachmentPath: null,
  audienceLabel: 'Class 5-A',
  author: 'K. Lakshmi',
  classId: 'c5',
  createdBy,
  ...over,
});
const mine = notice('n1', 'Science project', 't1');
const office = notice('n2', 'Annual Day', 'a1', {
  audienceLabel: 'General',
  author: 'Office Admin',
  classId: null,
});

beforeEach(() => {
  jest.clearAllMocks();
  (fetchTeacherNotices as jest.Mock).mockImplementation(async (_t: string, filter: string) =>
    filter === 'mine' ? [mine] : [mine, office],
  );
  (fetchNotice as jest.Mock).mockImplementation(async (id: string) =>
    id === 'n1' ? mine : office,
  );
  (deleteNotice as jest.Mock).mockResolvedValue(undefined);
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
        <TeacherNoticeList />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('opens on the teacher’s own notices; All adds school notices', async () => {
  await renderList();
  expect(await screen.findByText('Science project')).toBeTruthy();
  expect(screen.queryByText('Annual Day')).toBeNull();
  await fireEvent.press(screen.getByText('All'));
  expect(await screen.findByText('Annual Day')).toBeTruthy();
});

test('Post notice opens the form', async () => {
  await renderList();
  await fireEvent.press(await screen.findByText('Post notice'));
  expect(router.push).toHaveBeenCalledWith('/teacher/notice-form');
});

test('own notices can be edited and deleted; others only read', async () => {
  await renderList();
  await fireEvent.press(screen.getByText('All'));
  await fireEvent.press(await screen.findByText('Annual Day'));
  expect(screen.queryByText('Edit')).toBeNull();

  await fireEvent.press(screen.getAllByText('Science project')[0]);
  await fireEvent.press(await screen.findByText('Delete'));
  expect(screen.getByText('Delete this notice?')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Yes, Delete'));
  await waitFor(() => expect(deleteNotice).toHaveBeenCalledWith('n1'));
});
