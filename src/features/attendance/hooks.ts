import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useSession } from '@/features/auth/components/AuthProvider';
import { today } from '@/lib/dates';

import {
  fetchClassAttendance,
  fetchRoster,
  fetchStudentAttendance,
  saveAttendance,
  AlreadyMarkedError,
  type AttendanceRecord,
  type AttendanceStatus,
  type RosterStudent,
} from './api';
import { markableDays } from './marking';

export function useRoster(classId: string | null) {
  return useQuery({
    queryKey: ['roster', classId],
    queryFn: () => fetchRoster(classId!),
    enabled: !!classId,
  });
}

// The class's attendance for the days a teacher can mark (shared by Home and Attendance).
export function useClassAttendance(classId: string | null) {
  const days = markableDays(today());
  const from = days[0];
  const to = days[days.length - 1];
  return useQuery({
    queryKey: ['class-attendance', classId, from, to],
    queryFn: () => fetchClassAttendance(classId!, from, to),
    enabled: !!classId,
  });
}

// Today's saved attendance for several classes at once (teacher Home checklist), from
// the same cache as useClassAttendance. classId -> the statuses saved today ([] = not
// marked), or undefined while loading or after an error.
export function useTodayAttendance(classIds: string[]) {
  const days = markableDays(today());
  const from = days[0];
  const to = days[days.length - 1];
  return useQueries({
    queries: classIds.map((classId) => ({
      queryKey: ['class-attendance', classId, from, to],
      queryFn: () => fetchClassAttendance(classId, from, to),
    })),
    combine: (results) => {
      const byClass: Record<string, AttendanceStatus[] | undefined> = {};
      classIds.forEach((id, i) => {
        const data = results[i].data;
        byClass[id] = data ? data.filter((r) => r.date === to).map((r) => r.status) : undefined;
      });
      return byClass;
    },
  });
}

// A child's attendance for the school year so far (parent view).
export function useStudentAttendance(studentId: string, from: string, to: string) {
  return useQuery({
    queryKey: ['student-attendance', studentId, from, to],
    queryFn: () => fetchStudentAttendance(studentId, from, to),
  });
}

export function useSaveAttendance(classId: string) {
  const queryClient = useQueryClient();
  const { session } = useSession();
  return useMutation({
    mutationFn: (records: AttendanceRecord[]) => saveAttendance(records, session!.user.id),
    // Waits for the fresh week (dots, Home task), so the list never flashes the old day.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['class-attendance', classId] }),
    // Someone else saved the day first: show what they saved.
    onError: (error) => {
      if (error instanceof AlreadyMarkedError) {
        return queryClient.invalidateQueries({ queryKey: ['class-attendance', classId] });
      }
    },
  });
}

// The teacher's unsaved edits for one class and day, on top of what is saved.
// Students with nothing saved start as `defaults` (Absent for approved leave), else
// Present. Only real differences are kept, so changing someone back to their starting
// status leaves nothing to save. All present leaves the `defaults` students alone.
export function useAttendanceDraft(
  roster: RosterStudent[],
  saved: Record<string, AttendanceStatus>,
  defaults: Record<string, AttendanceStatus> = {},
) {
  const [changes, setChanges] = useState<Record<string, AttendanceStatus>>({});
  const savedStatus = (id: string) => saved[id] ?? defaults[id] ?? 'present';
  const statusOf = (id: string) => changes[id] ?? savedStatus(id);

  // Applies `update` to each student's current status.
  const change = (ids: string[], update: (current: AttendanceStatus) => AttendanceStatus) =>
    setChanges((prev) => {
      const next = { ...prev };
      for (const id of ids) {
        const value = update(prev[id] ?? savedStatus(id));
        if (value === savedStatus(id)) delete next[id];
        else next[id] = value;
      }
      return next;
    });

  return {
    statusOf,
    hasChanges: Object.keys(changes).length > 0,
    mark: (id: string, status: AttendanceStatus) => change([id], () => status),
    markAllPresent: () =>
      change(
        roster.map((s) => s.id).filter((id) => !defaults[id]),
        () => 'present',
      ),
    clear: () => setChanges({}),
  };
}
