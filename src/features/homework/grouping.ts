import { addDays, differenceInCalendarDays, format, startOfDay } from 'date-fns';

import { parseDate, toDateString } from '@/lib/dates';

import type { Homework } from './api';

// The homework tab works like a school diary: pick one of the last few days and see what
// the teachers gave that day. Nothing in the future, nothing older than a week.
export const DAYS_SHOWN = 7;

// Today first, then the days before it (yyyy-MM-dd).
export function recentDays(today: string): string[] {
  return Array.from({ length: DAYS_SHOWN }, (_, i) => toDateString(addDays(parseDate(today), -i)));
}

// The moment the oldest chip's day begins, on the phone's clock, for the database query.
export function oldestShownMoment(today: string): string {
  return startOfDay(addDays(parseDate(today), -(DAYS_SHOWN - 1))).toISOString();
}

// The phone-local day a piece of homework was posted.
export function givenOn(homework: Homework): string {
  return toDateString(new Date(homework.createdAt));
}

// "Today", "Yesterday", or "Mon 9".
export function dayChipLabel(day: string, today: string): string {
  const back = differenceInCalendarDays(parseDate(today), parseDate(day));
  if (back === 0) return 'Today';
  if (back === 1) return 'Yesterday';
  return format(parseDate(day), 'EEE d');
}

// "Due today", "Due tomorrow", "Due Fri, 14 Nov" or "Was due Mon, 3 Nov".
export function dueLabel(dueDate: string, today: string): string {
  const days = differenceInCalendarDays(parseDate(dueDate), parseDate(today));
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  const date = format(parseDate(dueDate), 'EEE, d MMM');
  return days < 0 ? `Was due ${date}` : `Due ${date}`;
}
