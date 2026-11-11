import { supabase } from '@/lib/supabase';
import { buildUpiLink, UTR_PATTERN } from '@/lib/upi';
import { mockQuery } from '@/test/mockQuery';

import { DuplicateUtrError, submitClaim } from '../claims';

test('builds a standard UPI link with payee, amount, currency and note', () => {
  expect(
    buildUpiLink({
      upiId: 'school@sbi',
      payeeName: 'RBVRR School',
      amount: 3500,
      note: 'RB2022001 Term 2',
    }),
  ).toBe('upi://pay?pa=school%40sbi&pn=RBVRR%20School&am=3500.00&cu=INR&tn=RB2022001%20Term%202');
});

test('UPI reference numbers are exactly 12 digits', () => {
  expect(UTR_PATTERN.test('612345678901')).toBe(true);
  expect(UTR_PATTERN.test('61234567890')).toBe(false);
  expect(UTR_PATTERN.test('61234567890a')).toBe(false);
});

const claim = {
  studentId: 's1',
  academicYear: '2026-27',
  term: 'Term 2',
  amount: 3500,
  utr: '612345678901',
  parentId: 'p1',
};

test('submitClaim files a claim as the logged-in parent', async () => {
  const q = mockQuery({ data: null, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  await submitClaim(claim);
  expect(supabase.from).toHaveBeenCalledWith('fee_payment_claims');
  expect(q.calls).toContainEqual([
    'insert',
    [
      {
        student_id: 's1',
        academic_year: '2026-27',
        term: 'Term 2',
        amount: 3500,
        utr: '612345678901',
        submitted_by: 'p1',
      },
    ],
  ]);
});

test('a UTR that was already submitted gets a clear message', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: { code: '23505', message: 'duplicate key' } }).query,
  );
  await expect(submitClaim(claim)).rejects.toBeInstanceOf(DuplicateUtrError);
});
