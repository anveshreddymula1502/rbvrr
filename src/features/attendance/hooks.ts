import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useSession } from '@/features/auth/components/AuthProvider';
import { today } from '@/lib/dates';

import {
  fetchClassAttendance,
  fetchClassTeacherClasses,
  fetchRoster,
  saveAttendance,
  type AttendanceRecord,
  type AttendanceStatus,
  type RosterStudent,
} from './api';
import { markableDays, nextOnTap } from './marking';

export function useClassTeacherClasses() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['class-teacher-classes', teacherId],
    queryFn: () => fetchClassTeacherClasses(teacherId!),
    enabled: !!teacherId,
  });
}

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

export function useSaveAttendance(classId: string) {
  const queryClient = useQueryClient();
  const { session } = useSession();
  return useMutation({
    mutationFn: (records: AttendanceRecord[]) => saveAttendance(records, session!.user.id),
    // Waits for the fresh week (dots, Home task), so the list never flashes the old day.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['class-attendance', classId] }),
  });
}

// The teacher's unsaved edits for one class and day, on top of what is saved.
// Students with nothing saved count as Present. Only real differences are kept, so
// changing someone back to their saved status leaves nothing to save.
export function useAttendanceDraft(
  roster: RosterStudent[],
  saved: Record<string, AttendanceStatus>,
) {
  const [changes, setChanges] = useState<Record<string, AttendanceStatus>>({});
  const savedStatus = (id: string) => saved[id] ?? 'present';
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
    tap: (id: string) => change([id], nextOnTap),
    markLeave: (id: string) => change([id], () => 'leave'),
    markAllPresent: () =>
      change(
        roster.map((s) => s.id),
        () => 'present',
      ),
    clear: () => setChanges({}),
  };
}
