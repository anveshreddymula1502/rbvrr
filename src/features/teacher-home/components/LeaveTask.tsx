import { router } from 'expo-router';

import { useClassLeaves } from '@/features/leave/hooks';
import { today } from '@/lib/dates';

import { TaskCard } from './TaskCard';

// For class teachers: leave requests waiting for a decision (hidden when there are none).
export function LeaveTask({ classIds }: { classIds: string[] }) {
  const leaves = useClassLeaves(classIds, today());
  const pending = (leaves.data ?? []).filter((l) => l.status === 'pending').length;
  if (pending === 0) return null;
  return (
    <TaskCard
      icon="calendar-account"
      title={`${pending} leave ${pending === 1 ? 'request' : 'requests'} to review`}
      detail="Approve or reject"
      todo
      onPress={() => router.navigate('/teacher/leave')}
    />
  );
}
