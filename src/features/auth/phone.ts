import { z } from 'zod';

// Keeps only digits, so the field never holds spaces, dashes or a '+'.
export function digitsOnly(input: string): string {
  return input.replace(/\D/g, '');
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
