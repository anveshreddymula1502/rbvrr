import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type FeeType = Database['public']['Enums']['fee_type'];
export type PaymentMode = Database['public']['Enums']['payment_mode'];

export const FEE_TYPE_LABELS: Record<FeeType, string> = {
  tuition: 'Tuition fee',
  transport: 'Transport fee',
  books: 'Books',
  exam: 'Exam fee',
  other: 'Other',
};

export const PAYMENT_MODE_LABELS: Record<PaymentMode, string> = {
  cash: 'Cash',
  upi: 'UPI',
  card: 'Card',
  cheque: 'Cheque',
  bank_transfer: 'Bank transfer',
};

export type FeeItem = {
  id: string;
  term: string;
  type: FeeType;
  amount: number;
  dueDate: string; // yyyy-MM-dd
};

export type Payment = {
  id: string;
  feeItemId: string;
  receiptNo: string;
  amount: number;
  paidOn: string; // yyyy-MM-dd
  mode: PaymentMode;
  term: string;
  type: FeeType;
};

type Input = { studentId: string; classId: string; academicYear: string };

// A child's fee items for the year (their class's items plus any just for them) and
// the payments made against them.
export async function fetchFees({ studentId, classId, academicYear }: Input) {
  const [items, payments] = await Promise.all([
    supabase
      .from('fee_items')
      .select('id, term, type, amount, due_date')
      .eq('academic_year', academicYear)
      .or(`and(class_id.eq.${classId},student_id.is.null),student_id.eq.${studentId}`)
      .order('due_date')
      .order('type'),
    supabase
      .from('fee_payments')
      .select(
        'id, fee_item_id, receipt_no, amount_paid, paid_on, mode, item:fee_items!inner(term, type, academic_year)',
      )
      .eq('student_id', studentId)
      .eq('item.academic_year', academicYear)
      .order('paid_on', { ascending: false })
      .order('receipt_no', { ascending: false }),
  ]);
  if (items.error) throw items.error;
  if (payments.error) throw payments.error;

  return {
    items: items.data.map((row): FeeItem => ({
      id: row.id,
      term: row.term,
      type: row.type,
      amount: Number(row.amount),
      dueDate: row.due_date,
    })),
    payments: payments.data.map((row): Payment => ({
      id: row.id,
      feeItemId: row.fee_item_id,
      receiptNo: row.receipt_no,
      amount: Number(row.amount_paid),
      paidOn: row.paid_on,
      mode: row.mode,
      term: row.item.term,
      type: row.item.type,
    })),
  };
}

export type Receipt = {
  receiptNo: string;
  amount: number;
  paidOn: string;
  mode: PaymentMode;
  note: string | null;
  studentName: string;
  admissionNo: string;
  className: string;
  term: string;
  type: FeeType;
  academicYear: string;
  receivedBy: string | null;
};

export async function fetchReceipt(paymentId: string): Promise<Receipt | null> {
  const { data, error } = await supabase
    .from('fee_payments')
    .select(
      'receipt_no, amount_paid, paid_on, mode, note, student:students(full_name, admission_no, class:classes(name, section)), item:fee_items(term, type, academic_year), recorder:staff_names(full_name)',
    )
    .eq('id', paymentId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    receiptNo: data.receipt_no,
    amount: Number(data.amount_paid),
    paidOn: data.paid_on,
    mode: data.mode,
    note: data.note,
    studentName: data.student.full_name,
    admissionNo: data.student.admission_no,
    className: `${data.student.class.name}-${data.student.class.section}`,
    term: data.item.term,
    type: data.item.type,
    academicYear: data.item.academic_year,
    receivedBy: data.recorder?.full_name ?? null,
  };
}
