import { z } from 'zod';

// Keeps only digits, so the field never holds spaces, dashes or a '+'.
export function digitsOnly(input: string): string {
  return input.replace(/\D/g, '');
}

// How a mobile number is shown: a space after the first 5 digits ("98765 43210").
// The space appears only once the 6th digit is typed, so deleting never gets stuck on it.
export function spacedMobile(digits: string): string {
  return digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
}

// The format Supabase Auth expects, from a 10-digit Indian mobile number.
export function toE164(mobile: string): string {
  return `+91${mobile}`;
}

export const phoneFormSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter your 10-digit mobile number'),
});

export const otpFormSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code from the SMS'),
});

export type PhoneForm = z.infer<typeof phoneFormSchema>;
export type OtpForm = z.infer<typeof otpFormSchema>;
