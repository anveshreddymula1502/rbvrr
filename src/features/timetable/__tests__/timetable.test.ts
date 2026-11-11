import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchTimetable } from '../api';
import { defaultDay, formatTime } from '../days';

test('opens on today, or Monday on a Sunday', () => {
  expect(defaultDay(new Date(2026, 10, 11))).toBe(3); // Wednesday
  expect(defaultDay(new Date(2026, 10, 14))).toBe(6); // Saturday
  expect(defaultDay(new Date(2026, 10, 15))).toBe(1); // Sunday -> Monday
});

test('formats database times for parents', () => {
  expect(formatTime('09:45:00')).toBe('9:45 am');
  expect(formatTime('13:00:00')).toBe('1:00 pm');
});

test('fetchTimetable returns periods with teacher names, and the image fallback', async () => {
  const periods = mockQuery({
    data: [
      {
        id: 't1',
        day_of_week: 1,
        period: 1,
        start_time: '09:00:00',
        end_time: '09:45:00',
        subject: { name: 'English', teacher: { full_name: 'P. Ramesh' } },
      },
      {
        id: 't2',
        day_of_week: 1,
        period: 2,
        start_time: '09:45:00',
        end_time: '10:30:00',
        subject: { name: 'Art', teacher: null },
      },
    ],
    error: null,
  });
  const klass = mockQuery({ data: { timetable_image_url: null }, error: null });
  (supabase.from as jest.Mock).mockImplementation((table: string) =>
    table === 'timetables' ? periods.query : klass.query,
  );

  const timetable = await fetchTimetable('c5');

  expect(periods.calls).toContainEqual(['eq', ['class_id', 'c5']]);
  expect(timetable.imagePath).toBeNull();
  expect(timetable.periods.map((p) => [p.subject, p.teacher])).toEqual([
    ['English', 'P. Ramesh'],
    ['Art', null],
  ]);
});
