import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { createNotice, deleteNotice, fetchTeacherNotices, updateNotice } from '../teacherApi';

const row = {
  id: 'n1',
  title: 'Science project',
  body: 'Bring a model',
  created_at: '2026-11-12T04:30:00Z',
  attachment_url: null,
  audience: 'class',
  class: { name: 'Class 5', section: 'A' },
  author: { full_name: 'K. Lakshmi' },
  class_id: 'c5',
  created_by: 't1',
};

test('Posted by me filters on the author; All relies on the database rules', async () => {
  const mine = mockQuery({ data: [row], error: null });
  (supabase.from as jest.Mock).mockReturnValue(mine.query);
  const [notice] = await fetchTeacherNotices('t1', 'mine');
  expect(notice).toMatchObject({
    id: 'n1',
    audienceLabel: 'Class 5-A',
    classId: 'c5',
    createdBy: 't1',
    author: 'K. Lakshmi',
  });
  expect(mine.calls).toContainEqual(['eq', ['created_by', 't1']]);

  const all = mockQuery({ data: [], error: null });
  (supabase.from as jest.Mock).mockReturnValue(all.query);
  await fetchTeacherNotices('t1', 'all');
  expect(all.calls.some(([name, args]) => name === 'eq' && args[0] === 'created_by')).toBe(false);
});

test('teachers post class notices only, with trimmed text', async () => {
  const q = mockQuery({ data: null, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  const input = { classId: 'c5', title: ' Trip ', body: ' Bring lunch ', attachmentPath: null };
  const columns = {
    audience: 'class',
    class_id: 'c5',
    title: 'Trip',
    body: 'Bring lunch',
    attachment_url: null,
  };

  await createNotice(input, 't1');
  expect(q.calls).toContainEqual(['insert', [{ ...columns, created_by: 't1' }]]);
  await updateNotice('n1', input);
  expect(q.calls).toContainEqual(['update', [columns]]);
  await deleteNotice('n1');
  expect(q.calls).toContainEqual(['eq', ['id', 'n1']]);
});
