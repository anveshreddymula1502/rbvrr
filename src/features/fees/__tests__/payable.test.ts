import { isDueSoon } from '../payable';

const toPay = (overdueSince: string | null, dueDate: string | null) => ({
  amount: 1000,
  terms: ['Term 2'],
  overdueAmount: overdueSince ? 1000 : 0,
  overdueSince,
  dueDate,
});

test('Home shows fees that are overdue', () => {
  expect(isDueSoon(toPay('2026-10-15', null), '2026-11-12')).toBe(true);
});

test('Home shows fees due within 30 days, not ones due months away', () => {
  expect(isDueSoon(toPay(null, '2026-12-12'), '2026-11-12')).toBe(true);
  expect(isDueSoon(toPay(null, '2026-12-13'), '2026-11-12')).toBe(false);
  expect(isDueSoon(toPay(null, '2027-01-15'), '2026-11-12')).toBe(false);
});

test('nothing to pay means no fees card', () => {
  expect(isDueSoon(null, '2026-11-12')).toBe(false);
});
