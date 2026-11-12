import { supabase } from '@/lib/supabase';

import { SELECT, toNotice, type Notice, type Row } from './api';

export type TeacherNotice = Notice & { classId: string | null; createdBy: string | null };

export type NoticeInput = {
  classId: string;
  title: string;
  body: string;
  attachmentPath: string | null;
};

const TEACHER_SELECT = `${SELECT}, class_id, created_by`;
const LIMIT = 50;

type TeacherRow = Row & { class_id: string | null; created_by: string | null };

function toTeacherNotice(row: TeacherRow): TeacherNotice {
  return { ...toNotice(row), classId: row.class_id, createdBy: row.created_by };
}

// The latest notices a teacher can see: their own ('mine'), or everything they can read
// (school-wide notices and those for classes they teach).
export async function fetchTeacherNotices(
  teacherId: string,
  filter: 'mine' | 'all',
): Promise<TeacherNotice[]> {
  let query = supabase.from('notices').select(TEACHER_SELECT);
  if (filter === 'mine') query = query.eq('created_by', teacherId);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(LIMIT);
  if (error) throw error;
  return (data as unknown as TeacherRow[]).map(toTeacherNotice);
}

export async function fetchTeacherNotice(id: string): Promise<TeacherNotice | null> {
  const { data, error } = await supabase
    .from('notices')
    .select(TEACHER_SELECT)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? toTeacherNotice(data as unknown as TeacherRow) : null;
}

// Teachers post to one class they teach; school-wide notices are for the office.
function toColumns(input: NoticeInput) {
  return {
    audience: 'class' as const,
    class_id: input.classId,
    title: input.title.trim(),
    body: input.body.trim(),
    attachment_url: input.attachmentPath,
  };
}

export async function createNotice(input: NoticeInput, teacherId: string) {
  const { error } = await supabase
    .from('notices')
    .insert({ ...toColumns(input), created_by: teacherId });
  if (error) throw error;
}

export async function updateNotice(id: string, input: NoticeInput) {
  const { error } = await supabase.from('notices').update(toColumns(input)).eq('id', id);
  if (error) throw error;
}

export async function deleteNotice(id: string) {
  const { error } = await supabase.from('notices').delete().eq('id', id);
  if (error) throw error;
}
