import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { OtpForm } from '../components/OtpForm';
import { useSendOtp, useVerifyOtp } from '../hooks';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/school/api', () => ({
  fetchSchool: jest.fn().mockResolvedValue({ name: 'RBVRR High School', address: 'Nizamabad' }),
}));
jest.mock('../hooks', () => ({
  ...jest.requireActual('../hooks'),
  useVerifyOtp: jest.fn(),
  useSendOtp: jest.fn(),
}));

const verify = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useVerifyOtp as jest.Mock).mockReturnValue({
    mutate: verify,
    reset: jest.fn(),
    isPending: false,
    error: null,
  });
  (useSendOtp as jest.Mock).mockReturnValue({ mutate: jest.fn(), isPending: false, error: null });
});

async function renderOtp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <OtpForm mobile="9000000021" />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('shows the school, the number the code went to, and six boxes', async () => {
  await renderOtp();
  expect(await screen.findByText('RBVRR High School')).toBeTruthy();
  expect(screen.getByText('Enter the 6-digit code sent to +91 90000 00021.')).toBeTruthy();
  expect(screen.getByLabelText('6-digit code')).toBeTruthy();
  expect(screen.getByText(/Resend in 0:30/)).toBeTruthy();
});

test('typing all six digits verifies straight away', async () => {
  await renderOtp();
  await fireEvent.changeText(screen.getByLabelText('6-digit code'), '12 34 56');
  expect(verify).toHaveBeenCalledWith({ mobile: '9000000021', code: '123456' });
  expect(screen.getByText('6')).toBeTruthy(); // shown in the last box
});

test('the button rejects an incomplete code', async () => {
  await renderOtp();
  await fireEvent.changeText(screen.getByLabelText('6-digit code'), '123');
  await fireEvent.press(screen.getByText('Verify and log in'));
  expect(await screen.findByText('Enter the 6-digit code from the SMS')).toBeTruthy();
  expect(verify).not.toHaveBeenCalled();
});

test('Change number goes back to the login screen', async () => {
  await renderOtp();
  await fireEvent.press(screen.getByText('Change number'));
  expect(router.back).toHaveBeenCalled();
});
