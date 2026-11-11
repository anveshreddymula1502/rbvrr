import { AuthApiError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

import { fetchMyProfile, sendOtp } from '../api';
import { authErrorMessage, NotRegisteredError } from '../errors';

jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { signInWithOtp: jest.fn() },
    from: jest.fn(),
  },
}));

const signInWithOtp = supabase.auth.signInWithOtp as jest.Mock;
const from = supabase.from as jest.Mock;

beforeEach(() => jest.clearAllMocks());

describe('sendOtp', () => {
  test('sends to the +91 number and never creates new users', async () => {
    signInWithOtp.mockResolvedValue({ error: null });
    await sendOtp('98765 43210');
    expect(signInWithOtp).toHaveBeenCalledWith({
      phone: '+919876543210',
      options: { shouldCreateUser: false },
    });
  });

  test('reports an unregistered number clearly', async () => {
    signInWithOtp.mockResolvedValue({
      error: new AuthApiError('Signups not allowed for otp', 422, 'otp_disabled'),
    });
    await expect(sendOtp('9876543210')).rejects.toBeInstanceOf(NotRegisteredError);
  });
});

test('fetchMyProfile returns null when the office has not created a profile', async () => {
  const maybeSingle = jest.fn().mockResolvedValue({ data: null, error: null });
  from.mockReturnValue({ select: () => ({ eq: () => ({ maybeSingle }) }) });
  await expect(fetchMyProfile('user-1')).resolves.toBeNull();
  expect(from).toHaveBeenCalledWith('profiles');
});

test('authErrorMessage explains a wrong or expired code', () => {
  const error = new AuthApiError('Token has expired or is invalid', 403, 'otp_expired');
  expect(authErrorMessage(error)).toMatch(/wrong or has expired/);
});
