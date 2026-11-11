import { formatRupees } from '@/lib/money';

import type { FeeItem, Payment } from '../api';
import { buildStatement } from '../statement';

const TODAY = '2026-11-12';

const item = (id: string, term: string, amount: number, dueDate: string): FeeItem => ({
  id,
  term,
  type: 'tuition',
  amount,
  dueDate,
});
const pay = (feeItemId: string, amount: number): Payment => ({
  id: `p-${feeItemId}-${amount}`,
  feeItemId,
  receiptNo: 'RCPT-1',
  amount,
  paidOn: '2026-06-01',
  mode: 'cash',
  term: 'Term 1',
  type: 'tuition',
});

describe('formatRupees', () => {
  test.each([
    [500, '₹500'],
    [8000, '₹8,000'],
    [120000, '₹1,20,000'],
    [12345678, '₹1,23,45,678'],
    [2500.5, '₹2,500.50'],
    [0, '₹0'],
  ])('%p -> %s', (amount, text) => {
    expect(formatRupees(amount)).toBe(text);
  });
});

test('each item is paid, part paid, due or overdue', () => {
  const { terms } = buildStatement(
    [
      item('paid', 'Term 1', 8000, '2026-06-15'),
      item('overdue', 'Term 2', 8000, '2026-10-15'),
      item('partial', 'Term 2', 3000, '2026-12-01'),
      item('due', 'Term 3', 8000, '2027-01-15'),
    ],
    [pay('paid', 8000), pay('overdue', 5000), pay('partial', 1000)],
    TODAY,
  );
  const lines = terms.flatMap((t) => t.lines);
  expect(lines.map((l) => [l.id, l.status, l.balance])).toEqual([
    ['paid', 'paid', 0],
    ['overdue', 'overdue', 3000], // part paid but past its due date
    ['partial', 'partial', 2000],
    ['due', 'due', 8000],
  ]);
});

test('totals, overdue amount and the next thing to pay', () => {
  const s = buildStatement(
    [
      item('t1', 'Term 1', 8000, '2026-06-15'),
      item('t2', 'Term 2', 8000, '2026-10-15'),
      item('t3', 'Term 3', 8000, '2027-01-15'),
    ],
    [pay('t1', 8000), pay('t2', 5000)],
    TODAY,
  );
  expect(s.total).toBe(24000);
  expect(s.paid).toBe(13000);
  expect(s.outstanding).toBe(11000);
  expect(s.overdue).toBe(3000);
  expect(s.nextDue?.id).toBe('t2');
  expect(s.terms.map((t) => t.term)).toEqual(['Term 1', 'Term 2', 'Term 3']);
});

test('several payments add up, and overpaying never shows a negative balance', () => {
  const s = buildStatement(
    [item('t1', 'Term 1', 8000, '2026-06-15')],
    [pay('t1', 5000), pay('t1', 4000)],
    TODAY,
  );
  expect(s.terms[0].lines[0]).toMatchObject({ paid: 9000, balance: 0, status: 'paid' });
  expect(s.paid).toBe(8000);
  expect(s.outstanding).toBe(0);
  expect(s.nextDue).toBeNull();
});
