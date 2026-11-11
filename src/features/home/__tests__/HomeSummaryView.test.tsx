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
const mockOpenPay = jest.fn();
let mockToPay: object | null = null;
jest.mock('@/features/fees/payable', () => ({
  ...jest.requireActual('@/features/fees/payable'),
  usePayableFees: () => ({
    fees: { data: { claims: [] } },
    statement: mockToPay && { toPay: mockToPay, terms: [], total: 1, outstanding: 1 },
    canPayOnline: true,
    openPay: mockOpenPay,
  }),
}));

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

beforeEach(() => {
  jest.clearAllMocks();
  mockToPay = null;
});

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
  expect(screen.queryByText('HOMEWORK DUE')).toBeNull();
  expect(screen.queryByText('NEW NOTICES')).toBeNull();
  expect(screen.queryByText('UPCOMING EVENT')).toBeNull();
  expect(screen.getByText('Nothing else new today.')).toBeTruthy();
});

test('a notice opens in the sheet; See all goes to the tab', async () => {
  mockSummary({ latestNotices: [notice('n1', 'Annual Day')] });
  await renderHome();
  await fireEvent.press(screen.getByLabelText(/^Unread Notice: Annual Day/));
  expect(await screen.findByText('Programme attached.')).toBeTruthy();
  await fireEvent.press(screen.getByText('See all'));
  expect(router.navigate).toHaveBeenCalledWith('/parent/notices');
});

test('each kind is labelled, and an event opens in a sheet with its details', async () => {
  mockSummary({
    homeworkDue: [{ id: 'h1', title: 'Fractions', dueDate: '2026-11-12', subject: 'Maths' }],
    latestNotices: [notice('n1', 'Annual Day')],
    nextEvent: {
      id: 'e1',
      title: "Children's Day",
      description: 'Cultural programme.',
      start_date: '2026-11-14',
      end_date: '2026-11-14',
      type: 'event',
    },
  });
  await renderHome();
  expect(screen.getByText('HOMEWORK DUE')).toBeTruthy();
  expect(screen.getByText('NEW NOTICES')).toBeTruthy();
  expect(screen.getByText('UPCOMING EVENT')).toBeTruthy();
  expect(screen.getByLabelText(/^Homework: Fractions/)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(/^Event: Children's Day, Event · Sat, 14 Nov/));
  expect(await screen.findByText('Cultural programme.')).toBeTruthy();
});

test('fees due show on Home with a Pay button that opens the pay screen', async () => {
  mockToPay = {
    amount: 3500,
    terms: ['Term 2'],
    overdueAmount: 3000,
    overdueSince: '2026-10-15',
    dueDate: '2026-11-30',
  };
  mockSummary({});
  await renderHome();
  expect(screen.getByText('FEES DUE')).toBeTruthy();
  expect(screen.getByText('₹3,000 overdue since 15 Oct')).toBeTruthy();
  await fireEvent.press(screen.getByText('Pay ₹3,500'));
  expect(mockOpenPay).toHaveBeenCalled();
  expect(screen.queryByText('Nothing else new today.')).toBeNull();
});

test('fees due months away are not shown on Home', async () => {
  mockToPay = {
    amount: 8000,
    terms: ['Term 3'],
    overdueAmount: 0,
    overdueSince: null,
    dueDate: '2027-01-15',
  };
  mockSummary({});
  await renderHome();
  expect(screen.queryByText('FEES DUE')).toBeNull();
});
