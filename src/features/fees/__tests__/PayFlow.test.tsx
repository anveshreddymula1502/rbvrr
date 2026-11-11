import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Linking } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { PayAmountView } from '../components/PayAmountView';
import { PayReviewView } from '../components/PayReviewView';
import { useSubmitClaim } from '../hooks';
import { usePayableFees } from '../payable';
import { buildStatement, payOptions } from '../statement';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), dismissAll: jest.fn() },
  Redirect: ({ href }: { href: unknown }) => {
    const { Text } = jest.requireActual('react-native');
    return <Text>{`redirect ${JSON.stringify(href)}`}</Text>;
  },
}));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/children/components/ChildProvider', () => {
  const arjun = {
    id: 's1',
    fullName: 'Arjun',
    admissionNo: 'RB2022001',
    classId: 'c5',
    className: 'Class 5-A',
  };
  return { useSelectedChild: () => ({ children: [arjun], selected: arjun }) };
});
jest.mock('../payable', () => ({ usePayableFees: jest.fn() }));
jest.mock('../hooks', () => ({ useSubmitClaim: jest.fn() }));

const TODAY = '2026-11-12';
// Term 2: ₹3,000 of tuition overdue, plus a ₹500 exam fee due later.
const items = [
  { id: 'f1', term: 'Term 2', type: 'tuition', amount: 8000, dueDate: '2026-10-15' },
  { id: 'f2', term: 'Term 2', type: 'exam', amount: 500, dueDate: '2026-11-30' },
] as const;
const payments = [
  {
    id: 'p1',
    feeItemId: 'f1',
    receiptNo: 'R1',
    amount: 5000,
    paidOn: '2026-10-20',
    mode: 'upi',
    term: 'Term 2',
    type: 'tuition',
  },
] as const;
const statement = buildStatement([...items], [...payments], TODAY);

const mutate = jest.fn();
const openURL = jest.spyOn(Linking, 'openURL');

beforeEach(() => {
  jest.clearAllMocks();
  openURL.mockResolvedValue();
  (useSubmitClaim as jest.Mock).mockReturnValue({ mutate, isPending: false, error: null });
  (usePayableFees as jest.Mock).mockReturnValue({
    fees: {
      isError: false,
      academicYear: '2026-27',
      school: { upi_id: 'demo.rbvrr@upi', upi_name: 'RBVRR School', short_name: 'RBVRR' },
    },
    statement,
  });
});

const wrap = (ui: React.ReactNode) =>
  render(<PaperProvider theme={lightTheme}>{ui}</PaperProvider>);

test('payOptions offers the full balance and just the overdue part', () => {
  const { full, overdue } = payOptions(statement.terms[0]);
  expect(full.amount).toBe(3500);
  expect(full.lines.map((l) => l.type)).toEqual(['tuition', 'exam']);
  expect(overdue?.amount).toBe(3000);
  expect(overdue?.lines.map((l) => l.type)).toEqual(['tuition']);
});

test('step 1: choose an amount, then continue to the review', async () => {
  await wrap(<PayAmountView term="Term 2" />);
  expect(screen.getByText('How much would you like to pay?')).toBeTruthy();
  expect(screen.getByText('₹500 stays due on 30 Nov')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Only the overdue part, ₹3,000'));
  await fireEvent.press(screen.getByText('Continue'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/parent/pay-review',
    params: { term: 'Term 2', option: 'overdue' },
  });
});

test('step 2: the review lists what is paid, the total, payee and reference', async () => {
  await wrap(<PayReviewView term="Term 2" option="full" />);
  expect(screen.getByLabelText('Tuition fee: ₹3,000')).toBeTruthy();
  expect(screen.getByLabelText('Exam fee: ₹500')).toBeTruthy();
  expect(screen.getByLabelText('Total ₹3,500')).toBeTruthy();
  expect(screen.getByLabelText('Paying to: RBVRR School')).toBeTruthy();
  expect(screen.getByLabelText('Reference: RB2022001 Term 2')).toBeTruthy();
  // Nothing to fill in yet.
  expect(screen.queryByLabelText('UPI reference number')).toBeNull();
});

test('paying opens the UPI app, then asks for the reference and returns when done', async () => {
  await wrap(<PayReviewView term="Term 2" option="overdue" />);
  await fireEvent.press(screen.getByText('Pay ₹3,000 with UPI app'));
  expect(openURL).toHaveBeenCalledWith(
    'upi://pay?pa=demo.rbvrr%40upi&pn=RBVRR%20School&am=3000.00&cu=INR&tn=RB2022001%20Term%202',
  );
  expect(await screen.findByText('DID THE PAYMENT GO THROUGH?')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('UPI reference number'), '612345678901');
  await fireEvent.press(screen.getByText("I've paid, submit for confirmation"));
  expect(mutate).toHaveBeenCalledWith(
    { term: 'Term 2', amount: 3000, utr: '612345678901' },
    expect.objectContaining({ onSuccess: expect.any(Function) }),
  );
  mutate.mock.calls[0][1].onSuccess();
  expect(router.dismissAll).toHaveBeenCalled();
});

test('without a UPI app, the copyable details appear', async () => {
  openURL.mockRejectedValue(new Error('no handler'));
  await wrap(<PayReviewView term="Term 2" option="full" />);
  await fireEvent.press(screen.getByText('Pay ₹3,500 with UPI app'));
  expect(await screen.findByText(/No UPI app opened/)).toBeTruthy();
  expect(screen.getByText('demo.rbvrr@upi')).toBeTruthy();
});

test('when there is nothing to choose, step 1 goes straight to the review', async () => {
  (usePayableFees as jest.Mock).mockReturnValue({
    fees: { isError: false, school: { upi_id: 'demo.rbvrr@upi' } },
    statement: buildStatement([items[0]], [], '2026-10-01'), // nothing overdue yet
  });
  await wrap(<PayAmountView term="Term 2" />);
  expect(screen.getByText(/redirect .*pay-review.*"option":"full"/)).toBeTruthy();
});
