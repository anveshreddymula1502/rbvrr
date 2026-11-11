import { addDays, format, parseISO } from 'date-fns';

// Database dates are plain 'yyyy-MM-dd' strings. These helpers keep them in the phone's
// own time zone (IST for our families), never UTC, so "today" is the parent's today.

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function today(): string {
  return toDateString(new Date());
}

export function tomorrow(): string {
  return toDateString(addDays(new Date(), 1));
}

// Parses 'yyyy-MM-dd' as a local date (new Date('2026-11-14') would be UTC midnight).
export function parseDate(value: string): Date {
  return parseISO(value);
}
