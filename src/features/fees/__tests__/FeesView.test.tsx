import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { FeesView } from '../components/FeesView';
import { useFees } from '../hooks';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/children/components/ChildProvider', () => {
  const arjun = { id: 's1', fullName: 'Arjun', classId: 'c5', className: 'Class 5-A' };
  return { useSelectedChild: () => ({ children: [arjun], selected: arjun, select: jest.fn() }) };
});
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-12',
}));
jest.mock('../hooks', () => ({ useFees: jest.fn() }));

const items = [
  { id: 'f1', term: 'Term 1', type: 'tuition', amount: 8000, dueDate: '2026-06-15' },
  { id: 'f2', term: 'Term 2', type: 'tuition', amount: 8000, dueDate: '2026-10-15' },
];
const payments = [
  {
    id: 'p1',
    feeItemId: 'f1',
    receiptNo: 'RCPT-000001',
    amount: 8000,
    paidOn: '2026-06-10',
    mode: 'cash',
    term: 'Term 1',
    type: 'tuition',
  },
];

function mockFees(data: unknown) {
  (useFees as jest.Mock).mockReturnValue({
    isError: false,
    schoolError: false,
    isRefetching: false,
    academicYear: '2026-27',
    data,
  });
}

const renderView = () =>
  render(
    <PaperProvider theme={lightTheme}>
      <FeesView />
    </PaperProvider>,
  );

test('shows what is outstanding, each term, and the payments', async () => {
  mockFees({ items, payments });
  await renderView();
  expect(screen.getByText('₹8,000 paid of ₹16,000')).toBeTruthy();
  expect(screen.getByText('₹8,000 is overdue')).toBeTruthy();
  expect(screen.getByText('TERM 1')).toBeTruthy();
  expect(screen.getByText('Overdue')).toBeTruthy();
  expect(screen.getByText('RCPT-000001 · Cash')).toBeTruthy();
});

test('tapping a payment opens its receipt', async () => {
  mockFees({ items, payments });
  await renderView();
  await fireEvent.press(screen.getByText('RCPT-000001 · Cash'));
  expect(router.push).toHaveBeenCalledWith('/parent/receipt/p1');
});

test('says when everything is paid', async () => {
  mockFees({
    items: [items[0]],
    payments,
  });
  await renderView();
  expect(screen.getByText('All fees paid')).toBeTruthy();
});

test('says when the school has not added fees yet', async () => {
  mockFees({ items: [], payments: [] });
  await renderView();
  expect(screen.getByText('No fees have been added for Class 5-A for 2026-27 yet.')).toBeTruthy();
});
