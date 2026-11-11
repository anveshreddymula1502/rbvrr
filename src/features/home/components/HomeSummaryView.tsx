import { formatDistanceToNow } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import type { SchoolEvent } from '@/features/calendar/api';
import { EventSheet } from '@/features/calendar/components/EventSheet';
import { EVENT_TYPE_LABELS, eventDateRange } from '@/features/calendar/eventDays';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { FeesDueCard } from '@/features/fees/components/FeesDueCard';
import { isDueSoon, usePayableFees } from '@/features/fees/payable';
import { HomeworkSheet, type OpenHomework } from '@/features/homework/components/HomeworkSheet';
import { NoticeSheet, type OpenNotice } from '@/features/notices/components/NoticeSheet';
import { useReadNotices } from '@/features/notices/hooks';
import { today } from '@/lib/dates';

import { useHomeSummary } from '../hooks';
import { AttendanceToday } from './AttendanceToday';
import { HomeRows } from './HomeRows';

const MAX_ROWS = 2;

// The parent home, kept short: today's attendance, then only what needs attention —
// fees due, homework due soon, unread notices, the next event. Empty sections are left out.
// Each kind has its own heading and icon; tapping any item opens it in a sheet.
export function HomeSummaryView() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const summary = useHomeSummary(selected);
  const payable = usePayableFees(selected);
  const { loaded, isRead } = useReadNotices();
  const [openNotice, setOpenNotice] = useState<OpenNotice>(null);
  const [openHomework, setOpenHomework] = useState<OpenHomework>(null);
  const [openEvent, setOpenEvent] = useState<SchoolEvent | null>(null);

  if (summary.isPending || !loaded) return <LoadingView />;
  if (summary.isError) {
    return (
      <ErrorView message="Could not load today's summary." onRetry={() => summary.refetch()} />
    );
  }

  const { attendance, homeworkDue, latestNotices, nextEvent } = summary.data;
  const unread = latestNotices.filter((n) => !isRead(n));
  const event: SchoolEvent | null = nextEvent && {
    id: nextEvent.id,
    title: nextEvent.title,
    description: nextEvent.description,
    startDate: nextEvent.start_date,
    endDate: nextEvent.end_date,
    type: nextEvent.type,
  };
  // Fees show when something is late or due within a month (not while still loading).
  const showFees = isDueSoon(payable.statement?.toPay ?? null, today());
  const nothingElse = !showFees && homeworkDue.length === 0 && unread.length === 0 && !event;

  return (
    <Screen refreshing={summary.isRefetching} onRefresh={() => summary.refetch()}>
      <AttendanceToday status={attendance} />

      {showFees ? <FeesDueCard payable={payable} /> : null}

      {homeworkDue.length > 0 ? (
        <>
          <SectionHeader
            title="Homework due"
            action={{ label: 'See all', onPress: () => router.navigate('/parent/homework') }}
          />
          <HomeRows
            icon="book-open-variant"
            kind="Homework"
            rows={homeworkDue.slice(0, MAX_ROWS).map((hw) => ({
              key: hw.id,
              title: hw.title,
              detail: `${hw.subject} · ${hw.dueDate === today() ? 'Due today' : 'Due tomorrow'}`,
              onPress: () => setOpenHomework({ id: hw.id }),
            }))}
          />
        </>
      ) : null}

      {unread.length > 0 ? (
        <>
          <SectionHeader
            title="New notices"
            action={{ label: 'See all', onPress: () => router.navigate('/parent/notices') }}
          />
          <HomeRows
            icon="bell"
            kind="Notice"
            rows={unread.slice(0, MAX_ROWS).map((n) => ({
              key: n.id,
              title: n.title,
              detail: `Notice · ${formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}`,
              dot: true,
              onPress: () => setOpenNotice({ id: n.id }),
            }))}
          />
        </>
      ) : null}

      {event ? (
        <>
          <SectionHeader
            title="Upcoming event"
            action={{ label: 'Calendar', onPress: () => router.navigate('/parent/calendar') }}
          />
          <HomeRows
            icon="calendar-star"
            kind="Event"
            rows={[
              {
                key: event.id,
                title: event.title,
                detail: `${EVENT_TYPE_LABELS[event.type]} · ${eventDateRange(event)}`,
                onPress: () => setOpenEvent(event),
              },
            ]}
          />
        </>
      ) : null}

      {nothingElse ? (
        <Text variant="bodyMedium" style={[styles.quiet, { color: colors.onSurfaceVariant }]}>
          Nothing else new today.
        </Text>
      ) : null}

      <NoticeSheet notice={openNotice} onDismiss={() => setOpenNotice(null)} />
      <HomeworkSheet homework={openHomework} onDismiss={() => setOpenHomework(null)} />
      <EventSheet event={openEvent} onDismiss={() => setOpenEvent(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quiet: { textAlign: 'center', marginTop: 16 },
});
