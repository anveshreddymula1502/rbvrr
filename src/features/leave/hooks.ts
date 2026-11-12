import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useSession } from '@/features/auth/components/AuthProvider';

import {
  applyLeave,
  cancelLeaveDay,
  decideLeave,
  fetchClassLeaves,
  fetchStudentLeaves,
  withdrawLeave,
  type LeaveInput,
  type LeaveRequest,
} from './api';
import { approvedLeaveOn } from './days';

export function useStudentLeaves(studentId: string) {
  return useQuery({
    queryKey: ['student-leaves', studentId],
    queryFn: () => fetchStudentLeaves(studentId),
  });
}

export function useApplyLeave() {
  const queryClient = useQueryClient();
  const { session } = useSession();
  return useMutation({
    mutationFn: (input: LeaveInput) => applyLeave(input, session!.user.id),
    onSuccess: (_, input) =>
      queryClient.invalidateQueries({ queryKey: ['student-leaves', input.studentId] }),
  });
}

export function useWithdrawLeave(studentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: withdrawLeave,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['student-leaves', studentId] }),
  });
}

// Leave for these classes ending on or after `endingFrom` (teacher side).
export function useClassLeaves(classIds: string[], endingFrom: string) {
  return useQuery({
    queryKey: ['class-leaves', [...classIds].sort(), endingFrom],
    queryFn: () => fetchClassLeaves(classIds, endingFrom),
    enabled: classIds.length > 0,
  });
}

// Who in the class is on approved leave that day (for the register). Loads leave
// ending from `weekStart` once, so switching days in the week needs no new request.
export function useLeavesOnDay(classId: string, date: string, weekStart: string) {
  const leaves = useClassLeaves([classId], weekStart);
  const onLeave = useMemo(() => {
    const byStudent: Record<string, LeaveRequest> = {};
    for (const leave of leaves.data ?? []) {
      if (approvedLeaveOn([leave], leave.studentId, date)) byStudent[leave.studentId] = leave;
    }
    return byStudent;
  }, [leaves.data, date]);
  return { ...leaves, onLeave };
}

export function useDecideLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approve, note }: { id: string; approve: boolean; note: string }) =>
      decideLeave(id, approve, note),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['class-leaves'] }),
  });
}

export function useCancelLeaveDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, date, note }: { id: string; date: string; note: string }) =>
      cancelLeaveDay(id, date, note),
    // The register shows both the leave and the (possibly corrected) attendance.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['class-leaves'] }),
        queryClient.invalidateQueries({ queryKey: ['class-attendance'] }),
      ]),
  });
}
