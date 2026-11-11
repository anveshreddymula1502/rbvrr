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

function mockFees(
  data: { items: unknown[]; payments: unknown[]; claims?: unknown[] },
  upiId: string | null = 'demo.rbvrr@upi',
) {
  (useFees as jest.Mock).mockReturnValue({
    isError: false,
    isRefetching: false,
    academicYear: '2026-27',
    school: { upi_id: upiId },
    data: { claims: [], ...data },
  });
}

const renderView = () =>
  render(
    <PaperProvider theme={lightTheme}>
      <FeesView />
    </PaperProvider>,
  );

test('shows what to pay, one line per term, and the receipts', async () => {
  mockFees({ items, payments });
  await renderView();
  expect(screen.getByText('To pay · Term 2')).toBeTruthy();
  expect(screen.getByText(/Overdue since 15 Oct/)).toBeTruthy();
  expect(screen.getByLabelText('Term 1, ₹8,000, Paid')).toBeTruthy();
  expect(screen.getByLabelText('Term 2, ₹8,000, ₹8,000 pending')).toBeTruthy();
  expect(screen.getByText('RECEIPTS')).toBeTruthy();
});

test('tapping a term shows what it includes', async () => {
  mockFees({ items, payments });
  await renderView();
  expect(screen.queryByText('Tuition fee · ₹8,000')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Term 1, ₹8,000, Paid'));
  expect(screen.getByText('Tuition fee · ₹8,000')).toBeTruthy();
});

test('tapping a receipt opens it', async () => {
  mockFees({ items, payments });
  await renderView();
  await fireEvent.press(screen.getByLabelText('Receipt for ₹8,000, paid 10 June'));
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

test('the Pay button opens the pay screen for the term to pay', async () => {
  mockFees({ items, payments });
  await renderView();
  await fireEvent.press(screen.getByText('Pay ₹8,000'));
  expect(router.push).toHaveBeenCalledWith({ pathname: '/parent/pay', params: { term: 'Term 2' } });
});

test('no Pay button when the school has no UPI ID yet', async () => {
  mockFees({ items, payments }, null);
  await renderView();
  expect(screen.queryByText('Pay ₹8,000')).toBeNull();
  expect(screen.getByText('Pay at the school office.')).toBeTruthy();
});

test('a submitted UPI payment shows as waiting, and hides the Pay button', async () => {
  mockFees({
    items,
    payments,
    claims: [
      {
        id: 'c1',
        term: 'Term 2',
        amount: 8000,
        utr: '612345678901',
        status: 'pending',
        createdAt: '2026-11-11T10:00:00Z',
        reviewNote: null,
      },
    ],
  });
  await renderView();
  expect(screen.getByText('₹8,000 UPI payment submitted')).toBeTruthy();
  expect(screen.getByLabelText('Term 2, ₹8,000, Payment submitted')).toBeTruthy();
  expect(screen.queryByText('Pay ₹8,000')).toBeNull();
});

test('a rejected payment says so and lets the parent pay again', async () => {
  mockFees({
    items,
    payments,
    claims: [
      {
        id: 'c1',
        term: 'Term 2',
        amount: 8000,
        utr: '612345678901',
        status: 'rejected',
        createdAt: '2026-11-11T10:00:00Z',
        reviewNote: 'Not found in bank statement.',
      },
    ],
  });
  await renderView();
  expect(screen.getByText('₹8,000 payment could not be verified')).toBeTruthy();
  expect(screen.getByText('Pay ₹8,000')).toBeTruthy();
});
