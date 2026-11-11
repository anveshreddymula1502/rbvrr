import type { Homework } from '../api';
import { dayChipLabel, dueLabel, givenOn, oldestShownMoment, recentDays } from '../grouping';

const TODAY = '2026-11-11'; // a Wednesday

test('the date chips are today and the six days before it, newest first', () => {
  expect(recentDays(TODAY)).toEqual([
    '2026-11-11',
    '2026-11-10',
    '2026-11-09',
    '2026-11-08',
    '2026-11-07',
    '2026-11-06',
    '2026-11-05',
  ]);
});

test('chip labels read like a diary', () => {
  expect(dayChipLabel('2026-11-11', TODAY)).toBe('Today');
  expect(dayChipLabel('2026-11-10', TODAY)).toBe('Yesterday');
  expect(dayChipLabel('2026-11-09', TODAY)).toBe('Mon 9');
});

test('the query starts at the beginning of the oldest day on the phone’s clock', () => {
  expect(new Date(oldestShownMoment(TODAY)).getTime()).toBe(new Date(2026, 10, 5).getTime());
});

test('homework belongs to the local day it was posted', () => {
  const hw = { createdAt: new Date(2026, 10, 10, 23, 30).toISOString() } as Homework;
  expect(givenOn(hw)).toBe('2026-11-10');
});

test.each([
  ['2026-11-11', 'Due today'],
  ['2026-11-12', 'Due tomorrow'],
  ['2026-11-14', 'Due Sat, 14 Nov'],
  ['2026-11-03', 'Was due Tue, 3 Nov'],
])('dueLabel(%s) = %s', (date, label) => {
  expect(dueLabel(date, TODAY)).toBe(label);
});
