import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import {
  AlreadyMarkedError,
  fetchClassAttendance,
  fetchRoster,
  fetchStudentAttendance,
  saveAttendance,
} from '../api';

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

test('saveAttendance inserts one row per student for the day, marked by the teacher', async () => {
  const q = mockQuery({ data: null, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await saveAttendance(
    [
      { studentId: 's1', date: '2026-11-12', status: 'present' },
      { studentId: 's2', date: '2026-11-12', status: 'absent' },
    ],
    't1',
  );

  expect(supabase.from).toHaveBeenCalledWith('attendance');
  expect(q.calls).toContainEqual([
    'insert',
    [
      [
        { student_id: 's1', date: '2026-11-12', status: 'present', marked_by: 't1' },
        { student_id: 's2', date: '2026-11-12', status: 'absent', marked_by: 't1' },
      ],
    ],
  ]);
});

test('a day that is already saved cannot be saved again', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: { code: '23505', message: 'duplicate key' } }).query,
  );
  await expect(
    saveAttendance([{ studentId: 's1', date: '2026-11-12', status: 'absent' }], 't1'),
  ).rejects.toBeInstanceOf(AlreadyMarkedError);
});

test('a failed save is passed on so the screen can keep the changes', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: new Error('offline') }).query,
  );
  await expect(
    saveAttendance([{ studentId: 's1', date: '2026-11-12', status: 'absent' }], 't1'),
  ).rejects.toThrow('offline');
});

test('fetchStudentAttendance gets one child over a date range, oldest first', async () => {
  const q = mockQuery({ data: [{ date: '2026-06-01', status: 'present' }], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(fetchStudentAttendance('s1', '2026-06-01', '2026-11-12')).resolves.toEqual([
    { date: '2026-06-01', status: 'present' },
  ]);
  expect(q.calls).toContainEqual(['eq', ['student_id', 's1']]);
  expect(q.calls).toContainEqual(['gte', ['date', '2026-06-01']]);
  expect(q.calls).toContainEqual(['lte', ['date', '2026-11-12']]);
  expect(q.calls).toContainEqual(['order', ['date']]);
});
