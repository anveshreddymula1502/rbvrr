import { addDays } from 'date-fns';

import { parseDate, toDateString } from '@/lib/dates';

import type { AttendanceRecord, AttendanceStatus } from './api';

// Teachers can mark or correct today and the 6 days before; older changes go through
// the office (admin panel).
export const MARKABLE_DAYS = 7;

// Oldest first, today last (yyyy-MM-dd), as the week strip shows them.
export function markableDays(today: string): string[] {
  return Array.from({ length: MARKABLE_DAYS }, (_, i) =>
    toDateString(addDays(parseDate(today), i - (MARKABLE_DAYS - 1))),
  );
}

// Tap: Present ↔ Absent; a student on leave goes back to Present.
export function nextOnTap(status: AttendanceStatus): AttendanceStatus {
  return status === 'present' ? 'absent' : 'present';
}

export type Counts = Record<AttendanceStatus, number>;

export function countStatuses(statuses: AttendanceStatus[]): Counts {
  const counts: Counts = { present: 0, absent: 0, leave: 0 };
  for (const s of statuses) counts[s] += 1;
  return counts;
}

// "28 present, 2 absent, 1 on leave" (leave only when someone is on leave).
export function countsText(counts: Counts): string {
  const parts = [`${counts.present} present`, `${counts.absent} absent`];
  if (counts.leave) parts.push(`${counts.leave} on leave`);
  return parts.join(', ');
}

// Saved statuses for one day, by student.
export function savedOn(records: AttendanceRecord[], date: string) {
  const byStudent: Record<string, AttendanceStatus> = {};
  for (const r of records) if (r.date === date) byStudent[r.studentId] = r.status;
  return byStudent;
}

// Days that have anything marked, for the dots on the week strip.
export function markedDayCounts(records: AttendanceRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const r of records) counts[r.date] = (counts[r.date] ?? 0) + 1;
  return counts;
}
