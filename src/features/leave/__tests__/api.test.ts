import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import {
  applyLeave,
  cancelLeaveDay,
  decideLeave,
  fetchClassLeaves,
  fetchStudentLeaves,
  LeaveOverlapError,
  withdrawLeave,
} from '../api';

const row = {
  id: 'l1',
  student_id: 's1',
  from_date: '2026-11-16',
  to_date: '2026-11-17',
  reason: 'Wedding',
  status: 'pending',
  created_at: '2026-11-12T09:00:00Z',
  decision_note: null,
  cancellations: [{ date: '2026-11-17' }],
  student: {
    full_name: 'Arjun',
    roll_no: 1,
    class_id: 'c5',
    class: { name: 'Class 5', section: 'A' },
  },
};

beforeEach(() => {
  (supabase as unknown as { rpc: jest.Mock }).rpc = jest.fn().mockResolvedValue({ error: null });
});

test('fetchStudentLeaves returns the child’s requests, newest first', async () => {
  const q = mockQuery({ data: [row], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  await expect(fetchStudentLeaves('s1')).resolves.toEqual([
    {
      id: 'l1',
      studentId: 's1',
      studentName: 'Arjun',
      rollNo: 1,
      classId: 'c5',
      className: 'Class 5-A',
      fromDate: '2026-11-16',
      toDate: '2026-11-17',
      reason: 'Wedding',
      status: 'pending',
      createdAt: '2026-11-12T09:00:00Z',
      decisionNote: null,
      cancelledDates: ['2026-11-17'],
    },
  ]);
  expect(supabase.from).toHaveBeenCalledWith('leave_requests');
  expect(q.calls).toContainEqual(['eq', ['student_id', 's1']]);
  expect(q.calls).toContainEqual(['order', ['created_at', { ascending: false }]]);
});

test('fetchClassLeaves filters by class and by end date', async () => {
  const q = mockQuery({ data: [], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  await fetchClassLeaves(['c5'], '2026-11-06');
  expect(q.calls).toContainEqual(['in', ['student.class_id', ['c5']]]);
  expect(q.calls).toContainEqual(['gte', ['to_date', '2026-11-06']]);
});

test('applyLeave sends a request from the parent; overlapping days get a clear error', async () => {
  const q = mockQuery({ data: null, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  await applyLeave(
    { studentId: 's1', fromDate: '2026-11-16', toDate: '2026-11-17', reason: '  Wedding ' },
    'p1',
  );
  expect(q.calls).toContainEqual([
    'insert',
    [
      {
        student_id: 's1',
        from_date: '2026-11-16',
        to_date: '2026-11-17',
        reason: 'Wedding',
        requested_by: 'p1',
      },
    ],
  ]);

  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: { code: '23P01', message: 'leave_overlap' } }).query,
  );
  await expect(
    applyLeave(
      { studentId: 's1', fromDate: '2026-11-16', toDate: '2026-11-16', reason: 'x' },
      'p1',
    ),
  ).rejects.toBeInstanceOf(LeaveOverlapError);
});

test('withdraw, decide and cancel call the database functions', async () => {
  const rpc = (supabase as unknown as { rpc: jest.Mock }).rpc;
  await withdrawLeave('l1');
  await decideLeave('l1', false, 'Exams that week');
  await cancelLeaveDay('l1', '2026-11-16', 'Came to school');
  expect(rpc).toHaveBeenCalledWith('withdraw_leave', { p_request_id: 'l1' });
  expect(rpc).toHaveBeenCalledWith('decide_leave', {
    p_request_id: 'l1',
    p_approve: false,
    p_note: 'Exams that week',
  });
  expect(rpc).toHaveBeenCalledWith('cancel_leave_day', {
    p_request_id: 'l1',
    p_date: '2026-11-16',
    p_note: 'Came to school',
  });
});

test('database errors are passed on', async () => {
  (supabase as unknown as { rpc: jest.Mock }).rpc = jest
    .fn()
    .mockResolvedValue({ error: new Error('Only the class teacher can decide') });
  await expect(decideLeave('l1', true, '')).rejects.toThrow('Only the class teacher');
});
