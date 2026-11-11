import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Linking } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { PayView } from '../components/PayView';
import { useFees, useSubmitClaim } from '../hooks';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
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
jest.mock('@/lib/dates', () => ({
  ...jest.requireActual('@/lib/dates'),
  today: () => '2026-11-12',
}));
jest.mock('../hooks', () => ({ useFees: jest.fn(), useSubmitClaim: jest.fn() }));

const mutate = jest.fn();
const openURL = jest.spyOn(Linking, 'openURL');

beforeEach(() => {
  jest.clearAllMocks();
  openURL.mockResolvedValue();
  (useSubmitClaim as jest.Mock).mockReturnValue({ mutate, isPending: false, error: null });
  (useFees as jest.Mock).mockReturnValue({
    isError: false,
    academicYear: '2026-27',
    school: { upi_id: 'demo.rbvrr@upi', upi_name: 'RBVRR School', short_name: 'RBVRR' },
    data: {
      // Term 2: ₹3,000 overdue tuition left + ₹500 exam fee due later.
      items: [
        { id: 'f1', term: 'Term 2', type: 'tuition', amount: 8000, dueDate: '2026-10-15' },
        { id: 'f2', term: 'Term 2', type: 'exam', amount: 500, dueDate: '2026-11-30' },
      ],
      payments: [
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
      ],
      claims: [],
    },
  });
});

const renderPay = () =>
  render(
    <PaperProvider theme={lightTheme}>
      <PayView term="Term 2" />
    </PaperProvider>,
  );

test('opens the UPI app with the full term balance and a note the office can match', async () => {
  await renderPay();
  await fireEvent.press(screen.getByText('Pay ₹3,500 with a UPI app'));
  expect(openURL).toHaveBeenCalledWith(
    'upi://pay?pa=demo.rbvrr%40upi&pn=RBVRR%20School&am=3500.00&cu=INR&tn=RB2022001%20Term%202',
  );
});

test('the parent can choose to pay only the overdue part', async () => {
  await renderPay();
  await fireEvent.press(screen.getByText('Only the overdue part · ₹3,000'));
  expect(screen.getByText('Pay ₹3,000 with a UPI app')).toBeTruthy();
});

test('without a UPI app, says to use the details below', async () => {
  openURL.mockRejectedValue(new Error('no handler'));
  await renderPay();
  await fireEvent.press(screen.getByText('Pay ₹3,500 with a UPI app'));
  expect(await screen.findByText(/No UPI app opened/)).toBeTruthy();
  expect(screen.getByText('demo.rbvrr@upi')).toBeTruthy();
});

test('submits the UTR with the chosen amount, then goes back', async () => {
  await renderPay();
  await fireEvent.changeText(screen.getByLabelText('UPI reference number'), '612345678901');
  await fireEvent.press(screen.getByText("I've paid, submit for confirmation"));
  expect(mutate).toHaveBeenCalledWith(
    { term: 'Term 2', amount: 3500, utr: '612345678901' },
    expect.objectContaining({ onSuccess: expect.any(Function) }),
  );
  mutate.mock.calls[0][1].onSuccess();
  expect(router.back).toHaveBeenCalled();
});

test('rejects a UTR that is not 12 digits', async () => {
  await renderPay();
  await fireEvent.changeText(screen.getByLabelText('UPI reference number'), '12345');
  await fireEvent.press(screen.getByText("I've paid, submit for confirmation"));
  expect(await screen.findByText('Enter the 12-digit UPI reference number')).toBeTruthy();
  expect(mutate).not.toHaveBeenCalled();
});
