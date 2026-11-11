import { useQuery } from '@tanstack/react-query';

import { fetchSchool } from './api';

export function useSchool() {
  return useQuery({ queryKey: ['school'], queryFn: fetchSchool, staleTime: 60 * 60 * 1000 });
}
