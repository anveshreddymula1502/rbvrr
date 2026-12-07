import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

// No row in mark_submissions means a draft.
export type MarksStatus = Database['public']['Enums']['marks_status'] | 'draft';

// One exam + subject the teacher enters marks for (a row on the Marks tab).
export type MarksTask = {
  examId: string;
  examName: string;
  examDate: string | null; // yyyy-MM-dd
  classId: string;
  className: string; // e.g. "Class 5-A"
  subjectId: string;
  subjectName: string;
  status: MarksStatus;
  note: string | null; // why the class teacher sent it back
  entered: number;
  students: number;
};

// Marks waiting for this class teacher's approval.
export type MarksApproval = {
  examId: string;
  examName: string;
  className: string;
  subjectId: string;
  subjectName: string;
  teacher: string | null;
  submittedAt: string;
};

export const className = (c: { name: string; section: string }) => `${c.name}-${c.section}`;

export async function fetchMarksTasks(teacherId: string): Promise<MarksTask[]> {
  const { data: subjects, error } = await supabase
    .from('subjects')
    .select(
      'id, name, class:classes!inner(id, name, section, grade, exams(id, name, exam_date), students(id, is_active))',
    )
    .eq('teacher_id', teacherId);
  if (error) throw error;
  const subjectIds = subjects.map((s) => s.id);
  if (subjectIds.length === 0) return [];

  const [submissions, marks] = await Promise.all([
    supabase
      .from('mark_submissions')
      .select('exam_id, subject_id, status, decision_note')
      .in('subject_id', subjectIds),
    supabase.from('marks').select('exam_id, subject_id').in('subject_id', subjectIds),
  ]);
  if (submissions.error) throw submissions.error;
  if (marks.error) throw marks.error;

  const key = (examId: string, subjectId: string) => `${examId}:${subjectId}`;
  const submitted = new Map(submissions.data.map((s) => [key(s.exam_id, s.subject_id), s]));
  const entered = new Map<string, number>();
  for (const m of marks.data) {
    const k = key(m.exam_id, m.subject_id);
    entered.set(k, (entered.get(k) ?? 0) + 1);
  }

  return subjects
    .flatMap((s) =>
      s.class.exams.map((e) => {
        const submission = submitted.get(key(e.id, s.id));
        return {
          examId: e.id,
          examName: e.name,
          examDate: e.exam_date,
          classId: s.class.id,
          className: className(s.class),
          subjectId: s.id,
          subjectName: s.name,
          status: submission?.status ?? ('draft' as const),
          note: submission?.decision_note ?? null,
          entered: entered.get(key(e.id, s.id)) ?? 0,
          students: s.class.students.filter((st) => st.is_active).length,
        };
      }),
    )
    .sort(
      (a, b) =>
        (b.examDate ?? '').localeCompare(a.examDate ?? '') ||
        a.className.localeCompare(b.className) ||
        a.subjectName.localeCompare(b.subjectName),
    );
}

// Waiting for approval in the classes this teacher is class teacher of.
export async function fetchMarksApprovals(teacherId: string): Promise<MarksApproval[]> {
  const { data, error } = await supabase
    .from('mark_submissions')
    .select(
      'exam_id, subject_id, submitted_at, exam:exams!inner(name), ' +
        'subject:subjects!inner(name, teacher:staff_names(full_name), class:classes!inner(name, section, class_teacher_id))',
    )
    .eq('status', 'submitted')
    .eq('subject.class.class_teacher_id', teacherId)
    .order('submitted_at');
  if (error) throw error;
  return (data as unknown as ApprovalRow[]).map((row) => ({
    examId: row.exam_id,
    examName: row.exam.name,
    className: className(row.subject.class),
    subjectId: row.subject_id,
    subjectName: row.subject.name,
    teacher: row.subject.teacher?.full_name ?? null,
    submittedAt: row.submitted_at,
  }));
}

type ApprovalRow = {
  exam_id: string;
  subject_id: string;
  submitted_at: string;
  exam: { name: string };
  subject: {
    name: string;
    teacher: { full_name: string | null } | null;
    class: { name: string; section: string };
  };
};
