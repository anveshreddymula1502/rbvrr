import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type LeaveStatus = Database['public']['Enums']['leave_status'];

export type LeaveRequest = {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: number | null;
  classId: string;
  className: string; // e.g. "Class 5-A"
  fromDate: string; // yyyy-MM-dd
  toDate: string;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
  decisionNote: string | null;
  cancelledDates: string[]; // days the class teacher cancelled (the child came)
};

const SELECT =
  'id, student_id, from_date, to_date, reason, status, created_at, decision_note, ' +
  'cancellations:leave_cancellations(date), ' +
  'student:students!inner(full_name, roll_no, class_id, class:classes(name, section))';

type Row = {
  id: string;
  student_id: string;
  from_date: string;
  to_date: string;
  reason: string;
  status: LeaveStatus;
  created_at: string;
  decision_note: string | null;
  cancellations: { date: string }[];
  student: {
    full_name: string;
    roll_no: number | null;
    class_id: string;
    class: { name: string; section: string };
  };
};

function toLeave(row: Row): LeaveRequest {
  return {
    id: row.id,
    studentId: row.student_id,
    studentName: row.student.full_name,
    rollNo: row.student.roll_no,
    classId: row.student.class_id,
    className: `${row.student.class.name}-${row.student.class.section}`,
    fromDate: row.from_date,
    toDate: row.to_date,
    reason: row.reason,
    status: row.status,
    createdAt: row.created_at,
    decisionNote: row.decision_note,
    cancelledDates: row.cancellations.map((c) => c.date).sort(),
  };
}

// A child's leave requests, newest first (parent view).
export async function fetchStudentLeaves(studentId: string): Promise<LeaveRequest[]> {
  const { data, error } = await supabase
    .from('leave_requests')
    .select(SELECT)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as Row[]).map(toLeave);
}

// Leave requests for the classes' students that end on or after `endingFrom`, newest
// first (teacher review and the register).
export async function fetchClassLeaves(
  classIds: string[],
  endingFrom: string,
): Promise<LeaveRequest[]> {
  const { data, error } = await supabase
    .from('leave_requests')
    .select(SELECT)
    .in('student.class_id', classIds)
    .gte('to_date', endingFrom)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as Row[]).map(toLeave);
}

export class LeaveOverlapError extends Error {
  constructor() {
    super('There is already a leave request for some of these days.');
    this.name = 'LeaveOverlapError';
  }
}

export type LeaveInput = { studentId: string; fromDate: string; toDate: string; reason: string };

export async function applyLeave(input: LeaveInput, parentId: string) {
  const { error } = await supabase.from('leave_requests').insert({
    student_id: input.studentId,
    from_date: input.fromDate,
    to_date: input.toDate,
    reason: input.reason.trim(),
    requested_by: parentId,
  });
  if (error?.code === '23P01') throw new LeaveOverlapError();
  if (error) throw error;
}

export async function withdrawLeave(requestId: string) {
  const { error } = await supabase.rpc('withdraw_leave', { p_request_id: requestId });
  if (error) throw error;
}

export async function decideLeave(requestId: string, approve: boolean, note: string) {
  const { error } = await supabase.rpc('decide_leave', {
    p_request_id: requestId,
    p_approve: approve,
    p_note: note,
  });
  if (error) throw error;
}

// The child came to school on a leave day: only the class teacher can do this. A day
// already saved as Absent becomes Present.
export async function cancelLeaveDay(requestId: string, date: string, note: string) {
  const { error } = await supabase.rpc('cancel_leave_day', {
    p_request_id: requestId,
    p_date: date,
    p_note: note,
  });
  if (error) throw error;
}
