import { formatDistanceToNow } from 'date-fns';
import { router } from 'expo-router';
import { Icon, useTheme } from 'react-native-paper';

import { DateBadge } from '@/components/DateBadge';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { ListCard } from '@/components/ListCard';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { today } from '@/lib/dates';

import { useHomeSummary } from '../hooks';
import { AttendanceToday } from './AttendanceToday';

const EVENT_LABELS = {
  holiday: 'Holiday',
  exam: 'Exams',
  event: 'Event',
  ptm: 'Parent-teacher meeting',
};

// The parent home: child switcher, then today's summary for the selected child.
export function HomeSummaryView() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const summary = useHomeSummary(selected);

  return (
    <Screen refreshing={summary.isRefetching} onRefresh={() => summary.refetch()}>
      <ChildSwitcher />
      {summary.isPending ? (
        <LoadingView />
      ) : summary.isError ? (
        <ErrorView message="Could not load today's summary." onRetry={() => summary.refetch()} />
      ) : (
        <>
          <SectionHeader title="Today" />
          <AttendanceToday status={summary.data.attendance} />

          <SectionHeader title="Homework due" />
          {summary.data.homeworkDue.length === 0 ? (
            <EmptyState icon="book-check-outline" message="No homework due today or tomorrow." />
          ) : (
            summary.data.homeworkDue.map((hw) => (
              <ListCard
                key={hw.id}
                title={hw.title}
                subtitle={`${hw.subject} · ${hw.dueDate === today() ? 'Due today' : 'Due tomorrow'}`}
                left={<DateBadge date={hw.dueDate} />}
                onPress={() => router.push(`/parent/homework/${hw.id}`)}
              />
            ))
          )}

          <SectionHeader title="Latest notices" />
          {summary.data.latestNotices.length === 0 ? (
            <EmptyState icon="bell-outline" message="No notices yet." />
          ) : (
            summary.data.latestNotices.map((notice) => (
              <ListCard
                key={notice.id}
                title={notice.title}
                subtitle={notice.body}
                meta={formatDistanceToNow(new Date(notice.createdAt), { addSuffix: true })}
                right={<Icon source="chevron-right" size={24} color={colors.onSurfaceVariant} />}
                onPress={() => router.push(`/parent/notice/${notice.id}`)}
              />
            ))
          )}

          <SectionHeader title="Coming up" />
          {summary.data.nextEvent ? (
            <ListCard
              title={summary.data.nextEvent.title}
              subtitle={summary.data.nextEvent.description || undefined}
              meta={EVENT_LABELS[summary.data.nextEvent.type]}
              left={<DateBadge date={summary.data.nextEvent.start_date} />}
              onPress={() => router.push('/parent/calendar')}
            />
          ) : (
            <EmptyState icon="calendar-blank-outline" message="No upcoming events." />
          )}
        </>
      )}
    </Screen>
  );
}
