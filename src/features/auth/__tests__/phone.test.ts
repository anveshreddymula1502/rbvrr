import { digitsOnly, phoneFormSchema, toE164 } from '../phone';

test('digitsOnly strips everything except digits', () => {
  expect(digitsOnly('98765 432-10')).toBe('9876543210');
  expect(digitsOnly('+91')).toBe('91');
});

test('toE164 adds the India country code', () => {
  expect(toE164('9876543210')).toBe('+919876543210');
});

describe('phoneFormSchema', () => {
  test('accepts a 10-digit mobile number', () => {
    expect(phoneFormSchema.safeParse({ phone: '9876543210' }).success).toBe(true);
  });

  test.each([
    ['too short', '98765'],
    ['too long', '98765432101'],
    ['with country code', '919876543210'],
    ['with leading 0', '09876543210'],
    ['with spaces', '98765 43210'],
    ['not a mobile number (starts with 5)', '5876543210'],
    ['empty', ''],
  ])('rejects a number %s', (_label, phone) => {
    expect(phoneFormSchema.safeParse({ phone }).success).toBe(false);
  });
});
