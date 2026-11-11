import { supabase } from '@/lib/supabase';

export const NOTICES_PAGE_SIZE = 20;

// 'school' = whole-school notices only; 'class' = only the selected child's class.
export type NoticeFilter = 'all' | 'school' | 'class';

export type Notice = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  attachmentPath: string | null;
  audienceLabel: string; // "Whole school" or e.g. "Class 5-A"
  author: string | null;
};

const SELECT =
  'id, title, body, created_at, attachment_url, audience, class:classes(name, section), author:staff_names(full_name)';

type Row = {
  id: string;
  title: string;
  body: string;
  created_at: string;
  attachment_url: string | null;
  audience: 'all' | 'class';
  class: { name: string; section: string } | null;
  author: { full_name: string | null } | null;
};

function toNotice(row: Row): Notice {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    attachmentPath: row.attachment_url,
    audienceLabel:
      row.audience === 'all' || !row.class
        ? 'Whole school'
        : `${row.class.name}-${row.class.section}`,
    author: row.author?.full_name ?? null,
  };
}

type ListInput = {
  classId: string; // the selected child's class
  filter: NoticeFilter;
  page: number; // 0-based
};

// One page of notices for a child, newest first.
export async function fetchNotices({ classId, filter, page }: ListInput): Promise<Notice[]> {
  let query = supabase.from('notices').select(SELECT);
  if (filter === 'school') query = query.eq('audience', 'all');
  else if (filter === 'class') query = query.eq('class_id', classId);
  else query = query.or(`audience.eq.all,class_id.eq.${classId}`);

  const from = page * NOTICES_PAGE_SIZE;
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + NOTICES_PAGE_SIZE - 1);
  if (error) throw error;
  return data.map(toNotice);
}

export async function fetchNotice(id: string): Promise<Notice | null> {
  const { data, error } = await supabase.from('notices').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? toNotice(data) : null;
}

// A link to the attachment that works for 10 minutes.
export async function getNoticeAttachmentUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('notices').createSignedUrl(path, 600);
  if (error) throw error;
  return data.signedUrl;
}
