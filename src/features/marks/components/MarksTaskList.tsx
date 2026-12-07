import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { ListCard } from '@/components/ListCard';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { parseDate } from '@/lib/dates';

import type { MarksTask } from '../api';
import { useMarksApprovals, useMarksTasks } from '../hooks';
import { MarksStatusPill } from './MarksStatusPill';

export function openMarksSheet(examId: string, subjectId: string) {
  router.push({ pathname: '/teacher/marks-sheet', params: { examId, subjectId } });
}

// The Marks tab: marks waiting for this class teacher's approval first, then every exam
// and subject the teacher enters marks for, newest exam first.
export function MarksTaskList() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const tasks = useMarksTasks();
  const approvals = useMarksApprovals();

  if (tasks.isPending || approvals.isPending) return <LoadingView />;
  if (tasks.isError || approvals.isError) {
    return (
      <ErrorView
        message="Could not load marks."
        onRetry={() => {
          tasks.refetch();
          approvals.refetch();
        }}
      />
    );
  }
  if (tasks.data.length === 0 && approvals.data.length === 0) {
    return (
      <EmptyState
        icon="chart-box-outline"
        message="No exams yet. The school office adds exams; they appear here for your subjects."
      />
    );
  }

  // One group per exam (each exam is for one class), e.g. "Half-yearly · Class 10-A".
  const groups = new Map<string, MarksTask[]>();
  for (const t of tasks.data) groups.set(t.examId, [...(groups.get(t.examId) ?? []), t]);

  return (
    <Screen
      refreshing={tasks.isRefetching}
      onRefresh={() => queryClient.invalidateQueries({ queryKey: ['marks-tasks'] })}
    >
      {approvals.data.length > 0 ? (
        <View style={styles.group}>
          <SectionHeader title={`To approve · ${approvals.data.length}`} />
          {approvals.data.map((a) => (
            <ListCard
              key={`${a.examId}:${a.subjectId}`}
              title={`${a.subjectName} · ${a.className}`}
              subtitle={a.examName}
              meta={`Sent by ${a.teacher ?? 'a teacher'} · ${format(new Date(a.submittedAt), 'd MMM, h:mm a')}`}
              right={<Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />}
              onPress={() => openMarksSheet(a.examId, a.subjectId)}
            />
          ))}
        </View>
      ) : null}

      {[...groups.values()].map((group) => {
        const first = group[0];
        const date = first.examDate ? ` · ${format(parseDate(first.examDate), 'd MMM')}` : '';
        return (
          <View key={first.examId} style={styles.group}>
            <SectionHeader title={`${first.examName} · ${first.className}${date}`} />
            {group.map((t) => (
              <ListCard
                key={t.subjectId}
                title={t.subjectName}
                subtitle={`${t.entered} of ${t.students} entered`}
                meta={t.status === 'returned' && t.note ? `Class teacher: ${t.note}` : undefined}
                right={<MarksStatusPill status={t.status} />}
                onPress={() => openMarksSheet(t.examId, t.subjectId)}
              />
            ))}
          </View>
        );
      })}
      {tasks.data.length === 0 ? (
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          You do not teach a subject with exams yet.
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
});
