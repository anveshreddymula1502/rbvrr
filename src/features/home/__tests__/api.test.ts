import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchHomeSummary } from '../api';

const input = { studentId: 's1', classId: 'c5', today: '2026-11-11', tomorrow: '2026-11-12' };

function mockTables(overrides: Partial<Record<string, ReturnType<typeof mockQuery>>> = {}) {
  const tables = {
    attendance: mockQuery({ data: { status: 'present' }, error: null }),
    homework: mockQuery({
      data: [
        { id: 'h1', title: 'Fractions', due_date: '2026-11-12', subject: { name: 'Mathematics' } },
      ],
      error: null,
    }),
    notices: mockQuery({
      data: [{ id: 'n1', title: 'Holiday', body: 'Closed', created_at: '2026-11-10T04:00:00Z' }],
      error: null,
    }),
    events: mockQuery({ data: null, error: null }),
    ...overrides,
  };
  (supabase.from as jest.Mock).mockImplementation(
    (table: keyof typeof tables) => tables[table].query,
  );
  return tables;
}

test('builds the summary for one child', async () => {
  mockTables();
  await expect(fetchHomeSummary(input)).resolves.toEqual({
    attendance: 'present',
    homeworkDue: [{ id: 'h1', title: 'Fractions', dueDate: '2026-11-12', subject: 'Mathematics' }],
    latestNotices: [
      { id: 'n1', title: 'Holiday', body: 'Closed', createdAt: '2026-11-10T04:00:00Z' },
    ],
    nextEvent: null,
  });
});

test('asks only for this child’s class and today/tomorrow', async () => {
  const tables = mockTables();
  await fetchHomeSummary(input);
  expect(tables.attendance.calls).toContainEqual(['eq', ['date', '2026-11-11']]);
  expect(tables.homework.calls).toContainEqual(['in', ['due_date', ['2026-11-11', '2026-11-12']]]);
  expect(tables.notices.calls).toContainEqual(['or', ['audience.eq.all,class_id.eq.c5']]);
  expect(tables.notices.calls).toContainEqual(['limit', [10]]);
});

test('shows "not marked" when there is no attendance row today', async () => {
  mockTables({ attendance: mockQuery({ data: null, error: null }) });
  expect((await fetchHomeSummary(input)).attendance).toBeNull();
});

test('fails if any part of the summary fails', async () => {
  mockTables({ notices: mockQuery({ data: null, error: new Error('network') }) });
  await expect(fetchHomeSummary(input)).rejects.toThrow('network');
});
