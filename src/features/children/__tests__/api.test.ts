import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchMyChildren, pickSelectedChild, type Child } from '../api';

const row = (id: string, name: string, cls: string) => ({
  relation: 'father',
  student: {
    id,
    full_name: name,
    admission_no: `ADM-${id}`,
    dob: '2016-04-12',
    roll_no: 1,
    class_id: `class-${cls}`,
    is_active: true,
    class: { name: cls, section: 'A' },
  },
});

test('fetchMyChildren returns the parent’s current children by name, with class labels', async () => {
  const links = mockQuery({
    data: [row('s2', 'Divya', 'Class 10'), row('s1', 'Arjun', 'Class 5')],
    error: null,
  });
  (supabase.from as jest.Mock).mockReturnValue(links.query);

  const children = await fetchMyChildren('parent-1');

  expect(supabase.from).toHaveBeenCalledWith('parent_students');
  expect(links.calls).toContainEqual(['eq', ['parent_id', 'parent-1']]);
  expect(links.calls).toContainEqual(['eq', ['student.is_active', true]]);
  expect(children.map((c) => [c.fullName, c.className])).toEqual([
    ['Arjun', 'Class 5-A'],
    ['Divya', 'Class 10-A'],
  ]);
  expect(children[0]).toMatchObject({
    admissionNo: 'ADM-s1',
    dob: '2016-04-12',
    rollNo: 1,
    relation: 'father',
  });
});

describe('pickSelectedChild', () => {
  const kids = [{ id: 'a' }, { id: 'b' }] as Child[];

  test('keeps the child picked last time', () => {
    expect(pickSelectedChild(kids, 'b')?.id).toBe('b');
  });

  test('falls back to the first child if the remembered one is no longer linked', () => {
    expect(pickSelectedChild(kids, 'gone')?.id).toBe('a');
    expect(pickSelectedChild(kids, null)?.id).toBe('a');
  });

  test('returns null when there are no children', () => {
    expect(pickSelectedChild([], null)).toBeNull();
  });
});
