import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { HomeSummaryView } from '../components/HomeSummaryView';
import { useHomeSummary } from '../hooks';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), navigate: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/children/components/ChildProvider', () => {
  const arjun = { id: 's1', fullName: 'Arjun', classId: 'c5', className: 'Class 5-A' };
  return { useSelectedChild: () => ({ children: [arjun], selected: arjun }) };
});
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-12',
}));
jest.mock('@/features/notices/hooks', () => ({
  useReadNotices: () => ({
    loaded: true,
    isRead: (n: { id: string }) => n.id === 'n-read',
    markRead: jest.fn(),
  }),
  useNotice: () => ({
    isPending: false,
    isError: false,
    data: {
      id: 'n1',
      title: 'Annual Day',
      body: 'Programme attached.',
      createdAt: '2026-11-12T04:00:00Z',
      attachmentPath: null,
      audienceLabel: 'General',
      author: 'Office Admin',
    },
  }),
}));
jest.mock('../hooks', () => ({ useHomeSummary: jest.fn() }));

const notice = (id: string, title: string) => ({
  id,
  title,
  body: '',
  createdAt: new Date().toISOString(),
});

function mockSummary(data: object) {
  (useHomeSummary as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    isRefetching: false,
    data: { attendance: 'present', homeworkDue: [], latestNotices: [], nextEvent: null, ...data },
  });
}

const renderHome = () =>
  render(
    <PaperProvider theme={lightTheme}>
      <HomeSummaryView />
    </PaperProvider>,
  );

beforeEach(() => jest.clearAllMocks());

test('shows at most two homework items and only unread notices', async () => {
  mockSummary({
    homeworkDue: [
      { id: 'h1', title: 'Fractions', dueDate: '2026-11-12', subject: 'Maths' },
      { id: 'h2', title: 'Story', dueDate: '2026-11-13', subject: 'English' },
      { id: 'h3', title: 'Map work', dueDate: '2026-11-13', subject: 'Social' },
    ],
    latestNotices: [notice('n1', 'Annual Day'), notice('n-read', 'Old news')],
  });
  await renderHome();
  expect(screen.getByText('Present today')).toBeTruthy();
  expect(screen.getByText('Fractions')).toBeTruthy();
  expect(screen.getByText('Maths · Due today')).toBeTruthy();
  expect(screen.queryByText('Map work')).toBeNull();
  expect(screen.getByText('Annual Day')).toBeTruthy();
  expect(screen.queryByText('Old news')).toBeNull();
});

test('empty sections are left out', async () => {
  mockSummary({});
  await renderHome();
  expect(screen.queryByText('DUE SOON')).toBeNull();
  expect(screen.queryByText('NEW NOTICES')).toBeNull();
  expect(screen.queryByText('COMING UP')).toBeNull();
  expect(screen.getByText('Nothing else new today.')).toBeTruthy();
});

test('a notice opens in the sheet; See all goes to the tab', async () => {
  mockSummary({ latestNotices: [notice('n1', 'Annual Day')] });
  await renderHome();
  await fireEvent.press(screen.getByLabelText(/^Unread: Annual Day/));
  expect(await screen.findByText('Programme attached.')).toBeTruthy();
  await fireEvent.press(screen.getByText('See all'));
  expect(router.navigate).toHaveBeenCalledWith('/parent/notices');
});
