import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js';

// Thrown by sendOtp when the number is not registered with the school.
export class NotRegisteredError extends Error {
  constructor() {
    super('This phone number is not registered with the school.');
    this.name = 'NotRegisteredError';
  }
}

// Turns a Supabase Auth error into a sentence a parent can act on.
export function authErrorMessage(error: unknown): string {
  if (error instanceof NotRegisteredError) return error.message;
  if (isAuthRetryableFetchError(error)) {
    return 'Could not reach the server. Check your internet connection and try again.';
  }
  if (isAuthApiError(error)) {
    switch (error.code) {
      case 'otp_expired':
        return 'That code is wrong or has expired. Check the SMS or ask for a new code.';
      case 'over_sms_send_rate_limit':
      case 'over_request_rate_limit':
        return 'Too many attempts. Please wait a minute and try again.';
      case 'sms_send_failed':
        return 'We could not send the SMS. Please try again in a few minutes.';
    }
  }
  return 'Something went wrong. Please try again.';
}

// With sign-up switched off, Supabase answers an unknown number with one of these codes.
export function isNotRegisteredAuthError(error: unknown): boolean {
  return (
    isAuthApiError(error) && (error.code === 'otp_disabled' || error.code === 'signup_disabled')
  );
}
