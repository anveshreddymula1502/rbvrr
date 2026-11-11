import { getSignedFileUrl } from '@/lib/files';
import { supabase } from '@/lib/supabase';

export type Period = {
  id: string;
  dayOfWeek: number; // 1 Monday ... 6 Saturday
  period: number;
  startTime: string; // HH:mm:ss
  endTime: string;
  subject: string;
  teacher: string | null;
};

export type Timetable = {
  periods: Period[];
  imagePath: string | null; // used when the class has no periods
};

export async function fetchTimetable(classId: string): Promise<Timetable> {
  const [periods, klass] = await Promise.all([
    supabase
      .from('timetables')
      .select(
        'id, day_of_week, period, start_time, end_time, subject:subjects(name, teacher:staff_names(full_name))',
      )
      .eq('class_id', classId)
      .order('day_of_week')
      .order('period'),
    supabase.from('classes').select('timetable_image_url').eq('id', classId).maybeSingle(),
  ]);
  if (periods.error) throw periods.error;
  if (klass.error) throw klass.error;

  return {
    periods: periods.data.map((row) => ({
      id: row.id,
      dayOfWeek: row.day_of_week,
      period: row.period,
      startTime: row.start_time,
      endTime: row.end_time,
      subject: row.subject.name,
      teacher: row.subject.teacher?.full_name ?? null,
    })),
    imagePath: klass.data?.timetable_image_url ?? null,
  };
}

export function getTimetableImageUrl(path: string): Promise<string> {
  return getSignedFileUrl('timetables', path);
}
