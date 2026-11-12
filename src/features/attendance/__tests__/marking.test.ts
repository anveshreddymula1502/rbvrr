import {
  countStatuses,
  countsText,
  markableDays,
  markedDayCounts,
  nextOnTap,
  savedOn,
} from '../marking';

test('teachers can mark today and the 6 days before, oldest first', () => {
  expect(markableDays('2026-11-12')).toEqual([
    '2026-11-06',
    '2026-11-07',
    '2026-11-08',
    '2026-11-09',
    '2026-11-10',
    '2026-11-11',
    '2026-11-12',
  ]);
});

test('a tap switches present and absent; leave goes back to present', () => {
  expect(nextOnTap('present')).toBe('absent');
  expect(nextOnTap('absent')).toBe('present');
  expect(nextOnTap('leave')).toBe('present');
});

test('counts and their text (leave only when someone is on leave)', () => {
  const counts = countStatuses(['present', 'present', 'absent']);
  expect(counts).toEqual({ present: 2, absent: 1, leave: 0 });
  expect(countsText(counts)).toBe('2 present, 1 absent');
  expect(countsText({ present: 1, absent: 0, leave: 2 })).toBe('1 present, 0 absent, 2 on leave');
});

test('saved statuses for one day and the days with anything marked', () => {
  const records = [
    { studentId: 's1', date: '2026-11-11', status: 'absent' as const },
    { studentId: 's2', date: '2026-11-11', status: 'present' as const },
    { studentId: 's1', date: '2026-11-12', status: 'present' as const },
  ];
  expect(savedOn(records, '2026-11-11')).toEqual({ s1: 'absent', s2: 'present' });
  expect(markedDayCounts(records)).toEqual({ '2026-11-11': 2, '2026-11-12': 1 });
});
