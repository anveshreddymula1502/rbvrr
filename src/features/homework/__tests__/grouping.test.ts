import type { Homework } from '../api';
import { dueLabel, earliestShownDate, groupHomework } from '../grouping';

const TODAY = '2026-11-11'; // a Wednesday

const hw = (id: string, dueDate: string): Homework => ({
  id,
  title: id,
  details: '',
  dueDate,
  subject: 'Maths',
  attachmentPath: null,
  author: null,
  createdAt: '2026-11-01T00:00:00Z',
});

test('groups homework by when it is due, upcoming first and past last', () => {
  const sections = groupHomework(
    [
      hw('old', '2026-11-01'),
      hw('recent', '2026-11-09'),
      hw('today', '2026-11-11'),
      hw('tomorrow', '2026-11-12'),
      hw('in6days', '2026-11-17'),
      hw('in7days', '2026-11-18'),
    ],
    TODAY,
  );
  expect(sections.map((s) => [s.title, s.data.map((h) => h.id)])).toEqual([
    ['Today', ['today']],
    ['Tomorrow', ['tomorrow']],
    ['This week', ['in6days']],
    ['Later', ['in7days']],
    ['Earlier', ['recent', 'old']], // most recent past work first
  ]);
});

test('leaves out empty groups', () => {
  expect(groupHomework([hw('a', '2026-11-12')], TODAY).map((s) => s.title)).toEqual(['Tomorrow']);
  expect(groupHomework([], TODAY)).toEqual([]);
});

test.each([
  ['2026-11-11', 'Due today'],
  ['2026-11-12', 'Due tomorrow'],
  ['2026-11-14', 'Due Sat, 14 Nov'],
  ['2026-11-03', 'Was due Tue, 3 Nov'],
])('dueLabel(%s) = %s', (date, label) => {
  expect(dueLabel(date, TODAY)).toBe(label);
});

test('the list goes back 30 days', () => {
  expect(earliestShownDate(TODAY)).toBe('2026-10-12');
});
