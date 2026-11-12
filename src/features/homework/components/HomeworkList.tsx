import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { WeekStrip } from '@/components/WeekStrip';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { parseDate, today as getToday } from '@/lib/dates';

import { givenOn, recentDays } from '../grouping';
import { useHomework, useReadHomework } from '../hooks';
import { HomeworkCard } from './HomeworkCard';
import { HomeworkSheet, type OpenHomework } from './HomeworkSheet';

// Like a school diary: pick a day from the last week and see the homework given that day.
export function HomeworkList() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const homework = useHomework(selected.classId);
  const { loaded, isRead } = useReadHomework();
  const today = getToday();
  const days = recentDays(today);
  const [day, setDay] = useState(today);
  const [open, setOpen] = useState<OpenHomework>(null);
  // If the app stays open past midnight, fall back to the new today.
  const activeDay = days.includes(day) ? day : today;

  // Homework per day, for the dots under the dates.
  const counts = useMemo(() => {
    const byDay: Record<string, number> = {};
    for (const h of homework.data ?? []) byDay[givenOn(h)] = (byDay[givenOn(h)] ?? 0) + 1;
    return byDay;
  }, [homework.data]);
  const items = useMemo(
    () => (homework.data ?? []).filter((h) => givenOn(h) === activeDay),
    [homework.data, activeDay],
  );
  const dayText = activeDay === today ? 'today' : format(parseDate(activeDay), 'EEE, d MMM');

  return (
    <Screen scroll={false}>
      <View style={styles.strip}>
        <WeekStrip
          days={[...days].reverse()}
          selected={activeDay}
          onSelect={setDay}
          today={today}
          counts={counts}
          countLabel={(n) => `${n} homework`}
        />
      </View>
      {homework.isPending ? (
        <LoadingView />
      ) : homework.isError ? (
        <ErrorView message="Could not load homework." onRetry={() => homework.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(h) => h.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            items.length > 0 ? <SectionHeader title={`Given ${dayText}`} /> : undefined
          }
          renderItem={({ item }) => (
            <HomeworkCard
              homework={item}
              today={today}
              unread={loaded && !isRead(item)}
              onPress={() => setOpen({ id: item.id, initial: item })}
            />
          )}
          ListEmptyComponent={
            <EmptyState icon="book-check-outline" message={`No homework was given ${dayText}.`} />
          }
          refreshControl={
            <RefreshControl
              refreshing={homework.isRefetching}
              onRefresh={() => {
                homework.refetch();
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
      <HomeworkSheet homework={open} onDismiss={() => setOpen(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  strip: { paddingHorizontal: 8, paddingTop: 12 },
  list: { padding: 16, paddingTop: 8, gap: 12 },
});
