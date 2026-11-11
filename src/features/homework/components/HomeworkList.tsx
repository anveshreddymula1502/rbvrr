import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, SectionList, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { FilterChips } from '@/components/FilterChips';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcherBar } from '@/features/children/components/ChildSwitcherBar';
import { today as getToday } from '@/lib/dates';

import { groupHomework, PAST_DAYS_SHOWN } from '../grouping';
import { useHomework } from '../hooks';
import { HomeworkCard } from './HomeworkCard';

const ALL_SUBJECTS = '';

// The selected child's homework, grouped by when it is due, with a subject filter.
export function HomeworkList() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const homework = useHomework(selected.classId);
  const [subject, setSubject] = useState(ALL_SUBJECTS);
  const today = getToday();

  const subjects = useMemo(
    () => [...new Set((homework.data ?? []).map((h) => h.subject))].sort(),
    [homework.data],
  );
  // After switching child, the old subject may not exist in the new class.
  const activeSubject = subjects.includes(subject) ? subject : ALL_SUBJECTS;

  const sections = useMemo(() => {
    const items = (homework.data ?? []).filter(
      (h) => activeSubject === ALL_SUBJECTS || h.subject === activeSubject,
    );
    return groupHomework(items, today);
  }, [homework.data, activeSubject, today]);

  return (
    <Screen scroll={false}>
      <ChildSwitcherBar />
      {homework.isPending ? (
        <LoadingView />
      ) : homework.isError ? (
        <ErrorView message="Could not load homework." onRetry={() => homework.refetch()} />
      ) : (
        <>
          {subjects.length > 1 ? (
            <FilterChips
              options={[
                { value: ALL_SUBJECTS, label: 'All subjects' },
                ...subjects.map((s) => ({ value: s, label: s })),
              ]}
              value={activeSubject}
              onChange={setSubject}
            />
          ) : null}
          <SectionList
            sections={sections}
            keyExtractor={(h) => h.id}
            contentContainerStyle={styles.list}
            stickySectionHeadersEnabled={false}
            renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
            renderItem={({ item }) => (
              <HomeworkCard
                homework={item}
                today={today}
                onPress={() => router.push(`/parent/homework/${item.id}`)}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="book-check-outline"
                message={`No homework due, and none in the last ${PAST_DAYS_SHOWN} days.`}
              />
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
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingTop: 8, gap: 12 },
});
