import { subDays } from 'date-fns';

import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type ClaimStatus = Database['public']['Enums']['claim_status'];

// "I've paid by UPI" from a parent, waiting for the office to match the UTR.
export type PaymentClaim = {
  id: string;
  term: string;
  amount: number;
  utr: string;
  status: ClaimStatus;
  createdAt: string;
  reviewNote: string | null;
};

const REJECTED_SHOWN_DAYS = 30; // older rejections are no longer news

// Claims still waiting, plus recent ones the office could not verify.
export async function fetchOpenClaims(
  studentId: string,
  academicYear: string,
): Promise<PaymentClaim[]> {
  const since = subDays(new Date(), REJECTED_SHOWN_DAYS).toISOString();
  const { data, error } = await supabase
    .from('fee_payment_claims')
    .select('id, term, amount, utr, status, created_at, review_note')
    .eq('student_id', studentId)
    .eq('academic_year', academicYear)
    .or(`status.eq.pending,and(status.eq.rejected,reviewed_at.gte.${since})`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    term: row.term,
    amount: Number(row.amount),
    utr: row.utr,
    status: row.status,
    createdAt: row.created_at,
    reviewNote: row.review_note,
  }));
}

type NewClaim = {
  studentId: string;
  academicYear: string;
  term: string;
  amount: number;
  utr: string;
  parentId: string;
};

export class DuplicateUtrError extends Error {
  constructor() {
    super('This UPI reference number has already been submitted.');
    this.name = 'DuplicateUtrError';
  }
}

export async function submitClaim(claim: NewClaim): Promise<void> {
  const { error } = await supabase.from('fee_payment_claims').insert({
    student_id: claim.studentId,
    academic_year: claim.academicYear,
    term: claim.term,
    amount: claim.amount,
    utr: claim.utr,
    submitted_by: claim.parentId,
  });
  if (error?.code === '23505') throw new DuplicateUtrError(); // unique utr
  if (error) throw error;
}
