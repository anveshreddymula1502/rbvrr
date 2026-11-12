import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import {
  createHomework,
  deleteHomework,
  fetchMyHomework,
  fetchMySubjects,
  updateHomework,
} from '../teacherApi';

const input = {
  classId: 'c5',
  subjectId: 'm5',
  title: ' Fractions ',
  details: ' Exercise 4.2 ',
  dueDate: '2026-11-13',
  attachmentPath: 'c5/abc.pdf',
};
const columns = {
  class_id: 'c5',
  subject_id: 'm5',
  title: 'Fractions',
  details: 'Exercise 4.2',
  due_date: '2026-11-13',
  attachment_url: 'c5/abc.pdf',
};

test('fetchMySubjects lists the teacher’s subjects by class, youngest class first', async () => {
  const q = mockQuery({
    data: [
      {
        id: 'm10',
        name: 'Mathematics',
        class_id: 'c10',
        class: { name: 'Class 10', section: 'A', grade: 10 },
      },
      {
        id: 't5',
        name: 'Telugu',
        class_id: 'c5',
        class: { name: 'Class 5', section: 'A', grade: 5 },
      },
      {
        id: 'm5',
        name: 'Mathematics',
        class_id: 'c5',
        class: { name: 'Class 5', section: 'A', grade: 5 },
      },
    ],
    error: null,
  });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(fetchMySubjects('t1')).resolves.toEqual([
    { id: 'm5', name: 'Mathematics', classId: 'c5', className: 'Class 5-A' },
    { id: 't5', name: 'Telugu', classId: 'c5', className: 'Class 5-A' },
    { id: 'm10', name: 'Mathematics', classId: 'c10', className: 'Class 10-A' },
  ]);
  expect(q.calls).toContainEqual(['eq', ['teacher_id', 't1']]);
});

test('fetchMyHomework gets the teacher’s own homework since a moment, newest first', async () => {
  const q = mockQuery({
    data: [
      {
        id: 'h1',
        title: 'Fractions',
        details: '',
        due_date: '2026-11-13',
        attachment_url: null,
        created_at: '2026-11-12T04:30:00Z',
        class_id: 'c5',
        subject_id: 'm5',
        subject: { name: 'Mathematics' },
        author: { full_name: 'K. Lakshmi' },
        class: { name: 'Class 5', section: 'A' },
      },
    ],
    error: null,
  });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  const [item] = await fetchMyHomework('t1', '2026-10-13T00:00:00.000Z');
  expect(item).toMatchObject({
    id: 'h1',
    className: 'Class 5-A',
    subject: 'Mathematics',
    subjectId: 'm5',
  });
  expect(q.calls).toContainEqual(['eq', ['created_by', 't1']]);
  expect(q.calls).toContainEqual(['gte', ['created_at', '2026-10-13T00:00:00.000Z']]);
  expect(q.calls).toContainEqual(['order', ['created_at', { ascending: false }]]);
});

test('create, update and delete send trimmed values; update keeps the day it was given', async () => {
  const q = mockQuery({ data: null, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await createHomework(input, 't1');
  expect(q.calls).toContainEqual(['insert', [{ ...columns, created_by: 't1' }]]);

  await updateHomework('h1', input);
  expect(q.calls).toContainEqual(['update', [columns]]);
  expect(q.calls).toContainEqual(['eq', ['id', 'h1']]);

  await deleteHomework('h1');
  expect(q.calls.some(([name]) => name === 'delete')).toBe(true);
});

test('database errors are passed on', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: new Error('permission denied') }).query,
  );
  await expect(createHomework(input, 't1')).rejects.toThrow('permission denied');
});
