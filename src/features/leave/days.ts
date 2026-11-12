import { addDays, differenceInCalendarDays, format } from 'date-fns';

import { parseDate, toDateString } from '@/lib/dates';

import type { LeaveRequest } from './api';

// Parents can apply for today up to this many days ahead (database rule too).
export const MAX_DAYS_AHEAD = 60;

export function lastApplicableDay(today: string): string {
  return toDateString(addDays(parseDate(today), MAX_DAYS_AHEAD));
}

export function dayCount(from: string, to: string): number {
  return differenceInCalendarDays(parseDate(to), parseDate(from)) + 1;
}

// "Mon, 16 Nov" or "Mon, 16 Nov – Wed, 18 Nov (3 days)"
export function rangeText(from: string, to: string): string {
  const start = format(parseDate(from), 'EEE, d MMM');
  if (from === to) return start;
  return `${start} – ${format(parseDate(to), 'EEE, d MMM')} (${dayCount(from, to)} days)`;
}

// Every day of the range (yyyy-MM-dd).
export function daysBetween(from: string, to: string): string[] {
  return Array.from({ length: dayCount(from, to) }, (_, i) =>
    toDateString(addDays(parseDate(from), i)),
  );
}

// The approved leave that covers this child on this day, unless that day was cancelled.
export function approvedLeaveOn(
  leaves: LeaveRequest[],
  studentId: string,
  date: string,
): LeaveRequest | undefined {
  return leaves.find(
    (l) =>
      l.studentId === studentId &&
      l.status === 'approved' &&
      l.fromDate <= date &&
      date <= l.toDate &&
      !l.cancelledDates.includes(date),
  );
}

export type DateRange = { from: string; to: string } | null;

// Picking dates on the calendar: the first tap starts the range, the second ends it
// (a tap before the start starts again). Days before today or too far ahead are ignored.
export function pickDay(range: DateRange, day: string, today: string): DateRange {
  if (day < today || day > lastApplicableDay(today)) return range;
  if (!range || range.from !== range.to || day < range.from) return { from: day, to: day };
  return { from: range.from, to: day };
}
