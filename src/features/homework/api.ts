import { getSignedFileUrl } from '@/lib/files';
import { supabase } from '@/lib/supabase';

export type Homework = {
  id: string;
  title: string;
  details: string;
  dueDate: string; // yyyy-MM-dd
  subject: string;
  attachmentPath: string | null;
  author: string | null;
  createdAt: string;
};

const SELECT =
  'id, title, details, due_date, attachment_url, created_at, subject:subjects(name), author:staff_names(full_name)';

type Row = {
  id: string;
  title: string;
  details: string;
  due_date: string;
  attachment_url: string | null;
  created_at: string;
  subject: { name: string };
  author: { full_name: string | null } | null;
};

function toHomework(row: Row): Homework {
  return {
    id: row.id,
    title: row.title,
    details: row.details,
    dueDate: row.due_date,
    subject: row.subject.name,
    attachmentPath: row.attachment_url,
    author: row.author?.full_name ?? null,
    createdAt: row.created_at,
  };
}

// A class's homework due on or after `fromDate` (yyyy-MM-dd), soonest first.
export async function fetchHomework(classId: string, fromDate: string): Promise<Homework[]> {
  const { data, error } = await supabase
    .from('homework')
    .select(SELECT)
    .eq('class_id', classId)
    .gte('due_date', fromDate)
    .order('due_date')
    .order('created_at');
  if (error) throw error;
  return data.map(toHomework);
}

export async function fetchHomeworkItem(id: string): Promise<Homework | null> {
  const { data, error } = await supabase.from('homework').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? toHomework(data) : null;
}

export function getHomeworkAttachmentUrl(path: string): Promise<string> {
  return getSignedFileUrl('homework', path);
}
