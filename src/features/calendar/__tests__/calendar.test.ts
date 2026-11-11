import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchEventsBetween, fetchUpcomingEvents, type SchoolEvent } from '../api';
import { eventDateRange, eventsByDay } from '../eventDays';

const event = (id: string, startDate: string, endDate = startDate): SchoolEvent => ({
  id,
  title: id,
  description: '',
  startDate,
  endDate,
  type: 'event',
});

test('a multi-day event appears on every day it covers', () => {
  const byDay = eventsByDay([
    event('exams', '2026-11-30', '2026-12-02'),
    event('ptm', '2026-12-01'),
  ]);
  expect(Object.keys(byDay).sort()).toEqual(['2026-11-30', '2026-12-01', '2026-12-02']);
  expect(byDay['2026-12-01'].map((e) => e.id)).toEqual(['exams', 'ptm']);
});

test('eventDateRange shows one date, or a range for multi-day events', () => {
  expect(eventDateRange(event('a', '2026-11-14'))).toBe('Sat, 14 Nov');
  expect(eventDateRange(event('b', '2026-11-30', '2026-12-04'))).toBe('Mon, 30 Nov – Fri, 4 Dec');
});

test('a month includes events that started before it or end after it', async () => {
  const q = mockQuery({ data: [], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  await fetchEventsBetween('2026-11-01', '2026-11-30');
  expect(q.calls).toContainEqual(['lte', ['start_date', '2026-11-30']]);
  expect(q.calls).toContainEqual(['gte', ['end_date', '2026-11-01']]);
});

test('upcoming events are those not yet over, soonest first', async () => {
  const q = mockQuery({
    data: [
      {
        id: 'e1',
        title: 'PTM',
        description: '',
        start_date: '2026-11-18',
        end_date: '2026-11-18',
        type: 'ptm',
      },
    ],
    error: null,
  });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  const events = await fetchUpcomingEvents('2026-11-11');
  expect(q.calls).toContainEqual(['gte', ['end_date', '2026-11-11']]);
  expect(q.calls).toContainEqual(['order', ['start_date']]);
  expect(events[0]).toEqual({
    id: 'e1',
    title: 'PTM',
    description: '',
    startDate: '2026-11-18',
    endDate: '2026-11-18',
    type: 'ptm',
  });
});
