import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchFees, fetchReceipt } from '../api';

test('fetchFees asks for the class items plus the child’s own, and the child’s payments', async () => {
  const items = mockQuery({
    data: [{ id: 'f1', term: 'Term 1', type: 'tuition', amount: 8000, due_date: '2026-06-15' }],
    error: null,
  });
  const payments = mockQuery({
    data: [
      {
        id: 'p1',
        fee_item_id: 'f1',
        receipt_no: 'RCPT-000001',
        amount_paid: 8000,
        paid_on: '2026-06-10',
        mode: 'cash',
        item: { term: 'Term 1', type: 'tuition', academic_year: '2026-27' },
      },
    ],
    error: null,
  });
  (supabase.from as jest.Mock).mockImplementation((table: string) =>
    table === 'fee_items' ? items.query : payments.query,
  );

  const fees = await fetchFees({ studentId: 's1', classId: 'c5', academicYear: '2026-27' });

  expect(items.calls).toContainEqual(['eq', ['academic_year', '2026-27']]);
  expect(items.calls).toContainEqual([
    'or',
    ['and(class_id.eq.c5,student_id.is.null),student_id.eq.s1'],
  ]);
  expect(payments.calls).toContainEqual(['eq', ['student_id', 's1']]);
  expect(payments.calls).toContainEqual(['eq', ['item.academic_year', '2026-27']]);
  expect(fees.items[0]).toEqual({
    id: 'f1',
    term: 'Term 1',
    type: 'tuition',
    amount: 8000,
    dueDate: '2026-06-15',
  });
  expect(fees.payments[0]).toMatchObject({ receiptNo: 'RCPT-000001', amount: 8000, mode: 'cash' });
});

test('fetchReceipt maps the receipt, and returns null when the parent cannot see it', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({
      data: {
        receipt_no: 'RCPT-000009',
        amount_paid: 5000,
        paid_on: '2026-10-20',
        mode: 'upi',
        note: null,
        student: {
          full_name: 'Arjun',
          admission_no: 'RB2022001',
          class: { name: 'Class 5', section: 'A' },
        },
        item: { term: 'Term 2', type: 'tuition', academic_year: '2026-27' },
        recorder: { full_name: 'Office Admin' },
      },
      error: null,
    }).query,
  );
  await expect(fetchReceipt('p9')).resolves.toMatchObject({
    receiptNo: 'RCPT-000009',
    amount: 5000,
    studentName: 'Arjun',
    className: 'Class 5-A',
    receivedBy: 'Office Admin',
  });

  (supabase.from as jest.Mock).mockReturnValue(mockQuery({ data: null, error: null }).query);
  await expect(fetchReceipt('someone-else')).resolves.toBeNull();
});
