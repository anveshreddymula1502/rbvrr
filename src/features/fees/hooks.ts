import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth/components/AuthProvider';
import type { Child } from '@/features/children/api';
import { useSchool } from '@/features/school/hooks';

import { fetchFees, fetchReceipt } from './api';
import { fetchOpenClaims, submitClaim } from './claims';

// The selected child's fees and open UPI claims for the school's current academic year.
export function useFees(child: Child) {
  const school = useSchool();
  const academicYear = school.data?.academic_year;
  const fees = useQuery({
    queryKey: ['fees', child.id, academicYear],
    queryFn: () =>
      fetchFees({ studentId: child.id, classId: child.classId, academicYear: academicYear! }),
    enabled: !!academicYear,
  });
  const claims = useQuery({
    queryKey: ['fee-claims', child.id, academicYear],
    queryFn: () => fetchOpenClaims(child.id, academicYear!),
    enabled: !!academicYear,
  });
  return {
    data: fees.data && claims.data ? { ...fees.data, claims: claims.data } : undefined,
    isError: fees.isError || claims.isError || school.isError,
    isRefetching: fees.isRefetching || claims.isRefetching,
    refetch: () => {
      school.refetch();
      fees.refetch();
      claims.refetch();
    },
    academicYear,
    school: school.data,
  };
}

export function useSubmitClaim(child: Child, academicYear: string | undefined) {
  const queryClient = useQueryClient();
  const { session } = useSession();
  return useMutation({
    mutationFn: ({ term, amount, utr }: { term: string; amount: number; utr: string }) =>
      submitClaim({
        studentId: child.id,
        academicYear: academicYear!,
        term,
        amount,
        utr,
        parentId: session!.user.id,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['fee-claims', child.id, academicYear] }),
  });
}

export function useReceipt(paymentId: string) {
  return useQuery({ queryKey: ['receipt', paymentId], queryFn: () => fetchReceipt(paymentId) });
}
