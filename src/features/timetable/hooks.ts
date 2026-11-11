import { useQuery } from '@tanstack/react-query';

import { fetchTimetable, getTimetableImageUrl } from './api';

export function useTimetable(classId: string) {
  return useQuery({
    queryKey: ['timetable', classId],
    queryFn: () => fetchTimetable(classId),
    staleTime: 60 * 60 * 1000, // timetables rarely change
  });
}

// Signed links expire after 10 minutes, so refresh a little before that.
export function useTimetableImageUrl(path: string | null) {
  return useQuery({
    queryKey: ['timetable-image', path],
    queryFn: () => getTimetableImageUrl(path!),
    enabled: !!path,
    staleTime: 8 * 60 * 1000,
  });
}
