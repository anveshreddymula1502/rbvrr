import { normalizeIndianMobile, phoneFormSchema, toE164 } from '../phone';

describe('normalizeIndianMobile', () => {
  test.each([
    ['98765 43210', '9876543210'],
    ['+91 98765-43210', '9876543210'],
    ['919876543210', '9876543210'],
    ['09876543210', '9876543210'],
  ])('%s -> %s', (input, expected) => {
    expect(normalizeIndianMobile(input)).toBe(expected);
  });
});

test('toE164 adds the India country code', () => {
  expect(toE164('98765 43210')).toBe('+919876543210');
});

describe('phoneFormSchema', () => {
  test('accepts a valid mobile number in any common format', () => {
    expect(phoneFormSchema.safeParse({ phone: '+91 98765 43210' }).success).toBe(true);
  });

  test.each(['12345', '5876543210', '98765432101', ''])('rejects %p', (phone) => {
    expect(phoneFormSchema.safeParse({ phone }).success).toBe(false);
  });
});
