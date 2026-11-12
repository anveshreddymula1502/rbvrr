import { useClassAttendance } from '@/features/attendance/hooks';
import { countStatuses, countsText, savedOn } from '@/features/attendance/marking';
import { today } from '@/lib/dates';

import type { TeachingClass } from '../api';
import { openRegister } from '../openRegister';
import { TaskCard } from './TaskCard';

type Props = {
  classInfo: TeachingClass;
  onOpen?: () => void; // e.g. close the sheet this sits in
};

// Today's attendance for a class: still to do, or done with the totals.
// Opens the register on that class and today.
export function AttendanceTask({ classInfo, onOpen }: Props) {
  const attendance = useClassAttendance(classInfo.id);
  const day = today();
  const open = () => {
    onOpen?.();
    openRegister(classInfo.id, day);
  };

  if (attendance.isPending) {
    return (
      <TaskCard icon="calendar-clock" title={`${classInfo.name} attendance`} detail="Loading…" />
    );
  }
  if (attendance.isError) {
    return (
      <TaskCard
        icon="calendar-alert"
        title={`${classInfo.name} attendance`}
        detail="Could not check today's attendance. Tap to open."
        onPress={open}
      />
    );
  }

  const marked = Object.values(savedOn(attendance.data, day));
  if (marked.length === 0) {
    return (
      <TaskCard
        icon="calendar-edit"
        title={`Mark attendance for ${classInfo.name}`}
        detail="Not marked yet today"
        todo
        onPress={open}
      />
    );
  }
  return (
    <TaskCard
      icon="calendar-check"
      title={`${classInfo.name} attendance marked`}
      detail={countsText(countStatuses(marked))}
      onPress={open}
    />
  );
}
