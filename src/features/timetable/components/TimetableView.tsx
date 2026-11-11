import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';

import { useTimetable } from '../hooks';
import { TimetableImage } from './TimetableImage';
import { WeekPeriods } from './WeekPeriods';

// The selected child's weekly timetable. The child can be switched right here.
export function TimetableView() {
  const { selected } = useSelectedChild();
  const timetable = useTimetable(selected.classId);

  return (
    <Screen refreshing={timetable.isRefetching} onRefresh={() => timetable.refetch()}>
      <ChildSwitcher />
      {timetable.isPending ? (
        <LoadingView />
      ) : timetable.isError ? (
        <ErrorView message="Could not load the timetable." onRetry={() => timetable.refetch()} />
      ) : timetable.data.periods.length > 0 ? (
        <WeekPeriods periods={timetable.data.periods} />
      ) : timetable.data.imagePath ? (
        <TimetableImage path={timetable.data.imagePath} className={selected.className} />
      ) : (
        <EmptyState
          icon="timetable"
          message={`The timetable for ${selected.className} has not been added yet.`}
        />
      )}
    </Screen>
  );
}
