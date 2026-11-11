import { z } from 'zod';

// Accepts what people actually type: spaces, dashes, a leading 0, +91 or 91.
// Returns the 10-digit mobile number, or the digits as typed if they don't fit that shape.
export function normalizeIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

// The format Supabase Auth expects.
export function toE164(mobile: string): string {
  return `+91${normalizeIndianMobile(mobile)}`;
}

export const phoneFormSchema = z.object({
  phone: z
    .string()
    .refine(
      (value) => /^[6-9]\d{9}$/.test(normalizeIndianMobile(value)),
      'Enter a valid 10-digit mobile number',
    ),
});

export const otpFormSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code from the SMS'),
});

export type PhoneForm = z.infer<typeof phoneFormSchema>;
export type OtpForm = z.infer<typeof otpFormSchema>;
