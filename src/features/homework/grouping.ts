import { addDays, differenceInCalendarDays, format } from 'date-fns';

import { parseDate, toDateString } from '@/lib/dates';

import type { Homework } from './api';

export type HomeworkSection = { title: string; data: Homework[] };

// Upcoming work first, in the order a parent plans their evening; past work last.
const ORDER = ['Today', 'Tomorrow', 'This week', 'Later', 'Earlier'] as const;
type Group = (typeof ORDER)[number];

function groupOf(dueDate: string, today: string): Group {
  const days = differenceInCalendarDays(parseDate(dueDate), parseDate(today));
  if (days < 0) return 'Earlier';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 7) return 'This week';
  return 'Later';
}

// Splits homework into sections, leaving out empty ones. "Earlier" shows the most recent first.
export function groupHomework(items: Homework[], today: string): HomeworkSection[] {
  const groups = new Map<Group, Homework[]>(ORDER.map((g) => [g, []]));
  for (const item of items) groups.get(groupOf(item.dueDate, today))!.push(item);
  groups.get('Earlier')!.reverse();
  return ORDER.filter((g) => groups.get(g)!.length > 0).map((g) => ({
    title: g,
    data: groups.get(g)!,
  }));
}

// "Due today", "Due tomorrow", "Due Fri, 14 Nov" or "Was due Mon, 3 Nov".
export function dueLabel(dueDate: string, today: string): string {
  const group = groupOf(dueDate, today);
  if (group === 'Today') return 'Due today';
  if (group === 'Tomorrow') return 'Due tomorrow';
  const date = format(parseDate(dueDate), 'EEE, d MMM');
  return group === 'Earlier' ? `Was due ${date}` : `Due ${date}`;
}

// How far back the list goes. Older homework is not shown.
export const PAST_DAYS_SHOWN = 30;

export function earliestShownDate(today: string): string {
  return toDateString(addDays(parseDate(today), -PAST_DAYS_SHOWN));
}
