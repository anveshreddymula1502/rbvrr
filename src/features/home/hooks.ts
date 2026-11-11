import { useQuery } from '@tanstack/react-query';

import type { Child } from '@/features/children/api';
import { today, tomorrow } from '@/lib/dates';

import { fetchHomeSummary } from './api';

export function useHomeSummary(child: Child) {
  const day = today();
  return useQuery({
    queryKey: ['home-summary', child.id, day],
    queryFn: () =>
      fetchHomeSummary({
        studentId: child.id,
        classId: child.classId,
        today: day,
        tomorrow: tomorrow(),
      }),
  });
}
