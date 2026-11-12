import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type AttendanceStatus = Database['public']['Enums']['attendance_status'];

export type ClassInfo = {
  id: string;
  name: string; // e.g. "Class 5-A"
};

export type RosterStudent = {
  id: string;
  fullName: string;
  rollNo: number | null;
};

export type AttendanceRecord = {
  studentId: string;
  date: string; // yyyy-MM-dd
  status: AttendanceStatus;
};

// The class's current students by roll number (students without one go last).
export async function fetchRoster(classId: string): Promise<RosterStudent[]> {
  const { data, error } = await supabase
    .from('students')
    .select('id, full_name, roll_no')
    .eq('class_id', classId)
    .eq('is_active', true)
    .order('roll_no', { nullsFirst: false })
    .order('full_name');
  if (error) throw error;
  return data.map((s) => ({ id: s.id, fullName: s.full_name, rollNo: s.roll_no }));
}

// Everything marked for a class between two days (inclusive).
export async function fetchClassAttendance(
  classId: string,
  from: string,
  to: string,
): Promise<AttendanceRecord[]> {
  const { data, error } = await supabase
    .from('attendance')
    .select('student_id, date, status, student:students!inner(class_id)')
    .eq('student.class_id', classId)
    .gte('date', from)
    .lte('date', to);
  if (error) throw error;
  return data.map((a) => ({ studentId: a.student_id, date: a.date, status: a.status }));
}

// Thrown when the day was already saved (for example by another teacher of the class).
export class AlreadyMarkedError extends Error {
  constructor() {
    super('Attendance for this day has already been saved.');
    this.name = 'AlreadyMarkedError';
  }
}

// Saves a whole class for one day. A saved day is locked: the database refuses a second
// save (one row per student per day, and teachers may not update rows). Only the office
// can correct it.
export async function saveAttendance(records: AttendanceRecord[], teacherId: string) {
  const { error } = await supabase.from('attendance').insert(
    records.map((r) => ({
      student_id: r.studentId,
      date: r.date,
      status: r.status,
      marked_by: teacherId,
    })),
  );
  if (error?.code === '23505') throw new AlreadyMarkedError();
  if (error) throw error;
}

export type DayRecord = { date: string; status: AttendanceStatus };

// One student's attendance between two days (inclusive), oldest first. Parents only
// get rows for their own children (database rules).
export async function fetchStudentAttendance(
  studentId: string,
  from: string,
  to: string,
): Promise<DayRecord[]> {
  const { data, error } = await supabase
    .from('attendance')
    .select('date, status')
    .eq('student_id', studentId)
    .gte('date', from)
    .lte('date', to)
    .order('date');
  if (error) throw error;
  return data;
}
