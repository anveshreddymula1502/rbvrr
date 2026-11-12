import { format, isSameMonth } from 'date-fns';

import { parseDate } from '@/lib/dates';

import type { AttendanceStatus, DayRecord } from './api';

// The school year starts on 1 June (usual Telangana reopening). The school admin will
// be able to change this later; until then it is fixed here.
const YEAR_START = { month: 6, day: 1 };

// First day of the school year: from the school's academic year ("2026-27" → 2026-06-01),
// or, if that is not set, the latest 1 June on or before today.
export function schoolYearStart(academicYear: string | null | undefined, today: string): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const tail = `-${pad(YEAR_START.month)}-${pad(YEAR_START.day)}`;
  const fromSetting = academicYear?.match(/^(\d{4})/)?.[1];
  if (fromSetting) return `${fromSetting}${tail}`;
  const year = Number(today.slice(0, 4));
  return `${today >= `${year}${tail}` ? year : year - 1}${tail}`;
}

export type Percentage = { present: number; counted: number; percent: number | null };

// Present days out of the days attendance was taken as present or absent. Leave and
// unmarked days are left out, so they neither help nor hurt.
export function percentage(records: DayRecord[]): Percentage {
  const present = records.filter((r) => r.status === 'present').length;
  const counted = present + records.filter((r) => r.status === 'absent').length;
  return { present, counted, percent: counted ? Math.round((present / counted) * 100) : null };
}

export function inMonth(records: DayRecord[], month: Date): DayRecord[] {
  return records.filter((r) => isSameMonth(parseDate(r.date), month));
}

export type DayKind = AttendanceStatus | 'holiday';

// What each day of the month shows: the attendance status, or Holiday where nothing
// was marked on a school holiday.
export function dayKinds(records: DayRecord[], holidays: string[]): Record<string, DayKind> {
  const kinds: Record<string, DayKind> = {};
  for (const day of holidays) kinds[day] = 'holiday';
  for (const r of records) kinds[r.date] = r.status;
  return kinds;
}

// "Wed, 11 Nov"
export const shortDate = (date: string) => format(parseDate(date), 'EEE, d MMM');
