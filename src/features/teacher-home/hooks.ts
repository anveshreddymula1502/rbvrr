import { useQuery } from '@tanstack/react-query';
import { startOfDay } from 'date-fns';

import { useSession } from '@/features/auth/components/AuthProvider';
import { parseDate, today } from '@/lib/dates';

import { countHomeworkPostedSince, fetchTeachingClasses } from './api';

export function useTeachingClasses() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['teaching-classes', teacherId],
    queryFn: () => fetchTeachingClasses(teacherId!),
    enabled: !!teacherId,
  });
}

// Homework this teacher posted today (the phone's today).
export function useHomeworkPostedToday() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  const day = today();
  return useQuery({
    queryKey: ['homework-posted', teacherId, day],
    queryFn: () => countHomeworkPostedSince(teacherId!, startOfDay(parseDate(day)).toISOString()),
    enabled: !!teacherId,
  });
}
