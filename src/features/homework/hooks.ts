import { useQuery } from '@tanstack/react-query';

import { today } from '@/lib/dates';

import { fetchHomework, fetchHomeworkItem } from './api';
import { earliestShownDate } from './grouping';

export function useHomework(classId: string) {
  const fromDate = earliestShownDate(today());
  return useQuery({
    queryKey: ['homework', classId, fromDate],
    queryFn: () => fetchHomework(classId, fromDate),
  });
}

export function useHomeworkItem(id: string) {
  return useQuery({ queryKey: ['homework-item', id], queryFn: () => fetchHomeworkItem(id) });
}
