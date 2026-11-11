import { addDays, format } from 'date-fns';

import { parseDate, toDateString } from '@/lib/dates';

import type { EventType, SchoolEvent } from './api';

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  holiday: 'Holiday',
  exam: 'Exams',
  event: 'Event',
  ptm: 'Parent-teacher meeting',
};

// Every date (yyyy-MM-dd) an event covers.
function daysOf(event: SchoolEvent): string[] {
  const days: string[] = [];
  const end = parseDate(event.endDate);
  for (let d = parseDate(event.startDate); d <= end; d = addDays(d, 1)) days.push(toDateString(d));
  return days;
}

// date -> the events on that day, for the month grid dots and the selected-day list.
export function eventsByDay(events: SchoolEvent[]): Record<string, SchoolEvent[]> {
  const byDay: Record<string, SchoolEvent[]> = {};
  for (const event of events) {
    for (const day of daysOf(event)) (byDay[day] ??= []).push(event);
  }
  return byDay;
}

// "Sat, 14 Nov" or "Mon, 30 Nov – Fri, 4 Dec".
export function eventDateRange(event: SchoolEvent): string {
  const start = format(parseDate(event.startDate), 'EEE, d MMM');
  if (event.endDate === event.startDate) return start;
  return `${start} – ${format(parseDate(event.endDate), 'EEE, d MMM')}`;
}
