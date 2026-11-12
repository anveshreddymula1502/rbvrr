import type { LeaveRequest } from '../api';
import { approvedLeaveOn, daysBetween, pickDay, rangeText } from '../days';

test('dates read naturally', () => {
  expect(rangeText('2026-11-16', '2026-11-16')).toBe('Mon, 16 Nov');
  expect(rangeText('2026-11-16', '2026-11-18')).toBe('Mon, 16 Nov – Wed, 18 Nov (3 days)');
  expect(daysBetween('2026-11-30', '2026-12-01')).toEqual(['2026-11-30', '2026-12-01']);
});

test('picking days: first tap starts, second ends, a tap before the start restarts', () => {
  const today = '2026-11-12';
  let range = pickDay(null, '2026-11-16', today);
  expect(range).toEqual({ from: '2026-11-16', to: '2026-11-16' });
  range = pickDay(range, '2026-11-18', today);
  expect(range).toEqual({ from: '2026-11-16', to: '2026-11-18' });
  expect(pickDay(range, '2026-11-20', today)).toEqual({ from: '2026-11-20', to: '2026-11-20' });
  expect(pickDay({ from: '2026-11-16', to: '2026-11-16' }, '2026-11-14', today)).toEqual({
    from: '2026-11-14',
    to: '2026-11-14',
  });
  // Past days and days more than 60 ahead are ignored.
  expect(pickDay(range, '2026-11-11', today)).toBe(range);
  expect(pickDay(range, '2027-01-12', today)).toBe(range);
});

test('approved leave covers its days except cancelled ones', () => {
  const leave = {
    studentId: 's1',
    status: 'approved',
    fromDate: '2026-11-16',
    toDate: '2026-11-18',
    cancelledDates: ['2026-11-17'],
  } as LeaveRequest;
  expect(approvedLeaveOn([leave], 's1', '2026-11-16')).toBe(leave);
  expect(approvedLeaveOn([leave], 's1', '2026-11-17')).toBeUndefined();
  expect(approvedLeaveOn([leave], 's2', '2026-11-16')).toBeUndefined();
  expect(approvedLeaveOn([{ ...leave, status: 'pending' }], 's1', '2026-11-16')).toBeUndefined();
});
