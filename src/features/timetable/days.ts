import { format, getISODay, parse } from 'date-fns';

export const SCHOOL_DAYS = [
  { value: 1, short: 'Mon', long: 'Monday' },
  { value: 2, short: 'Tue', long: 'Tuesday' },
  { value: 3, short: 'Wed', long: 'Wednesday' },
  { value: 4, short: 'Thu', long: 'Thursday' },
  { value: 5, short: 'Fri', long: 'Friday' },
  { value: 6, short: 'Sat', long: 'Saturday' },
];

// The school day to open on: today, or Monday on a Sunday.
export function defaultDay(now: Date): number {
  const isoDay = getISODay(now); // 1 Monday ... 7 Sunday
  return isoDay === 7 ? 1 : isoDay;
}

// '09:45:00' -> '9:45 am'
export function formatTime(time: string): string {
  return format(parse(time, 'HH:mm:ss', new Date()), 'h:mm a').toLowerCase();
}
