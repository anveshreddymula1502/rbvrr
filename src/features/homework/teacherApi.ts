import { supabase } from '@/lib/supabase';

import type { Homework } from './api';

export type TeacherHomework = Homework & {
  classId: string;
  className: string; // e.g. "Class 5-A"
  subjectId: string;
};

export type MySubject = { id: string; name: string; classId: string; className: string };

export type HomeworkInput = {
  classId: string;
  subjectId: string;
  title: string;
  details: string;
  dueDate: string; // yyyy-MM-dd
  attachmentPath: string | null;
};

const SELECT =
  'id, title, details, due_date, attachment_url, created_at, class_id, subject_id, ' +
  'subject:subjects(name), author:staff_names(full_name), class:classes(name, section)';

type Row = {
  id: string;
  title: string;
  details: string;
  due_date: string;
  attachment_url: string | null;
  created_at: string;
  class_id: string;
  subject_id: string;
  subject: { name: string };
  author: { full_name: string | null } | null;
  class: { name: string; section: string };
};

function toTeacherHomework(row: Row): TeacherHomework {
  return {
    id: row.id,
    title: row.title,
    details: row.details,
    dueDate: row.due_date,
    subject: row.subject.name,
    attachmentPath: row.attachment_url,
    author: row.author?.full_name ?? null,
    createdAt: row.created_at,
    classId: row.class_id,
    className: `${row.class.name}-${row.class.section}`,
    subjectId: row.subject_id,
  };
}

// The subjects this teacher teaches, as "Class 5-A · Mathematics" choices.
export async function fetchMySubjects(teacherId: string): Promise<MySubject[]> {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name, class_id, class:classes!inner(name, section, grade)')
    .eq('teacher_id', teacherId);
  if (error) throw error;
  return data
    .sort((a, b) => a.class.grade - b.class.grade || a.name.localeCompare(b.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      classId: s.class_id,
      className: `${s.class.name}-${s.class.section}`,
    }));
}

// Homework this teacher posted since a moment (ISO timestamp), newest first.
export async function fetchMyHomework(
  teacherId: string,
  since: string,
): Promise<TeacherHomework[]> {
  const { data, error } = await supabase
    .from('homework')
    .select(SELECT)
    .eq('created_by', teacherId)
    .gte('created_at', since)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as Row[]).map(toTeacherHomework);
}

export async function fetchTeacherHomework(id: string): Promise<TeacherHomework | null> {
  const { data, error } = await supabase.from('homework').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? toTeacherHomework(data as unknown as Row) : null;
}

function toColumns(input: HomeworkInput) {
  return {
    class_id: input.classId,
    subject_id: input.subjectId,
    title: input.title.trim(),
    details: input.details.trim(),
    due_date: input.dueDate,
    attachment_url: input.attachmentPath,
  };
}

export async function createHomework(input: HomeworkInput, teacherId: string) {
  const { error } = await supabase
    .from('homework')
    .insert({ ...toColumns(input), created_by: teacherId });
  if (error) throw error;
}

// The day it was given (created_at) stays, so the parents' diary does not move it.
export async function updateHomework(id: string, input: HomeworkInput) {
  const { error } = await supabase.from('homework').update(toColumns(input)).eq('id', id);
  if (error) throw error;
}

export async function deleteHomework(id: string) {
  const { error } = await supabase.from('homework').delete().eq('id', id);
  if (error) throw error;
}
