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

test('each term has a total, what is left and one status', () => {
  const { terms } = buildStatement(
    [
      item('a', 'Term 1', 8000, '2026-06-15'),
      item('b', 'Term 1', 2500, '2026-06-15'),
      item('c', 'Term 2', 8000, '2026-10-15'),
      item('d', 'Term 2', 500, '2026-11-30'),
      item('e', 'Term 3', 8000, '2027-01-15'),
    ],
    [pay('a', 8000), pay('b', 2500), pay('c', 5000)],
    TODAY,
  );
  expect(terms.map((t) => [t.term, t.total, t.balance, t.status, t.nextDueDate])).toEqual([
    ['Term 1', 10500, 0, 'paid', null],
    ['Term 2', 8500, 3500, 'overdue', '2026-10-15'],
    ['Term 3', 8000, 8000, 'due', '2027-01-15'],
  ]);
});

test('"to pay" covers the late term in full, and says how much of it is overdue', () => {
  const s = buildStatement(
    [
      item('c', 'Term 2', 8000, '2026-10-15'),
      item('d', 'Term 2', 500, '2026-11-30'),
      item('e', 'Term 3', 8000, '2027-01-15'),
    ],
    [pay('c', 5000)],
    TODAY,
  );
  expect(s.toPay).toEqual({
    amount: 3500, // matches the Term 2 row
    terms: ['Term 2'],
    overdueAmount: 3000,
    overdueSince: '2026-10-15',
    dueDate: '2026-11-30',
  });
  expect(s.outstanding).toBe(11500);
});

test('with nothing late, "to pay" is the next unpaid term', () => {
  const s = buildStatement(
    [item('a', 'Term 1', 8000, '2026-06-15'), item('e', 'Term 3', 8000, '2027-01-15')],
    [pay('a', 8000)],
    TODAY,
  );
  expect(s.toPay).toMatchObject({
    amount: 8000,
    terms: ['Term 3'],
    overdueSince: null,
    dueDate: '2027-01-15',
  });
});

test('several payments add up, and overpaying never shows a negative balance', () => {
  const s = buildStatement(
    [item('t1', 'Term 1', 8000, '2026-06-15')],
    [pay('t1', 5000), pay('t1', 4000)],
    TODAY,
  );
  expect(s.terms[0].lines[0]).toMatchObject({ paid: 9000, balance: 0, status: 'paid' });
  expect(s.outstanding).toBe(0);
  expect(s.toPay).toBeNull();
});
