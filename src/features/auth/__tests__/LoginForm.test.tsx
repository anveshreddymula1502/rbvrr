import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { sendOtp } from '../api';
import { LoginForm } from '../components/LoginForm';
import { NotRegisteredError } from '../errors';

jest.mock('@/lib/supabase', () => ({ supabase: {} }));
jest.mock('../api', () => ({ sendOtp: jest.fn() }));
jest.mock('@/features/school/api', () => ({
  fetchSchool: jest.fn().mockResolvedValue({
    name: 'Raja Bahadur Venkata Rama Reddy High School',
    short_name: 'RBVRR',
    address: 'Nizamabad, Telangana',
    phone: '918462000000',
  }),
}));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

async function renderLoginForm() {
  // gcTime Infinity: no cache-cleanup timers left running after the test ends.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider>
        <LoginForm />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('shows the school name', async () => {
  await renderLoginForm();
  expect(await screen.findByText('Raja Bahadur Venkata Rama Reddy High School')).toBeTruthy();
});

test('rejects an invalid number without contacting the server', async () => {
  await renderLoginForm();
  await fireEvent.changeText(screen.getByLabelText('Mobile number'), '12345');
  await fireEvent.press(screen.getByText('Send OTP'));
  expect(await screen.findByText('Enter a valid 10-digit mobile number')).toBeTruthy();
  expect(sendOtp).not.toHaveBeenCalled();
});

test('tells an unregistered parent to contact the office, with a call button', async () => {
  (sendOtp as jest.Mock).mockRejectedValue(new NotRegisteredError());
  await renderLoginForm();
  await fireEvent.changeText(screen.getByLabelText('Mobile number'), '9876543210');
  await fireEvent.press(screen.getByText('Send OTP'));
  expect(await screen.findByText(/not registered with the school/)).toBeTruthy();
  expect(screen.getByText('Call 918462000000')).toBeTruthy();
});
