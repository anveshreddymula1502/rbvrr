import { useQuery } from '@tanstack/react-query';

import { useSession } from '@/features/auth/components/AuthProvider';

import { fetchMyChildren } from './api';

export function useMyChildren() {
  const { session } = useSession();
  const parentId = session?.user.id;
  return useQuery({
    queryKey: ['children', parentId],
    queryFn: () => fetchMyChildren(parentId!),
    enabled: !!parentId,
  });
}
