import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { countHomeworkPostedSince, fetchTeachingClasses } from '../api';

const class5 = {
  id: 'c5',
  name: 'Class 5',
  section: 'A',
  grade: 5,
  class_teacher: { full_name: 'K. Lakshmi' },
};
const class10 = {
  id: 'c10',
  name: 'Class 10',
  section: 'A',
  grade: 10,
  class_teacher: { full_name: 'P. Ramesh' },
};

test('fetchTeachingClasses merges own classes and subject classes, youngest first', async () => {
  const own = mockQuery({ data: [class5], error: null });
  const taught = mockQuery({
    data: [
      { name: 'Telugu', class: class5 },
      { name: 'Mathematics', class: class10 },
      { name: 'Mathematics', class: class5 },
    ],
    error: null,
  });
  (supabase.from as jest.Mock).mockImplementation((table: string) =>
    table === 'classes' ? own.query : taught.query,
  );

  await expect(fetchTeachingClasses('t1')).resolves.toEqual([
    {
      id: 'c5',
      name: 'Class 5-A',
      isClassTeacher: true,
      classTeacher: 'K. Lakshmi',
      subjects: ['Mathematics', 'Telugu'],
    },
    {
      id: 'c10',
      name: 'Class 10-A',
      isClassTeacher: false,
      classTeacher: 'P. Ramesh',
      subjects: ['Mathematics'],
    },
  ]);
  // The class teacher's name comes with each class (names only, via staff_names).
  expect(own.calls[0]).toEqual(['select', [expect.stringContaining('staff_names(full_name)')]]);
  expect(own.calls).toContainEqual(['eq', ['class_teacher_id', 't1']]);
  expect(taught.calls).toContainEqual(['eq', ['teacher_id', 't1']]);
});

test('countHomeworkPostedSince counts the teacher’s homework since a moment', async () => {
  const q = mockQuery({ data: [{ id: 'h1' }, { id: 'h2' }], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(countHomeworkPostedSince('t1', '2026-11-11T18:30:00.000Z')).resolves.toBe(2);
  expect(q.calls).toContainEqual(['eq', ['created_by', 't1']]);
  expect(q.calls).toContainEqual(['gte', ['created_at', '2026-11-11T18:30:00.000Z']]);
});

test('errors are passed on so Home can offer a retry', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: new Error('offline') }).query,
  );
  await expect(fetchTeachingClasses('t1')).rejects.toThrow('offline');
});
