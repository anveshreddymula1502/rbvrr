import { supabase } from '@/lib/supabase';

import { className, type MarksStatus } from './api';
import type { SavedMark } from './entry';

// One exam + subject's marks, for entering (subject teacher) or approving (class teacher).
export type MarksSheet = {
  examName: string;
  published: boolean;
  classId: string;
  className: string;
  grade: number;
  subjectName: string;
  isSubjectTeacher: boolean;
  isClassTeacher: boolean;
  status: MarksStatus;
  note: string | null;
  marks: SavedMark[];
};

export async function fetchMarksSheet(
  examId: string,
  subjectId: string,
  teacherId: string,
): Promise<MarksSheet | null> {
  const [exam, subject, submission, marks] = await Promise.all([
    supabase.from('exams').select('name, published_at').eq('id', examId).maybeSingle(),
    supabase
      .from('subjects')
      .select('name, teacher_id, class:classes!inner(id, name, section, grade, class_teacher_id)')
      .eq('id', subjectId)
      .maybeSingle(),
    supabase
      .from('mark_submissions')
      .select('status, decision_note')
      .eq('exam_id', examId)
      .eq('subject_id', subjectId)
      .maybeSingle(),
    supabase
      .from('marks')
      .select('student_id, marks_obtained, max_marks, remarks')
      .eq('exam_id', examId)
      .eq('subject_id', subjectId),
  ]);
  for (const result of [exam, subject, submission, marks]) if (result.error) throw result.error;
  if (!exam.data || !subject.data) return null;

  return {
    examName: exam.data.name,
    published: exam.data.published_at !== null,
    classId: subject.data.class.id,
    className: className(subject.data.class),
    grade: subject.data.class.grade,
    subjectName: subject.data.name,
    isSubjectTeacher: subject.data.teacher_id === teacherId,
    isClassTeacher: subject.data.class.class_teacher_id === teacherId,
    status: submission.data?.status ?? 'draft',
    note: submission.data?.decision_note ?? null,
    marks: (marks.data ?? []).map((m) => ({
      studentId: m.student_id,
      marks: m.marks_obtained,
      maxMarks: m.max_marks,
      remarks: m.remarks,
    })),
  };
}

// Saves the draft: changed rows are written, cleared ones deleted.
export async function saveMarks(
  examId: string,
  subjectId: string,
  rows: SavedMark[],
  cleared: string[], // student ids whose box was emptied
  teacherId: string,
) {
  if (rows.length > 0) {
    const { error } = await supabase.from('marks').upsert(
      rows.map((r) => ({
        exam_id: examId,
        subject_id: subjectId,
        student_id: r.studentId,
        marks_obtained: r.marks,
        max_marks: r.maxMarks,
        remarks: r.remarks,
        entered_by: teacherId,
      })),
      { onConflict: 'exam_id,student_id,subject_id' },
    );
    if (error) throw error;
  }
  if (cleared.length > 0) {
    const { error } = await supabase
      .from('marks')
      .delete()
      .eq('exam_id', examId)
      .eq('subject_id', subjectId)
      .in('student_id', cleared);
    if (error) throw error;
  }
}

export class MarksIncompleteError extends Error {
  constructor() {
    super('Every student needs marks or AB before sending.');
  }
}

// Returns 'approved' when the class teacher sent their own subject.
export async function submitMarks(examId: string, subjectId: string): Promise<MarksStatus> {
  const { data, error } = await supabase.rpc('submit_marks', {
    p_exam_id: examId,
    p_subject_id: subjectId,
  });
  if (error) {
    if (error.message.startsWith('marks_incomplete')) throw new MarksIncompleteError();
    throw error;
  }
  return data;
}

export async function decideMarks(
  examId: string,
  subjectId: string,
  approve: boolean,
  note: string,
) {
  const { error } = await supabase.rpc('decide_marks', {
    p_exam_id: examId,
    p_subject_id: subjectId,
    p_approve: approve,
    p_note: note,
  });
  if (error) throw error;
}
