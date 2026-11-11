import { useQuery } from '@tanstack/react-query';

import { today } from '@/lib/dates';

import { fetchHomework, fetchHomeworkItem } from './api';
import { oldestShownMoment } from './grouping';

// Homework given to the class over the last week.
export function useHomework(classId: string) {
  const since = oldestShownMoment(today());
  return useQuery({
    queryKey: ['homework', classId, since],
    queryFn: () => fetchHomework(classId, since),
  });
}

export function useHomeworkItem(id: string) {
  return useQuery({ queryKey: ['homework-item', id], queryFn: () => fetchHomeworkItem(id) });
}
