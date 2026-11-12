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

// Classes this teacher is class teacher of: the only ones they may mark attendance for.
export async function fetchClassTeacherClasses(teacherId: string): Promise<ClassInfo[]> {
  const { data, error } = await supabase
    .from('classes')
    .select('id, name, section')
    .eq('class_teacher_id', teacherId)
    .order('grade');
  if (error) throw error;
  return data.map((c) => ({ id: c.id, name: `${c.name}-${c.section}` }));
}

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

// Saves a whole class for one day. Saving the same day again changes those rows
// (one row per student per day), so a teacher can correct a mistake.
export async function saveAttendance(records: AttendanceRecord[], teacherId: string) {
  const { error } = await supabase.from('attendance').upsert(
    records.map((r) => ({
      student_id: r.studentId,
      date: r.date,
      status: r.status,
      marked_by: teacherId,
    })),
    { onConflict: 'student_id,date' },
  );
  if (error) throw error;
}
