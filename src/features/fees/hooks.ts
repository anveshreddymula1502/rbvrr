import { useQuery } from '@tanstack/react-query';

import type { Child } from '@/features/children/api';
import { useSchool } from '@/features/school/hooks';

import { fetchFees, fetchReceipt } from './api';

// The selected child's fees for the school's current academic year.
export function useFees(child: Child) {
  const school = useSchool();
  const academicYear = school.data?.academic_year;
  const fees = useQuery({
    queryKey: ['fees', child.id, academicYear],
    queryFn: () =>
      fetchFees({ studentId: child.id, classId: child.classId, academicYear: academicYear! }),
    enabled: !!academicYear,
  });
  return { ...fees, academicYear, schoolError: school.isError };
}

export function useReceipt(paymentId: string) {
  return useQuery({ queryKey: ['receipt', paymentId], queryFn: () => fetchReceipt(paymentId) });
}
