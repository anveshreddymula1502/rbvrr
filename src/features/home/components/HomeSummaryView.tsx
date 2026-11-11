import { format, formatDistanceToNow } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { NoticeSheet, type OpenNotice } from '@/features/notices/components/NoticeSheet';
import { useReadNotices } from '@/features/notices/hooks';
import { parseDate, today } from '@/lib/dates';

import { useHomeSummary } from '../hooks';
import { AttendanceToday } from './AttendanceToday';
import { HomeRows } from './HomeRows';

const MAX_ROWS = 2;

// The parent home, kept short: today's attendance, then only what needs attention —
// homework due soon, unread notices, the next event. Empty sections are left out.
export function HomeSummaryView() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const summary = useHomeSummary(selected);
  const { loaded, isRead } = useReadNotices();
  const [openNotice, setOpenNotice] = useState<OpenNotice>(null);

  if (summary.isPending || !loaded) return <LoadingView />;
  if (summary.isError) {
    return (
      <ErrorView message="Could not load today's summary." onRetry={() => summary.refetch()} />
    );
  }

  const { attendance, homeworkDue, latestNotices, nextEvent } = summary.data;
  const unread = latestNotices.filter((n) => !isRead(n));
  const nothingElse = homeworkDue.length === 0 && unread.length === 0 && !nextEvent;

  return (
    <Screen refreshing={summary.isRefetching} onRefresh={() => summary.refetch()}>
      <AttendanceToday status={attendance} />

      {homeworkDue.length > 0 ? (
        <>
          <SectionHeader
            title="Due soon"
            action={{ label: 'See all', onPress: () => router.navigate('/parent/homework') }}
          />
          <HomeRows
            rows={homeworkDue.slice(0, MAX_ROWS).map((hw) => ({
              key: hw.id,
              title: hw.title,
              detail: `${hw.subject} · ${hw.dueDate === today() ? 'Due today' : 'Due tomorrow'}`,
              onPress: () => router.push(`/parent/homework/${hw.id}`),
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
            rows={unread.slice(0, MAX_ROWS).map((n) => ({
              key: n.id,
              title: n.title,
              detail: formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }),
              dot: true,
              onPress: () => setOpenNotice({ id: n.id }),
            }))}
          />
        </>
      ) : null}

      {nextEvent ? (
        <>
          <SectionHeader title="Coming up" />
          <HomeRows
            rows={[
              {
                key: nextEvent.id,
                title: nextEvent.title,
                detail: format(parseDate(nextEvent.start_date), 'EEEE, d MMMM'),
                onPress: () => router.navigate('/parent/calendar'),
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  quiet: { textAlign: 'center', marginTop: 16 },
});
