import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { Button, Icon, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { ListCard } from '@/components/ListCard';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { parseDate, toDateString, today as getToday } from '@/lib/dates';

import { dueLabel } from '../grouping';
import { TEACHER_DAYS_SHOWN, useMyHomework } from '../hooks';
import type { TeacherHomework } from '../teacherApi';
import { TeacherHomeworkSheet } from './TeacherHomeworkSheet';

// The teacher's Homework tab: what they posted in the last 30 days, by the day it was
// given, and a button to post more. Tapping an item opens it with Edit and Delete.
export function TeacherHomeworkList() {
  const { colors } = useTheme();
  const homework = useMyHomework();
  const today = getToday();
  const [open, setOpen] = useState<TeacherHomework | null>(null);

  const post = (
    <Button
      mode="contained"
      icon="plus"
      onPress={() => router.push('/teacher/homework-form')}
      style={styles.post}
    >
      Post homework
    </Button>
  );

  if (homework.isPending) return <LoadingView />;
  if (homework.isError) {
    return <ErrorView message="Could not load your homework." onRetry={() => homework.refetch()} />;
  }

  // Grouped by the day it was given (on this phone's clock), newest first.
  const sections: { title: string; data: TeacherHomework[] }[] = [];
  for (const item of homework.data) {
    const day = toDateString(new Date(item.createdAt));
    const title = day === today ? 'Given today' : `Given ${format(parseDate(day), 'EEE, d MMM')}`;
    const last = sections[sections.length - 1];
    if (last?.title === title) last.data.push(item);
    else sections.push({ title, data: [item] });
  }

  return (
    <Screen scroll={false}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={post}
        renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
        ItemSeparatorComponent={() => <View style={styles.gap} />}
        renderItem={({ item }) => (
          <ListCard
            title={item.title}
            subtitle={`${item.className} · ${item.subject} · ${dueLabel(item.dueDate, today)}`}
            right={
              <Icon
                source={item.attachmentPath ? 'paperclip' : 'chevron-right'}
                size={20}
                color={colors.onSurfaceVariant}
              />
            }
            onPress={() => setOpen(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="book-open-outline"
            message={`You have not posted homework in the last ${TEACHER_DAYS_SHOWN} days.`}
          />
        }
        refreshing={homework.isRefetching}
        onRefresh={() => homework.refetch()}
      />
      <TeacherHomeworkSheet homework={open} onDismiss={() => setOpen(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingTop: 12 },
  post: { marginBottom: 4 },
  gap: { height: 10 },
});
