import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import {
  fetchClassAttendance,
  fetchClassTeacherClasses,
  fetchRoster,
  saveAttendance,
} from '../api';

test('fetchClassTeacherClasses returns only classes the teacher is class teacher of', async () => {
  const q = mockQuery({ data: [{ id: 'c5', name: 'Class 5', section: 'A' }], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(fetchClassTeacherClasses('t1')).resolves.toEqual([{ id: 'c5', name: 'Class 5-A' }]);
  expect(supabase.from).toHaveBeenCalledWith('classes');
  expect(q.calls).toContainEqual(['eq', ['class_teacher_id', 't1']]);
});

test('fetchRoster lists current students by roll number', async () => {
  const q = mockQuery({
    data: [{ id: 's1', full_name: 'Arjun', roll_no: 1 }],
    error: null,
  });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(fetchRoster('c5')).resolves.toEqual([{ id: 's1', fullName: 'Arjun', rollNo: 1 }]);
  expect(q.calls).toContainEqual(['eq', ['class_id', 'c5']]);
  expect(q.calls).toContainEqual(['eq', ['is_active', true]]);
  expect(q.calls).toContainEqual(['order', ['roll_no', { nullsFirst: false }]]);
});

test('fetchClassAttendance filters by class and date range', async () => {
  const q = mockQuery({
    data: [{ student_id: 's1', date: '2026-11-11', status: 'absent', student: { class_id: 'c5' } }],
    error: null,
  });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(fetchClassAttendance('c5', '2026-11-06', '2026-11-12')).resolves.toEqual([
    { studentId: 's1', date: '2026-11-11', status: 'absent' },
  ]);
  expect(q.calls).toContainEqual(['eq', ['student.class_id', 'c5']]);
  expect(q.calls).toContainEqual(['gte', ['date', '2026-11-06']]);
  expect(q.calls).toContainEqual(['lte', ['date', '2026-11-12']]);
});

test('saveAttendance upserts one row per student and day, marked by the teacher', async () => {
  const q = mockQuery({ data: null, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await saveAttendance(
    [
      { studentId: 's1', date: '2026-11-12', status: 'present' },
      { studentId: 's2', date: '2026-11-12', status: 'leave' },
    ],
    't1',
  );

  expect(supabase.from).toHaveBeenCalledWith('attendance');
  expect(q.calls).toContainEqual([
    'upsert',
    [
      [
        { student_id: 's1', date: '2026-11-12', status: 'present', marked_by: 't1' },
        { student_id: 's2', date: '2026-11-12', status: 'leave', marked_by: 't1' },
      ],
      { onConflict: 'student_id,date' },
    ],
  ]);
});

test('a failed save is passed on so the screen can keep the changes', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: new Error('offline') }).query,
  );
  await expect(
    saveAttendance([{ studentId: 's1', date: '2026-11-12', status: 'absent' }], 't1'),
  ).rejects.toThrow('offline');
});
