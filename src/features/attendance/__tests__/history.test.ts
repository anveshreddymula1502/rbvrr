import { dayKinds, inMonth, percentage, schoolYearStart, shortDate } from '../history';

test('the school year starts on 1 June of the academic year', () => {
  expect(schoolYearStart('2026-27', '2026-11-12')).toBe('2026-06-01');
  // No academic year set: the latest 1 June on or before today.
  expect(schoolYearStart(null, '2026-11-12')).toBe('2026-06-01');
  expect(schoolYearStart(undefined, '2027-03-02')).toBe('2026-06-01');
  expect(schoolYearStart(null, '2027-06-01')).toBe('2027-06-01');
});

test('percentage counts present out of present and absent; leave is left out', () => {
  expect(
    percentage([
      { date: '2026-11-02', status: 'present' },
      { date: '2026-11-03', status: 'present' },
      { date: '2026-11-04', status: 'present' },
      { date: '2026-11-05', status: 'absent' },
      { date: '2026-11-06', status: 'leave' },
    ]),
  ).toEqual({ present: 3, counted: 4, percent: 75 });
  expect(percentage([])).toEqual({ present: 0, counted: 0, percent: null });
});

test('days show their status, or Holiday when nothing was marked', () => {
  const records = [
    { date: '2026-10-30', status: 'present' as const },
    { date: '2026-11-02', status: 'absent' as const },
  ];
  expect(inMonth(records, new Date(2026, 10, 1))).toEqual([records[1]]);
  expect(dayKinds(records, ['2026-11-01', '2026-11-02'])).toEqual({
    '2026-10-30': 'present',
    '2026-11-01': 'holiday',
    // A day marked on a holiday shows what was marked.
    '2026-11-02': 'absent',
  });
  expect(shortDate('2026-11-11')).toBe('Wed, 11 Nov');
});
