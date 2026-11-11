import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

type Tables = Database['public']['Tables'];

export type HomeSummary = {
  attendance: Tables['attendance']['Row']['status'] | null; // null = not marked yet
  homeworkDue: { id: string; title: string; dueDate: string; subject: string }[];
  latestNotices: { id: string; title: string; body: string; createdAt: string }[];
  nextEvent: Pick<
    Tables['events']['Row'],
    'id' | 'title' | 'description' | 'start_date' | 'end_date' | 'type'
  > | null;
};

type Input = {
  studentId: string;
  classId: string;
  today: string; // yyyy-MM-dd
  tomorrow: string;
};

// Everything the parent home screen shows for one child, fetched in parallel.
export async function fetchHomeSummary({
  studentId,
  classId,
  today,
  tomorrow,
}: Input): Promise<HomeSummary> {
  const [attendance, homework, notices, event] = await Promise.all([
    supabase
      .from('attendance')
      .select('status')
      .eq('student_id', studentId)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('homework')
      .select('id, title, due_date, subject:subjects(name)')
      .eq('class_id', classId)
      .in('due_date', [today, tomorrow])
      .order('due_date')
      .order('created_at'),
    // A parent with children in several classes can read all their notices;
    // here we want only the school-wide ones and this child's class.
    supabase
      .from('notices')
      .select('id, title, body, created_at')
      .or(`audience.eq.all,class_id.eq.${classId}`)
      .order('created_at', { ascending: false })
      .limit(10), // home shows up to 2 of the unread ones
    supabase
      .from('events')
      .select('id, title, description, start_date, end_date, type')
      .gte('end_date', today)
      .order('start_date')
      .limit(1)
      .maybeSingle(),
  ]);

  for (const result of [attendance, homework, notices, event]) {
    if (result.error) throw result.error;
  }

  return {
    attendance: attendance.data?.status ?? null,
    homeworkDue: (homework.data ?? []).map((h) => ({
      id: h.id,
      title: h.title,
      dueDate: h.due_date,
      subject: h.subject.name,
    })),
    latestNotices: (notices.data ?? []).map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      createdAt: n.created_at,
    })),
    nextEvent: event.data,
  };
}
