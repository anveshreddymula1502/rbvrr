import { format } from 'date-fns';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { FilterChips } from '@/components/FilterChips';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcherBar } from '@/features/children/components/ChildSwitcherBar';
import { parseDate, today as getToday } from '@/lib/dates';

import { dayChipLabel, givenOn, recentDays } from '../grouping';
import { useHomework } from '../hooks';
import { HomeworkCard } from './HomeworkCard';

// Like a school diary: pick a day from the last week and see the homework given that day.
export function HomeworkList() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const homework = useHomework(selected.classId);
  const today = getToday();
  const days = recentDays(today);
  const [day, setDay] = useState(today);
  // If the app stays open past midnight, fall back to the new today.
  const activeDay = days.includes(day) ? day : today;

  const items = useMemo(
    () => (homework.data ?? []).filter((h) => givenOn(h) === activeDay),
    [homework.data, activeDay],
  );
  const dayText = activeDay === today ? 'today' : format(parseDate(activeDay), 'EEE, d MMM');

  return (
    <Screen scroll={false}>
      <ChildSwitcherBar />
      <FilterChips
        value={activeDay}
        onChange={setDay}
        options={days.map((d) => ({
          value: d,
          label: dayChipLabel(d, today),
          accessibilityLabel: format(parseDate(d), 'EEEE, d MMMM'),
        }))}
      />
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
              onPress={() => router.push(`/parent/homework/${item.id}`)}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingTop: 8, gap: 12 },
});
